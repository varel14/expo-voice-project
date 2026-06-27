export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
  ONBOARDING_COMPLETE: 'onboarding_complete',
  CART_ID: 'cart_id',
} as const;

export const DEFAULT_STORE_ID = '40613f98-3d04-41ad-a31f-4e8ed430a8c1'; // Replace with actual store ID
