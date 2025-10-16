import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db, FirebaseStore, FirebaseProduct } from '../lib/firebase';

export async function getAllStores(): Promise<FirebaseStore[]> {
  try {
    const storesCollection = collection(db, 'stores');
    const storesSnapshot = await getDocs(storesCollection);

    const stores: FirebaseStore[] = [];
    storesSnapshot.forEach((doc) => {
      const data = doc.data();
      stores.push({
        id: doc.id,
        name: data.name || 'Store',
        address: data.address,
        phone: data.phone,
        latitude: data.latitude,
        longitude: data.longitude,
        image: data.image,
        rating: data.rating,
        category: data.category,
        description: data.description,
        isActive: data.isActive !== false,
        createdAt: data.createdAt,
        ...data
      } as FirebaseStore);
    });

    return stores.filter(store => store.isActive !== false);
  } catch (error) {
    console.error('Error fetching stores from Firebase:', error);
    return [];
  }
}

export async function getStoreById(storeId: string): Promise<FirebaseStore | null> {
  try {
    const storeDoc = doc(db, 'stores', storeId);
    const storeSnapshot = await getDoc(storeDoc);

    if (storeSnapshot.exists()) {
      const data = storeSnapshot.data();
      return {
        id: storeSnapshot.id,
        name: data.name || 'Store',
        address: data.address,
        phone: data.phone,
        latitude: data.latitude,
        longitude: data.longitude,
        image: data.image,
        rating: data.rating,
        category: data.category,
        description: data.description,
        isActive: data.isActive !== false,
        createdAt: data.createdAt,
        ...data
      } as FirebaseStore;
    }

    return null;
  } catch (error) {
    console.error('Error fetching store:', error);
    return null;
  }
}

export async function getProductsByStore(storeId: string): Promise<FirebaseProduct[]> {
  try {
    const productsCollection = collection(db, 'products');
    const productsQuery = query(productsCollection, where('storeId', '==', storeId));
    const productsSnapshot = await getDocs(productsQuery);

    const products: FirebaseProduct[] = [];
    productsSnapshot.forEach((doc) => {
      const data = doc.data();
      products.push({
        id: doc.id,
        storeId: data.storeId || storeId,
        name: data.name || '',
        description: data.description,
        category: data.category || 'General',
        image: data.image,
        price: data.price || 0,
        unit: data.unit || 'piece',
        inStock: data.inStock !== false,
        createdAt: data.createdAt,
        ...data
      } as FirebaseProduct);
    });

    return products.filter(product => product.inStock !== false);
  } catch (error) {
    console.error('Error fetching products from Firebase:', error);
    return [];
  }
}

export async function searchStoresByLocation(
  userLat: number,
  userLng: number,
  maxDistanceKm: number = 50
): Promise<FirebaseStore[]> {
  const allStores = await getAllStores();

  return allStores.filter(store => {
    if (!store.latitude || !store.longitude) return true;

    const distance = calculateDistance(userLat, userLng, store.latitude, store.longitude);
    return distance <= maxDistanceKm;
  }).sort((a, b) => {
    if (!a.latitude || !a.longitude) return 1;
    if (!b.latitude || !b.longitude) return -1;

    const distanceA = calculateDistance(userLat, userLng, a.latitude, a.longitude);
    const distanceB = calculateDistance(userLat, userLng, b.latitude, b.longitude);

    return distanceA - distanceB;
  });
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
