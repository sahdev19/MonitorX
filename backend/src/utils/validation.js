import { z } from 'zod';
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
});
export const loginSchema = registerSchema.pick({ email: true, password: true });
export const monitorSchema = z.object({
  name: z.string().trim().min(1).max(80),
  url: z.string().trim().url().max(2000),
  method: z.enum(['GET', 'HEAD']).default('GET'),
  interval: z.coerce.number().int().min(30).max(3600).default(60),
});
