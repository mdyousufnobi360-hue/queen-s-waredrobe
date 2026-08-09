import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  Edit3, 
  ShoppingBag, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  PackageCheck, 
  RefreshCw, 
  Tag, 
  Layers, 
  DollarSign, 
  FileText,
  Upload,
  Image as ImageIcon,
  Lock,
  KeyRound
} from 'lucide-react';
import { Product, Order, ProductCategory } from '../types';
import { CATEGORIES } from '../data/categories';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  orders: Order[];
  onAddProduct: (newProduct: Omit<Product, 'id'>) => Promise<void> | void;
  onUpdateProduct: (product: Product) => Promise<void> | void;
  onDeleteProduct: (id: number | string, docId?: string, images?: string[]) => Promise<void> | void;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  onResetProducts: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  products,
  orders,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onResetProducts,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'add_product' | 'products'>('add_product');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === '@Aotul11@') {
      setIsAuthenticated(true);
      setPasswordError(false);
      setPasswordInput('');
    } else {
      setPasswordError(true);
    }
  };
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);

  // Form states for Add / Edit
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('three_piece');
  const [formPrice, setFormPrice] = useState<number>(1500);
  const [formOldPrice, setFormOldPrice] = useState<number>(2000);
  const [formStockCount, setFormStockCount] = useState<number>(50);
  const [formTag, setFormTag] = useState('New Arrival');
  const [formFabric, setFormFabric] = useState('Pure Cotton');
  const [formWorkType, setFormWorkType] = useState('Digital Print & Embroidery');
  const [formSizes, setFormSizes] = useState('M (38"), L (40"), XL (42"), Unstitched');
  const [formImg1, setFormImg1] = useState('');
  const [formImg2, setFormImg2] = useState('');
  const [formImg3, setFormImg3] = useState('');
  const [formDesc, setFormDesc] = useState('Premium original designer apparel crafted with luxury fabric and intricate detailing.');

  const totalRevenue = orders.reduce((acc, ord) => acc + ord.totalPrice, 0);
  const pendingOrders = orders.filter(o => o.status === 'Pending').length;

  const resetForm = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('three_piece');
    setFormPrice(1500);
    setFormOldPrice(2000);
    setFormStockCount(50);
    setFormTag('New Arrival');
    setFormFabric('Pure Cotton');
    setFormWorkType('Digital Print & Embroidery');
    setFormSizes('M (38"), L (40"), XL (42"), Unstitched');
    setFormImg1('');
    setFormImg2('');
    setFormImg3('');
    setFormDesc('Premium original designer apparel crafted with luxury fabric and intricate detailing.');
  };

  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);

  const handleImageFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setImg: (dataUrl: string) => void,
    slotNumber: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check raw file size limit (max 15MB)
    if (file.size > 15 * 1024 * 1024) {
      alert('ছবিটি অনেক বড় (১৫ মেগাবাইটের বেশি)। দয়া করে ১৫ মেগাবাইটের কম সাইজের ছবি সিলেক্ট করুন।');
      return;
    }

    setUploadingSlot(slotNumber);

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (!result) {
        setUploadingSlot(null);
        return;
      }

      const img = new Image();
      img.src = result;
      img.onload = async () => {
        const maxWidth = 800;
        const maxHeight = 1000;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        let compressed = result;

        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          compressed = canvas.toDataURL('image/jpeg', 0.85);
        }

        try {
          // Direct unsigned upload to Cloudinary API using FormData (works on Netlify and all static sites)
          const formData = new FormData();
          formData.append('file', compressed);
          formData.append('upload_preset', 'rs17pknq');
          formData.append('folder', 'products');

          const resp = await fetch('https://api.cloudinary.com/v1_1/kdfp5mp4/image/upload', {
            method: 'POST',
            body: formData,
          });

          const data = await resp.json();

          if (data.secure_url) {
            console.log('Direct Cloudinary Upload Success:', data.secure_url);
            setImg(data.secure_url);
          } else {
            console.error('Cloudinary direct upload error:', data);
            // Fallback to local server endpoint if available
            try {
              const serverResp = await fetch('/api/cloudinary/upload', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: compressed }),
              });
              const text = await serverResp.text();
              if (text.startsWith('{')) {
                const serverData = JSON.parse(text);
                if (serverData.success && serverData.url) {
                  setImg(serverData.url);
                  return;
                }
              }
            } catch (fallbackErr) {
              console.warn('Server fallback upload failed:', fallbackErr);
            }

            alert('Cloudinary-তে ছবি আপলোড করা সম্ভব হয়নি: ' + (data.error?.message || 'Check upload preset rs17pknq'));
          }
        } catch (err: any) {
          console.error('Cloudinary upload fetch error:', err);
          alert('ক্লাউডিনারিতে ছবি আপলোডের সময় কানেকশন সমস্যা হয়েছে: ' + (err.message || 'Network error'));
        } finally {
          setUploadingSlot(null);
        }
      };
    };
    reader.readAsDataURL(file);
  };

  const handleStartEdit = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormPrice(p.price);
    setFormOldPrice(p.oldPrice || 0);
    setFormStockCount(p.stockCount !== undefined ? p.stockCount : 50);
    setFormTag(p.tag);
    setFormFabric(p.fabric);
    setFormWorkType(p.workType || '');
    setFormSizes(p.sizes.join(', '));
    setFormImg1(p.img1);
    setFormImg2(p.img2);
    setFormImg3(p.img3);
    setFormDesc(p.description);
    setActiveTab('add_product');
  };

  const handleConfirmDeleteProduct = async (productToDelete: Product) => {
    const targetName = productToDelete.name || 'প্রোডাক্ট';
    const id = productToDelete.id;
    const docId = (productToDelete as any).docId;
    const images = [productToDelete.img1, productToDelete.img2, productToDelete.img3].filter(Boolean);

    setDeletingProduct(null);

    if (editingProduct?.id === id) {
      resetForm();
      setActiveTab('products');
    }

    setToastMessage(`'${targetName}' সফলভাবে ডিলিট করা হয়েছে! (Product deleted successfully!)`);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);

    try {
      await onDeleteProduct(id, docId, images);
    } catch (err: any) {
      console.error('[AdminPanel] Delete product error:', err);
      alert('প্রোডাক্ট ডিলিট করতে সমস্যা হয়েছে: ' + (err?.message || 'Error'));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingProduct) return;

    setIsSubmittingProduct(true);
    const sizesArray = formSizes.split(',').map(s => s.trim()).filter(Boolean);
    const finalImg1 = formImg1 || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80';

    try {
      if (editingProduct) {
        await onUpdateProduct({
          ...editingProduct,
          name: formName,
          category: formCategory,
          price: formPrice,
          oldPrice: formOldPrice || undefined,
          stockCount: formStockCount,
          inStock: formStockCount > 0,
          tag: formTag,
          fabric: formFabric,
          workType: formWorkType,
          sizes: sizesArray,
          img1: finalImg1,
          img2: formImg2,
          img3: formImg3,
          description: formDesc
        });
        setToastMessage(`'${formName}' প্রোডাক্টটি সফলভাবে ফায়ারবেস ডেটাবেসে আপডেট হয়েছে!`);
      } else {
        await onAddProduct({
          name: formName,
          category: formCategory,
          price: formPrice,
          oldPrice: formOldPrice || undefined,
          stockCount: formStockCount,
          inStock: formStockCount > 0,
          tag: formTag,
          fabric: formFabric,
          workType: formWorkType,
          sizes: sizesArray,
          img1: finalImg1,
          img2: formImg2,
          img3: formImg3,
          description: formDesc
        });
        setToastMessage(`'${formName}' প্রোডাক্টটি সফলভাবে ফায়ারবেস ডেটাবেসে সেভ হয়েছে!`);
      }

      resetForm();
      setActiveTab('products');
    } catch (err: any) {
      console.error('[AdminPanel] Product submission error:', err);
      alert('প্রোডাক্ট সেভ করার সময় ফায়ারবেসে সমস্যা হয়েছে: ' + (err?.message || 'Error'));
    } finally {
      setIsSubmittingProduct(false);
      setTimeout(() => {
        setToastMessage(null);
      }, 4000);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
        <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-200 relative space-y-4">
          <button
            onClick={() => {
              setPasswordInput('');
              setPasswordError(false);
              onClose();
            }}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">এডমিন প্যানেল সিকিউরিটি লগইন</h3>
            <p className="text-xs text-slate-500">
              প্রোডাক্ট আপলোড করতে সঠিক এডমিন পাসওয়ার্ড লিখুন
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <div>
              <div className="relative">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="পাসওয়ার্ড লিখুন..."
                  autoFocus
                  className="w-full px-3.5 py-2.5 pl-10 text-xs font-bold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-800"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
              {passwordError && (
                <p className="text-[11px] font-bold text-rose-600 mt-1.5 text-center">
                  ⚠️ ভুল পাসওয়ার্ড! সঠিক এডমিন পাসওয়ার্ড প্রবেশ করান।
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-colors"
            >
              প্যানেলে প্রবেশ করুন
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200">
        
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center font-bold text-white">
              Q
            </div>
            <div>
              <h2 className="font-bold text-sm md:text-base">Queen's Wardrobr - Product Upload & Store Manager</h2>
              <p className="text-[10px] text-slate-400">নতুন প্রোডাক্ট আপলোড ও ক্যাটালগ ম্যানেজমেন্ট প্যানেল</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 flex items-center justify-between gap-2 overflow-x-auto text-xs font-bold">
          <div className="flex gap-2 py-2">
            <button
              onClick={() => {
                resetForm();
                setActiveTab('add_product');
              }}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                activeTab === 'add_product'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-rose-50'
              }`}
            >
              <Plus className="w-4 h-4 text-emerald-300" />
              <span>নতুন প্রোডাক্ট আপলোড (Add Product)</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                activeTab === 'products'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-rose-50'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>আপলোডকৃত প্রোডাক্ট সমূহ ({products.length})</span>
            </button>
          </div>

          <button
            onClick={() => {
              if (confirm('আপনি কি পূর্বনির্ধারিত ডেমো ক্যাটালগ রিবুট করতে চান?')) {
                onResetProducts();
              }
            }}
            className="text-[11px] font-semibold text-slate-500 hover:text-rose-700 flex items-center gap-1 py-2 px-2"
            title="Reset default catalog"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Catalog</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          
          {/* TAB 1: Product Inventory */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm text-slate-800">
                  Apparel Inventory ({products.length} total)
                </h3>
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setActiveTab('add_product');
                  }}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Product</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {products.map((p, idx) => (
                  <div
                    key={`admin-prod-${p.id}-${idx}`}
                    className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex gap-3 items-center"
                  >
                    <img
                      src={p.img1}
                      alt=""
                      className="w-16 h-20 object-cover rounded-xl shrink-0 bg-white border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0 text-xs">
                      <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded">
                        {p.category}
                      </span>
                      <h4 className="font-bold text-slate-900 truncate mt-1">{p.name}</h4>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-rose-700 font-extrabold">৳ {p.price}</p>
                        <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border border-slate-300">
                          <span className="text-[10px] font-extrabold text-slate-500">স্টক:</span>
                          <input
                            type="number"
                            min="0"
                            value={p.stockCount !== undefined ? p.stockCount : 50}
                            onChange={(e) => {
                              const newStock = Math.max(0, parseInt(e.target.value) || 0);
                              onUpdateProduct({
                                ...p,
                                stockCount: newStock,
                                inStock: newStock > 0
                              });
                            }}
                            className="w-12 text-center text-[11px] font-black p-0 border-none focus:outline-none focus:ring-0 text-slate-900"
                            title="স্টক আপডেট করুন"
                          />
                          <span className="text-[10px] text-slate-400">টি</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => handleStartEdit(p)}
                          className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          onClick={() => setDeletingProduct(p)}
                          className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Add/Edit Product Form */}
          {activeTab === 'add_product' && (
            <form onSubmit={handleFormSubmit} className="space-y-4 max-w-2xl mx-auto bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="font-bold text-base text-slate-900 border-b pb-2">
                {editingProduct ? 'Edit Product Details' : 'Add New Apparel Item'}
              </h3>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Premium Embroidered Cotton Three-Piece"
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                    className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-1 focus:ring-rose-500"
                  >
                    {CATEGORIES.filter(c => c.key !== 'all').map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Badge Tag</label>
                  <input
                    type="text"
                    value={formTag}
                    onChange={(e) => setFormTag(e.target.value)}
                    placeholder="New Arrival, Best Seller, Hot Sale"
                    className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Sale Price (৳) *</label>
                  <input
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-1 focus:ring-rose-500 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Regular Price (৳)</label>
                  <input
                    type="number"
                    value={formOldPrice}
                    onChange={(e) => setFormOldPrice(Number(e.target.value))}
                    className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-1 focus:ring-rose-500 text-slate-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Stock Quantity (স্টক) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formStockCount}
                    onChange={(e) => setFormStockCount(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs p-2.5 bg-white border border-rose-300 rounded-xl focus:ring-1 focus:ring-rose-500 font-black text-rose-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Fabric Description *</label>
                <input
                  type="text"
                  required
                  value={formFabric}
                  onChange={(e) => setFormFabric(e.target.value)}
                  placeholder="e.g. 100% Pure Combed Cotton"
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Available Sizes (Comma separated)</label>
                <input
                  type="text"
                  value={formSizes}
                  onChange={(e) => setFormSizes(e.target.value)}
                  placeholder="Unstitched, M (38), L (40), XL (42)"
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-1 focus:ring-rose-500"
                />
              </div>

              {/* Product 3-Image Gallery Upload Section */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-rose-600" />
                    <span>প্রোডাক্টের ৩ টি ছবি আপলোড করুন (Product Gallery 3 Pics) *</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">
                    গ্যালারি থেকে সরাসরি ছবি আপলোড করুন
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Image 1 */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2 flex flex-col justify-between shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-800">১ম ছবি (Main Cover) *</span>
                      {uploadingSlot === 1 ? (
                        <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold animate-pulse">Uploading...</span>
                      ) : formImg1 ? (
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">Cloudinary OK</span>
                      ) : null}
                    </div>

                    <div className="relative aspect-square rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center">
                      {uploadingSlot === 1 ? (
                        <div className="text-center p-2 text-rose-600 space-y-1">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-rose-600" />
                          <span className="text-[10px] font-bold block">ক্লাউডিনারিতে আপলোড হচ্ছে...</span>
                        </div>
                      ) : formImg1 ? (
                        <img src={formImg1} alt="Preview 1" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-center p-2 text-slate-400">
                          <ImageIcon className="w-7 h-7 mx-auto mb-1 opacity-40" />
                          <span className="text-[10px]">ছবি দেওয়া হয়নি</span>
                        </div>
                      )}
                    </div>

                    <label className="cursor-pointer bg-rose-600 hover:bg-rose-700 text-white rounded-xl py-2 px-3 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs">
                      <Upload className="w-3.5 h-3.5 shrink-0" />
                      <span>{uploadingSlot === 1 ? 'আপলোড হচ্ছে...' : '1st Pic Upload (গ্যালারি)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingSlot !== null}
                        onChange={(e) => handleImageFileChange(e, setFormImg1, 1)}
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="অথবা ইমেজের ওয়েব লিংক দিন (ঐচ্ছিক)"
                      value={formImg1}
                      onChange={(e) => setFormImg1(e.target.value)}
                      className="w-full text-[10px] p-2 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-rose-500"
                    />
                  </div>

                  {/* Image 2 */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2 flex flex-col justify-between shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-800">২য় ছবি (Angle View)</span>
                      {uploadingSlot === 2 ? (
                        <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold animate-pulse">Uploading...</span>
                      ) : formImg2 ? (
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">Cloudinary OK</span>
                      ) : null}
                    </div>

                    <div className="relative aspect-square rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center">
                      {uploadingSlot === 2 ? (
                        <div className="text-center p-2 text-rose-600 space-y-1">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-rose-600" />
                          <span className="text-[10px] font-bold block">ক্লাউডিনারিতে আপলোড হচ্ছে...</span>
                        </div>
                      ) : formImg2 ? (
                        <img src={formImg2} alt="Preview 2" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-center p-2 text-slate-400">
                          <ImageIcon className="w-7 h-7 mx-auto mb-1 opacity-40" />
                          <span className="text-[10px]">ছবি দেওয়া হয়নি</span>
                        </div>
                      )}
                    </div>

                    <label className="cursor-pointer bg-rose-600 hover:bg-rose-700 text-white rounded-xl py-2 px-3 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs">
                      <Upload className="w-3.5 h-3.5 shrink-0" />
                      <span>{uploadingSlot === 2 ? 'আপলোড হচ্ছে...' : '2nd Pic Upload (গ্যালারি)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingSlot !== null}
                        onChange={(e) => handleImageFileChange(e, setFormImg2, 2)}
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="অথবা ইমেজের ওয়েব লিংক দিন (ঐচ্ছিক)"
                      value={formImg2}
                      onChange={(e) => setFormImg2(e.target.value)}
                      className="w-full text-[10px] p-2 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-rose-500"
                    />
                  </div>

                  {/* Image 3 */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2 flex flex-col justify-between shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-800">৩য় ছবি (Detail View)</span>
                      {uploadingSlot === 3 ? (
                        <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold animate-pulse">Uploading...</span>
                      ) : formImg3 ? (
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">Cloudinary OK</span>
                      ) : null}
                    </div>

                    <div className="relative aspect-square rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center">
                      {uploadingSlot === 3 ? (
                        <div className="text-center p-2 text-rose-600 space-y-1">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-rose-600" />
                          <span className="text-[10px] font-bold block">ক্লাউডিনারিতে আপলোড হচ্ছে...</span>
                        </div>
                      ) : formImg3 ? (
                        <img src={formImg3} alt="Preview 3" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-center p-2 text-slate-400">
                          <ImageIcon className="w-7 h-7 mx-auto mb-1 opacity-40" />
                          <span className="text-[10px]">ছবি দেওয়া হয়নি</span>
                        </div>
                      )}
                    </div>

                    <label className="cursor-pointer bg-rose-600 hover:bg-rose-700 text-white rounded-xl py-2 px-3 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs">
                      <Upload className="w-3.5 h-3.5 shrink-0" />
                      <span>{uploadingSlot === 3 ? 'আপলোড হচ্ছে...' : '3rd Pic Upload (গ্যালারি)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingSlot !== null}
                        onChange={(e) => handleImageFileChange(e, setFormImg3, 3)}
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="অথবা ইমেজের ওয়েব লিংক দিন (ঐচ্ছিক)"
                      value={formImg3}
                      onChange={(e) => setFormImg3(e.target.value)}
                      className="w-full text-[10px] p-2 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-rose-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingProduct}
                  className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white font-bold text-xs rounded-xl shadow-md transition-colors min-w-[120px] flex items-center justify-center gap-2"
                >
                  {isSubmittingProduct ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>সেভ হচ্ছে...</span>
                    </>
                  ) : (
                    <span>{editingProduct ? 'Save Changes' : 'Save Product'}</span>
                  )}
                </button>

                {editingProduct && (
                  <button
                    type="button"
                    onClick={() => setDeletingProduct(editingProduct)}
                    className="px-4 py-3 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Product</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="px-5 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

        </div>

      </div>

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-60 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-slide-up text-xs font-bold">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Delete Product Custom Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-rose-100 text-center space-y-4">
            <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                প্রোডাক্টটি ডিলিট করতে চান?
              </h3>
              <p className="text-xs text-slate-500">
                এই প্রোডাক্টটি ডিলিট করলে শপ থেকে স্থায়ীভাবে মুছে যাবে।
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center gap-3 text-left">
              <img
                src={deletingProduct.img1}
                alt=""
                className="w-12 h-14 object-cover rounded-xl shrink-0 bg-white border border-slate-200"
              />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-slate-900 truncate">
                  {deletingProduct.name}
                </h4>
                <p className="text-xs font-bold text-rose-700 mt-0.5">
                  ৳ {deletingProduct.price}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleConfirmDeleteProduct(deletingProduct)}
                className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                হ্যাঁ, ডিলিট করুন
              </button>
              <button
                onClick={() => setDeletingProduct(null)}
                className="w-full py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition-colors"
              >
                বাতিল করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
