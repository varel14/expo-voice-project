export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  customer?: {
    id: string;
    phone: string;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
  };
  storeId?: string;
}

export interface Store {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  phone: string | null;
  email: string | null;
  currency: string;
  status: string;
}

export interface Category {
  id: string;
  storeId: string;
  name: string;
  description: string | null;
}

export interface Product {
  id: string;
  storeId: string;
  categoryId: string | null;
  name: string;
  description: string | null;
  sku: string;
  price: string;
  currency: string;
  imageUrl: string | null;
  isAvailable: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  sku: string;
  price: string;
}

export interface ProductWithDetails extends Product {
  variants: ProductVariant[];
  inventory: {
    quantityAvailable: number;
    minimumStock: number;
  } | null;
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  product?: {
    id: string;
    name: string;
    sku: string;
  };
}

export interface Cart {
  id: string;
  customerId: string | null;
  voiceSessionId: string | null;
  status: string;
  items: CartItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId: string | null;
  productName: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
}

export interface Order {
  id: string;
  storeId: string;
  customerId: string;
  cartId: string;
  orderNumber: string;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'DELIVERING' | 'DELIVERED' | 'CANCELLED';
  subtotal: string;
  deliveryFee: string;
  totalAmount: string;
  notes: string | null;
  createdAt: string;
  items?: OrderItem[];
  payment?: {
    status: string;
    provider: string;
  };
}

export interface Customer {
  id: string;
  phone: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  address: string | null;
  notes: string | null;
  addresses?: CustomerAddress[];
}

export interface CustomerAddress {
  id: string;
  customerId: string;
  country: string | null;
  city: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  isDefault: boolean;
}

export interface VoiceSession {
  id: string;
  storeId: string;
  customerId: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number | null;
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED' | 'ABANDONED';
  finalOrderId: string | null;
}

export interface ConversationMessage {
  id: string;
  voiceSessionId: string;
  sender: 'USER' | 'AI' | 'SYSTEM';
  content: string;
  timestamp: string;
}

export interface ConversationEvent {
  id: string;
  voiceSessionId: string;
  eventType: string;
  payload: Record<string, unknown> | null;
  createdAt: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}
