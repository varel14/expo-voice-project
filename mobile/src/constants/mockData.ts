import { Category, Product, Order } from '../types';

export const mockCategories: Category[] = [
  { id: '1', storeId: '1', name: 'Groceries', description: 'Fresh groceries' },
  { id: '2', storeId: '1', name: 'Beverages', description: 'Drinks & beverages' },
  { id: '3', storeId: '1', name: 'Fruits', description: 'Fresh fruits' },
  { id: '4', storeId: '1', name: 'Snacks', description: 'Tasty snacks' },
  { id: '5', storeId: '1', name: 'Dairy', description: 'Milk & dairy products' },
  { id: '6', storeId: '1', name: 'Bakery', description: 'Fresh baked goods' },
];

export const mockProducts: Product[] = [
  {
    id: '1', storeId: '1', categoryId: '1',
    name: 'Organic Avocados', description: 'Fresh organic avocados, pack of 4',
    sku: 'AVO-001', price: '5.99', currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400',
    isAvailable: true,
  },
  {
    id: '2', storeId: '1', categoryId: '3',
    name: 'Fresh Strawberries', description: 'Sweet strawberries, 1lb',
    sku: 'STR-001', price: '4.49', currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400',
    isAvailable: true,
  },
  {
    id: '3', storeId: '1', categoryId: '2',
    name: 'Sparkling Water', description: 'Premium sparkling water, 12 pack',
    sku: 'WAT-001', price: '8.99', currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
    isAvailable: true,
  },
  {
    id: '4', storeId: '1', categoryId: '4',
    name: 'Gourmet Chips', description: 'Hand-cooked potato chips',
    sku: 'CHP-001', price: '3.99', currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400',
    isAvailable: true,
  },
  {
    id: '5', storeId: '1', categoryId: '5',
    name: 'Whole Milk', description: 'Fresh whole milk, 1 gallon',
    sku: 'MLK-001', price: '3.49', currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400',
    isAvailable: true,
  },
  {
    id: '6', storeId: '1', categoryId: '6',
    name: 'Sourdough Bread', description: 'Artisan sourdough loaf',
    sku: 'BRD-001', price: '5.49', currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400',
    isAvailable: true,
  },
];

export const mockOrders: Order[] = [
  {
    id: '1', storeId: '1', customerId: '1', cartId: '1',
    orderNumber: 'ORD-1K9J2L-3M4N',
    status: 'DELIVERED', subtotal: '15.98',
    deliveryFee: '2.99', totalAmount: '18.97',
    notes: null, createdAt: '2024-06-15T10:00:00Z',
  },
  {
    id: '2', storeId: '1', customerId: '1', cartId: '2',
    orderNumber: 'ORD-2K9J2L-4M5N',
    status: 'PREPARING', subtotal: '24.47',
    deliveryFee: '2.99', totalAmount: '27.46',
    notes: 'Leave at door', createdAt: '2024-06-20T14:30:00Z',
  },
];
