/**
 * Product Types
 */
export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  wholesalePrice: number;
  retailPrice: number;
  stock: number;
  images: string[];
  specs: ProductSpec[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ProductCategory = 
  | 'drives'
  | 'batteries'
  | 'keyboards'
  | 'mice'
  | 'monitors'
  | 'cables'
  | 'accessories'
  | 'other';

export interface ProductSpec {
  label: string;
  value: string;
}

/**
 * Shop Types
 */
export interface Shop {
  shopId: string;
  ownerId: string;
  shopName: string;
  location: {
    plotId: string;
    position: { x: number; y: number };
  };
  theme: ShopTheme;
  renewalDate: Date;
  status: ShopStatus;
  assignedProducts: string[]; // Product IDs
  pricingStrategy: PricingStrategy;
  shopStats: ShopStats;
  createdAt: Date;
  updatedAt: Date;
}

export type ShopTheme = 'tech' | 'modern' | 'classic' | 'minimalist' | 'custom';

export type ShopStatus = 'active' | 'expiring' | 'expired' | 'suspended';

export interface PricingStrategy {
  type: 'markup' | 'custom';
  markupPercentage?: number; // For markup type
  customPrices?: Record<string, number>; // For custom type (productId -> price)
}

export interface ShopStats {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  customerCount: number;
}

/**
 * User/Shopkeeper Types
 */
export interface Shopkeeper {
  userId: string;
  username: string;
  email: string;
  shopIds: string[];
  inventory: UserInventory;
  balance: number;
  earnings: number;
  reputation: number; // 0-5 stars
  shopTier: ShopTier;
  membershipStatus: MembershipStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type ShopTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type MembershipStatus = 'active' | 'suspended' | 'expired';

export interface UserInventory {
  userId: string;
  products: InventoryItem[];
  totalValue: number;
  lastUpdated: Date;
}

export interface InventoryItem {
  productId: string;
  quantity: number;
  purchasePrice: number;
  purchaseDate: Date;
  sourceShopId: string;
  assignedShopId?: string; // Which shop it's currently displayed in
}

/**
 * Cart Types
 */
export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  shopId: string;
  priceAtPurchase: number;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  total: number;
  lastUpdated: Date;
}

/**
 * Order Types
 */
export interface Order {
  orderId: string;
  userId: string; // Customer who purchased
  shopId: string; // Shop where purchased
  shopkeeperId: string; // Shop owner who gets the profit
  items: OrderItem[];
  total: number;
  deliveryAddress: DeliveryAddress;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  estimatedDelivery?: Date;
  actualDelivery?: Date;
  trackingNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface DeliveryAddress {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone?: string;
  notes?: string;
}

export type PaymentMethod = 'credit' | 'card' | 'wallet' | 'crypto';

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

/**
 * Shop Rental Types
 */
export interface ShopRental {
  rentalId: string;
  shopId: string;
  userId: string;
  startDate: Date;
  endDate: Date;
  rentalFee: number;
  renewalFee: number;
  status: RentalStatus;
  autoRenew: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type RentalStatus = 'active' | 'expiring' | 'expired' | 'cancelled';

export interface AvailableShop {
  shopId: string;
  location: {
    plotId: string;
    position: { x: number; y: number };
  };
  rentalFee: number;
  features: ShopFeatures;
  isAvailable: boolean;
}

export interface ShopFeatures {
  maxProducts: number;
  customTheme: boolean;
  analytics: boolean;
  priorityPlacement: boolean;
  marketingTools: boolean;
}

/**
 * API Response Types
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
