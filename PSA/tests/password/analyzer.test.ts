import { describe, it, expect } from "vitest";
import { analyzePassword } from "@/lib/password/analyzer";
import {
  isCommonPassword,
  hasRepeatingPattern,
  calculateEntropy,
} from "@/lib/password/rules";

describe("analyzePassword", () => {
  it("returns score 0 for empty password", () => {
    const result = analyzePassword("");
    expect(result.score).toBe(0);
    expect(result.strength).toBe("weak");
    expect(result.checks.every((c) => !c.passed || c.id === "length")).toBe(true);
  });

  it("detects common password", () => {
    const result = analyzePassword("password123");
    expect(result.isCommon).toBe(true);
    expect(result.strength).toBe("weak");
    expect(result.checks.find((c) => c.id === "not-common")?.passed).toBe(false);
  });

  it("scores strong password highly", () => {
    const result = analyzePassword("K9#mPx2$vLq8");
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.strength).toBe("strong");
    expect(result.isCommon).toBe(false);
  });

  it("detects repeating patterns", () => {
    const result = analyzePassword("aaaaBBBB1111");
    expect(result.hasRepeatingPattern).toBe(true);
    expect(result.checks.find((c) => c.id === "no-patterns")?.passed).toBe(false);
  });

  it("generates suggestions for weak passwords", () => {
    const result = analyzePassword("abc");
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.generatedAlternatives.length).toBe(2);
  });

  it("calculates entropy for mixed charset", () => {
    const entropy = calculateEntropy("Aa1!");
    expect(entropy).toBeGreaterThan(0);
  });
});

describe("isCommonPassword", () => {
  it("recognizes password in list", () => {
    expect(isCommonPassword("password")).toBe(true);
    expect(isCommonPassword("PASSWORD")).toBe(true);
  });

  it("returns false for unique password", () => {
    expect(isCommonPassword("Xk9$mZ2!pQ7v")).toBe(false);
  });
});

describe("hasRepeatingPattern", () => {
  it("detects keyboard walks", () => {
    expect(hasRepeatingPattern("myqwerty123")).toBe(true);
  });

  it("detects sequences", () => {
    expect(hasRepeatingPattern("hello123world")).toBe(true);
  });

  it("passes for random password", () => {
    expect(hasRepeatingPattern("K9#mPx2$vLq8")).toBe(false);
  });
});
