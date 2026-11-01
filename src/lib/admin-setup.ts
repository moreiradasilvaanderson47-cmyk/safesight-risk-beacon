import { z } from "zod";

export const adminSetupSchema = z.object({
  nome: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255).transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(128),
  setupCode: z.string().min(16).max(512),
});

export async function validAdminSetup(email: string, code: string, expectedEmail: string, expectedCode: string) {
  if (!expectedCode || email.toLowerCase() !== expectedEmail.toLowerCase()) return false;
  const digest = (value: string) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  const [left, right] = await Promise.all([digest(code), digest(expectedCode)]);
  const a = new Uint8Array(left);
  const b = new Uint8Array(right);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return difference === 0;
}