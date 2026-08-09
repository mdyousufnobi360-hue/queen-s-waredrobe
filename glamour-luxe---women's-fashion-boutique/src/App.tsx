import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderVoucherModal } from './components/OrderVoucherModal';
import { AdminPanel } from './components/AdminPanel';
import { SizeGuideModal } from './components/SizeGuideModal';
import { TelegramSettingsModal } from './components/TelegramSettingsModal';
import { ComplaintModal } from './components/ComplaintModal';
import { SalesPopup } from './components/SalesPopup';
import { Footer } from './components/Footer';

import { Product, CartItem, Order, ProductCategory } from './types';
import { INITIAL_PRODUCTS, INITIAL_PROMOS } from './data/initialProducts';
import { CATEGORIES } from './data/categories';
import { sendOrderToTelegram } from './services/telegramService';
import { 
  subscribeToProducts, 
  addProductToFirestore, 
  updateProductInFirestore, 
  deleteProductFromFirestore,
  deleteCloudinaryImages,
  saveOrderToFirestore
} from './services/firebase';
import { Filter, X, MessageCircle, SlidersHorizontal, LayoutGrid, List, Home, Percent, User, ShoppingBag, MessageSquare, ChevronLeft, ChevronRight, Loader2, Sparkles, Tag } from 'lucide-react';

export default function App() {
  // Loading state for products fetching directly from Firestore
  const [isProductsLoading, setIsProductsLoading] = useState(true);

  // Products State initialized empty and populated exclusively by real-time Firestore listener
  const [products, setProducts] = useState<Product[]>([]);

  // Subscribe to real-time Firestore product updates across all devices
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = subscribeToProducts((firestoreProducts) => {
      if (!isMounted) return;

      if (Array.isArray(firestoreProducts)) {
        const uniqueMap = new Map<string | number, Product>();
        firestoreProducts.forEach((p) => {
          if (!uniqueMap.has(p.id)) {
            uniqueMap.set(p.id, p);
          }
        });
        setProducts(Array.from(uniqueMap.values()));
      } else {
        setProducts([]);
      }
      setIsProductsLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('glamour_luxe_cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  // Wishlist State
  const [wishlist, setWishlist] = useState<number[]>(() => {
    const saved = localStorage.getItem('glamour_luxe_wishlist');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  // Orders State
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('glamour_luxe_orders');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  // Active filters & search & pagination
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'best_deals'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_low' | 'price_high'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Pagination State (30 items per page)
  const ITEMS_PER_PAGE = 30;
  const [currentPage, setCurrentPage] = useState(1);

  // Reset pagination when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, sortBy]);

  // Modals state
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [voucherOrder, setVoucherOrder] = useState<Order | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [telegramSettingsOpen, setTelegramSettingsOpen] = useState(false);
  const [complaintOpen, setComplaintOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('glamour_luxe_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn('LocalStorage cart warning:', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('glamour_luxe_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.warn('LocalStorage wishlist warning:', e);
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('glamour_luxe_orders', JSON.stringify(orders));
    } catch (e) {
      console.warn('LocalStorage orders warning:', e);
    }
  }, [orders]);

  // Handlers
  const handleAddToCart = (product: Product, size: string) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      } else {
        return [...prev, { product, quantity: 1, selectedSize: size }];
      }
    });
  };

  const handleBuyNow = (product: Product, size: string, quantity: number) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prev, { product, quantity, selectedSize: size }];
      }
    });
    setModalProduct(null);
    setCartOpen(true);
  };

  const handleUpdateCartQty = (itemKey: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          const key = `${item.product.id}_${item.selectedSize}`;
          if (key === itemKey) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveCartItem = (itemKey: string) => {
    setCart((prev) =>
      prev.filter((item) => `${item.product.id}_${item.selectedSize}` !== itemKey)
    );
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist((prev) =>
      prev.includes(product.id)
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id]
    );
  };

  const handleOrderPlaced = async (newOrder: Order) => {
    // Sanitize order items
    const sanitizedItems = newOrder.items.map((item) => ({
      ...item,
      product: {
        ...item.product,
        img2: '',
        img3: '',
      },
    }));
    const cleanOrder: Order = { ...newOrder, items: sanitizedItems };

    setOrders((prev) => [cleanOrder, ...prev]);
    setCart([]);
    setCartOpen(false);
    setVoucherOrder(cleanOrder);

    // Save order to Firestore DB
    saveOrderToFirestore(cleanOrder);

    // Automatically decrement stock for ordered items
    setProducts((prevProducts) => {
      return prevProducts.map((p) => {
        const orderedItem = newOrder.items.find((item) => item.product.id === p.id);
        if (orderedItem) {
          const currentStock = p.stockCount !== undefined ? p.stockCount : 50;
          const newStock = Math.max(0, currentStock - orderedItem.quantity);
          const updatedProduct: Product = {
            ...p,
            stockCount: newStock,
            inStock: newStock > 0
          };
          // Persist stock deduction to Firestore
          updateProductInFirestore(updatedProduct.id, updatedProduct).catch((err) =>
            console.error('Error updating stock in Firestore:', err)
          );
          return updatedProduct;
        }
        return p;
      });
    });

    // Automatically send order SMS to Telegram
    try {
      await sendOrderToTelegram(newOrder);
    } catch (err) {
      console.error('Telegram notification trigger error:', err);
    }
  };

  // Product Admin handlers connected directly to Firebase Firestore
  const handleAddProduct = async (newP: Omit<Product, 'id'>) => {
    try {
      await addProductToFirestore(newP);
    } catch (err) {
      console.error('[Firestore] Error adding product to Firestore:', err);
    }
  };

  const handleUpdateProduct = async (updatedP: Product) => {
    try {
      await updateProductInFirestore(updatedP.id, updatedP);
    } catch (err) {
      console.error('[Firestore] Error updating product in Firestore:', err);
    }
  };

  const handleDeleteProduct = async (id: number | string, docId?: string, productImages?: string[]) => {
    // 1. Immediately remove from local state for instant UI feedback
    setProducts((prev) => prev.filter((p) => p.id !== id && (p as any).docId !== docId));

    if (modalProduct?.id === id) {
      setModalProduct(null);
    }

    // 2. Remove document from Firebase Firestore
    try {
      await deleteProductFromFirestore(id, docId);
    } catch (err) {
      console.error('[Firestore] Error deleting product from Firestore:', err);
    }

    // 3. Remove product images from Cloudinary if applicable
    if (productImages && productImages.length > 0) {
      try {
        await deleteCloudinaryImages(productImages);
      } catch (err) {
        console.warn('Error deleting Cloudinary images:', err);
      }
    }
  };

  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const handleResetProducts = () => {
    setProducts(INITIAL_PRODUCTS);
  };

  // Helper to compute discount percentage for a product
  const getProductDiscountPercent = (p: Product): number => {
    if (p.oldPrice && p.oldPrice > p.price) {
      return Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
    }
    if (p.tag) {
      const match = p.tag.match(/(\d+)%/);
      if (match) return parseInt(match[1], 10);
    }
    return 0;
  };

  // Filtered products calculation
  let filteredProducts = products.filter((p) => {
    let matchesCategory = false;

    if (selectedCategory === 'best_deals') {
      const discount = getProductDiscountPercent(p);
      // Filter products strictly with discount offers ranging from 30% Off to 70% Off
      matchesCategory = discount >= 30 && discount <= 70;
    } else {
      matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    }

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.fabric.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      (p.workType && p.workType.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  // Sorting
  if (sortBy === 'price_low') {
    filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price_high') {
    filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
  }

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 250, behavior: 'smooth' });
    }
  };

  const currentCategoryInfo = CATEGORIES.find((c) => c.key === selectedCategory);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex flex-col pb-24 selection:bg-rose-500 selection:text-white">
      
      {/* Header */}
      <Header
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenTelegramSettings={() => setTelegramSettingsOpen(true)}
        onOpenComplaint={() => setComplaintOpen(true)}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        products={products}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 py-4 flex-1 w-full">
        
        {/* SCROLLABLE CIRCULAR CATEGORY AVATARS ROW (Scrolls away under fixed header) */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200/90 shadow-2xs mb-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-4 sm:gap-6 min-w-max">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className="flex flex-col items-center gap-1.5 group cursor-pointer transition-transform active:scale-95"
                >
                  <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden p-0.5 border-2 transition-all ${
                    isSelected
                      ? 'border-rose-600 ring-2 ring-rose-100 shadow-md scale-105'
                      : 'border-slate-200 group-hover:border-slate-400'
                  }`}>
                    <img
                      src={cat.image}
                      alt={cat.labelBn}
                      className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className={`text-[11px] font-bold whitespace-nowrap transition-colors ${
                    isSelected ? 'text-rose-700 font-extrabold' : 'text-slate-700 group-hover:text-slate-900'
                  }`}>
                    {cat.labelBn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SaRa / DHEU Filter & Sort Control Bar */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs mb-6 flex flex-wrap items-center justify-between gap-3">
          
          {/* Left Title & Count */}
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
              {selectedCategory === 'best_deals' ? (
                <>
                  <Tag className="w-5 h-5 text-rose-600 fill-rose-100" />
                  <span className="text-rose-700 font-extrabold">Best Deals (30% - 70% OFF)</span>
                </>
              ) : (
                currentCategoryInfo?.labelBn || 'Three Piece'
              )}
            </h2>
            <span className="text-xs font-bold text-slate-500">
              - {filteredProducts.length} Items Found
            </span>

            {selectedCategory !== 'all' && (
              <button
                onClick={() => setSelectedCategory('all')}
                className="flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-0.5 rounded-full transition-colors ml-1"
                title="Remove filter"
              >
                <span>Reset</span>
                <X className="w-3 h-3 text-slate-600" />
              </button>
            )}
          </div>

          {/* Right Controls: Sort By, Filter By, View Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            
            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
              <span className="hidden sm:inline text-slate-500">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-extrabold focus:outline-none cursor-pointer text-slate-900"
              >
                <option value="featured">Default</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
              </select>
            </div>

            {/* Filter By Button */}
            <button
              onClick={() => setSelectedCategory('all')}
              className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl px-3 py-1.5 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
              <span>Filter By</span>
            </button>

            {/* View Mode Switcher */}
            <div className="flex items-center border border-slate-200 rounded-xl p-0.5 bg-slate-50">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'grid' ? 'bg-white shadow-2xs text-blue-600' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'list' ? 'bg-white shadow-2xs text-blue-600' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

        {/* Product Grid / List / Loading Skeleton */}
        {isProductsLoading && products.length === 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2.5 py-6 text-slate-600 font-extrabold text-sm bg-white/80 backdrop-blur-xs rounded-2xl border border-slate-200 shadow-2xs">
              <Loader2 className="w-5 h-5 animate-spin text-rose-600" />
              <span>প্রোডাক্ট লোড হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="bg-white rounded-3xl p-3 border border-slate-200/80 shadow-2xs space-y-3 animate-pulse">
                  <div className="w-full h-48 sm:h-56 bg-slate-100 rounded-2xl"></div>
                  <div className="h-4 bg-slate-100 rounded-lg w-3/4"></div>
                  <div className="h-3 bg-slate-100 rounded-lg w-1/2"></div>
                  <div className="flex justify-between items-center pt-2">
                    <div className="h-5 bg-slate-100 rounded-lg w-20"></div>
                    <div className="h-8 bg-slate-100 rounded-xl w-24"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
              <Filter className="w-8 h-8" />
            </div>
            {selectedCategory !== 'all' || searchQuery ? (
              <>
                <h3 className="text-lg font-bold text-slate-800">কোনো পোশাক পাওয়া যায়নি</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  আপনার খোঁজা ফিল্টার বা সার্চ দিয়ে কোনো ফলাফল মেলেনি। অন্য ক্যাটাগরি বা শব্দ ব্যবহার করে আবার চেষ্টা করুন।
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="px-5 py-2 bg-blue-600 text-white font-bold text-xs rounded-full hover:bg-blue-700 transition-colors"
                >
                  সব কালেকশন ব্রাউজ করুন
                </button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-slate-800">কালেকশনে খুব শীঘ্রই নতুন পোশাক আসবে!</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  বর্তমানে এই শপে আসল প্রোডাক্টের স্টক যুক্ত করা হচ্ছে। এডমিন প্যানেল থেকে নতুন প্রোডাক্ট আপলোড করলেই সাথে সাথে এখানে দেখা যাবে।
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            <div className={
              viewMode === 'grid'
                ? "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
                : "grid grid-cols-1 gap-4"
            }>
              {paginatedProducts.map((product, idx) => (
                <ProductCard
                  key={`prod-${product.id}-${idx}`}
                  product={product}
                  onQuickView={(p) => setModalProduct(p)}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                  isWishlisted={wishlist.includes(product.id)}
                />
              ))}
            </div>

            {/* Page Navigation Controls */}
            {totalPages > 1 && (
              <div className="mt-8 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs font-bold text-slate-600">
                  মোট <span className="text-rose-600 font-extrabold">{filteredProducts.length}</span> টি প্রোডাক্টের মধ্যে{' '}
                  <span className="text-slate-900 font-extrabold">
                    {startIndex + 1} - {Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length)}
                  </span> টি দেখানো হচ্ছে (Page {currentPage} of {totalPages})
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 text-slate-700"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-8.5 h-8.5 rounded-xl text-xs font-extrabold transition-all ${
                        currentPage === pageNum
                          ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-2 ring-rose-500/20'
                          : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 text-slate-700"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

      </main>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onBuyNow={handleBuyNow}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onOrderPlaced={handleOrderPlaced}
        promoCodes={INITIAL_PROMOS}
      />

      {/* Voucher Invoice Modal */}
      <OrderVoucherModal
        order={voucherOrder}
        onClose={() => setVoucherOrder(null)}
        onOpenTelegramSettings={() => setTelegramSettingsOpen(true)}
      />

      {/* Telegram Setup & Test Settings Modal */}
      <TelegramSettingsModal
        isOpen={telegramSettingsOpen}
        onClose={() => setTelegramSettingsOpen(false)}
      />

      {/* Admin Panel */}
      <AdminPanel
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        products={products}
        orders={orders}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onResetProducts={handleResetProducts}
      />

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      {/* Real-time Sales Toast Popup */}
      <SalesPopup />

      {/* Customer Account Modal */}
      {accountOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Customer Profile & Help</h3>
                  <p className="text-[11px] text-slate-500">Queen's Waredrobr Customer Care</p>
                </div>
              </div>
              <button
                onClick={() => setAccountOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-rose-50/80 p-4 rounded-2xl border border-rose-100 space-y-2">
              <p className="text-xs text-slate-800 font-bold flex items-center gap-1.5">
                <span>👋 সম্মানিত কাস্টমার, স্বাগতম!</span>
              </p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Queen's Waredrobe বুটিক থেকে যেকোনো থ্রি-পিস, শাড়ি বা ল্যাহেঙ্গা অর্ডার সংক্রান্ত সাহায্য ও তথ্য পেতে আমাদের হটলাইনে যোগ দিন।
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-800">অর্ডার ট্র্যাকিং ও হেল্পলাইন</p>
                  <p className="text-[10px] text-slate-500">সকাল ৯টা - রাত ১১টা</p>
                </div>
                <a
                  href="tel:+8801800000000"
                  className="px-3 py-1.5 bg-rose-600 text-white rounded-xl font-bold text-[11px] hover:bg-rose-700"
                >
                  কল করুন
                </a>
              </div>

              <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-rose-900">অভিযোগ / কমপ্লেন বক্সে মেসেজ দিন</p>
                  <p className="text-[10px] text-rose-700">সরাসরি অ্যাডমিনের টেলিগ্রামে কমপ্লেন জমা দিন</p>
                </div>
                <button
                  onClick={() => {
                    setAccountOpen(false);
                    setComplaintOpen(true);
                  }}
                  className="px-3 py-1.5 bg-rose-600 text-white rounded-xl font-bold text-[11px] hover:bg-rose-700 flex items-center gap-1"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>SMS</span>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 text-center">
              <button
                onClick={() => setAccountOpen(false)}
                className="w-full py-2.5 bg-slate-900 text-white font-bold text-xs rounded-2xl hover:bg-slate-800"
              >
                পছন্দের কেনাকাটা চালিয়ে যান
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complaint / Message Modal */}
      <ComplaintModal
        isOpen={complaintOpen}
        onClose={() => setComplaintOpen(false)}
      />

      {/* Footer */}
      <Footer
        onSelectCategory={setSelectedCategory}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
      />

      {/* Fixed Mobile Bottom Navigation Bar */}
      <div className="fixed bottom-0 inset-x-0 z-[45] bg-rose-50/85 backdrop-blur-md border-t border-rose-200/80 py-2 px-4 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] shadow-[0_-4px_20px_rgba(244,63,94,0.12)] flex items-center justify-around text-slate-700">
        <button
          onClick={() => {
            setSelectedCategory('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold active:scale-95 transition-colors ${
            selectedCategory === 'all' ? 'text-rose-600' : 'hover:text-rose-600 text-slate-700'
          }`}
        >
          <Home className={`w-5 h-5 ${selectedCategory === 'all' ? 'text-rose-600' : 'text-slate-700'}`} />
          <span>Home</span>
        </button>

        <button
          onClick={() => {
            setSelectedCategory('best_deals');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold active:scale-95 transition-colors ${
            selectedCategory === 'best_deals' ? 'text-rose-600' : 'hover:text-rose-600 text-slate-700'
          }`}
        >
          <Tag className={`w-5 h-5 ${selectedCategory === 'best_deals' ? 'text-rose-600 fill-rose-100' : 'text-slate-700'}`} />
          <span>Best Deal</span>
        </button>

        <button
          onClick={() => setCartOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[10px] font-bold hover:text-blue-600 relative active:scale-95"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 text-slate-700" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-rose-600 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                {totalCartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>

        <button
          onClick={() => setComplaintOpen(true)}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold active:scale-95 transition-colors ${
            complaintOpen ? 'text-rose-600' : 'hover:text-rose-600 text-slate-700'
          }`}
          title="কাস্টমার কমপ্লেন / মেসেজ"
        >
          <MessageSquare className={`w-5 h-5 ${complaintOpen ? 'text-rose-600' : 'text-slate-700'}`} />
          <span>SMS</span>
        </button>

        <button
          onClick={() => setAccountOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[10px] font-bold hover:text-blue-600 active:scale-95"
        >
          <User className="w-5 h-5 text-slate-700" />
          <span>Account</span>
        </button>
      </div>

    </div>
  );
}
