import { describe, expect, it } from "vitest";
import { canAccessAdministration } from "@/lib/permissions";

describe("Administrative access", () => {
  it("allows Administrador", () => expect(canAccessAdministration(["administrador"])).toBe(true));
  it("denies Safety", () => expect(canAccessAdministration(["safety"])).toBe(false));
  it("denies Supervisor", () => expect(canAccessAdministration(["supervisor"])).toBe(false));
  it("denies accounts without roles", () => expect(canAccessAdministration([])).toBe(false));
});