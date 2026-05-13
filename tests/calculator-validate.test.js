// @MX:NOTE: Calculator.validate 단위 테스트 (DOM 없이 메서드만 호출)
import { describe, it, expect, beforeEach } from "vitest";
import { Calculator } from "../src/scripts/calculator.js";

let calc;
beforeEach(() => {
  // DOM 없이 validate만 호출하므로 root는 메서드 진입 후 사용 안 됨
  const fakeRoot = { querySelector: () => null, querySelectorAll: () => [], innerHTML: "" };
  calc = new Calculator(fakeRoot, () => {});
});

describe("Calculator.validate", () => {
  it("valid wiki example passes", () => {
    const r = calc.validate({ p: "23", g: "5", a: "6", b: "15" });
    expect(r.ok).toBe(true);
    expect(Object.keys(r.errors)).toHaveLength(0);
  });

  it("non-prime p reports nearest prime", () => {
    const r = calc.validate({ p: "24", g: "5", a: "6", b: "15" });
    expect(r.ok).toBe(false);
    expect(r.errors.p).toMatch(/29/);
  });

  it("g out of range", () => {
    const r = calc.validate({ p: "23", g: "1", a: "6", b: "15" });
    expect(r.ok).toBe(false);
    expect(r.errors.g).toBeDefined();
  });

  it("a out of range", () => {
    const r = calc.validate({ p: "23", g: "5", a: "23", b: "15" });
    expect(r.ok).toBe(false);
    expect(r.errors.a).toBeDefined();
  });

  it("b out of range", () => {
    const r = calc.validate({ p: "23", g: "5", a: "6", b: "0" });
    expect(r.ok).toBe(false);
    expect(r.errors.b).toBeDefined();
  });
});
