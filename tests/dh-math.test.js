// @MX:NOTE: DHMath 단위 테스트 (vitest)

import { describe, it, expect } from "vitest";
import { DHMath } from "../src/scripts/dh-math.js";

describe("DHMath.modPow", () => {
  it("5^6 mod 23 === 8 (wiki example)", () => {
    expect(DHMath.modPow(5n, 6n, 23n)).toBe(8n);
  });
  it("5^15 mod 23 === 19 (wiki example)", () => {
    expect(DHMath.modPow(5n, 15n, 23n)).toBe(19n);
  });
  it("handles base larger than mod", () => {
    expect(DHMath.modPow(100n, 2n, 7n)).toBe(4n);
  });
  it("mod 1 returns 0", () => {
    expect(DHMath.modPow(123n, 456n, 1n)).toBe(0n);
  });
  it("exp 0 returns 1", () => {
    expect(DHMath.modPow(7n, 0n, 13n)).toBe(1n);
  });
});

describe("DHMath.computeStep", () => {
  it("Alice and Bob arrive at the same shared secret", () => {
    const r = DHMath.computeStep(23n, 5n, 6n, 15n);
    expect(r.A).toBe(8n);
    expect(r.B).toBe(19n);
    expect(r.sAlice).toBe(2n);
    expect(r.sBob).toBe(2n);
    expect(r.equal).toBe(true);
  });
  it("works with other parameters (97, 5, 36, 58)", () => {
    const r = DHMath.computeStep(97n, 5n, 36n, 58n);
    expect(r.sAlice).toBe(r.sBob);
    expect(r.equal).toBe(true);
  });
});

describe("DHMath.isPrime", () => {
  it.each([
    [2n, true], [3n, true], [5n, true], [7n, true], [11n, true],
    [13n, true], [23n, true], [97n, true], [9973n, true],
  ])("isPrime(%s) === %s", (n, expected) => {
    expect(DHMath.isPrime(n)).toBe(expected);
  });
  it.each([
    [0n, false], [1n, false], [4n, false], [9n, false],
    [15n, false], [24n, false], [9975n, false],
  ])("isPrime(%s) === %s", (n, expected) => {
    expect(DHMath.isPrime(n)).toBe(expected);
  });
});

describe("DHMath.nearestPrime", () => {
  it("24 → 29", () => { expect(DHMath.nearestPrime(24n)).toBe(29n); });
  it("100 → 101", () => { expect(DHMath.nearestPrime(100n)).toBe(101n); });
  it("already prime stays", () => { expect(DHMath.nearestPrime(23n)).toBe(23n); });
  it("0 or 1 → 2", () => {
    expect(DHMath.nearestPrime(0n)).toBe(2n);
    expect(DHMath.nearestPrime(1n)).toBe(2n);
  });
});

describe("DHMath.eveSees", () => {
  it("masks a, b, shared", () => {
    const view = DHMath.eveSees(23n, 5n, 8n, 19n);
    expect(view.a).toBe("?");
    expect(view.b).toBe("?");
    expect(view.shared).toBe("?");
    expect(view.g).toBe("5");
    expect(view.A).toBe("8");
  });
});

describe("DHMath.colorMix", () => {
  it("midway mix of two hues", () => {
    const r = DHMath.colorMix({ h: 0, s: 100, l: 50 }, { h: 60, s: 100, l: 50 }, 0.5);
    expect(r.h).toBeCloseTo(30, 1);
  });
  it("weight 0 returns c1 hue", () => {
    const r = DHMath.colorMix({ h: 100, s: 50, l: 50 }, { h: 200, s: 80, l: 70 }, 0);
    expect(r.h).toBeCloseTo(100, 1);
  });
});
