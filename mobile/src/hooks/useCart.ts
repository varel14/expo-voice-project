import { useCallback } from 'react';
import { useCartStore } from '../store/cartStore';
import { Product } from '../types';

export const useCart = () => {
  const cart = useCartStore();

  const addToCart = useCallback(async (product: Product, quantity: number = 1) => {
    await cart.addItem(product, quantity);
  }, [cart]);

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      await cart.removeItem(itemId);
    } else {
      await cart.updateItem(itemId, quantity);
    }
  }, [cart]);

  const removeFromCart = useCallback(async (itemId: string) => {
    await cart.removeItem(itemId);
  }, [cart]);

  return {
    cart: cart.cart,
    items: cart.items,
    itemCount: cart.itemCount,
    totalAmount: cart.totalAmount,
    isLoading: cart.isLoading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart: cart.clearCart,
  };
};
