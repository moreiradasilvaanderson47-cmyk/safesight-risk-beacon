import { describe, expect, it } from "vitest";
import { cleanCompanyName, DEFAULT_COMPANY_NAME } from "@/lib/company";

describe("company name", () => {
  it("defaults to Frigo Sol", () => expect(DEFAULT_COMPANY_NAME).toBe("Frigo Sol"));
  it("trims and collapses spaces", () => expect(cleanCompanyName("  Frigo   Sol ")).toBe("Frigo Sol"));
  it("rejects names that are too short or too long", () => {
    expect(cleanCompanyName("a")).toBeNull();
    expect(cleanCompanyName("x".repeat(81))).toBeNull();
  });
});
