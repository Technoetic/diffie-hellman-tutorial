// @MX:NOTE: 사용자 직접 입력 + 즉시 계산. validate로 NaN 전파 차단.

import { DHMath } from "./dh-math.js";
import { COPY } from "../data/content.js";

export class Calculator {
  #root; #onChange;
  #inputs = {};
  #errors = {};
  #resultEl;
  #matchEl;
  #abortCtl;

  constructor(root, onChange = () => {}) {
    this.#root = root;
    this.#onChange = onChange;
    this.#abortCtl = new AbortController();
  }

  init() {
    this.#root.innerHTML = `
      <div class="calc-grid">
        ${this.#renderField("p", "23")}
        ${this.#renderField("g", "5")}
        ${this.#renderField("a", "6")}
        ${this.#renderField("b", "15")}
      </div>
      <div class="calc-result">
        <span class="muted">${COPY.calc.result}</span>
        <span class="big" data-result>—</span>
        <span class="badge-ok" data-match>—</span>
      </div>
    `;
    for (const key of ["p", "g", "a", "b"]) {
      this.#inputs[key] = this.#root.querySelector(`input[name="${key}"]`);
      this.#errors[key] = this.#root.querySelector(`[data-error="${key}"]`);
    }
    this.#resultEl = this.#root.querySelector("[data-result]");
    this.#matchEl = this.#root.querySelector("[data-match]");

    this.#bindInputs();
  }

  #renderField(key, defVal) {
    return `
      <div class="form-group">
        <label for="calc-${key}">${COPY.calc.labels[key]}</label>
        <input type="number" id="calc-${key}" name="${key}" value="${defVal}" min="2" inputmode="numeric">
        <span class="error" data-error="${key}" role="alert" aria-live="polite"></span>
      </div>
    `;
  }

  #bindInputs() {
    const sig = this.#abortCtl.signal;
    for (const key of ["p", "g", "a", "b"]) {
      this.#inputs[key].addEventListener("input", () => this.#handleInput(), { signal: sig });
    }
  }

  #handleInput() {
    const values = {};
    for (const key of ["p", "g", "a", "b"]) {
      const v = this.#inputs[key].value.trim();
      values[key] = v === "" ? null : v;
    }
    const r = this.validate(values);
    for (const key of ["p", "g", "a", "b"]) {
      this.#errors[key].textContent = r.errors[key] || "";
    }
    if (r.ok) {
      this.#onChange({
        p: BigInt(values.p),
        g: BigInt(values.g),
        a: BigInt(values.a),
        b: BigInt(values.b),
      });
    }
  }

  validate(values) {
    const errors = {};
    let p, g, a, b;
    try { p = BigInt(values.p); } catch { errors.p = "p는 정수여야 합니다"; }
    try { g = BigInt(values.g); } catch { errors.g = "g는 정수여야 합니다"; }
    try { a = BigInt(values.a); } catch { errors.a = "a는 정수여야 합니다"; }
    try { b = BigInt(values.b); } catch { errors.b = "b는 정수여야 합니다"; }
    if (Object.keys(errors).length) return { ok: false, errors };

    if (!DHMath.isPrime(p)) {
      const nearest = DHMath.nearestPrime(p);
      errors.p = COPY.calc.errors.pNotPrime
        .replace("{p}", String(p))
        .replace("{suggest}", String(nearest));
    }
    if (g <= 1n || g >= p) errors.g = COPY.calc.errors.gOutOfRange;
    if (a <= 1n || a >= p) errors.a = COPY.calc.errors.aOutOfRange;
    if (b <= 1n || b >= p) errors.b = COPY.calc.errors.bOutOfRange;

    return { ok: Object.keys(errors).length === 0, errors };
  }

  render(state) {
    if (!this.#resultEl) return;
    // 외부에서 슬라이더로 변경된 a/b도 반영
    for (const key of ["p", "g", "a", "b"]) {
      const v = String(state[key]);
      if (this.#inputs[key].value !== v) this.#inputs[key].value = v;
      this.#errors[key].textContent = "";
    }
    const { sAlice, equal } = DHMath.computeStep(state.p, state.g, state.a, state.b);
    this.#resultEl.textContent = String(sAlice);
    this.#matchEl.textContent = equal ? COPY.calc.matchOk : COPY.calc.matchFail;
    this.#matchEl.className = equal ? "badge-ok" : "badge-fail";
  }

  destroy() {
    this.#abortCtl.abort();
    this.#root.innerHTML = "";
  }
}
