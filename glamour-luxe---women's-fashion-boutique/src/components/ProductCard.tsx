import React, { useState } from 'react';
import { ShoppingBag, Eye, Heart, ChevronLeft, ChevronRight, Check, Star, ShieldCheck } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, size: string) => void;
  onToggleWishlist?: (product: Product) => void;
  isWishlisted?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'Unstitched');
  const [addedAnimation, setAddedAnimation] = useState(false);

  const images = [product.img1, product.img2, product.img3].filter(Boolean);

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, selectedSize);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  const discountPercent = product.oldPrice 
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xl hover:border-blue-300 transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Top Badges */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1 items-start">
        <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
          New
        </span>
        {discountPercent > 0 && (
          <span className="bg-rose-600 text-white px-2 py-0.5 rounded-md text-[10px] font-black shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      {onToggleWishlist && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className={`absolute top-3 right-3 z-20 w-8.5 h-8.5 rounded-full flex items-center justify-center transition-all ${
            isWishlisted
              ? 'bg-rose-600 text-white shadow-md scale-105'
              : 'bg-white/90 hover:bg-white text-slate-600 hover:text-rose-600 shadow-sm backdrop-blur-sm border border-slate-200/60'
          }`}
          aria-label="Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      )}

      {/* Product Image Gallery Box */}
      <div 
        onClick={() => onQuickView(product)}
        className="relative w-full aspect-[4/5] bg-slate-100 overflow-hidden cursor-pointer"
      >
        <img
          src={images[currentImageIndex] || product.img1}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Gallery Dots/Arrows on hover & mobile touch */}
        {images.length > 1 && (
          <>
            <div className="absolute inset-0 flex items-center justify-between p-2 pointer-events-none z-20">
              <button
                onClick={handlePrevImage}
                className="p-1 text-white hover:text-rose-500 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] pointer-events-auto transition-all active:scale-90"
                aria-label="Previous image"
                title="Previous image"
              >
                <ChevronLeft className="w-7 h-7 stroke-[2.5]" />
              </button>
              <button
                onClick={handleNextImage}
                className="p-1 text-white hover:text-rose-500 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] pointer-events-auto transition-all active:scale-90"
                aria-label="Next image"
                title="Next image"
              >
                <ChevronRight className="w-7 h-7 stroke-[2.5]" />
              </button>
            </div>

            {/* Pagination Dots Indicator */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 z-10 bg-slate-900/70 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/20">
              {images.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    currentImageIndex === idx ? 'bg-rose-400 w-3.5' : 'bg-white/60 w-1.5'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Quick View Floating Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/95 hover:bg-slate-900 hover:text-white text-slate-800 text-xs font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 border border-slate-200/80"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Quick View</span>
        </button>
      </div>

      {/* Product Details Info (SaRa / DHEU Marketplace Style) */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5 text-center sm:text-left">
        <div>
          {/* Centered Price Display */}
          <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
            <span className="text-lg sm:text-xl font-black text-slate-900 font-sans tracking-tight">
              ৳ {product.price.toLocaleString()}
            </span>
            {product.oldPrice && (
              <span className="text-xs text-slate-400 line-through font-medium">
                ৳ {product.oldPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* Color Swatch Dot */}
          <div className="flex items-center justify-center sm:justify-start gap-1 py-1">
            <span className="w-3 h-3 rounded-full bg-slate-800 inline-block border border-slate-300" title="Available Color" />
            <span className="w-3 h-3 rounded-full bg-rose-700 inline-block border border-slate-300" title="Available Color" />
            <span className="w-3 h-3 rounded-full bg-amber-600 inline-block border border-slate-300" title="Available Color" />
          </div>

          {/* Product Name */}
          <h3 
            onClick={() => onQuickView(product)}
            className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-2 hover:text-blue-600 transition-colors cursor-pointer leading-snug"
          >
            {product.name}
          </h3>
        </div>

        {/* Size Selection & Add to Bag */}
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500 font-bold">Size:</span>
            {(() => {
              const currentStock = product.stockCount !== undefined ? product.stockCount : 50;
              const isAvailable = product.inStock && currentStock > 0;
              return (
                <span className={`font-extrabold flex items-center gap-0.5 ${isAvailable ? 'text-emerald-700' : 'text-rose-600'}`}>
                  <ShieldCheck className={`w-3 h-3 ${isAvailable ? 'text-emerald-600' : 'text-rose-600'}`} />
                  {isAvailable ? `Stock: ${currentStock}` : 'Stock Out'}
                </span>
              );
            })()}
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="flex-1 text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              {product.sizes.map((sz, idx) => (
                <option key={`${sz}-${idx}`} value={sz}>
                  {sz}
                </option>
              ))}
            </select>

            {(() => {
              const currentStock = product.stockCount !== undefined ? product.stockCount : 50;
              const isAvailable = product.inStock && currentStock > 0;
              return (
                <button
                  onClick={handleAddToCartClick}
                  disabled={!isAvailable}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition-all active:scale-95 shadow-2xs shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                    addedAnimation
                      ? 'bg-emerald-600 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                  title={isAvailable ? "Add to Bag" : "Stock Out"}
                >
                  {addedAnimation ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <ShoppingBag className="w-3.5 h-3.5" />
                  )}
                </button>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};
