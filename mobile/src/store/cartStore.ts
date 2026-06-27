import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Cart, CartItem, Product } from '../types';
import { cartApi } from '../api/cart';
import { useAuthStore } from '../store/authStore';

interface CartState {
  cart: Cart | null;
  items: CartItem[];
  isLoading: boolean;
  itemCount: number;
  totalAmount: number;

  createCart: (customerId?: string) => Promise<void>;
  addItem: (product: Product, quantity: number, variantId?: string) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => void;
  loadCart: (cartId: string) => Promise<void>;
  getCartTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      items: [],
      isLoading: false,
      itemCount: 0,
      totalAmount: 0,

      createCart: async (customerId) => {
        // If no customerId provided, try to get from auth store for CUSTOMER users
        const authCustomerId = customerId || (useAuthStore.getState().user?.role === 'CUSTOMER' ? useAuthStore.getState().user?.customer?.id : undefined);
        const response = await cartApi.create(authCustomerId);
        if (response.success && response.data) {
          set({ cart: response.data, items: [] });
          await AsyncStorage.setItem('cart_id', response.data.id);
        }
      },

      addItem: async (product, quantity, variantId) => {
        const { cart } = get();
        if (!cart) {
          await get().createCart();
          const newCart = get().cart;
          if (!newCart) return;

          const response = await cartApi.addItem(newCart.id, {
            productId: product.id,
            variantId,
            quantity,
          });

          if (response.success) {
            await get().loadCart(newCart.id);
          }
          return;
        }

        const response = await cartApi.addItem(cart.id, {
          productId: product.id,
          variantId,
          quantity,
        });

        if (response.success) {
          await get().loadCart(cart.id);
        }
      },

      updateItem: async (itemId, quantity) => {
        const response = await cartApi.updateItem(itemId, quantity);
        if (response.success) {
          const { cart } = get();
          if (cart) await get().loadCart(cart.id);
        }
      },

      removeItem: async (itemId) => {
        const response = await cartApi.removeItem(itemId);
        if (response.success) {
          const { cart } = get();
          if (cart) await get().loadCart(cart.id);
        }
      },

      clearCart: () => {
        set({ cart: null, items: [], itemCount: 0, totalAmount: 0 });
        AsyncStorage.removeItem('cart_id');
      },

      loadCart: async (cartId) => {
        const response = await cartApi.getById(cartId);
        if (response.success && response.data) {
          const items = response.data.items || [];
          const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
          const totalAmount = items.reduce((sum, item) => sum + Number(item.subtotal), 0);
          set({
            cart: response.data,
            items,
            itemCount,
            totalAmount,
          });
        }
      },

      getCartTotal: () => {
        return get().items.reduce((sum, item) => sum + Number(item.subtotal), 0);
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ cart: state.cart }),
    }
  )
);
