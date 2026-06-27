export const Colors = {
  primary: {
    DEFAULT: '#1B5E20',
    light: '#2E7D32',
    dark: '#0D3B10',
  },
  secondary: {
    DEFAULT: '#F5F5F0',
    light: '#FAFAF8',
    dark: '#E8E8E0',
  },
  background: '#FFFFFF',
  foreground: '#1A1A1A',
  muted: '#6B7280',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  border: '#E5E7EB',
  card: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.5)',
} as const;

export const StatusColors = {
  PENDING: '#F59E0B',
  CONFIRMED: '#3B82F6',
  PREPARING: '#8B5CF6',
  READY: '#10B981',
  DELIVERING: '#06B6D4',
  DELIVERED: '#1B5E20',
  CANCELLED: '#EF4444',
  ACTIVE: '#10B981',
  COMPLETED: '#1B5E20',
  FAILED: '#EF4444',
  ABANDONED: '#6B7280',
} as const;
