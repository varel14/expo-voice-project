import { v4 as uuidv4 } from "uuid";

export const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

export const generateUUID = (): string => uuidv4();

export const sanitizePhone = (phone: string): string => {
  return phone.replace(/[^\d+]/g, "");
};

export const calculatePagination = (page: number, limit: number) => {
  const offset = (page - 1) * limit;
  return { offset, limit };
};

export const buildMeta = (
  page: number,
  limit: number,
  total: number
) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
