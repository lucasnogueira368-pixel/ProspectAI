import { describe, it, expect } from "vitest";
import { rateLimit } from "@/lib/rate-limit";

describe("rateLimit", () => {
  it("allows first request", () => {
    const result = rateLimit("test-ip-1");
    expect(result.allowed).toBe(true);
  });

  it("allows up to 10 requests per minute", () => {
    const ip = "test-ip-burst-" + Date.now();
    for (let i = 0; i < 10; i++) {
      const result = rateLimit(ip);
      expect(result.allowed).toBe(true);
    }
  });

  it("blocks 11th request within same minute", () => {
    const ip = "test-ip-block-" + Date.now();
    for (let i = 0; i < 10; i++) {
      rateLimit(ip);
    }
    const result = rateLimit(ip);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterMs).toBeGreaterThan(0);
  });

  it("allows requests from different IPs independently", () => {
    const ts = Date.now();
    for (let i = 0; i < 10; i++) {
      rateLimit("ip-a-" + ts);
    }
    const result = rateLimit("ip-b-" + ts);
    expect(result.allowed).toBe(true);
  });
});
