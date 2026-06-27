import { z } from "zod";

export const createCategorySchema = z.object({
  body: z.object({
    storeId: z.string().uuid(),
    name: z.string().min(1).max(255),
    description: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
});

export const createProductSchema = z.object({
  body: z.object({
    storeId: z.string().uuid(),
    categoryId: z.string().uuid().optional(),
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    sku: z.string().min(1).max(100),
    price: z.union([z.string(), z.number()]),
    currency: z.string().max(10).optional(),
    imageUrl: z.string().url().optional(),
    isAvailable: z.boolean().optional(),
    initialStock: z.number().int().min(0).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateProductSchema = z.object({
  body: z.object({
    categoryId: z.string().uuid().nullable().optional(),
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    sku: z.string().min(1).max(100).optional(),
    price: z.union([z.string(), z.number()]).optional(),
    currency: z.string().max(10).optional(),
    imageUrl: z.string().url().nullable().optional(),
    isAvailable: z.boolean().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
});

export const productQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    storeId: z.string().uuid().optional(),
    categoryId: z.string().uuid().optional(),
    search: z.string().optional(),
    isAvailable: z.string().optional(),
  }).optional(),
  params: z.object({}).optional(),
});

export const addVariantSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255),
    sku: z.string().min(1).max(100),
    price: z.union([z.string(), z.number()]),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
});
