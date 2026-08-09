export type ProductCategory = 
  | 'all'
  | 'three_piece'
  | 'saree'
  | 'kurti'
  | 'lehenga_gown'
  | 'hijab_abaya'
  | 'jewelry'
  | 'ladies_bag'
  | 'ladies_watch'
  | 'cosmetics'
  | 'western'
  | 'nightwear'
  | 'accessories';

export interface Product {
  id: number;
  name: string;
  category: ProductCategory;
  price: number;
  oldPrice?: number;
  tag: string; // e.g. 'New Arrival', 'Best Seller', 'Trending', 'Hot Sale', 'Exclusive'
  img1: string;
  img2: string;
  img3: string;
  fabric: string; // e.g., 'Pure Cotton', 'Jamdani Silk', 'Cherry Georgette'
  workType?: string; // e.g., 'Heavy Zari Embroidery', 'Digital Print', 'Handloom'
  sizes: string[]; // e.g., ['S', 'M', 'L', 'XL', 'XXL', 'Unstitched']
  colors?: string[];
  description: string;
  dupattaFabric?: string;
  salwarFabric?: string;
  kameezLength?: string;
  inStock: boolean;
  stockCount?: number;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor?: string;
}

export interface Order {
  id: string;
  timestamp: string;
  customerName: string;
  customerPhone: string;
  customerAltPhone?: string;
  district: string;
  thana: string;
  address: string;
  paymentMethod: 'cod' | 'bkash' | 'nagad';
  senderPhone?: string;
  trxId?: string;
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  totalPrice: number;
  promoCode?: string;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  notes?: string;
}

export interface PromoCode {
  code: string;
  type: 'fixed' | 'percent';
  amount: number;
  minSpend: number;
  description: string;
}

export interface Review {
  id: number;
  author: string;
  location: string;
  rating: number;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
  productName?: string;
  avatar: string;
}
