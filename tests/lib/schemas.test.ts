import { describe, it, expect } from "vitest";
import {
  searchParamsSchema,
  reportParamsSchema,
  geminiLeadsResponseSchema,
} from "@/lib/schemas";

describe("searchParamsSchema", () => {
  it("accepts valid search params", () => {
    const result = searchParamsSchema.safeParse({
      icp: "Clínicas odontológicas",
      service: "Automação via WhatsApp",
      state: "SP",
      city: "São Paulo",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing icp", () => {
    const result = searchParamsSchema.safeParse({
      icp: "",
      service: "algo",
      state: "SP",
    });
    expect(result.success).toBe(false);
  });

  it("defaults city to empty string", () => {
    const result = searchParamsSchema.safeParse({
      icp: "Restaurantes",
      service: "IA",
      state: "RJ",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.city).toBe("");
    }
  });
});

describe("reportParamsSchema", () => {
  it("accepts valid report params", () => {
    const result = reportParamsSchema.safeParse({
      lead: { name: "Test Business" },
      service: "AI Automation",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing lead name", () => {
    const result = reportParamsSchema.safeParse({
      lead: {},
      service: "AI",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty service", () => {
    const result = reportParamsSchema.safeParse({
      lead: { name: "Test" },
      service: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("geminiLeadsResponseSchema", () => {
  it("accepts valid lead array", () => {
    const result = geminiLeadsResponseSchema.safeParse([
      {
        id: "1",
        name: "Business A",
        address: "Rua X",
        city: "SP",
        state: "SP",
        rating: 4.5,
        userRatingCount: 100,
        primaryType: "restaurant",
        digitalPainScore: 75,
        aiSummary: "Good lead",
      },
    ]);
    expect(result.success).toBe(true);
  });

  it("applies defaults for missing optional fields", () => {
    const result = geminiLeadsResponseSchema.safeParse([
      { id: "2", name: "Business B" },
    ]);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data[0].digitalPainScore).toBe(0);
      expect(result.data[0].city).toBe("");
    }
  });

  it("rejects missing id", () => {
    const result = geminiLeadsResponseSchema.safeParse([
      { name: "No ID Business" },
    ]);
    expect(result.success).toBe(false);
  });

  it("clamps digitalPainScore to 0-100", () => {
    const result = geminiLeadsResponseSchema.safeParse([
      { id: "3", name: "Test", digitalPainScore: 150 },
    ]);
    expect(result.success).toBe(false);
  });
});
