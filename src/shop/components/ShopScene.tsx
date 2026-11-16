import React, { useState, useEffect } from 'react';
import { Shop, Product, ProductCategory } from '../types';
import { ProductGrid } from './ProductGrid';
import { Cart } from './Cart';
import { ProductDetail } from './ProductDetail';
import { CheckoutForm } from './CheckoutForm';
import { useCartStore } from '../stores/cartStore';
import { useAuthStore } from '@stores/authStore';
import { shopApi, productApi, orderApi } from '../services/shopApi';

interface ShopSceneProps {
  shopId: string;
  onExit: () => void;
}

export const ShopScene: React.FC<ShopSceneProps> = ({ shopId, onExit }) => {
  const { user } = useAuthStore();
  const { cart, addToCart, clearCart, loadCart } = useCartStore();
  
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | undefined>();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadShopData();
    if (user) {
      loadCart();
    }
  }, [shopId, user, loadCart]);

  const loadShopData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Load shop data
      const shopResponse = await shopApi.getShopById(shopId);
      if (shopResponse.success && shopResponse.data) {
        setShop(shopResponse.data);
        
        // Load assigned products
        const productsPromises = shopResponse.data.assignedProducts.map(productId =>
          productApi.getProductById(productId)
        );
        
        const productResponses = await Promise.all(productsPromises);
        const validProducts = productResponses
          .filter(response => response.success && response.data)
          .map(response => response.data!);
        
        setProducts(validProducts);
      } else {
        setError(shopResponse.error || 'Failed to load shop');
      }
    } catch (err) {
      setError('Failed to load shop data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product: Product, quantity: number = 1) => {
    if (!user) return;
    
    // Calculate price based on shop's pricing strategy
    const price = calculateProductPrice(product, shop);

    await addToCart({
      productId: product.id,
      quantity,
      shopId,
      priceAtPurchase: price,
    }, product);
  };

  const calculateProductPrice = (product: Product, currentShop: Shop | null): number => {
    if (!currentShop) return product.retailPrice;
    
    if (currentShop.pricingStrategy.type === 'markup') {
      const markup = currentShop.pricingStrategy.markupPercentage || 0;
      return product.wholesalePrice * (1 + markup / 100);
    } else if (currentShop.pricingStrategy.type === 'custom' && currentShop.pricingStrategy.customPrices) {
      return currentShop.pricingStrategy.customPrices[product.id] || product.retailPrice;
    }
    
    return product.retailPrice;
  };

  const handleCheckout = async (address: any, _paymentMethod: any) => {
    if (!user || !cart || !shop) return;

    try {
      const response = await orderApi.createOrder(shopId, address);
      if (response.success && response.data) {
        // Clear cart after successful order
        await clearCart();
        setShowCheckout(false);
        alert('Order placed successfully!');
      } else {
        alert(response.error || 'Failed to place order');
      }
    } catch (err) {
      alert('Failed to place order');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading shop...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center text-red-500">
          <p>{error}</p>
          <button onClick={onExit} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">
            Exit Shop
          </button>
        </div>
      </div>
    );
  }

  if (!shop) {
    return null;
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-md p-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">{shop.shopName}</h1>
          <p className="text-gray-600 text-sm">Managed by {shop.ownerId}</p>
        </div>
        <button
          onClick={onExit}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        >
          Exit Shop
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Products Section */}
        <div className="flex-1 p-6 overflow-y-auto">
          {/* Category Filter */}
          <div className="mb-6">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedCategory(undefined)}
                className={`px-4 py-2 rounded ${
                  !selectedCategory ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                All
              </button>
              {(['drives', 'batteries', 'keyboards', 'mice', 'monitors', 'cables', 'accessories', 'other'] as ProductCategory[]).map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded capitalize ${
                    selectedCategory === category ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <ProductGrid
            products={products}
            onAddToCart={handleAddToCart}
            onProductClick={setSelectedProduct}
            categoryFilter={selectedCategory}
          />
        </div>

        {/* Cart Sidebar */}
        <div className="w-96 bg-white shadow-lg border-l overflow-y-auto">
          <Cart />
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* Checkout Modal */}
      {showCheckout && cart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <CheckoutForm
            total={cart.total}
            onSubmit={handleCheckout}
            onCancel={() => setShowCheckout(false)}
          />
        </div>
      )}
    </div>
  );
};
