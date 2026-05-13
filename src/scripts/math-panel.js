// @MX:NOTE: 4단계 수식 카드. 현재 단계만 강조.

import { DHMath } from "./dh-math.js";
import { COPY } from "../data/content.js";

export class MathPanel {
  #root;
  #cards = [];

  constructor(root) { this.#root = root; }

  init() {
    this.#root.innerHTML = "";
    for (let i = 0; i < COPY.math.stepFormulas.length; i++) {
      const card = document.createElement("div");
      card.className = "formula-card";
      card.setAttribute("role", "group");
      card.setAttribute("aria-label", `${i + 1}단계 수식`);
      this.#cards.push(card);
      this.#root.appendChild(card);
    }
  }

  render(state) {
    if (!this.#cards.length) this.init();
    const { p, g, a, b, currentStep } = state;
    const { A, B, sAlice, sBob } = DHMath.computeStep(p, g, a, b);
    const ctx = { p, g, a, b, A, B, sA: sAlice, sB: sBob, shared: sAlice };

    COPY.math.stepFormulas.forEach((tpl, i) => {
      const card = this.#cards[i];
      const text = tpl.replace(/\{(\w+)\}/g, (_, k) => String(ctx[k] ?? ""));
      card.innerHTML =
        `<span class="step-num">${i + 1}단계</span>` +
        text.replace(/\n/g, "<br>");
      card.setAttribute("data-active", String(i === currentStep));
    });
  }

  destroy() {
    this.#root.innerHTML = "";
    this.#cards = [];
  }
}
