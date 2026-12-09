import { z } from "zod";

export const productParamsSchema = z.object({
  productId: z.coerce.number().int().positive(),
});

export const addCartItemSchema = z.strictObject({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().positive().max(99).default(1),
});

export const updateCartItemSchema = z.strictObject({
  quantity: z.coerce.number().int().positive().max(99),
});

export const cartItemParamsSchema = z.object({
  itemId: z.coerce.number().int().positive(),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
