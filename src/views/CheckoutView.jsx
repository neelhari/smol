import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, X, MessageCircle } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const PAYMENT_OPTIONS = [
  { id: 'upi', label: 'UPI', hint: 'GPay, PhonePe, Paytm' },
  { id: 'card', label: 'Credit / Debit Card', hint: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net Banking', hint: 'All major Indian banks' },
  { id: 'cod', label: 'Cash on Delivery', hint: 'Pay upon doorstep delivery' },
];

export default function CheckoutView() {
  const {
    userAddresses,
    selectedAddressId,
    setSelectedAddressId,
    cartCalculations,
    cart,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    user,
    authLoading,
    storeSettings,
    setPostAuthView,
    setCurrentView,
    showToast,
    placeOrder,
    finalizeExternalOrder,
  } = useShop();

  const rawSupportDigits = String(storeSettings?.support_phone || '919603563863').replace(/\D/g, '');
  const supportWaDigits = rawSupportDigits.length === 10 ? `91${rawSupportDigits}` : rawSupportDigits || '919603563863';

  const initialAddr =
    userAddresses.find((a) => a.id === selectedAddressId) || userAddresses[0] || {};
  const [firstInit, ...restInit] = (user?.name || '').split(' ');

  const [email, setEmail] = useState(user?.email || '');
  const [mobile, setMobile] = useState(user?.phone || '');
  const [firstName, setFirstName] = useState(firstInit || '');
  const [lastName, setLastName] = useState(restInit.join(' ') || '');
  const [address, setAddress] = useState(initialAddr.line1 || '');
  const [city, setCity] = useState(initialAddr.city || '');
  const [stateName, setStateName] = useState(initialAddr.state || '');
  const [pincode, setPincode] = useState(initialAddr.pincode || '');

  const [prevUserId, setPrevUserId] = useState(user?.id || null);
  if ((user?.id || null) !== prevUserId) {
    setPrevUserId(user?.id || null);
    if (user) {
      const [uFirst, ...uRest] = (user.name || '').split(' ');
      if (!email && user.email) setEmail(user.email);
      if (!mobile && user.phone) setMobile(user.phone);
      if (!firstName && uFirst) setFirstName(uFirst);
      if (!lastName && uRest.length > 0) setLastName(uRest.join(' '));
    }
  }

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('upi');
  const [promoInput, setPromoInput] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [shippingEstimate, setShippingEstimate] = useState(null);
  const [isEstimatingShipping, setIsEstimatingShipping] = useState(false);

  const cleanPincode = String(pincode || '').replace(/\D/g, '');
  const canEstimateShipping = cleanPincode.length === 6 && cart.length > 0;

  const hasStockIssue = cart.some((item) => {
    const hasStockField =
      item.product.stockQuantity !== undefined && item.product.stockQuantity !== null;
    if (!hasStockField) return false;
    const available = Math.max(0, Number(item.product.stockQuantity));
    const totalQty = cart
      .filter((c) => c.product.id === item.product.id)
      .reduce((sum, c) => sum + Number(c.quantity || 0), 0);
    return available <= 0 || totalQty > available;
  });

  // Live Shiprocket rate estimation ONLY for online website orders when 6-digit pincode is entered
  useEffect(() => {
    if (!canEstimateShipping) {
      return;
    }

    let cancelled = false;
    const estimateKey = `${cleanPincode}:${selectedPaymentMethod}`;

    const runEstimate = async () => {
      setIsEstimatingShipping(true);
      try {
        const res = await fetch('/api/shipping/estimate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            deliveryPincode: cleanPincode,
            items: cart.map((i) => ({ id: i.product.id, quantity: i.quantity, price: i.product.price })),
            paymentMethod: selectedPaymentMethod.toUpperCase(),
            orderSource: 'website',
          }),
        });
        const data = await res.json();
        if (!cancelled && data && data.applicable) {
          setShippingEstimate({ ...data, _key: estimateKey });
        }
      } catch {
        if (!cancelled) setShippingEstimate(null);
      } finally {
        if (!cancelled) setIsEstimatingShipping(false);
      }
    };

    runEstimate();

    return () => {
      cancelled = true;
    };
  }, [canEstimateShipping, cleanPincode, cart, selectedPaymentMethod]);

  const activeShippingEstimate = canEstimateShipping ? shippingEstimate : null;
  const effectiveShipping =
    activeShippingEstimate && activeShippingEstimate.applicable
      ? Number(activeShippingEstimate.rate || 0)
      : cartCalculations.shipping;
  const effectiveTotal = Math.max(
    0,
    cartCalculations.subtotal - cartCalculations.discount + effectiveShipping
  );

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setAddress(addr.line1 || '');
    setCity(addr.city || '');
    setStateName(addr.state || '');
    setPincode(addr.pincode || '');
    showToast(`Loaded ${addr.type} address`);
  };

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoInput.trim()) {
      showToast('Enter a promo code');
      return;
    }
    const ok = await applyCouponCode(promoInput.trim());
    if (ok) setPromoInput('');
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (hasStockIssue) {
      showToast('Some items in your bag are out of stock. Please update your bag first.');
      return;
    }
    if (!email.trim() || !mobile.trim() || !firstName.trim() || !address.trim() || !city.trim() || !pincode.trim()) {
      showToast('Please fill in your contact and shipping details');
      return;
    }

    const fullName = `${firstName} ${lastName}`.trim();
    const deliveryAddr = {
      line1: address,
      city,
      state: stateName || 'Telangana',
      pincode,
    };

    // COD flow skips Razorpay modal and records website COD order directly
    if (selectedPaymentMethod === 'cod') {
      setIsProcessingPayment(true);
      const saved = await placeOrder({
        customerName: fullName,
        customerEmail: email,
        customerPhone: mobile,
        deliveryAddress: deliveryAddr,
        paymentMethod: 'COD',
        orderSource: 'website',
      });
      setIsProcessingPayment(false);
      if (saved) {
        setConfirmedOrder(saved);
        setIsOrderPlaced(true);
      }
      return;
    }

    // Online prepaid (UPI / Card / NetBanking) -> Razorpay Checkout
    if (typeof window.Razorpay !== 'function') {
      showToast('Payment gateway is loading — please try again in a moment.');
      return;
    }

    setIsProcessingPayment(true);
    try {
      const activeCouponCode =
        appliedCoupon && cartCalculations.discount > 0 ? appliedCoupon.code : null;
      const itemsPayload = cart.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        price: Math.round(Number(i.product.price)),
        size: i.size,
        quantity: Number(i.quantity || 1),
      }));

      const createRes = await fetch('/api/payment/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: itemsPayload,
          couponCode: activeCouponCode,
          deliveryAddress: deliveryAddr,
          paymentMethod: selectedPaymentMethod.toUpperCase(),
        }),
      });
      const orderData = await createRes.json();
      if (!createRes.ok || !orderData.razorpayOrderId) {
        throw new Error(orderData.error || 'Could not initiate Razorpay order');
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'SMOL — Beauty Beyond Trends',
        description: 'Fine Jewellery Order',
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: fullName,
          email,
          contact: mobile.replace(/\D/g, '').slice(-10),
        },
        notes: {
          address: `${address}, ${city}, ${pincode}`,
        },
        theme: {
          color: '#78182E',
        },
        modal: {
          ondismiss: () => {
            setIsProcessingPayment(false);
            showToast('Payment cancelled');
          },
        },
        handler: async (rzpResponse) => {
          try {
            const verifyRes = await fetch('/api/payment/razorpay/verify-and-place', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
                customerName: fullName,
                customerEmail: email,
                customerPhone: mobile,
                deliveryAddress: deliveryAddr,
                items: itemsPayload,
                couponCode: activeCouponCode,
                paymentMethod: `${selectedPaymentMethod.toUpperCase()} (Razorpay)`,
              }),
            });
            const savedOrder = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(savedOrder.error || 'Payment signature verification failed');
            }
            await finalizeExternalOrder();
            setConfirmedOrder(savedOrder);
            setIsOrderPlaced(true);
            showToast('Payment successful! Order confirmed.');
          } catch (verErr) {
            showToast(verErr.message || 'Payment verification failed');
          } finally {
            setIsProcessingPayment(false);
          }
        },
      });

      rzp.on('payment.failed', (failResp) => {
        setIsProcessingPayment(false);
        showToast(failResp?.error?.description || 'Payment failed. Please try again.');
      });

      rzp.open();
    } catch (err) {
      setIsProcessingPayment(false);
      showToast(err.message || 'Could not start Razorpay checkout');
    }
  };

  const handleWhatsAppOrder = async () => {
    if (hasStockIssue) {
      showToast('Some items in your bag are out of stock. Please update your bag first.');
      return;
    }
    const itemsText = cart
      .map((i) => `• ${i.product.name} x${i.quantity} (₹${i.product.price * i.quantity})`)
      .join('\n');
    const subtotalOnly = Math.max(0, cartCalculations.subtotal - cartCalculations.discount);
    const msg = `Hi SMOL, I'd like to place a WhatsApp order (no Shiprocket delivery):\n\n${itemsText}\n\nTotal: ₹${subtotalOnly.toLocaleString('en-IN')}\nName: ${firstName} ${lastName}\nPhone: ${mobile}`;
    window.open(`https://wa.me/${supportWaDigits}?text=${encodeURIComponent(msg)}`, '_blank', 'noreferrer');

    if (email.trim() && firstName.trim()) {
      await placeOrder({
        customerName: `${firstName} ${lastName}`.trim(),
        customerEmail: email,
        customerPhone: mobile || supportWaDigits.slice(-10),
        deliveryAddress: {
          line1: address || 'WhatsApp Order',
          city: city || 'Hyderabad',
          state: stateName || 'Telangana',
          pincode: pincode || '500074',
        },
        paymentMethod: 'WHATSAPP',
        orderSource: 'whatsapp',
      });
    }
  };

  if (!user && !authLoading && !isOrderPlaced) {
    return (
      <div className="pb-24 pt-10 max-w-md mx-auto px-4 text-center space-y-5">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-warm-cream shadow-soft space-y-4">
          <span className="text-[10px] font-semibold text-burgundy uppercase tracking-[0.22em] block">
            Checkout Sign In
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-charcoal">
            Sign In or Create an Account to Checkout
          </h2>
          <p className="text-xs text-rustic leading-relaxed">
            Your shopping bag is saved! Please sign in or register an account to place your order and track delivery.
          </p>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setPostAuthView('checkout');
                setCurrentView('account');
              }}
              className="w-full py-3.5 rounded-full bg-burgundy hover:bg-burgundy-hover text-white text-xs font-semibold uppercase tracking-[0.18em] shadow-md transition"
            >
              Sign In / Create Account
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('cart')}
              className="w-full py-3 rounded-full border border-warm-cream text-rustic hover:bg-butter text-xs font-semibold transition"
            >
              Back to Bag
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isOrderPlaced) {
    return (
      <div className="pb-24 pt-12 max-w-lg mx-auto px-4 text-center space-y-5 animate-in zoom-in-95 duration-300">
        <div className="w-16 h-16 bg-burgundy/10 text-burgundy mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9 text-burgundy" />
        </div>
        <div>
          <span className="text-[10px] font-medium text-rustic uppercase tracking-[0.22em]">
            Order Confirmed #{confirmedOrder?.id || 'SMOL-8842'}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-stone-charcoal mt-1">
            Thank you, <span className="italic">{firstName || 'Valued Guest'}</span>
          </h2>
          <p className="text-xs sm:text-sm text-rustic mt-2 max-w-sm mx-auto">
            Your jewellery order has been placed successfully and is being handcrafted with love.
          </p>
        </div>

        <div className="p-5 bg-butter/70 border border-warm-cream text-left space-y-3">
          <div className="flex justify-between text-xs text-rustic">
            <span>Estimated Delivery</span>
            <span className="font-medium text-stone-charcoal">3 - 5 Business Days</span>
          </div>
          <div className="flex justify-between text-xs text-rustic">
            <span>Payment Method</span>
            <span className="font-medium text-stone-charcoal uppercase">
              {confirmedOrder?.payment_method || selectedPaymentMethod}
            </span>
          </div>
          {confirmedOrder?.payment_status && (
            <div className="flex justify-between text-xs text-rustic">
              <span>Payment Status</span>
              <span className="font-semibold text-burgundy">
                {confirmedOrder.payment_status}
              </span>
            </div>
          )}
          {confirmedOrder?.razorpay_payment_id && (
            <div className="flex justify-between text-xs text-rustic">
              <span>Razorpay Payment ID</span>
              <span className="font-mono text-[11px] text-stone-charcoal">
                {confirmedOrder.razorpay_payment_id}
              </span>
            </div>
          )}
          <div className="flex justify-between text-sm border-t border-warm-cream pt-3 font-serif text-stone-charcoal">
            <span>Amount Paid</span>
            <span>₹{Number(confirmedOrder?.total || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>

        <button
          onClick={() => setCurrentView('home')}
          className="w-full py-3.5 px-6 bg-burgundy hover:bg-burgundy-hover text-white text-[11px] font-semibold uppercase tracking-[0.2em] transition"
        >
          Return to Home
        </button>
      </div>
    );
  }

  const inputClass =
    'w-full bg-butter/60 border border-warm-cream px-4 py-3 text-xs sm:text-sm text-stone-charcoal placeholder:text-rustic/70 outline-none focus:border-burgundy focus:bg-white transition-colors rounded-none';
  const sectionLabelClass =
    'text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-rustic block mb-2.5';

  return (
    <div className="pb-28 md:pb-16 max-w-6xl mx-auto px-4 sm:px-8 pt-6 sm:pt-8">
      <form
        onSubmit={handlePayment}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
      >
        {/* LEFT COLUMN: Contact, Shipping Address & Payment (Matches Image 4) */}
        <div className="lg:col-span-7 space-y-7">
          <div className="flex items-baseline justify-between border-b border-warm-cream/70 pb-3">
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-charcoal tracking-tight">
              Checkout
            </h1>
            <button
              type="button"
              onClick={() => setCurrentView('cart')}
              className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-rustic hover:text-burgundy transition"
            >
              ← Back to Bag
            </button>
          </div>

          {hasStockIssue && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs flex flex-wrap items-center justify-between gap-3">
              <span className="font-medium">
                One or more items in your bag are out of stock or exceed available quantity.
              </span>
              <button
                type="button"
                onClick={() => setCurrentView('cart')}
                className="px-3.5 py-1.5 rounded-full bg-red-700 text-white text-[10px] font-semibold uppercase tracking-wider hover:bg-red-800 transition"
              >
                Back to Bag
              </button>
            </div>
          )}

          {/* CONTACT */}
          <div>
            <span className={sectionLabelClass}>Contact</span>
            <div className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className={inputClass}
              />
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Mobile number"
                className={inputClass}
              />
            </div>
          </div>

          {/* SHIPPING ADDRESS */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-rustic">
                Shipping Address
              </span>
              {userAddresses.length > 0 && (
                <div className="flex items-center gap-2">
                  {userAddresses.map((addr) => (
                    <button
                      type="button"
                      key={addr.id}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] border transition ${
                        selectedAddressId === addr.id
                          ? 'border-burgundy bg-burgundy text-white'
                          : 'border-warm-cream bg-butter/60 text-rustic hover:border-stone-charcoal'
                      }`}
                    >
                      {addr.type}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  className={inputClass}
                />
              </div>

              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Address"
                className={inputClass}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className={inputClass}
                />
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                  className={inputClass}
                />
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="PIN code"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* PAYMENT */}
          <div>
            <span className={sectionLabelClass}>Payment</span>
            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((option) => {
                const isSelected = selectedPaymentMethod === option.id;
                return (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() => setSelectedPaymentMethod(option.id)}
                    className={`w-full p-3.5 sm:p-4 border text-left flex items-center gap-3.5 transition rounded-none ${
                      isSelected
                        ? 'border-stone-charcoal bg-butter/80'
                        : 'border-warm-cream bg-butter/35 hover:bg-butter/60'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-burgundy' : 'border-rustic/50'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-burgundy" />}
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-medium text-stone-charcoal block leading-tight">
                        {option.label}
                      </span>
                      <span className="text-[11px] text-rustic block mt-0.5">{option.hint}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Sharp Rectangular CTA (Desktop) */}
          <div className="hidden md:block pt-2 space-y-3">
            <button
              type="submit"
              disabled={isProcessingPayment || hasStockIssue}
              className="w-full py-4 px-6 bg-burgundy hover:bg-burgundy-hover text-white text-[11px] font-semibold uppercase tracking-[0.22em] transition flex items-center justify-center gap-2 rounded-none shadow-sm disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {isProcessingPayment ? (
                <span>Securing Payment...</span>
              ) : hasStockIssue ? (
                <span>Update Out-of-Stock Items</span>
              ) : (
                <>
                  <span>Complete Order — ₹{effectiveTotal.toLocaleString('en-IN')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            <button
              type="button"
              disabled={hasStockIssue}
              onClick={handleWhatsAppOrder}
              className="w-full py-3 px-6 border border-stone-charcoal/40 hover:border-burgundy text-stone-charcoal hover:text-burgundy text-[11px] font-semibold uppercase tracking-[0.18em] transition flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Order via WhatsApp (Self-Coordinated, No Shiprocket)</span>
            </button>

            <p className="text-[11px] text-rustic text-center pt-1">
              By placing your order, you agree to our{' '}
              <button
                type="button"
                onClick={() => setCurrentView('terms')}
                className="text-burgundy underline hover:opacity-80"
              >
                Terms &amp; Conditions
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={() => setCurrentView('privacy')}
                className="text-burgundy underline hover:opacity-80"
              >
                Privacy Policy
              </button>
              .
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Order Summary Panel (Matches Image 4) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-butter/75 border border-warm-cream p-5 sm:p-7 space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-charcoal tracking-tight">
              Order summary
            </h2>

            {/* Line Items */}
            <div className="divide-y divide-warm-cream">
              {cart.map((item, idx) => (
                <div
                  key={`${item.product.id}-${item.size}-${idx}`}
                  className="py-3.5 first:pt-1 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative w-14 h-14 bg-white border border-warm-cream shrink-0">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-burgundy text-white text-[10px] font-semibold flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-sm sm:text-base font-normal text-stone-charcoal truncate">
                        {item.product.name}
                      </p>
                      <p className="text-[11px] text-rustic capitalize">
                        {item.product.category}
                        {item.size ? ` • Size ${item.size}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-serif text-sm sm:text-base text-stone-charcoal shrink-0">
                    ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo Code Row (Matches Image 4 sharp outlined APPLY button) */}
            <div className="pt-1">
              <div className="flex items-stretch gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code"
                  className="flex-1 bg-ivory/70 border border-warm-cream px-3.5 py-2.5 text-xs text-stone-charcoal placeholder:text-rustic/70 outline-none focus:border-burgundy rounded-none min-w-0"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-5 py-2.5 border border-stone-charcoal text-stone-charcoal hover:bg-stone-charcoal hover:text-white text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] transition rounded-none shrink-0"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <div className="mt-2 flex items-center justify-between text-[11px] text-burgundy">
                  <span>
                    Code <strong>{appliedCoupon.code}</strong> applied (−₹
                    {cartCalculations.discount.toLocaleString('en-IN')})
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="inline-flex items-center gap-0.5 text-rustic hover:text-burgundy"
                  >
                    <X className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                </div>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="border-t border-warm-cream pt-4 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-rustic">
                <span>Subtotal</span>
                <span className="text-stone-charcoal font-serif">
                  ₹{cartCalculations.subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              {cartCalculations.discount > 0 && (
                <div className="flex justify-between text-burgundy">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="font-serif">
                    −₹{cartCalculations.discount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-rustic">
                <div>
                  <span>Shipping</span>
                  {isEstimatingShipping && (
                    <span className="block text-[10px] text-burgundy">Checking Shiprocket rate...</span>
                  )}
                  {!isEstimatingShipping && activeShippingEstimate?.courierName && (
                    <span className="block text-[10px] text-rustic/80">
                      {activeShippingEstimate.courierName}
                      {activeShippingEstimate.etd ? ` • Est. ${activeShippingEstimate.etd}` : ''}
                    </span>
                  )}
                </div>
                <span className="text-stone-charcoal">
                  {effectiveShipping === 0 ? 'Free' : `₹${effectiveShipping}`}
                </span>
              </div>
            </div>

            {/* Total Row */}
            <div className="border-t border-warm-cream pt-4 flex items-baseline justify-between">
              <span className="font-serif text-lg sm:text-xl font-normal text-stone-charcoal">
                Total
              </span>
              <span className="font-serif text-xl sm:text-2xl font-normal text-stone-charcoal">
                ₹{effectiveTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Sticky Rectangular CTA */}
        <div className="md:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-warm-cream p-3 px-4 shadow-floating">
          <button
            type="submit"
            disabled={isProcessingPayment || hasStockIssue}
            className="w-full py-3.5 px-6 bg-burgundy hover:bg-burgundy-hover text-white text-[11px] font-semibold uppercase tracking-[0.2em] transition flex items-center justify-center gap-2 rounded-none disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {isProcessingPayment ? (
              <span>Securing Payment...</span>
            ) : hasStockIssue ? (
              <span>Update Out-of-Stock Items</span>
            ) : (
              <>
                <span>Complete Order — ₹{effectiveTotal.toLocaleString('en-IN')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
