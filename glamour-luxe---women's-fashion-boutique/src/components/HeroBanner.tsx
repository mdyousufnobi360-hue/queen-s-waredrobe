import React from 'react';
import { Truck, ShieldCheck, RefreshCw, Sparkles } from 'lucide-react';
import { ProductCategory } from '../types';

interface HeroBannerProps {
  onSelectCategory: (cat: ProductCategory) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onSelectCategory }) => {
  return (
    <div className="bg-slate-900 text-slate-100 py-3 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        
        {/* Quick Trust Badges Strip */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-slate-300 font-medium">
          <span className="flex items-center gap-1.5 text-rose-400 font-bold">
            <Truck className="w-4 h-4 text-emerald-400" /> ক্যাশ অন ডেলিভারি
          </span>
          <span className="hidden md:flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-400" /> ১০০% অরিজিনাল কোয়ালিটি
          </span>
          <span className="hidden sm:flex items-center gap-1.5">
            <RefreshCw className="w-4 h-4 text-rose-400" /> ৩ দিনে এক্সচেঞ্জ সুবিধা
          </span>
        </div>

        {/* Category Quick Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5 scrollbar-none">
          <button
            onClick={() => onSelectCategory('all')}
            className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-bold text-[11px] hover:bg-rose-700 whitespace-nowrap transition-colors"
          >
            সকল কালেকশন
          </button>
          <button
            onClick={() => onSelectCategory('three_piece')}
            className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold whitespace-nowrap transition-colors"
          >
            থ্রি-পিস
          </button>
          <button
            onClick={() => onSelectCategory('saree')}
            className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold whitespace-nowrap transition-colors"
          >
            শাড়ি
          </button>
          <button
            onClick={() => onSelectCategory('jewelry')}
            className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[11px] font-bold whitespace-nowrap flex items-center gap-1 hover:bg-amber-500/30 transition-colors"
          >
            <Sparkles className="w-3 h-3" /> জুয়েলারি
          </button>
        </div>

      </div>
    </div>
  );
};
