import { create } from 'zustand';
import { Cart, CartItem, Product } from '../types';
import { cartApi } from '../services/shopApi';

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadCart: () => Promise<void>;
  addToCart: (item: Omit<CartItem, 'product'>, product: Product) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  setError: (error: string | null) => void;
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  isLoading: false,
  error: null,

  loadCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await cartApi.getCart();
      if (response.success && response.data) {
        set({ cart: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to load cart', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to load cart', isLoading: false });
    }
  },

  addToCart: async (item: Omit<CartItem, 'product'>, product: Product) => {
    set({ isLoading: true, error: null });
    try {
      const response = await cartApi.addToCart(item);
      if (response.success && response.data) {
        // Attach product data to cart items
        const cartWithProducts: Cart = {
          ...response.data,
          items: response.data.items.map(cartItem => ({
            ...cartItem,
            product: cartItem.productId === item.productId ? product : cartItem.product
          }))
        };
        set({ cart: cartWithProducts, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to add to cart', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to add to cart', isLoading: false });
    }
  },

  removeFromCart: async (productId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await cartApi.removeFromCart(productId);
      if (response.success && response.data) {
        set({ cart: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to remove from cart', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to remove from cart', isLoading: false });
    }
  },

  updateQuantity: async (productId: string, quantity: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await cartApi.updateCartItemQuantity(productId, quantity);
      if (response.success && response.data) {
        set({ cart: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to update quantity', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to update quantity', isLoading: false });
    }
  },

  clearCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await cartApi.clearCart();
      if (response.success && response.data) {
        set({ cart: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to clear cart', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to clear cart', isLoading: false });
    }
  },

  setError: (error: string | null) => {
    set({ error });
  },
}));
