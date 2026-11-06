import { describe, expect, it } from "vitest";
import { generateRecoveryCode, hashRecoveryCode } from "@/lib/recovery-codes";

describe("códigos de recuperação", () => {
  it("têm formato XXXXX-XXXXX", () => {
    expect(generateRecoveryCode()).toMatch(/^[A-Z2-9]{5}-[A-Z2-9]{5}$/);
  });
  it("aceitam o código digitado sem hífen e em minúsculas", async () => {
    expect(await hashRecoveryCode("u1", "abcde fghjk")).toBe(await hashRecoveryCode("u1", "ABCDE-FGHJK"));
  });
  it("o mesmo código não vale para outro usuário", async () => {
    expect(await hashRecoveryCode("u1", "ABCDE-FGHJK")).not.toBe(await hashRecoveryCode("u2", "ABCDE-FGHJK"));
  });
});
