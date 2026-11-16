import React from 'react';
import { CartItem } from '../types';

interface CartItemProps {
  item: CartItem;
  onRemove: (productId: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export const CartItemComponent: React.FC<CartItemProps> = ({ item, onRemove, onUpdateQuantity }) => {
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuantity = parseInt(e.target.value, 10);
    if (newQuantity > 0 && newQuantity <= item.product.stock) {
      onUpdateQuantity(item.productId, newQuantity);
    }
  };

  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm mb-3">
      {/* Product Image */}
      <div className="w-20 h-20 bg-gray-100 rounded flex-shrink-0">
        {item.product.images.length > 0 ? (
          <img 
            src={item.product.images[0]} 
            alt={item.product.name}
            className="w-full h-full object-cover rounded"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
            No Image
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm line-clamp-1">{item.product.name}</h4>
        <p className="text-gray-600 text-xs">{item.product.category}</p>
        <p className="text-green-600 font-bold mt-1">${item.priceAtPurchase.toFixed(2)}</p>
      </div>

      {/* Quantity Control */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onUpdateQuantity(item.productId, Math.max(1, item.quantity - 1))}
          className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
        >
          -
        </button>
        <input
          type="number"
          value={item.quantity}
          onChange={handleQuantityChange}
          min="1"
          max={item.product.stock}
          className="w-16 text-center border rounded"
        />
        <button
          onClick={() => onUpdateQuantity(item.productId, Math.min(item.product.stock, item.quantity + 1))}
          className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
        >
          +
        </button>
      </div>

      {/* Total */}
      <div className="text-right min-w-20">
        <p className="font-bold">${(item.priceAtPurchase * item.quantity).toFixed(2)}</p>
      </div>

      {/* Remove Button */}
      <button
        onClick={() => onRemove(item.productId)}
        className="text-red-500 hover:text-red-700 transition-colors p-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
};
