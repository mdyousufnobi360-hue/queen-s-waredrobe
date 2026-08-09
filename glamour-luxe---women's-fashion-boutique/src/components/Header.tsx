import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Menu, 
  X, 
  Lock, 
  Heart,
  Crown,
  Ruler,
  ChevronRight,
  Sparkles,
  LayoutGrid,
  Shirt,
  Scissors,
  Gem,
  Moon,
  Search,
  Send,
  MessageSquare,
  Tag
} from 'lucide-react';
import { ProductCategory, Product } from '../types';
import { CATEGORIES } from '../data/categories';

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onOpenWishlist?: () => void;
  onOpenSizeGuide: () => void;
  onOpenTelegramSettings?: () => void;
  onOpenComplaint?: () => void;
  selectedCategory: ProductCategory | 'best_deals';
  onSelectCategory: (cat: ProductCategory | 'best_deals') => void;
  products?: Product[];
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  wishlistCount,
  searchQuery,
  setSearchQuery,
  onOpenCart,
  onOpenAdmin,
  onOpenWishlist,
  onOpenSizeGuide,
  onOpenTelegramSettings,
  onOpenComplaint,
  selectedCategory,
  onSelectCategory,
  products = [],
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutGrid': return <LayoutGrid className="w-4 h-4" />;
      case 'Shirt': return <Shirt className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Scissors': return <Scissors className="w-4 h-4" />;
      case 'Crown': return <Crown className="w-4 h-4" />;
      case 'Heart': return <Heart className="w-4 h-4" />;
      case 'Gem': return <Gem className="w-4 h-4" />;
      case 'ShoppingBag': return <ShoppingBag className="w-4 h-4" />;
      case 'Moon': return <Moon className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  const getCategoryCount = (key: ProductCategory) => {
    if (!products || products.length === 0) return 0;
    if (key === 'all') return products.length;
    return products.filter((p) => p.category === key).length;
  };

  // Admin PIN verification
  const handleAdminClick = () => {
    setMobileMenuOpen(false);
    setPinModalOpen(true);
    setEnteredPin('');
    setPinError(false);
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin === '36369') {
      setPinModalOpen(false);
      onOpenAdmin();
    } else {
      setPinError(true);
    }
  };

  const handleSelectCategoryFromMenu = (catKey: ProductCategory | 'best_deals') => {
    onSelectCategory(catKey);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* STICKY HEADER CONTAINER (ONLY BRAND LOGO BAR IS FIXED AT TOP) */}
      <header className="sticky top-0 z-50 bg-rose-50/85 backdrop-blur-md border-b border-rose-200/70 shadow-sm">
        {/* Top Header Bar: Menu, Logo & Action Buttons */}
        <div className="max-w-7xl mx-auto px-4 py-2 sm:py-2.5">
          <div className="flex items-center justify-between gap-3">
            
            {/* Mobile Hamburg Drawer Button & Brand Logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 text-slate-800 hover:bg-rose-50 hover:text-rose-700 rounded-xl border border-slate-200 focus:outline-none transition-colors active:scale-95 flex items-center gap-1.5 font-bold text-xs"
                title="Open Categories Menu"
              >
                <Menu className="w-5 h-5 text-rose-700" />
                <span className="hidden sm:inline text-slate-700 font-extrabold text-xs">Menu</span>
              </button>

              <button 
                onClick={() => onSelectCategory('all')} 
                className="flex items-center gap-2 text-left group"
              >
                <div className="flex flex-col">
                  <span className="font-serif font-black text-xl sm:text-2xl text-slate-900 tracking-tight leading-none">
                    QUEEN'S <span className="text-rose-600 font-serif">WARDROBE</span>
                  </span>
                  <span className="text-[9px] font-black tracking-widest text-slate-500 uppercase mt-0.5">
                    LUXURY BOUTIQUE & COUTURE
                  </span>
                </div>
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              
              {/* Size Guide Button */}
              <button
                onClick={onOpenSizeGuide}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full border border-slate-200 transition-colors"
              >
                <Ruler className="w-3.5 h-3.5 text-rose-600" />
                <span>Size Guide</span>
              </button>

              {/* Wishlist */}
              {onOpenWishlist && (
                <button
                  onClick={onOpenWishlist}
                  className="relative p-2 text-slate-700 hover:bg-rose-50 rounded-full border border-slate-200 transition-colors"
                  title="Wishlist"
                >
                  <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-rose-600 text-rose-600' : ''}`} />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                      {wishlistCount}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* SEARCH BAR SECTION (Scrolls with page content) */}
      <div className="py-2.5 px-4 bg-white border-b border-slate-100 shadow-2xs">
        <div className="max-w-7xl mx-auto">
          <div className="relative max-w-2xl mx-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dresses, sarees, kurtis, bags, jewelry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-8 py-2 bg-slate-100 border border-slate-200 rounded-full focus:bg-white focus:ring-2 focus:ring-rose-500 transition-all font-medium text-slate-800"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-200 text-slate-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE MENU DRAWER (Full height sidebar) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex h-[100dvh] w-full">
          {/* Backdrop */}
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs animate-in fade-in"
          />

          {/* Drawer Sidebar Content */}
          <div className="relative w-full max-w-xs bg-white h-[100dvh] shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            
            {/* Drawer Header */}
            <div className="p-4 bg-slate-950 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                <span className="font-serif font-extrabold text-base">Collections Menu</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category Navigation List */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
              <div className="px-3 py-1 flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600">
                  Select Category
                </span>
                <span className="text-[10px] text-slate-600 font-extrabold bg-slate-100 px-2 py-0.5 rounded-full">
                  {CATEGORIES.length} Categories
                </span>
              </div>

              {/* Special Best Deal Option in Menu */}
              <button
                onClick={() => handleSelectCategoryFromMenu('best_deals')}
                className={`w-full text-left flex items-center justify-between p-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === 'best_deals'
                    ? 'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 text-white shadow-md'
                    : 'text-slate-800 bg-rose-50/80 hover:bg-rose-100 hover:text-rose-700 border border-rose-200/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    selectedCategory === 'best_deals' ? 'bg-white/20 text-white' : 'bg-rose-600 text-white shadow-2xs'
                  }`}>
                    <Tag className="w-4 h-4" />
                  </div>
                  <div>
                    <div className={`font-extrabold text-xs sm:text-sm ${selectedCategory === 'best_deals' ? 'text-white' : 'text-slate-900'}`}>
                      Best Deal Offers
                    </div>
                    <div className={`text-[10px] font-normal ${selectedCategory === 'best_deals' ? 'text-rose-100' : 'text-slate-500'}`}>
                      30% - 70% Off Special Offers
                    </div>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 ${selectedCategory === 'best_deals' ? 'text-white' : 'text-slate-400'}`} />
              </button>

              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.key;
                const count = getCategoryCount(cat.key);
                return (
                  <button
                    key={cat.key}
                    onClick={() => handleSelectCategoryFromMenu(cat.key)}
                    className={`w-full text-left flex items-center justify-between p-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 text-white shadow-md' 
                        : 'text-slate-800 bg-slate-50 hover:bg-rose-50 hover:text-rose-700 border border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-white text-rose-600 shadow-2xs border border-slate-200/80'
                      }`}>
                        {getCategoryIcon(cat.iconName)}
                      </div>
                      <div>
                        <div className={`font-extrabold text-xs sm:text-sm ${isSelected ? 'text-white' : 'text-slate-900'}`}>{cat.labelEn}</div>
                        <div className={`text-[10px] font-normal ${isSelected ? 'text-rose-100' : 'text-slate-400'}`}>{cat.description}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        isSelected ? 'bg-white/25 text-white' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {count} items
                      </span>
                      <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer Options inside Menu */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2 shrink-0">
              <button
                onClick={() => {
                  onOpenSizeGuide();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-2 shadow-2xs hover:bg-slate-50 transition-colors"
              >
                <Ruler className="w-4 h-4 text-rose-600" />
                <span>Size Guide Chart</span>
              </button>

              <button
                onClick={handleAdminClick}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-amber-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Admin Login</span>
              </button>

              <div className="text-center pt-1">
                <p className="text-[11px] font-semibold text-slate-500">Nationwide Express Delivery within 3 Days</p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SECURITY PIN MODAL FOR ADMIN PANEL */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-slate-900">Admin Control Security</h3>
              <p className="text-xs text-slate-500">
                Authorized store managers only. Please enter your PIN to continue.
              </p>
            </div>

            <form onSubmit={handleVerifyPin} className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Enter Security PIN:
                </label>
                <input
                  type="password"
                  maxLength={6}
                  autoFocus
                  required
                  placeholder="Enter PIN"
                  value={enteredPin}
                  onChange={(e) => {
                    setEnteredPin(e.target.value);
                    setPinError(false);
                  }}
                  className="w-full text-center tracking-widest text-lg font-bold p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500"
                />
                {pinError && (
                  <p className="text-[11px] font-bold text-rose-600 mt-1 text-center">
                    ❌ Incorrect PIN! Please try again.
                  </p>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

