import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lightweight .env loader (no external dependency required)
function loadEnvFile() {
  try {
    const envPath = path.join(__dirname, '..', '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith("'") && val.endsWith("'")) ||
        (val.startsWith('"') && val.endsWith('"'))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch (err) {
    console.warn('Could not read .env file:', err.message);
  }
}

loadEnvFile();

const BASE_URL = (process.env.SHIPROCKET_BASE_URL || 'https://apiv2.shiprocket.in/v1/external').replace(/\/$/, '');

function getCredentials() {
  const email = process.env.SHIPROCKET_API_EMAIL || process.env.SHIPROCKET_EMAIL || '';
  const password = process.env.SHIPROCKET_API_PASSWORD || process.env.SHIPROCKET_PASSWORD || '';
  return { email, password };
}

let cachedToken = null;
let tokenExpiresAt = 0;
let cachedPickup = null;

export function isShiprocketConfigured() {
  const { email, password } = getCredentials();
  return Boolean(email && password);
}

export async function getShiprocketToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const { email, password } = getCredentials();
  if (!email || !password) {
    throw new Error('Shiprocket API credentials are not configured');
  }

  const authUrl = process.env.SHIPROCKET_AUTH_URL || `${BASE_URL}/auth/login`;
  const res = await fetch(authUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.message || `Shiprocket auth failed (${res.status})`);
  }

  cachedToken = data.token;
  // Shiprocket tokens last 10 days; refresh every 9 days
  tokenExpiresAt = Date.now() + 9 * 24 * 60 * 60 * 1000;
  return cachedToken;
}

async function shiprocketFetch(url, options = {}, retried = false) {
  const token = await getShiprocketToken(retried);
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (res.status === 401 && !retried) {
    return shiprocketFetch(url, options, true);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg = data.message || data.errors || `Shiprocket request failed (${res.status})`;
    throw new Error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
  }
  return data;
}

export function clearPickupCache() {
  cachedPickup = null;
}

export async function listPickupLocations() {
  const url = process.env.SHIPROCKET_GET_PICKUP_LOCATIONS_URL || `${BASE_URL}/settings/company/pickup`;
  const data = await shiprocketFetch(url, { method: 'GET' });
  return data?.data?.shipping_address || [];
}

export async function addPickupLocation({
  pickup_location,
  name,
  email,
  phone,
  address,
  address_2,
  city,
  state,
  country,
  pin_code,
}) {
  const cleanLocation = String(pickup_location || '').trim().slice(0, 36);
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
  const cleanAddress = String(address || '').trim();
  const cleanCity = String(city || '').trim();
  const cleanState = String(state || '').trim();
  const cleanPin = String(pin_code || '').replace(/\D/g, '');

  if (!cleanLocation) throw new Error('Pickup location nickname is required');
  if (!cleanName) throw new Error('Contact person name is required');
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Valid email is required');
  if (cleanPhone.length !== 10) throw new Error('Valid 10-digit phone number is required');
  if (!cleanAddress) throw new Error('Pickup address is required');
  if (!cleanCity || !cleanState) throw new Error('City and state are required');
  if (cleanPin.length !== 6) throw new Error('Valid 6-digit PIN code is required');

  const url = process.env.SHIPROCKET_ADD_PICKUP_LOCATION_URL || `${BASE_URL}/settings/company/addpickup`;
  const data = await shiprocketFetch(url, {
    method: 'POST',
    body: JSON.stringify({
      pickup_location: cleanLocation,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      address: cleanAddress,
      address_2: String(address_2 || '').trim(),
      city: cleanCity,
      state: cleanState,
      country: String(country || 'India').trim() || 'India',
      pin_code: cleanPin,
    }),
  });

  clearPickupCache();
  return data;
}

export async function getPrimaryPickupLocation(overrideName = null) {
  const preferredRaw = String(overrideName || process.env.SHIPROCKET_PICKUP_LOCATION || '').trim();
  const cacheKey = preferredRaw.toLowerCase();
  if (cachedPickup && cachedPickup.cacheKey === cacheKey) return cachedPickup;

  const list = await listPickupLocations();
  const matchedByName = cacheKey
    ? list.find((a) => String(a.pickup_location || '').trim().toLowerCase() === cacheKey)
    : null;
  const primary = matchedByName || list.find((a) => a.is_primary_location === 1) || list[0];
  cachedPickup = {
    cacheKey,
    pickup_location: primary?.pickup_location || preferredRaw || 'Primary',
    pin_code: String(primary?.pin_code || '500074'),
  };
  return cachedPickup;
}

export function calculatePackedPackage(itemsWithDb) {
  let totalWeight = 0;
  let maxLength = 0;
  let maxBreadth = 0;
  let totalHeight = 0;

  for (const item of itemsWithDb) {
    const qty = Math.max(1, parseInt(item.quantity || 1, 10));
    const w = Math.max(0.05, parseFloat(item.weight_kg ?? item.weightKg ?? 0.15));
    const l = Math.max(1, parseFloat(item.length_cm ?? item.lengthCm ?? 12));
    const b = Math.max(1, parseFloat(item.breadth_cm ?? item.breadthCm ?? 10));
    const h = Math.max(1, parseFloat(item.height_cm ?? item.heightCm ?? 5));

    totalWeight += w * qty;
    maxLength = Math.max(maxLength, l);
    maxBreadth = Math.max(maxBreadth, b);
    totalHeight += h * qty;
  }

  return {
    weightKg: Number(Math.max(0.1, totalWeight).toFixed(2)),
    lengthCm: Number(Math.max(5, maxLength).toFixed(1)),
    breadthCm: Number(Math.max(5, maxBreadth).toFixed(1)),
    heightCm: Number(Math.max(2, Math.min(60, totalHeight)).toFixed(1)),
  };
}

export async function estimateShippingRate({
  deliveryPincode,
  weightKg,
  lengthCm,
  breadthCm,
  heightCm,
  cod = false,
  pickupLocationOverride = null,
}) {
  const cleanPin = String(deliveryPincode || '').replace(/\D/g, '');
  if (cleanPin.length !== 6) {
    throw new Error('Valid 6-digit delivery pincode is required');
  }

  const pickup = await getPrimaryPickupLocation(pickupLocationOverride);
  const baseServiceUrl =
    process.env.SHIPROCKET_SERVICEABILITY_URL || `${BASE_URL}/courier/serviceability`;

  const params = new URLSearchParams({
    pickup_postcode: pickup.pin_code,
    delivery_postcode: cleanPin,
    weight: String(weightKg || 0.15),
    length: String(lengthCm || 12),
    breadth: String(breadthCm || 10),
    height: String(heightCm || 5),
    cod: cod ? '1' : '0',
  });

  const data = await shiprocketFetch(`${baseServiceUrl}?${params.toString()}`, { method: 'GET' });
  const couriers = data?.data?.available_courier_companies || [];

  if (couriers.length === 0) {
    throw new Error(`No Shiprocket courier available for pincode ${cleanPin}`);
  }

  const recommendedId = data?.data?.recommended_courier_company_id;
  const chosen =
    couriers.find((c) => c.courier_company_id === recommendedId) ||
    [...couriers].sort((a, b) => Number(a.rate) - Number(b.rate))[0];

  return {
    rate: Math.ceil(Number(chosen.rate || 0)),
    courierName: chosen.courier_name || 'Standard Courier',
    courierCompanyId: chosen.courier_company_id,
    etd: chosen.etd || '3-5 Days',
    estimatedDays: chosen.estimated_delivery_days || '',
    pickupPostcode: pickup.pin_code,
    pickupLocation: pickup.pickup_location,
  };
}

export async function createShiprocketAdhocOrder({
  orderId,
  orderDate,
  customerName,
  customerEmail,
  customerPhone,
  deliveryAddress,
  items,
  paymentMethod,
  subtotal,
  discount,
  shipping,
  packageDimensions,
  pickupLocationOverride = null,
}) {
  const pickup = await getPrimaryPickupLocation(pickupLocationOverride);
  const createUrl =
    process.env.SHIPROCKET_CREATE_ORDER_URL || `${BASE_URL}/orders/create/adhoc`;

  const nameParts = String(customerName || 'Customer').trim().split(/\s+/);
  const firstName = nameParts[0] || 'Customer';
  const lastName = nameParts.slice(1).join(' ') || '.';
  const cleanPhone = String(customerPhone || '9603563863').replace(/\D/g, '').slice(-10) || '9603563863';
  const isCod = String(paymentMethod || '').toUpperCase() === 'COD';

  const payload = {
    order_id: orderId,
    order_date: (orderDate || new Date().toISOString()).slice(0, 16).replace('T', ' '),
    pickup_location: pickup.pickup_location,
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: deliveryAddress?.line1 || 'Address',
    billing_city: deliveryAddress?.city || 'Hyderabad',
    billing_pincode: String(deliveryAddress?.pincode || '500074'),
    billing_state: deliveryAddress?.state || 'Telangana',
    billing_country: 'India',
    billing_email: customerEmail || 'customer@smolshop.in',
    billing_phone: cleanPhone,
    shipping_is_billing: true,
    order_items: items.map((item) => ({
      name: item.name,
      sku: String(item.id || item.name).slice(0, 48),
      units: Number(item.quantity || 1),
      selling_price: Number(item.price || 0),
      discount: 0,
      tax: 0,
    })),
    payment_method: isCod ? 'COD' : 'Prepaid',
    shipping_charges: Number(shipping || 0),
    total_discount: Number(discount || 0),
    sub_total: Number(subtotal || 0),
    length: packageDimensions.lengthCm,
    breadth: packageDimensions.breadthCm,
    height: packageDimensions.heightCm,
    weight: packageDimensions.weightKg,
  };

  const data = await shiprocketFetch(createUrl, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return {
    shiprocketOrderId: data.order_id ? String(data.order_id) : null,
    shiprocketShipmentId: data.shipment_id ? String(data.shipment_id) : null,
    status: data.status || 'NEW',
  };
}
