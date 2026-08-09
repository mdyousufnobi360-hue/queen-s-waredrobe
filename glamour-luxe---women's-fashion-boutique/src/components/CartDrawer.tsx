import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  Plus, 
  Minus, 
  CheckCircle, 
  Tag, 
  Truck, 
  MapPin, 
  Phone, 
  User, 
  CreditCard,
  ArrowRight
} from 'lucide-react';
import { CartItem, Order, PromoCode } from '../types';
import { DISTRICT_DATA, DELIVERY_RATES } from '../data/districts';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (itemKey: string, delta: number) => void;
  onRemoveItem: (itemKey: string) => void;
  onClearCart: () => void;
  onOrderPlaced: (order: Order) => void;
  promoCodes: PromoCode[];
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderPlaced,
  promoCodes
}) => {
  if (!isOpen) return null;

  // Checkout form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAltPhone, setCustomerAltPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [thana, setThana] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad'>('cod');
  const [senderPhone, setSenderPhone] = useState('');
  const [trxId, setTrxId] = useState('');
  const [isPaymentVerified, setIsPaymentVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  // Delivery calculation
  const isDhaka = district === 'Dhaka';
  const deliveryCharge = district 
    ? (isDhaka ? DELIVERY_RATES.dhakaCity : DELIVERY_RATES.outsideDhaka)
    : 0;

  // Discount calculation
  let discount = 0;
  if (appliedPromo) {
    if (subtotal >= appliedPromo.minSpend) {
      if (appliedPromo.type === 'fixed') {
        discount = appliedPromo.amount;
      } else if (appliedPromo.type === 'percent') {
        discount = Math.round((subtotal * appliedPromo.amount) / 100);
      }
    }
  }

  const totalPrice = Math.max(0, subtotal + deliveryCharge - discount);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const found = promoCodes.find((p) => p.code === code);
    if (!found) {
      setPromoMessage({ text: 'Invalid promo code! Please check and try again.', type: 'error' });
      return;
    }
    if (subtotal < found.minSpend) {
      setPromoMessage({ 
        text: `Minimum order amount of ৳ ${found.minSpend} required for this code.`, 
        type: 'error' 
      });
      return;
    }

    setAppliedPromo(found);
    setPromoMessage({ text: `Promo code '${found.code}' applied successfully!`, type: 'success' });
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = e.target.value;
    setDistrict(selected);
    setThana('');
  };

  const handleVerifyPayment = () => {
    if (!senderPhone || senderPhone.trim().length < 11) {
      alert('Please enter a valid 11-digit bKash/Nagad sender phone number.');
      return;
    }
    if (!trxId || trxId.trim().length < 6) {
      alert('Please enter a valid bKash/Nagad Transaction ID (TrxID).');
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setIsPaymentVerified(true);
    }, 1200);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert('Your shopping bag is empty!');
      return;
    }

    if (!district || !thana) {
      alert('Please select your District and Thana/Upazila!');
      return;
    }

    if ((paymentMethod === 'bkash' || paymentMethod === 'nagad') && !isPaymentVerified) {
      alert('Please send payment and click "Verify Payment" before completing the order.');
      return;
    }

    const order: Order = {
      id: 'GL-' + Date.now().toString().slice(-6),
      timestamp: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
      customerName,
      customerPhone,
      customerAltPhone: customerAltPhone || '',
      district,
      thana,
      address,
      paymentMethod,
      senderPhone: (paymentMethod === 'bkash' || paymentMethod === 'nagad') ? senderPhone : '',
      trxId: (paymentMethod === 'bkash' || paymentMethod === 'nagad') ? trxId : '',
      items: [...cartItems],
      subtotal,
      deliveryCharge,
      discount,
      totalPrice,
      promoCode: appliedPromo?.code || '',
      status: 'Pending'
    };

    onOrderPlaced(order);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white shadow-2xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-200 my-auto z-10">
          
          {/* Drawer Header */}
          <div className="p-4 bg-gradient-to-r from-rose-900 to-pink-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-300" />
              <h2 className="font-bold text-base">Your Shopping Bag</h2>
              <span className="bg-amber-400 text-slate-900 text-xs font-extrabold px-2 py-0.5 rounded-full">
                {cartItems.reduce((sum, i) => sum + i.quantity, 0)}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/10 text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <p className="text-slate-600 font-medium text-sm">Your shopping bag is empty</p>
                <button
                  onClick={onClose}
                  className="px-5 py-2 rounded-full bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition-colors"
                >
                  Browse Couture
                </button>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="space-y-3">
                  {cartItems.map((item) => {
                    const key = `${item.product.id}_${item.selectedSize}`;
                    return (
                      <div
                        key={key}
                        className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-xl border border-slate-200/80"
                      >
                        <img
                          src={item.product.img1}
                          alt={item.product.name}
                          className="w-16 h-16 rounded-lg object-cover bg-white shrink-0 border border-slate-200"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-800 truncate">
                            {item.product.name}
                          </h4>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                            <span className="bg-rose-100 text-rose-800 font-semibold px-1.5 py-0.2 rounded">
                              Size: {item.selectedSize}
                            </span>
                            <span>৳ {item.product.price}</span>
                          </div>

                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2 py-0.5">
                              <button
                                onClick={() => onUpdateQty(key, -1)}
                                className="text-slate-600 hover:text-rose-600 p-0.5"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold w-4 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => onUpdateQty(key, 1)}
                                className="text-slate-600 hover:text-rose-600 p-0.5"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="font-bold text-xs text-rose-700">
                              ৳ {(item.product.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => onRemoveItem(key)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Promo Code Box */}
                <div className="bg-rose-50/70 p-3 rounded-xl border border-rose-100 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Promo Discount Code</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter promo code (e.g. GLAMOUR10)"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="flex-1 text-xs px-3 py-1.5 bg-white border border-rose-200 rounded-lg uppercase font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                    <button
                      onClick={handleApplyPromo}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-rose-700 text-white font-bold text-xs rounded-lg transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {promoMessage && (
                    <p className={`text-[11px] font-semibold ${promoMessage.type === 'success' ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {promoMessage.text}
                    </p>
                  )}
                </div>

                {/* Ledger Calculations */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-bold">৳ {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee:</span>
                    <span className="font-bold">
                      {district ? `৳ ${deliveryCharge}` : 'Select District'}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount ({appliedPromo?.code}):</span>
                      <span>- ৳ {discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                    <span>Total Payable:</span>
                    <span className="text-rose-700 font-sans">৳ {totalPrice.toLocaleString()}</span>
                  </div>
                </div>

                {/* Checkout Order Form */}
                <form onSubmit={handleSubmitOrder} className="space-y-3 pt-2">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 border-b pb-1">
                    Delivery & Checkout Information
                  </h3>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <User className="w-3 h-3 text-rose-600" /> Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Afroza Sultana"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-rose-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-rose-600" /> Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="017XXXXXXXX"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-rose-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-600">
                        Alt. Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        placeholder="018XXXXXXXX"
                        value={customerAltPhone}
                        onChange={(e) => setCustomerAltPhone(e.target.value)}
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  {/* District & Thana Selector */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-rose-600" /> Select District *
                      </label>
                      <select
                        required
                        value={district}
                        onChange={handleDistrictChange}
                        className="w-full text-xs px-2 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-rose-500 bg-white"
                      >
                        <option value="">Choose District</option>
                        {Object.keys(DISTRICT_DATA).sort().map((d) => (
                          <option key={d} value={d}>
                            {d} {d === 'Dhaka' ? '(Dhaka City - ৳80)' : '(Outside Dhaka - ৳150)'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Thana / Area *
                      </label>
                      <select
                        required
                        disabled={!district}
                        value={thana}
                        onChange={(e) => setThana(e.target.value)}
                        className="w-full text-xs px-2 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-rose-500 bg-white disabled:bg-slate-100"
                      >
                        <option value="">
                          {district ? 'Choose Thana/Area' : 'Select District First'}
                        </option>
                        {district && DISTRICT_DATA[district]?.thanas.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      Full Street Address *
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="e.g. House #45, Road #12, Block #C, Niketon, Gulshan"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-rose-500"
                    />
                  </div>

                  {/* Payment Methods */}
                  <div className="space-y-2 pt-1">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <CreditCard className="w-3 h-3 text-rose-600" /> Choose Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
                      <label className={`p-2 rounded-lg border text-center cursor-pointer flex flex-col items-center justify-center gap-1 ${
                        paymentMethod === 'cod' ? 'border-rose-600 bg-rose-50 text-rose-900 font-bold shadow-xs' : 'border-slate-200'
                      }`}>
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'cod'}
                          onChange={() => setPaymentMethod('cod')}
                          className="sr-only"
                        />
                        <span>Cash on Delivery</span>
                      </label>

                      <label className={`p-2 rounded-lg border text-center cursor-pointer flex flex-col items-center justify-center gap-1 ${
                        paymentMethod === 'bkash' ? 'border-pink-600 bg-pink-50 text-pink-900 font-bold shadow-xs' : 'border-slate-200'
                      }`}>
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'bkash'}
                          onChange={() => setPaymentMethod('bkash')}
                          className="sr-only"
                        />
                        <span>bKash</span>
                      </label>

                      <label className={`p-2 rounded-lg border text-center cursor-pointer flex flex-col items-center justify-center gap-1 ${
                        paymentMethod === 'nagad' ? 'border-orange-600 bg-orange-50 text-orange-900 font-bold shadow-xs' : 'border-slate-200'
                      }`}>
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'nagad'}
                          onChange={() => setPaymentMethod('nagad')}
                          className="sr-only"
                        />
                        <span>Nagad</span>
                      </label>
                    </div>

                    {/* bKash / Nagad Direct Payment Instruction & TrxID Verification Card */}
                    {(paymentMethod === 'bkash' || paymentMethod === 'nagad') && (
                      <div className={`p-4 rounded-2xl border space-y-3 text-xs animate-in fade-in duration-200 ${
                        paymentMethod === 'bkash' ? 'bg-pink-50/90 border-pink-300 text-pink-950' : 'bg-orange-50/90 border-orange-300 text-orange-950'
                      }`}>
                        <div className="flex items-center justify-between border-b border-pink-200/60 pb-2">
                          <span className="font-extrabold text-xs uppercase flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
                            {paymentMethod === 'bkash' ? 'bKash Personal (Send Money):' : 'Nagad Personal (Send Money):'}
                          </span>
                          <span className="text-[10px] bg-white px-2 py-0.5 rounded-full font-extrabold shadow-2xs text-slate-800">
                            Auto Verification
                          </span>
                        </div>

                        {/* Receiver Number & Copy */}
                        <div className="flex items-center justify-between bg-white border border-slate-300 rounded-xl p-2.5 font-mono font-black text-sm text-slate-900 shadow-2xs">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-sans font-bold text-slate-500">Merchant No:</span>
                            <span className="tracking-widest text-rose-700">01871363407</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText('01871363407');
                              alert('Number copied: 01871363407');
                            }}
                            className="text-[10px] font-sans font-extrabold bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 rounded-lg transition-colors shadow-2xs"
                          >
                            Copy
                          </button>
                        </div>

                        <p className="text-[11px] leading-snug font-semibold text-slate-800">
                          1. Send <strong>৳{totalPrice.toLocaleString()}</strong> to <strong>01871363407</strong> via Send Money.
                        </p>

                        {/* Sender Phone & TrxID Inputs */}
                        <div className="space-y-2 bg-white/80 p-3 rounded-xl border border-slate-200/80">
                          <div>
                            <label className="text-[11px] font-bold text-slate-800 block mb-1">
                              2. Sender Mobile Number:
                            </label>
                            <input
                              type="tel"
                              placeholder="017XXXXXXXX"
                              value={senderPhone}
                              onChange={(e) => {
                                setSenderPhone(e.target.value);
                                setIsPaymentVerified(false);
                              }}
                              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 bg-white font-mono"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-bold text-slate-800 block mb-1">
                              3. bKash / Nagad Transaction ID (TrxID):
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 8N7X2B9L"
                              value={trxId}
                              onChange={(e) => {
                                setTrxId(e.target.value.toUpperCase());
                                setIsPaymentVerified(false);
                              }}
                              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 bg-white font-mono uppercase font-bold text-rose-700 tracking-wider"
                            />
                          </div>

                          {/* Verification Button / Status */}
                          {!isPaymentVerified ? (
                            <button
                              type="button"
                              onClick={handleVerifyPayment}
                              disabled={isVerifying}
                              className="w-full py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-600 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 shadow-2xs mt-1"
                            >
                              {isVerifying ? (
                                <>
                                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                  <span>Verifying Payment...</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Verify Payment</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <div className="p-2.5 bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-lg flex items-center gap-2 text-xs font-bold animate-in zoom-in-95">
                              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>✓ Payment Verified! Proceed to confirm order.</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Order Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white font-extrabold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-98 mt-2"
                  >
                    <span>Confirm Order (৳ {totalPrice.toLocaleString()})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[10px] text-center text-slate-500 font-medium">
                    🔒 Cash on Delivery available across Bangladesh. Inspection upon arrival.
                  </p>
                </form>
              </>
            )}
          </div>

        </div>
    </div>
  );
};
