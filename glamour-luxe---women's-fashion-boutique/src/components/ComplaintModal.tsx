import React, { useState } from 'react';
import { X, MessageSquare, Send, CheckCircle2, AlertCircle, Phone, User, FileText, Loader2 } from 'lucide-react';
import { sendComplaintToTelegram } from '../services/telegramService';
import { saveComplaintToFirestore } from '../services/firebase';

interface ComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ComplaintModal: React.FC<ComplaintModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [orderId, setOrderId] = useState('');
  const [issueDescription, setIssueDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !mobileNumber.trim() || !issueDescription.trim()) {
      setErrorMessage('অনুগ্রহ করে নাম, মোবাইল নম্বর এবং আপনার সমস্যাটি লিখুন।');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      saveComplaintToFirestore({
        customerName: customerName.trim(),
        mobileNumber: mobileNumber.trim(),
        orderId: orderId.trim(),
        issueDescription: issueDescription.trim(),
      });

      const res = await sendComplaintToTelegram({
        customerName: customerName.trim(),
        mobileNumber: mobileNumber.trim(),
        orderId: orderId.trim(),
        issueDescription: issueDescription.trim(),
      });

      if (res.success) {
        setSuccess(true);
        setCustomerName('');
        setMobileNumber('');
        setOrderId('');
        setIssueDescription('');
      } else {
        setErrorMessage(res.error || 'অভিযোগ পাঠাতে ব্যর্থ হয়েছে। পুনরায় চেষ্টা করুন।');
      }
    } catch (err: any) {
      setErrorMessage('একটি সমস্যা দেখা দিয়েছে। ইন্টারনেট কানেকশন চেক করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setSuccess(false);
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-rose-100 relative space-y-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shadow-2xs font-bold">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">কাস্টমার কমপ্লেন / মেসেজ box</h3>
              <p className="text-[11px] text-slate-500 font-medium">সরাসরি অ্যাডমিনের টেলিগ্রামে বার্তা পাঠান</p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success View */}
        {success ? (
          <div className="py-6 text-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-900 text-lg">অভিযোগ জমা হয়েছে!</h4>
              <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                আপনার বার্তাটি সরাসরি আমাদের টেলিগ্রামে চলে গেছে। খুব শীঘ্রই আমাদের প্রতিনিধি আপনার নাম্বারে যোগাযোগ করবে।
              </p>
            </div>
            <button
              onClick={handleResetAndClose}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-2xl shadow-md transition-all active:scale-95"
            >
              ঠিক আছে
            </button>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="space-y-3.5">
            
            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-rose-800 text-xs font-bold">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                <User className="w-3.5 h-3.5 text-rose-600" />
                <span>আপনার নাম (Name) *</span>
              </label>
              <input
                type="text"
                required
                placeholder="যেমন: মোঃ রফিক"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all text-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5 text-rose-600" />
                <span>মোবাইল নম্বর (Mobile Number) *</span>
              </label>
              <input
                type="tel"
                required
                placeholder="যেমন: 01800000000"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all text-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                <FileText className="w-3.5 h-3.5 text-rose-600" />
                <span>অর্ডার আইডি (Order ID - অপশনাল)</span>
              </label>
              <input
                type="text"
                placeholder="যেমন: QW-84920"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all text-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                <MessageSquare className="w-3.5 h-3.5 text-rose-600" />
                <span>আপনার সমস্যা / অভিযোগের বিবরণ (Details) *</span>
              </label>
              <textarea
                rows={3}
                required
                placeholder="আপনার কি সমস্যা বা মতামত তা বিস্তারিতভাবে লিখুন..."
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all text-slate-900 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-extrabold text-xs rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 active:scale-98"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>টেলিগ্রামে পাঠানো হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>অভিযোগ জমা দিন (Send to Telegram)</span>
                </>
              )}
            </button>

            <p className="text-[10px] text-center text-slate-400 font-medium pt-1">
              🔒 আপনার তথ্য সম্পূর্ণ নিরাপদ থাকবে।
            </p>

          </form>
        )}

      </div>
    </div>
  );
};
