import { z } from "zod";

export const registerSchema = z.strictObject({
  first_name: z.string().trim().min(2).max(100),
  last_name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(12).max(72),
  phone: z.string().trim().max(30).optional(),
});

export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
