import { z } from "zod";

export const startSessionSchema = z.object({
  body: z.object({
    storeId: z.string().uuid(),
    customerId: z.string().uuid().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const endSessionSchema = z.object({
  body: z.object({
    status: z.enum(["COMPLETED", "FAILED", "ABANDONED"]),
    finalOrderId: z.string().uuid().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const addMessageSchema = z.object({
  body: z.object({
    sender: z.enum(["USER", "AI", "SYSTEM"]),
    content: z.string().min(1),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const addEventSchema = z.object({
  body: z.object({
    eventType: z.string().min(1),
    payload: z.record(z.any()).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const sessionParamsSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const updateCustomerSchema = z.object({
  body: z.object({
    customerId: z.string().uuid(),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});
