import {
  Product,
  Shop,
  Shopkeeper,
  Cart,
  Order,
  AvailableShop,
  ShopRental,
  ApiResponse,
  DeliveryAddress,
  CartItem
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:3000/api/v1';

// Helper to get auth token
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

/**
 * Product API
 */
export const productApi = {
  async getAllProducts(): Promise<ApiResponse<Product[]>> {
    const response = await fetch(`${API_BASE_URL}/products`);
    return response.json();
  },

  async getProductById(id: string): Promise<ApiResponse<Product>> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`);
    return response.json();
  },

  async getProductsByCategory(category: string): Promise<ApiResponse<Product[]>> {
    const response = await fetch(`${API_BASE_URL}/products?category=${category}`);
    return response.json();
  },

  async createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Product>> {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(product),
    });
    return response.json();
  },

  async updateProduct(id: string, product: Partial<Product>): Promise<ApiResponse<Product>> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(product),
    });
    return response.json();
  },

  async deleteProduct(id: string): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response.json();
  },
};

/**
 * Shop API
 */
export const shopApi = {
  async getShopById(shopId: string): Promise<ApiResponse<Shop>> {
    const response = await fetch(`${API_BASE_URL}/shops/${shopId}`);
    return response.json();
  },

  async getShopsByOwner(ownerId: string): Promise<ApiResponse<Shop[]>> {
    const response = await fetch(`${API_BASE_URL}/shops?ownerId=${ownerId}`);
    return response.json();
  },

  async getAvailableShops(): Promise<ApiResponse<AvailableShop[]>> {
    const response = await fetch(`${API_BASE_URL}/shops`);
    return response.json();
  },

  async createShop(shop: Omit<Shop, 'shopId' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Shop>> {
    const response = await fetch(`${API_BASE_URL}/shops`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(shop),
    });
    return response.json();
  },

  async updateShop(shopId: string, shop: Partial<Shop>): Promise<ApiResponse<Shop>> {
    const response = await fetch(`${API_BASE_URL}/shops/${shopId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(shop),
    });
    return response.json();
  },

  async renewShop(shopId: string): Promise<ApiResponse<Shop>> {
    const response = await fetch(`${API_BASE_URL}/rentals/${shopId}/renew`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async assignProductsToShop(shopId: string, productIds: string[]): Promise<ApiResponse<Shop>> {
    const response = await fetch(`${API_BASE_URL}/shops/${shopId}/products`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ productIds }),
    });
    return response.json();
  },
};

/**
 * Shopkeeper API
 */
export const shopkeeperApi = {
  async getShopkeeper(): Promise<ApiResponse<Shopkeeper>> {
    const response = await fetch(`${API_BASE_URL}/shopkeepers/me`, {
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async updateShopkeeper(data: Partial<Shopkeeper>): Promise<ApiResponse<Shopkeeper>> {
    const response = await fetch(`${API_BASE_URL}/shopkeepers/me`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async getShopkeeperInventory(): Promise<ApiResponse<Shopkeeper['inventory']>> {
    const response = await fetch(`${API_BASE_URL}/shopkeepers/me/inventory`, {
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async purchaseProductForInventory(productId: string, quantity: number): Promise<ApiResponse<Shopkeeper>> {
    const response = await fetch(`${API_BASE_URL}/shopkeepers/me/purchase`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ productId, quantity }),
    });
    return response.json();
  },
};

/**
 * Cart API
 */
export const cartApi = {
  async getCart(): Promise<ApiResponse<Cart>> {
    const response = await fetch(`${API_BASE_URL}/cart/me`, {
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async addToCart(item: Omit<CartItem, 'product'>): Promise<ApiResponse<Cart>> {
    const response = await fetch(`${API_BASE_URL}/cart/me`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(item),
    });
    return response.json();
  },

  async removeFromCart(productId: string): Promise<ApiResponse<Cart>> {
    const response = await fetch(`${API_BASE_URL}/cart/me/${productId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async updateCartItemQuantity(productId: string, quantity: number): Promise<ApiResponse<Cart>> {
    const response = await fetch(`${API_BASE_URL}/cart/me/${productId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ quantity }),
    });
    return response.json();
  },

  async clearCart(): Promise<ApiResponse<Cart>> {
    const response = await fetch(`${API_BASE_URL}/cart/me`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response.json();
  },
};

/**
 * Order API
 */
export const orderApi = {
  async createOrder(shopId: string, deliveryAddress: DeliveryAddress): Promise<ApiResponse<Order>> {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ shopId, deliveryAddress }),
    });
    return response.json();
  },

  async getOrderById(orderId: string): Promise<ApiResponse<Order>> {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async getUserOrders(): Promise<ApiResponse<Order[]>> {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async getShopOrders(shopId: string): Promise<ApiResponse<Order[]>> {
    const response = await fetch(`${API_BASE_URL}/orders?shopId=${shopId}`, {
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<ApiResponse<Order>> {
    const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return response.json();
  },
};

/**
 * Shop Rental API
 */
export const rentalApi = {
  async rentShop(shopId: string): Promise<ApiResponse<ShopRental>> {
    const response = await fetch(`${API_BASE_URL}/rentals`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ shopId }),
    });
    return response.json();
  },

  async getRentals(): Promise<ApiResponse<ShopRental[]>> {
    const response = await fetch(`${API_BASE_URL}/rentals`, {
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async renewRental(rentalId: string): Promise<ApiResponse<ShopRental>> {
    const response = await fetch(`${API_BASE_URL}/rentals/${rentalId}/renew`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async cancelRental(rentalId: string): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/rentals/${rentalId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response.json();
  },
};
