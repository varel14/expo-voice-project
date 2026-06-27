import { z } from "zod";

export const createCustomerSchema = z.object({
  body: z.object({
    storeId: z.string().uuid().optional(),
    phone: z.string().min(1).max(50),
    email: z.string().email().optional(),
    firstName: z.string().max(100).optional(),
    lastName: z.string().max(100).optional(),
    notes: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateCustomerSchema = z.object({
  body: z.object({
    phone: z.string().max(50).optional(),
    email: z.string().email().optional(),
    firstName: z.string().max(100).optional(),
    lastName: z.string().max(100).optional(),
    notes: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
});

export const customerQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    storeId: z.string().uuid().optional(),
    search: z.string().optional(),
  }).optional(),
  params: z.object({}).optional(),
});

export const getByPhoneSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    phone: z.string().min(1),
  }),
  params: z.object({}).optional(),
});

export const addAddressSchema = z.object({
  body: z.object({
    country: z.string().max(100).optional(),
    city: z.string().max(100).optional(),
    addressLine1: z.string().optional(),
    addressLine2: z.string().optional(),
    isDefault: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
});

export const updateAddressSchema = z.object({
  body: z.object({
    country: z.string().max(100).optional(),
    city: z.string().max(100).optional(),
    addressLine1: z.string().optional(),
    addressLine2: z.string().optional(),
    isDefault: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
    addressId: z.string().uuid(),
  }),
});
