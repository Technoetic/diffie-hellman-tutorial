// @MX:NOTE: Stepper 상태 머신 단위 테스트
import { describe, it, expect, vi } from "vitest";
import { Stepper } from "../src/scripts/stepper.js";

describe("Stepper", () => {
  it("starts at 0", () => {
    const s = new Stepper();
    expect(s.currentStep).toBe(0);
    expect(s.isPlaying).toBe(false);
  });

  it("next/prev wraps modulo total", () => {
    const s = new Stepper({ totalSteps: 4 });
    s.next(); s.next(); s.next(); s.next();
    expect(s.currentStep).toBe(0);
    s.prev();
    expect(s.currentStep).toBe(3);
  });

  it("goto clamps", () => {
    const s = new Stepper({ totalSteps: 4 });
    s.goto(99);
    expect(s.currentStep).toBe(3);
    s.goto(-99);
    expect(s.currentStep).toBe(0);
  });

  it("onChange fires on each transition", () => {
    const cb = vi.fn();
    const s = new Stepper({ totalSteps: 4, onChange: cb });
    s.next();
    s.next();
    expect(cb).toHaveBeenCalledTimes(2);
    expect(cb.mock.calls[0][0]).toMatchObject({ step: 1, playing: false });
  });

  it("reset returns to 0", () => {
    const s = new Stepper({ totalSteps: 4 });
    s.next(); s.next();
    s.reset();
    expect(s.currentStep).toBe(0);
    expect(s.isPlaying).toBe(false);
  });
});
