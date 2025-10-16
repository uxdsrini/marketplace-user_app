import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBkEaoFY33JQMKHSuuO93gIvBmEJ1Su67U",
  authDomain: "listing-business-6f8d2.firebaseapp.com",
  projectId: "listing-business-6f8d2",
  storageBucket: "listing-business-6f8d2.firebasestorage.app",
  messagingSenderId: "432679788303",
  appId: "1:432679788303:web:7a7e7e7282ba3f3ddde87a"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export type FirebaseStore = {
  id: string;
  name?: string;
  address?: string;
  phone?: string;
  latitude?: number;
  longitude?: number;
  image?: string;
  rating?: number;
  category?: string;
  description?: string;
  isActive?: boolean;
  createdAt?: any;
  [key: string]: any;
};

export type FirebaseProduct = {
  id: string;
  storeId: string;
  name: string;
  description?: string;
  category?: string;
  image?: string;
  price: number;
  unit?: string;
  inStock?: boolean;
  createdAt?: any;
  [key: string]: any;
};
