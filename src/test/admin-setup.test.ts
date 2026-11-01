import { describe, expect, it } from "vitest";
import { validAdminSetup, adminSetupSchema } from "@/lib/admin-setup";

describe("Initial Administrator authorization", () => {
  const email = "moreiradasilvaandersonmore@gmail.com";
  const code = "test-only-private-setup-code";
  it("allows only the designated email with the correct setup code", async () => {
    expect(await validAdminSetup(email, code, email, code)).toBe(true);
    expect(await validAdminSetup("other@example.com", code, email, code)).toBe(false);
  });
  it("rejects an incorrect or unconfigured private code", async () => {
    expect(await validAdminSetup(email, "wrong", email, code)).toBe(false);
    expect(await validAdminSetup(email, "", email, "")).toBe(false);
  });
  it("requires a strong minimum password for initial signup", () => {
    expect(adminSetupSchema.safeParse({ nome: "Anderson", email, password: "1234567", setupCode: code }).success).toBe(false);
    expect(adminSetupSchema.safeParse({ nome: "Anderson", email, password: "12345678", setupCode: code }).success).toBe(true);
  });
});