import { z } from "zod";

export const createStoreSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    logoUrl: z.string().url().optional(),
    phone: z.string().max(50).optional(),
    email: z.string().email().optional(),
    currency: z.string().max(10).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateStoreSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    logoUrl: z.string().url().optional(),
    phone: z.string().max(50).optional(),
    email: z.string().email().optional(),
    currency: z.string().max(10).optional(),
    status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const storeQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
  }).optional(),
  params: z.object({}).optional(),
});

export const addUserSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    role: z.enum(["OWNER", "MANAGER", "STAFF"]),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});
