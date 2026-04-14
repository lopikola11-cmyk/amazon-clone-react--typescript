// cartStore.tsx
import { create } from 'zustand';
import axios from 'axios';

type product = { 
  keywords: string[];
  id: string;
  image: string;
  name: string;
  rating: { stars: number; count: number };
  priceCents: number;
  createdAt: string;
  updatedAt: string;
};

export type Checkout1 = {
  id: number;
  productId: string;
  quantity: number;
  deliveryOptionId: string;
  updatedAt: string;
  product: product;
};

type Cart = { 
  checkouts: Checkout1[] | null; // ✅ null = loading, [] = empty
  isLoaded: boolean;

  setCheckouts: (newCheckouts: Checkout1[]) => void;
  getCheckouts: () => Promise<void>;

  quantity: number | null;
  setQuantity: (newQuantity: number | null) => void;
};

export const useCartStore = create<Cart>((set) => ({
  checkouts: null, // ✅ loading state
  isLoaded: false,

  setCheckouts: (newCheckouts) =>
    set({ 
      checkouts: newCheckouts, 
      isLoaded: true 
    }),

  getCheckouts: async () => {
    try {
      const response = await axios.get('/api/cart-items?expand=product');
      set({ 
        checkouts: response.data as Checkout1[], 
        isLoaded: true 
      });
    } catch (error) {
      console.error("Failed to load cart:", error);
      set({ 
        checkouts: [], // ✅ empty cart if failed
        isLoaded: true 
      });
    }
  },

  quantity: null,
  setQuantity: (newQuantity) => set({ quantity: newQuantity })
}));