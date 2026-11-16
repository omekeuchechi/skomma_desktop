import React from 'react';
import { useCartStore } from '../stores/cartStore';
import { CartItemComponent } from './CartItem';
import { useAuthStore } from '@stores/authStore';

export const Cart: React.FC = () => {
  const { user } = useAuthStore();
  const { cart, removeFromCart, updateQuantity, clearCart, loadCart } = useCartStore();

  React.useEffect(() => {
    if (user) {
      loadCart();
    }
  }, [user, loadCart]);

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        <p>Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Shopping Cart</h2>

      {/* Cart Items */}
      <div className="max-h-96 overflow-y-auto mb-4">
        {cart.items.map((item) => (
          <CartItemComponent
            key={item.productId}
            item={item}
            onRemove={removeFromCart}
            onUpdateQuantity={updateQuantity}
          />
        ))}
      </div>

      {/* Cart Summary */}
      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg">Subtotal</span>
          <span className="text-xl font-bold">${cart.total.toFixed(2)}</span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => clearCart()}
            className="flex-1 py-2 px-4 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
          >
            Clear Cart
          </button>
          <button
            className="flex-1 py-2 px-4 bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};
