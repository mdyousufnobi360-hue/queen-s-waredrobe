import React from 'react';
import { 
  LayoutGrid, 
  Shirt, 
  Sparkles, 
  Scissors, 
  Crown, 
  Heart, 
  ShoppingBag, 
  Moon, 
  Gem,
  Watch
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { ProductCategory, Product } from '../types';

interface CategoryBarProps {
  selectedCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  products: Product[];
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  selectedCategory,
  onSelectCategory,
  products
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutGrid': return <LayoutGrid className="w-4 h-4" />;
      case 'Shirt': return <Shirt className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Scissors': return <Scissors className="w-4 h-4" />;
      case 'Crown': return <Crown className="w-4 h-4" />;
      case 'Heart': return <Heart className="w-4 h-4" />;
      case 'ShoppingBag': return <ShoppingBag className="w-4 h-4" />;
      case 'Moon': return <Moon className="w-4 h-4" />;
      case 'Gem': return <Gem className="w-4 h-4" />;
      case 'Watch': return <Watch className="w-4 h-4" />;
      default: return <LayoutGrid className="w-4 h-4" />;
    }
  };

  const getCategoryCount = (key: ProductCategory) => {
    if (key === 'all') return products.length;
    return products.filter(p => p.category === key).length;
  };

  return (
    <div className="bg-rose-50/80 backdrop-blur-md border-b border-rose-200/60 py-2.5 sticky top-[60px] z-30 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2 min-w-max">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            const count = getCategoryCount(cat.key);

            return (
              <button
                key={cat.key}
                onClick={() => onSelectCategory(cat.key)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 text-white shadow-sm scale-102'
                    : 'bg-slate-100/80 text-slate-700 hover:bg-rose-50 hover:text-rose-700 border border-slate-200/60'
                }`}
              >
                {getIcon(cat.iconName)}
                <span>{cat.labelBn}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isSelected
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
