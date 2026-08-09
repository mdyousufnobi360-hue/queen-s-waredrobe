import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Product } from '../types';

// Initialize Firebase with exact config
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);

const PRODUCTS_COLLECTION = 'products';
const ORDERS_COLLECTION = 'orders';
const COMPLAINTS_COLLECTION = 'complaints';

/**
 * Helper to recursively remove all undefined values from an object,
 * preventing Firestore 'Unsupported field value: undefined' write errors.
 */
function removeUndefinedFields<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(removeUndefinedFields) as unknown as T;
  }
  const clean: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      clean[key] = typeof val === 'object' && val !== null ? removeUndefinedFields(val) : val;
    }
  }
  return clean as T;
}

/**
 * Subscribe to real-time products list directly from Firebase Firestore using onSnapshot().
 * Every device listening to onSnapshot will receive instant updates without page refresh.
 */
export function subscribeToProducts(onProductsChange: (products: Product[]) => void) {
  const productsRef = collection(db, PRODUCTS_COLLECTION);

  const unsubscribe = onSnapshot(
    productsRef,
    (snapshot) => {
      const products: Product[] = [];
      const seenIds = new Set<string | number>();

      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        const rawId = docSnap.id;
        const numericOrStrId = !isNaN(Number(data.id || rawId)) ? Number(data.id || rawId) : (data.id || rawId);

        if (!seenIds.has(numericOrStrId)) {
          seenIds.add(numericOrStrId);
          products.push({
            ...data,
            id: numericOrStrId,
            docId: docSnap.id,
            name: data.name || data.title || 'Untitled Product',
            price: Number(data.price) || 0,
            oldPrice: data.oldPrice ? Number(data.oldPrice) : 0,
            img1: data.img1 || data.imageUrl || '',
          } as Product & { docId?: string });
        }
      });

      // Sort products descending by ID or createdAt
      products.sort((a, b) => Number(b.id) - Number(a.id));

      onProductsChange(products);
    },
    (error) => {
      console.error('[Firestore] Real-time products listener error:', error);
      onProductsChange([]);
    }
  );

  return unsubscribe;
}

/**
 * Add a new product document directly into the Firestore collection ('products') using addDoc or setDoc.
 * Includes createdAt: serverTimestamp().
 */
export async function addProductToFirestore(product: Product | Omit<Product, 'id'>): Promise<Product> {
  const numericId = 'id' in product && product.id ? product.id : Date.now();
  
  const rawProduct = {
    id: numericId,
    name: product.name || 'Untitled Product',
    title: product.name || 'Untitled Product', // for compatibility with title requirement
    category: product.category || 'all',
    price: Number(product.price) || 0,
    oldPrice: product.oldPrice ? Number(product.oldPrice) : 0,
    tag: product.tag || 'New Arrival',
    fabric: product.fabric || 'Cotton',
    workType: product.workType || '',
    sizes: Array.isArray(product.sizes) ? product.sizes : [],
    img1: product.img1 || '',
    imageUrl: product.img1 || '', // for compatibility with imageUrl requirement
    img2: product.img2 || '',
    img3: product.img3 || '',
    description: product.description || '',
    inStock: product.inStock ?? true,
    stockCount: product.stockCount ?? 50,
  };

  const cleanProduct = removeUndefinedFields({
    ...rawProduct,
    createdAt: serverTimestamp(),
  });

  const productsRef = collection(db, PRODUCTS_COLLECTION);
  const docRef = await addDoc(productsRef, cleanProduct);
  
  console.log('[Firestore] Successfully added product to Firestore collection (Doc ID):', docRef.id);
  
  return {
    ...rawProduct,
    docId: docRef.id,
  } as Product;
}

/**
 * Update an existing product document in Firestore
 */
export async function updateProductInFirestore(id: number | string, updatedData: Partial<Product>): Promise<void> {
  const docRef = doc(db, PRODUCTS_COLLECTION, String(id));
  const cleanData = removeUndefinedFields({
    ...updatedData,
    updatedAt: serverTimestamp(),
  });

  try {
    await updateDoc(docRef, cleanData);
    console.log('[Firestore] Successfully updated product in Firestore:', id);
  } catch (err) {
    // If updateDoc by custom string ID fails, setDoc to ensure document exists
    await setDoc(docRef, cleanData, { merge: true });
    console.log('[Firestore] SetDoc merged product in Firestore:', id);
  }
}

/**
 * Delete a product document from Firestore
 */
export async function deleteProductFromFirestore(id: number | string, docId?: string): Promise<void> {
  let deletedCount = 0;

  // 1. If docId is explicitly provided, delete that document directly
  if (docId) {
    try {
      const docRefByDocId = doc(db, PRODUCTS_COLLECTION, docId);
      await deleteDoc(docRefByDocId);
      console.log('[Firestore] Successfully deleted product by docId:', docId);
      deletedCount++;
    } catch (e) {
      console.warn('[Firestore] Could not delete by docId:', docId, e);
    }
  }

  // 2. Try deleting by string id as doc key
  try {
    const docRefById = doc(db, PRODUCTS_COLLECTION, String(id));
    await deleteDoc(docRefById);
    console.log('[Firestore] Deleted product by string ID:', id);
    deletedCount++;
  } catch (e) {
    // ignore if doc key doesn't match string id
  }

  // 3. Query collection where field `id` matches numeric or string id
  try {
    const productsRef = collection(db, PRODUCTS_COLLECTION);

    // Check numeric id
    const numId = Number(id);
    if (!isNaN(numId)) {
      const qNum = query(productsRef, where('id', '==', numId));
      const snapNum = await getDocs(qNum);
      for (const docSnap of snapNum.docs) {
        await deleteDoc(docSnap.ref);
        console.log('[Firestore] Deleted matching document by field id (num):', docSnap.id);
        deletedCount++;
      }
    }

    // Check string id
    const qStr = query(productsRef, where('id', '==', String(id)));
    const snapStr = await getDocs(qStr);
    for (const docSnap of snapStr.docs) {
      await deleteDoc(docSnap.ref);
      console.log('[Firestore] Deleted matching document by field id (str):', docSnap.id);
      deletedCount++;
    }
  } catch (err) {
    console.warn('[Firestore] Error querying and deleting matching product docs:', err);
  }

  console.log(`[Firestore] Total documents deleted for product ${id}: ${deletedCount}`);
}

/**
 * Helper to delete Cloudinary images associated with a product
 */
export async function deleteCloudinaryImages(imageUrls: (string | undefined)[]): Promise<void> {
  const validUrls = imageUrls.filter((url): url is string => Boolean(url && url.includes('cloudinary.com')));
  for (const url of validUrls) {
    try {
      await fetch('/api/cloudinary/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      console.log('[Cloudinary] Triggered deletion for URL:', url);
    } catch (err) {
      console.warn('[Cloudinary] Failed to delete image:', url, err);
    }
  }
}

/**
 * Save customer order to Firestore
 */
export async function saveOrderToFirestore(orderData: any): Promise<void> {
  try {
    const ordersRef = collection(db, ORDERS_COLLECTION);
    const cleanData = removeUndefinedFields({
      ...orderData,
      createdAt: serverTimestamp(),
    });
    await addDoc(ordersRef, cleanData);
    console.log('[Firestore] Order successfully saved.');
  } catch (err) {
    console.error('[Firestore] Failed to save order to Firestore:', err);
  }
}

/**
 * Save customer complaint to Firestore
 */
export async function saveComplaintToFirestore(complaintData: any): Promise<void> {
  try {
    const complaintsRef = collection(db, COMPLAINTS_COLLECTION);
    const cleanData = removeUndefinedFields({
      ...complaintData,
      createdAt: serverTimestamp(),
    });
    await addDoc(complaintsRef, cleanData);
    console.log('[Firestore] Complaint successfully saved.');
  } catch (err) {
    console.error('[Firestore] Failed to save complaint to Firestore:', err);
  }
}

