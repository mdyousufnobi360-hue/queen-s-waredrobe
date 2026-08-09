import { ProductCategory } from '../types';
import threePieceImg from '../assets/images/three_piece_woman_1785838613295.jpg';
import lehengaGownImg from '../assets/images/lehenga_gown_woman_1785839173254.jpg';
import ladiesBagImg from '../assets/images/ladies_bag_category_1785842733205.jpg';

export interface CategoryInfo {
  key: ProductCategory;
  labelBn: string;
  labelEn: string;
  iconName: string;
  description: string;
  image: string;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    key: 'all',
    labelBn: 'Clothing & Fashion',
    labelEn: 'Clothing & Fashion',
    iconName: 'LayoutGrid',
    description: 'Explore our complete luxury women couture collection',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=250'
  },
  {
    key: 'three_piece',
    labelBn: 'Three Piece',
    labelEn: 'Three Piece',
    iconName: 'Shirt',
    description: 'Cotton digital print, silk & embroidered three-piece sets',
    image: threePieceImg
  },
  {
    key: 'kurti',
    labelBn: 'Womens Top Wear',
    labelEn: 'Womens Top Wear',
    iconName: 'Scissors',
    description: 'Stylish ready-to-wear kurtis & modern two-piece sets',
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&q=80&w=250'
  },
  {
    key: 'saree',
    labelBn: 'Saree Collection',
    labelEn: 'Saree Collection',
    iconName: 'Sparkles',
    description: 'Exclusive Jamdani, Katan, Pure Silk & Organza Sarees',
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=250'
  },
  {
    key: 'lehenga_gown',
    labelBn: 'Lehenga & Gowns',
    labelEn: 'Lehenga & Gowns',
    iconName: 'Crown',
    description: 'Designer evening gowns & bridal wedding lehengas',
    image: lehengaGownImg
  },
  {
    key: 'hijab_abaya',
    labelBn: 'Hijab & Abaya',
    labelEn: 'Hijab & Abaya',
    iconName: 'Heart',
    description: 'Premium Dubai Georgette abayas & luxury hijabs',
    image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&q=80&w=250'
  },
  {
    key: 'jewelry',
    labelBn: 'Jewelry',
    labelEn: 'Jewelry',
    iconName: 'Gem',
    description: 'Royal necklaces, kundan earrings & bridal jewelry sets',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=250'
  },
  {
    key: 'ladies_bag',
    labelBn: 'Ladies Bags',
    labelEn: 'Ladies Bags',
    iconName: 'ShoppingBag',
    description: 'Luxury handbags, designer totes & bridal party clutches',
    image: ladiesBagImg
  },
  {
    key: 'ladies_watch',
    labelBn: 'Ladies Watch',
    labelEn: 'Ladies Watch',
    iconName: 'Watch',
    description: 'Exclusive magnet strap wristwatches, crystal dials & bracelet sets',
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&q=80&w=250'
  },
  {
    key: 'cosmetics',
    labelBn: 'Ladies Cosmetics',
    labelEn: 'Ladies Cosmetics',
    iconName: 'Sparkles',
    description: 'Premium matte lipsticks, bridal makeup palettes & skincare',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=250'
  },
  {
    key: 'western',
    labelBn: 'Western Wear',
    labelEn: 'Western Wear',
    iconName: 'ShoppingBag',
    description: 'Modern chic tops, blazers, summer maxi dresses',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=250'
  }
];


