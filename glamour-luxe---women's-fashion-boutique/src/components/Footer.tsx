import React from 'react';
import { 
  Crown, 
  PhoneCall, 
  MapPin, 
  Mail, 
  Clock, 
  ShieldCheck, 
  Truck, 
  Heart,
  Facebook,
  Instagram,
  MessageSquare
} from 'lucide-react';
import { ProductCategory } from '../types';

interface FooterProps {
  onSelectCategory: (cat: ProductCategory) => void;
  onOpenSizeGuide: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, onOpenSizeGuide }) => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-12 pb-6 border-t border-rose-900/40 mt-16">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800 text-xs">
        
        {/* Brand Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 p-0.5 shadow-md">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-amber-300">
                <Crown className="w-5 h-5" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-black text-2xl text-white tracking-wider leading-none">
                QUEEN'S <span className="text-rose-500 font-serif">WARDROBE</span>
              </span>
              <span className="text-[10px] font-black tracking-widest text-amber-400 uppercase mt-0.5">
                LUXURY ETHNIC FASHION
              </span>
            </div>
          </div>

          <p className="text-slate-400 text-xs leading-relaxed">
            Bangladesh's premier online destination for authentic three-piece suits, Jamdani sarees, designer kurtis, gowns, and abayas. Fast express home delivery nationwide.
          </p>

          <div className="flex items-center gap-3 pt-1">
            <a href="#" className="w-8 h-8 rounded-full bg-slate-800 hover:bg-rose-600 text-white flex items-center justify-center transition-colors">
              <Facebook className="w-4 h-4" />
            </a>
            <a href="#" className="w-8 h-8 rounded-full bg-slate-800 hover:bg-rose-600 text-white flex items-center justify-center transition-colors">
              <Instagram className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Quick Collections Links */}
        <div className="space-y-3">
          <h4 className="font-bold text-white text-sm uppercase tracking-wider">Couture Collections</h4>
          <ul className="space-y-2 text-slate-400">
            <li>
              <button onClick={() => onSelectCategory('three_piece')} className="hover:text-rose-400 transition-colors">
                • Three-Piece Collection
              </button>
            </li>
            <li>
              <button onClick={() => onSelectCategory('saree')} className="hover:text-rose-400 transition-colors">
                • Jamdani & Katan Sarees
              </button>
            </li>
            <li>
              <button onClick={() => onSelectCategory('kurti')} className="hover:text-rose-400 transition-colors">
                • Designer Kurtis & Tunics
              </button>
            </li>
            <li>
              <button onClick={() => onSelectCategory('lehenga_gown')} className="hover:text-rose-400 transition-colors">
                • Lehengas & Party Gowns
              </button>
            </li>
            <li>
              <button onClick={() => onSelectCategory('hijab_abaya')} className="hover:text-rose-400 transition-colors">
                • Dubai Abayas & Hijabs
              </button>
            </li>
            <li>
              <button onClick={() => onSelectCategory('jewelry')} className="hover:text-amber-400 font-bold transition-colors">
                • Exclusive Jewelry
              </button>
            </li>
          </ul>
        </div>

        {/* Store Policies & Support */}
        <div className="space-y-3">
          <h4 className="font-bold text-white text-sm uppercase tracking-wider">Help & Policies</h4>
          <ul className="space-y-2 text-slate-400">
            <li>
              <button onClick={onOpenSizeGuide} className="hover:text-rose-400 transition-colors">
                • Apparel Size Guide
              </button>
            </li>
            <li>
              <span className="hover:text-rose-400 transition-colors cursor-pointer">
                • 3-Day Easy Exchange Policy
              </span>
            </li>
            <li>
              <span className="hover:text-rose-400 transition-colors cursor-pointer">
                • Cash on Delivery Terms
              </span>
            </li>
            <li>
              <span className="hover:text-rose-400 transition-colors cursor-pointer">
                • Privacy & Store Terms
              </span>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-3">
          <h4 className="font-bold text-white text-sm uppercase tracking-wider">Guaranteed Services</h4>
          <div className="space-y-2 text-slate-400">
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
              <span>Express Home Delivery Across Bangladesh</span>
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>100% Authentic Premium Fabric</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Customer Support: 10 AM - 10 PM</span>
            </p>
          </div>
        </div>

      </div>

      {/* Bottom Copyright */}
      <div className="max-w-7xl mx-auto px-4 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
        <p>© 2026 Queen's Wardrobe Boutique & Couture. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <ShieldCheck className="w-3.5 h-3.5" /> 100% Secure Checkout
          </span>
          <span className="flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-rose-400" /> Cash on Delivery
          </span>
        </div>
      </div>
    </footer>
  );
};
