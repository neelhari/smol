import React, { useState } from 'react';
import {
  Home,
  Briefcase,
  Plus,
  ArrowRight,
  CheckCircle2,
  MapPin,
  X,
  CreditCard,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function CheckoutView() {
  const {
    userAddresses,
    setUserAddresses,
    selectedAddressId,
    setSelectedAddressId,
    cartCalculations,
    cart,
    setCurrentView,
    showToast,
    placeOrder,
  } = useShop();

  const [confirmedOrderId, setConfirmedOrderId] = useState(null);

  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [newAddressType, setNewAddressType] = useState('Home');
  const [newAddressLine, setNewAddressLine] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPincode, setNewPincode] = useState('');

  // Payment Confirmation State
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('upi'); // upi | card | netbanking | cod

  const handleAddNewAddress = (e) => {
    e.preventDefault();
    if (!newAddressLine.trim() || !newCity.trim() || !newPincode.trim()) {
      showToast('Please fill all address fields');
      return;
    }

    const newId = `addr-${Date.now()}`;
    const newAddr = {
      id: newId,
      type: newAddressType,
      line1: newAddressLine,
      city: newCity,
      state: 'Telangana',
      pincode: newPincode,
      isDefault: false,
    };

    setUserAddresses((prev) => [...prev, newAddr]);
    setSelectedAddressId(newId);
    setIsAddAddressOpen(false);
    setNewAddressLine('');
    setNewCity('');
    setNewPincode('');
    showToast('Address added successfully!');
  };

  const handlePayment = async () => {
    setIsProcessingPayment(true);
    const selectedAddress = userAddresses.find((a) => a.id === selectedAddressId) || userAddresses[0];
    
    const saved = await placeOrder({
      customerName: 'Sri Latha',
      customerEmail: 'srilatha@email.com',
      customerPhone: '+91 98765 43210',
      deliveryAddress: selectedAddress,
      paymentMethod: selectedPaymentMethod.toUpperCase(),
    });

    setIsProcessingPayment(false);
    if (saved) {
      setConfirmedOrderId(saved.id);
      setIsOrderPlaced(true);
    }
  };

  if (isOrderPlaced) {
    return (
      <div className="pb-24 pt-12 max-w-lg mx-auto px-4 text-center space-y-5 animate-in zoom-in-95 duration-300">
        <div className="w-20 h-20 rounded-full bg-burgundy/10 text-burgundy mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-burgundy" />
        </div>
        <div>
          <span className="text-xs font-bold text-golden uppercase tracking-widest">
            Order Confirmed #{confirmedOrderId || 'SMOL-8842'}
          </span>
          <h2 className="font-serif text-3xl font-bold text-stone-charcoal mt-1">
            Thank you, Sri Latha!
          </h2>
          <p className="text-xs sm:text-sm text-rustic mt-2 max-w-sm mx-auto">
            Your jewellery order has been placed successfully and is being handcrafted with love.
          </p>
        </div>

        <div className="p-5 bg-white rounded-3xl border border-warm-cream/80 text-left space-y-3 shadow-soft">
          <div className="flex justify-between text-xs text-rustic">
            <span>Estimated Delivery:</span>
            <span className="font-semibold text-stone-charcoal">3 - 5 Business Days</span>
          </div>
          <div className="flex justify-between text-xs text-rustic">
            <span>Payment Method:</span>
            <span className="font-semibold text-stone-charcoal uppercase">{selectedPaymentMethod}</span>
          </div>
          <div className="flex justify-between text-xs text-rustic border-t border-warm-cream/60 pt-2 font-bold text-stone-charcoal">
            <span>Amount Paid:</span>
            <span>₹{cartCalculations.total.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <button
          onClick={() => setCurrentView('home')}
          className="w-full py-3.5 rounded-full bg-burgundy hover:bg-burgundy-hover text-white font-semibold text-sm shadow-md transition"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="pb-28 md:pb-16 max-w-3xl mx-auto px-4 sm:px-6 pt-3 space-y-6">
      {/* 3-Step Checkout Progression Bar (Matches Image 1) */}
      <div className="bg-white/80 rounded-2xl p-3 sm:p-4 border border-warm-cream/80 shadow-soft">
        <div className="flex items-center justify-between max-w-sm mx-auto">
          {/* Step 1: Bag (Completed) */}
          <button
            onClick={() => setCurrentView('cart')}
            className="flex flex-col items-center hover:opacity-80 transition"
          >
            <div className="w-6 h-6 rounded-full bg-burgundy text-white text-xs font-bold flex items-center justify-center">
              ✓
            </div>
            <span className="text-[11px] text-stone-charcoal mt-1 font-medium">Your Bag</span>
          </button>

          <div className="flex-1 h-0.5 bg-burgundy mx-2 mb-4" />

          {/* Step 2: Address (Active) */}
          <div className="flex flex-col items-center">
            <div className="w-6 h-6 rounded-full bg-burgundy text-white text-xs font-bold flex items-center justify-center ring-4 ring-burgundy/20">
              2
            </div>
            <span className="text-[11px] font-bold text-burgundy mt-1">Address</span>
          </div>

          <div className="flex-1 h-0.5 bg-warm-cream mx-2 mb-4" />

          {/* Step 3: Payment */}
          <div className="flex flex-col items-center">
            <div className="w-6 h-6 rounded-full bg-butter border border-warm-cream text-rustic text-xs font-semibold flex items-center justify-center">
              3
            </div>
            <span className="text-[11px] text-rustic mt-1">Payment</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-charcoal">
          Delivery Address
        </h1>
        <button
          onClick={() => setIsAddAddressOpen(true)}
          className="text-xs font-semibold text-burgundy hover:underline flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New</span>
        </button>
      </div>

      {/* Saved Addresses List (Matches Image 1) */}
      <div className="space-y-3">
        {userAddresses.map((addr) => {
          const isSelected = selectedAddressId === addr.id;
          const Icon = addr.type === 'Work' ? Briefcase : Home;

          return (
            <div
              key={addr.id}
              onClick={() => setSelectedAddressId(addr.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                isSelected
                  ? 'bg-white border-burgundy shadow-md ring-1 ring-burgundy/30'
                  : 'bg-white/80 border-warm-cream hover:bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Radio Circle */}
                <div className="pt-0.5">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      isSelected ? 'border-burgundy' : 'border-warm-cream'
                    }`}
                  >
                    {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-burgundy" />}
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-burgundy" />
                    <span className="text-sm font-bold text-stone-charcoal">{addr.type}</span>
                  </div>
                  <p className="text-xs text-rustic leading-relaxed">
                    {addr.line1}, {addr.city} - {addr.pincode}, {addr.state}
                  </p>
                </div>
              </div>

              {/* Edit Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  showToast('Edit mode opened');
                }}
                className="text-xs font-semibold text-stone-charcoal hover:text-burgundy underline shrink-0 pt-0.5"
              >
                Edit
              </button>
            </div>
          );
        })}

        {/* Add New Address Card Button */}
        <button
          onClick={() => setIsAddAddressOpen(true)}
          className="w-full p-4 rounded-2xl border border-dashed border-rustic/40 bg-butter/30 hover:bg-butter/60 transition flex items-center justify-center gap-2 text-xs font-bold text-stone-charcoal"
        >
          <Plus className="w-4 h-4 text-burgundy" />
          <span>+ Add New Address</span>
        </button>
      </div>

      {/* Payment Method Selector */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-warm-cream/80 shadow-soft space-y-4">
        <h2 className="font-serif text-lg font-bold text-stone-charcoal">Select Payment Option</h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { id: 'upi', label: 'UPI / GPay' },
            { id: 'card', label: 'Credit / Debit Card' },
            { id: 'netbanking', label: 'Net Banking' },
            { id: 'cod', label: 'Cash on Delivery' },
          ].map((method) => (
            <button
              key={method.id}
              onClick={() => setSelectedPaymentMethod(method.id)}
              className={`p-3 rounded-2xl text-xs font-semibold text-center border transition ${
                selectedPaymentMethod === method.id
                  ? 'border-burgundy bg-burgundy/5 text-burgundy'
                  : 'border-warm-cream bg-white text-stone-charcoal hover:bg-butter/40'
              }`}
            >
              {method.label}
            </button>
          ))}
        </div>

        {/* Order Price Brief */}
        <div className="pt-3 border-t border-warm-cream/60 flex items-center justify-between text-xs">
          <span className="text-rustic">Total Payable ({cart.length} items):</span>
          <span className="font-serif text-lg font-bold text-stone-charcoal">
            ₹{cartCalculations.total.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Desktop CTA */}
        <button
          onClick={handlePayment}
          disabled={isProcessingPayment}
          className="w-full py-3.5 px-6 rounded-full bg-burgundy hover:bg-burgundy-hover text-white font-semibold text-sm shadow-md transition flex items-center justify-center gap-2"
        >
          {isProcessingPayment ? (
            <span>Securing Payment...</span>
          ) : (
            <>
              <span>Continue to Payment</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Mobile Sticky CTA */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-warm-cream p-3 px-4 shadow-floating">
        <div className="max-w-md mx-auto">
          <button
            onClick={handlePayment}
            disabled={isProcessingPayment}
            className="w-full py-3 px-6 rounded-full bg-burgundy hover:bg-burgundy-hover text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-2"
          >
            {isProcessingPayment ? (
              <span>Securing Payment...</span>
            ) : (
              <>
                <span>Continue to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Add Address Modal */}
      {isAddAddressOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-porcelain rounded-3xl p-5 sm:p-6 shadow-2xl border border-warm-cream space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-warm-cream">
              <h3 className="font-serif text-lg font-bold text-stone-charcoal">Add New Address</h3>
              <button
                onClick={() => setIsAddAddressOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-rustic hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddNewAddress} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-rustic block mb-1">Address Type</label>
                <div className="flex gap-2">
                  {['Home', 'Work', 'Other'].map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setNewAddressType(type)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold border ${
                        newAddressType === type
                          ? 'border-burgundy bg-burgundy/10 text-burgundy'
                          : 'border-warm-cream bg-white text-stone-charcoal'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-rustic block mb-1">House / Flat / Street</label>
                <input
                  type="text"
                  required
                  value={newAddressLine}
                  onChange={(e) => setNewAddressLine(e.target.value)}
                  placeholder="e.g. Flat 302, Royal Palms"
                  className="w-full bg-white border border-warm-cream rounded-xl p-2.5 text-xs text-stone-charcoal outline-none focus:border-burgundy"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-rustic block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="e.g. Hyderabad"
                    className="w-full bg-white border border-warm-cream rounded-xl p-2.5 text-xs text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-rustic block mb-1">Pincode</label>
                  <input
                    type="text"
                    required
                    value={newPincode}
                    onChange={(e) => setNewPincode(e.target.value)}
                    placeholder="e.g. 500081"
                    className="w-full bg-white border border-warm-cream rounded-xl p-2.5 text-xs text-stone-charcoal outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddAddressOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-warm-cream text-xs font-semibold text-rustic hover:bg-butter"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-burgundy text-white text-xs font-semibold hover:bg-burgundy-hover shadow-sm"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
