import React from 'react';
import { X, Ruler, CheckCircle } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 relative border border-rose-100 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4 text-rose-800">
          <Ruler className="w-5 h-5" />
          <h2 className="text-lg font-bold">Women's Apparel Size Guide</h2>
        </div>

        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          Please refer to the chart below to select your ideal fit. For custom tailoring, choose our Unstitched collection.
        </p>

        {/* Ready-made Size Chart */}
        <div className="space-y-4 text-xs">
          <h3 className="font-bold text-slate-900 uppercase border-b pb-1 text-xs">
            1. Readymade Three-Piece & Kurti Measurements
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-rose-50 text-rose-900 font-bold">
                  <th className="p-2 border border-slate-200">Size</th>
                  <th className="p-2 border border-slate-200">Bust / Chest</th>
                  <th className="p-2 border border-slate-200">Kameez Length</th>
                  <th className="p-2 border border-slate-200">Salwar Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                <tr>
                  <td className="p-2 border border-slate-200 font-bold">Medium (M)</td>
                  <td className="p-2 border border-slate-200">38 inches</td>
                  <td className="p-2 border border-slate-200">44-46 inches</td>
                  <td className="p-2 border border-slate-200">38 inches</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-bold">Large (L)</td>
                  <td className="p-2 border border-slate-200">40 inches</td>
                  <td className="p-2 border border-slate-200">45-47 inches</td>
                  <td className="p-2 border border-slate-200">39 inches</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-bold">Extra Large (XL)</td>
                  <td className="p-2 border border-slate-200">42 inches</td>
                  <td className="p-2 border border-slate-200">46-48 inches</td>
                  <td className="p-2 border border-slate-200">40 inches</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-bold">Double XL (XXL)</td>
                  <td className="p-2 border border-slate-200">44 inches</td>
                  <td className="p-2 border border-slate-200">46-48 inches</td>
                  <td className="p-2 border border-slate-200">40 inches</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1 text-slate-600 text-[11px]">
            <p className="flex items-center gap-1 font-bold text-slate-800">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Unstitched Three-Piece Suits:
            </p>
            <p>Unstitched suits contain generous fabric (Kameez 2.5 yds, Salwar 2.5 yds, Dupatta 2.5 yds) suitable for custom tailoring to any body size.</p>
          </div>
        </div>

        <div className="mt-6 pt-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-colors"
          >
            Got it
          </button>
        </div>

      </div>
    </div>
  );
};
