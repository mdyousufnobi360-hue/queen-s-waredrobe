import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShoppingBag, 
  Check, 
  ShieldCheck, 
  Truck, 
  PhoneCall, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  HelpCircle,
  Layers,
  Share2,
  Minus,
  Plus,
  Zap,
  RotateCcw,
  FileText,
  Info,
  Instagram,
  Copy
} from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, quantity?: number) => void;
  onOpenSizeGuide: () => void;
  onBuyNow?: (product: Product, size: string, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onOpenSizeGuide,
  onBuyNow
}) => {
  if (!product) return null;

  const images = [product.img1, product.img2, product.img3].filter(Boolean);
  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'FREE SIZE');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'return'>('desc');
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [copyToast, setCopyToast] = useState(false);

  // Custom Share Details
  const shareMessage = "প্রিমিয়াম লাক্সারি সকল প্রোডাক্ট পেতে আমাদের শপ ভিজিট করুন";
  const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://queens-wardrobe.netlify.app';

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `${product.name} - ${shareMessage}`,
          url: shareUrl,
        });
      } catch (err) {
        console.log('Native share closed/cancelled:', err);
      }
    } else {
      handleCopyLink();
    }
  };

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopyToast(true);
      setTimeout(() => setCopyToast(false), 2500);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleInstagramShare = async () => {
    await handleCopyLink();
    window.open('https://instagram.com', '_blank', 'noopener,noreferrer');
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || images.length <= 1) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchStartX - touchEndX;

    if (Math.abs(diffX) > 35) {
      if (diffX > 0) {
        // Swiped left -> Next image
        setSelectedImgIndex((prev) => (prev + 1) % images.length);
      } else {
        // Swiped right -> Previous image
        setSelectedImgIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    }
    setTouchStartX(null);
  };

  // Reset states when product changes
  useEffect(() => {
    if (product) {
      setSelectedImgIndex(0);
      setSelectedSize(product.sizes[0] || 'FREE SIZE');
      setQuantity(1);
      setActiveTab('desc');
    }
  }, [product]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(product, selectedSize);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNowClick = () => {
    if (onBuyNow) {
      onBuyNow(product, selectedSize, quantity);
    } else {
      for (let i = 0; i < quantity; i++) {
        onAddToCart(product, selectedSize);
      }
      onClose();
    }
  };

  const discountPercent = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const skuNumber = 585400 + product.id;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden relative border border-rose-100 my-auto transition-all max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Top Header Bar with Brand Title and Close X Button */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-serif font-black text-slate-900 text-sm sm:text-base tracking-tight">
              QUEEN'S <span className="text-rose-600 font-serif">WARDROBE</span>
            </span>
            <span className="hidden sm:inline-block bg-rose-100 text-rose-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Exclusive
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-rose-600 text-slate-600 hover:text-white flex items-center justify-center transition-all duration-200 shadow-xs group"
            title="X - বন্ধ করুন (Close)"
          >
            <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
        </div>

        {/* Modal Main Content Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* TOP SECTION: Main Photo Left, Specifications Right */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* LEFT SIDE: Image Gallery & Navigation Controls */}
            <div className="space-y-3">
              {/* Main Enlarged Image Box */}
              <div 
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-md group touch-pan-y select-none"
              >
                <img
                  src={images[selectedImgIndex] || product.img1}
                  alt={`${product.name} image ${selectedImgIndex + 1}`}
                  className="w-full h-full object-cover transition-all duration-300"
                  referrerPolicy="no-referrer"
                />

                {/* Badges Overlay */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
                  {product.tag && (
                    <span className="bg-slate-900/95 text-amber-300 text-xs font-black px-3 py-1 rounded-full backdrop-blur-md shadow-md border border-slate-700 uppercase">
                      {product.tag}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="bg-gradient-to-r from-rose-600 to-pink-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-md">
                      {discountPercent}% ছাড়
                    </span>
                  )}
                </div>

                {/* Image Counter Badge */}
                {images.length > 1 && (
                  <div className="absolute top-3 right-3 bg-slate-900/90 text-white text-xs font-black px-3 py-1 rounded-full backdrop-blur-md border border-white/20 shadow-md flex items-center gap-1 z-10">
                    <span className="text-rose-400">{selectedImgIndex + 1}</span> / {images.length}
                  </div>
                )}

                {/* Left & Right Navigation Arrows (Visible and prominent on both mobile & desktop) */}
                {images.length > 1 && (
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-between px-2 sm:px-3 z-20 pointer-events-none">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImgIndex((prev) => (prev - 1 + images.length) % images.length);
                      }}
                      className="p-1.5 text-white hover:text-rose-500 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] pointer-events-auto transition-all active:scale-90"
                      aria-label="Previous image"
                      title="Previous image"
                    >
                      <ChevronLeft className="w-8 h-8 sm:w-10 sm:h-10 stroke-[2.5]" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImgIndex((prev) => (prev + 1) % images.length);
                      }}
                      className="p-1.5 text-white hover:text-rose-500 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] pointer-events-auto transition-all active:scale-90"
                      aria-label="Next image"
                      title="Next image"
                    >
                      <ChevronRight className="w-8 h-8 sm:w-10 sm:h-10 stroke-[2.5]" />
                    </button>
                  </div>
                )}

                {/* Bottom Dots Indicator Overlay */}
                {images.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImgIndex(idx);
                        }}
                        className={`h-2 rounded-full transition-all ${
                          selectedImgIndex === idx ? 'bg-rose-500 w-5' : 'bg-white/60 hover:bg-white w-2'
                        }`}
                        aria-label={`Go to image ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Horizontal Thumbnail Strip */}
              {images.length > 1 && (
                <div className="flex items-center justify-center gap-2.5 overflow-x-auto py-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImgIndex(idx)}
                      className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                        selectedImgIndex === idx
                          ? 'border-rose-600 ring-4 ring-rose-100 shadow-md scale-105'
                          : 'border-slate-300 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      {selectedImgIndex === idx && (
                        <div className="absolute inset-0 bg-rose-600/10 border-2 border-rose-600" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT SIDE: Product Title, Size, Quantity, Buy Buttons */}
            <div className="space-y-4">
              
              {/* Product Title & Brand */}
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight leading-snug">
                  {product.name}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-bold text-slate-500">
                    Brand : <span className="text-slate-900 font-extrabold">Queen's Wardrobe</span>
                  </span>
                  <span className="text-slate-300">•</span>
                  {(() => {
                    const currentStock = product.stockCount !== undefined ? product.stockCount : 50;
                    const available = product.inStock && currentStock > 0;
                    return (
                      <span className={`text-xs font-bold border px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                        available 
                          ? 'text-emerald-700 bg-emerald-50 border-emerald-200' 
                          : 'text-rose-700 bg-rose-50 border-rose-200'
                      }`}>
                        {available ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" /> Stock : {currentStock} Pcs
                          </>
                        ) : (
                          <>
                            <X className="w-3 h-3 text-rose-600" /> Out of Stock (স্টক শেষ)
                          </>
                        )}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Price Banner */}
              <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <span className="text-2xl sm:text-3xl font-black text-blue-700 font-sans">
                  ৳ {product.price.toLocaleString()}
                </span>
                {product.oldPrice && (
                  <span className="text-sm text-slate-400 line-through font-semibold">
                    ৳ {product.oldPrice.toLocaleString()}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="ml-auto text-xs font-bold text-rose-700 bg-rose-100 px-2.5 py-1 rounded-lg">
                    {discountPercent}% ছাড়
                  </span>
                )}
              </div>

              {/* Size Selector Pill */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Size :</span>
                  <button
                    onClick={onOpenSizeGuide}
                    className="text-[11px] text-blue-700 hover:underline flex items-center gap-1 font-bold"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Size Chart</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz, idx) => (
                    <button
                      key={`${sz}-${idx}`}
                      onClick={() => setSelectedSize(sz)}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold border uppercase transition-all ${
                        selectedSize === sz
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Counter */}
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs font-bold text-slate-700">Quantity :</span>
                <div className="flex items-center border border-slate-300 rounded-full px-2 py-1 bg-white shadow-2xs">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 font-bold"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-extrabold text-slate-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => {
                      const maxStock = product.stockCount !== undefined ? product.stockCount : 50;
                      setQuantity((q) => Math.min(maxStock, q + 1));
                    }}
                    className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action Buttons: ADD TO CART & BUY NOW */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                {(() => {
                  const currentStock = product.stockCount !== undefined ? product.stockCount : 50;
                  const isAvailable = product.inStock && currentStock > 0;
                  return (
                    <>
                      <button
                        onClick={handleAddToCart}
                        disabled={!isAvailable}
                        className={`py-3.5 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed ${
                          added
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-700 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>ADDED!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-4 h-4" />
                            <span>{isAvailable ? 'ADD TO CART' : 'OUT OF STOCK'}</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleBuyNowClick}
                        disabled={!isAvailable}
                        className="py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-98 disabled:cursor-not-allowed"
                      >
                        <Zap className="w-4 h-4 fill-current" />
                        <span>{isAvailable ? 'BUY NOW' : 'OUT OF STOCK'}</span>
                      </button>
                    </>
                  );
                })()}
              </div>

              {/* SKU & Category Info */}
              <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                <p><strong className="text-slate-800">Seller Product SKU :</strong> {skuNumber}</p>
                <p><strong className="text-slate-800">Category :</strong> <span className="capitalize">{product.category}</span></p>
              </div>

              {/* Social Share Icons */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5 text-rose-600" /> Share Product:
                  </span>
                  {copyToast && (
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 animate-fadeIn flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-700" /> Link copied!
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* 1. Facebook */}
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-[#1877F2] hover:bg-[#166fe5] text-white flex items-center justify-center text-xs font-bold shadow-xs transition-transform hover:scale-110 active:scale-95"
                    title="Share on Facebook"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </a>

                  {/* 2. WhatsApp */}
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(product.name + "\n" + shareMessage + "\n" + shareUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center text-xs font-bold shadow-xs transition-transform hover:scale-110 active:scale-95"
                    title="Share on WhatsApp"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                  </a>

                  {/* 3. Twitter / X */}
                  <a
                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(product.name + " - " + shareMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-8 h-8 rounded-full bg-black hover:bg-slate-800 text-white flex items-center justify-center text-xs font-bold shadow-xs transition-transform hover:scale-110 active:scale-95"
                    title="Share on Twitter / X"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>

                  {/* 4. Instagram */}
                  <button
                    type="button"
                    onClick={handleInstagramShare}
                    className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-90 text-white flex items-center justify-center text-xs font-bold shadow-xs transition-transform hover:scale-110 active:scale-95"
                    title="Share on Instagram (Copies link)"
                  >
                    <Instagram className="w-4 h-4" />
                  </button>

                  {/* 5. Copy Link */}
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-8 h-8 rounded-full bg-slate-700 hover:bg-slate-800 text-white flex items-center justify-center text-xs font-bold shadow-xs transition-transform hover:scale-110 active:scale-95"
                    title="Copy Link"
                  >
                    {copyToast ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

            </div>

          </div>

          {/* BOTTOM SECTION: 3 Tabs (Description | Specification | Return Policy) */}
          <div className="border-t border-slate-200 pt-4 space-y-4">
            
            {/* Tab Headers */}
            <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
              <button
                onClick={() => setActiveTab('desc')}
                className={`pb-3 px-4 text-xs font-black uppercase tracking-wider transition-all border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'desc'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Description</span>
              </button>

              <button
                onClick={() => setActiveTab('specs')}
                className={`pb-3 px-4 text-xs font-black uppercase tracking-wider transition-all border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'specs'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>Specification</span>
              </button>

              <button
                onClick={() => setActiveTab('return')}
                className={`pb-3 px-4 text-xs font-black uppercase tracking-wider transition-all border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'return'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Return Policy</span>
              </button>
            </div>

            {/* Tab Content 1: Description */}
            {activeTab === 'desc' && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-2">
                <p className="font-medium text-slate-800">
                  {product.description}
                </p>
                <p className="text-[11px] text-slate-500">
                  আমাদের প্রতিটি পোশাক ১০০% অরিজিনাল কাপড়ে তৈরি এবং হাতে পাওয়ার পর দেখে নেওয়ার ১০০% গ্যারান্টি প্রদান করা হয়।
                </p>
              </div>
            )}

            {/* Tab Content 2: Specification */}
            {activeTab === 'specs' && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="font-bold text-slate-800">Brand:</span>
                    <span className="text-slate-600">Queen's Wardrobe</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="font-bold text-slate-800">Fabric:</span>
                    <span className="text-slate-600">{product.fabric}</span>
                  </div>
                  {product.workType && (
                    <div className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-bold text-slate-800">Work Details:</span>
                      <span className="text-slate-600">{product.workType}</span>
                    </div>
                  )}
                  {product.dupattaFabric && (
                    <div className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-bold text-slate-800">Dupatta:</span>
                      <span className="text-slate-600">{product.dupattaFabric}</span>
                    </div>
                  )}
                  {product.salwarFabric && (
                    <div className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-bold text-slate-800">Salwar / Bottom:</span>
                      <span className="text-slate-600">{product.salwarFabric}</span>
                    </div>
                  )}
                  {product.kameezLength && (
                    <div className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-bold text-slate-800">Length:</span>
                      <span className="text-slate-600">{product.kameezLength}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="font-bold text-slate-800">Gender:</span>
                    <span className="text-slate-600">Female / Womens</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="font-bold text-slate-800">Fit Type:</span>
                    <span className="text-slate-600">Regular / Standard Fit</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tab Content 3: Return Policy */}
            {activeTab === 'return' && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-2">
                <h5 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>৭ দিনের সহজ রিটার্ন ও রিপ্লেসমেন্ট পলিসি:</span>
                </h5>
                <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px] leading-relaxed">
                  <li>ডেলিভারিম্যানের সামনে পার্সেল খুলে পরীক্ষা করার সুযোগ রয়েছে।</li>
                  <li>কোনো ত্রুটি বা ভুল সাইজ পাওয়া গেলে সাথে সাথে ডেলিভারিম্যানকে রিটার্ন দিতে পারবেন।</li>
                  <li>পণ্য রিসিভ করার ৭ দিনের মধ্যে যেকোনো সমস্যা হলে কাস্টমার কেয়ারে কল করে এক্সচেঞ্জ বা রিটার্ন করতে পারবেন।</li>
                </ul>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};

