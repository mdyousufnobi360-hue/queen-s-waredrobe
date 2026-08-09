import React, { useRef } from 'react';
import { 
  X, 
  Printer, 
  CheckCircle2, 
  Crown, 
  Send
} from 'lucide-react';
import { Order } from '../types';

interface OrderVoucherModalProps {
  order: Order | null;
  onClose: () => void;
  onOpenTelegramSettings?: () => void;
}

export const OrderVoucherModal: React.FC<OrderVoucherModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  const voucherRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in print:p-0 print:bg-white overflow-y-auto">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden relative flex flex-col max-h-[92vh] border border-rose-100 my-auto mx-auto print:max-w-none print:shadow-none print:rounded-none">
        
        {/* Header bar (hidden in print) */}
        <div className="p-3 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Order Placed Successfully!</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-800 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Voucher Invoice Printable Canvas */}
        <div ref={voucherRef} className="p-6 overflow-y-auto space-y-4 bg-white text-slate-800 text-xs font-sans">
          
          {/* Shop Brand Header */}
          <div className="text-center pb-4 border-b-2 border-dashed border-rose-200">
            <div className="flex justify-center mb-1">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-rose-600 to-amber-500 p-0.5 shadow-sm">
                <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center text-amber-300">
                  <Crown className="w-5 h-5" />
                </div>
              </div>
            </div>
            <h2 className="font-serif text-2xl font-black text-slate-900 tracking-wider uppercase">
              QUEEN'S <span className="text-rose-600 font-serif">WARDROBE</span>
            </h2>
            <p className="text-[10px] text-rose-800 font-bold uppercase tracking-widest">
              OFFICIAL ORDER INVOICE
            </p>
            <p className="text-[10px] text-slate-500 mt-1">
              Hotline: +880 1800-000000 | Website: queenswardrobe.com
            </p>
          </div>

          {/* Invoice Meta */}
          <div className="grid grid-cols-2 gap-2 bg-rose-50/50 p-2.5 rounded-xl border border-rose-100 text-[11px]">
            <div>
              <span className="text-slate-500">Invoice ID:</span>
              <p className="font-mono font-bold text-slate-900">{order.id}</p>
            </div>
            <div className="text-right">
              <span className="text-slate-500">Date:</span>
              <p className="font-bold text-slate-800">{order.timestamp}</p>
            </div>
          </div>

          {/* Customer Details */}
          <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px]">
            <p><strong className="text-slate-900">Customer Name:</strong> {order.customerName}</p>
            <p><strong className="text-slate-900">Mobile:</strong> {order.customerPhone} {order.customerAltPhone ? `(${order.customerAltPhone})` : ''}</p>
            <p><strong className="text-slate-900">District / Thana:</strong> {order.district}, {order.thana}</p>
            <p><strong className="text-slate-900">Full Address:</strong> {order.address}</p>
          </div>

          {/* Order Items Table */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider border-b pb-1">
              Order Item Details
            </h4>

            <div className="space-y-2">
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between items-start text-[11px] pb-1.5 border-b border-slate-100">
                  <div>
                    <p className="font-bold text-slate-800">{item.product.name}</p>
                    <p className="text-[10px] text-slate-500">
                      Size: <span className="font-bold text-rose-700">{item.selectedSize}</span> | ৳{item.product.price} x {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900">
                    ৳{(item.product.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Ledger Calculation */}
          <div className="bg-rose-50/80 p-3 rounded-xl border border-rose-100 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold">৳{order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Charge:</span>
              <span className="font-semibold">৳{order.deliveryCharge.toLocaleString()}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount:</span>
                <span>- ৳{order.discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1.5 border-t border-rose-200">
              <span>Total Payable:</span>
              <span className="text-rose-700 font-sans">৳{order.totalPrice.toLocaleString()}</span>
            </div>
            <div className="pt-1 text-[10px] text-slate-600">
              Payment Method: <span className="font-bold text-slate-800 uppercase">{order.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : order.paymentMethod}</span>
            </div>
          </div>

          {/* Footer Note */}
          <div className="text-center pt-2 text-[10px] text-slate-500">
            <p className="font-bold text-rose-800">✨ Thank you for shopping with Nayana Couture!</p>
            <p>Please verify your package upon delivery. Contact us within 3 days for any assistance.</p>
          </div>

        </div>

        {/* Action Buttons Bar (Hidden when printing) */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3 print:hidden">
          
          {/* Automatic Telegram Alert Banner */}
          <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl flex items-center justify-between text-xs font-semibold text-sky-900 shadow-2xs">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-sky-600 shrink-0" />
              <span>⚡ অর্ডার কনফার্ম হতেই অটোমেটিক টেলিগ্রাম SMS চলে গেছে!</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handlePrint}
              className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice</span>
            </button>

            <button
              onClick={onClose}
              className="py-2.5 px-3 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Close</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
