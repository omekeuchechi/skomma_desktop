import { create } from 'zustand';
import { Shopkeeper } from '../types';
import { shopkeeperApi } from '../services/shopApi';

interface InventoryState {
  shopkeeper: Shopkeeper | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadShopkeeper: () => Promise<void>;
  loadInventory: () => Promise<void>;
  purchaseProduct: (productId: string, quantity: number) => Promise<void>;
  assignProductToShop: (productId: string, shopId: string) => void;
  updateShopkeeper: (data: Partial<Shopkeeper>) => Promise<void>;
  setError: (error: string | null) => void;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  shopkeeper: null,
  isLoading: false,
  error: null,

  loadShopkeeper: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await shopkeeperApi.getShopkeeper();
      if (response.success && response.data) {
        set({ shopkeeper: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to load shopkeeper', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to load shopkeeper', isLoading: false });
    }
  },

  loadInventory: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await shopkeeperApi.getShopkeeperInventory();
      if (response.success && response.data) {
        set({
          shopkeeper: get().shopkeeper ? { ...get().shopkeeper!, inventory: response.data } : null,
          isLoading: false
        });
      } else {
        set({ error: response.error || 'Failed to load inventory', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to load inventory', isLoading: false });
    }
  },

  purchaseProduct: async (productId: string, quantity: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await shopkeeperApi.purchaseProductForInventory(productId, quantity);
      if (response.success && response.data) {
        set({ shopkeeper: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to purchase product', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to purchase product', isLoading: false });
    }
  },

  assignProductToShop: (productId: string, shopId: string) => {
    const shopkeeper = get().shopkeeper;
    if (shopkeeper) {
      const updatedInventory = {
        ...shopkeeper.inventory,
        products: shopkeeper.inventory.products.map(item =>
          item.productId === productId ? { ...item, assignedShopId: shopId } : item
        )
      };
      set({ shopkeeper: { ...shopkeeper, inventory: updatedInventory } });
    }
  },

  updateShopkeeper: async (data: Partial<Shopkeeper>) => {
    const shopkeeper = get().shopkeeper;
    if (!shopkeeper) return;

    set({ isLoading: true, error: null });
    try {
      const response = await shopkeeperApi.updateShopkeeper(data);
      if (response.success && response.data) {
        set({ shopkeeper: response.data, isLoading: false });
      } else {
        set({ error: response.error || 'Failed to update shopkeeper', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to update shopkeeper', isLoading: false });
    }
  },

  setError: (error: string | null) => {
    set({ error });
  },
}));
