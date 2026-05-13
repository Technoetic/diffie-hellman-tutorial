// @MX:NOTE: 도청자 시점 정보 표시 + body 토글로 글로벌 효과 트리거.

import { DHMath } from "./dh-math.js";
import { COPY } from "../data/content.js";

export class EvePanel {
  #root;

  constructor(root) { this.#root = root; }

  init() {
    this.#root.innerHTML = `
      <div class="eve-cols">
        <div class="eve-info" data-eve-view>
          <h4>${COPY.eve.sees}</h4>
          <dl>
            <dt>g (공개)</dt><dd data-eve-g>—</dd>
            <dt>p (공개)</dt><dd data-eve-p>—</dd>
            <dt>A = g^a mod p</dt><dd data-eve-A>—</dd>
            <dt>B = g^b mod p</dt><dd data-eve-B>—</dd>
          </dl>
        </div>
        <div class="eve-info" data-secret>
          <h4>${COPY.eve.hidden}</h4>
          <dl>
            <dt>a (앨리스 비밀)</dt><dd class="locked" data-secret-mark>—</dd>
            <dt>b (밥 비밀)</dt><dd class="locked" data-secret-mark>—</dd>
            <dt>공유 비밀</dt><dd class="locked" data-secret-mark>—</dd>
          </dl>
        </div>
      </div>
      <p class="lede" style="margin-top: var(--space-4)" data-eve-question>—</p>
      <p class="lede" data-eve-hint>${COPY.eve.hint}</p>
    `;
  }

  render(state) {
    if (!this.#root.innerHTML) this.init();
    const { p, g, a, b } = state;
    const { A, B, sAlice } = DHMath.computeStep(p, g, a, b);
    this.#root.querySelector("[data-eve-g]").textContent = String(g);
    this.#root.querySelector("[data-eve-p]").textContent = String(p);
    this.#root.querySelector("[data-eve-A]").textContent = String(A);
    this.#root.querySelector("[data-eve-B]").textContent = String(B);

    const sec = this.#root.querySelectorAll("[data-secret-mark]");
    if (state.eveMode) {
      sec[0].textContent = "🔒";
      sec[1].textContent = "🔒";
      sec[2].textContent = "🔒";
    } else {
      sec[0].textContent = String(a);
      sec[1].textContent = String(b);
      sec[2].textContent = String(sAlice);
    }

    this.#root.querySelector("[data-eve-question]").textContent =
      COPY.eve.question
        .replace("{g}", String(g))
        .replace("{p}", String(p))
        .replace("{A}", String(A));
  }

  toggle(on) {
    document.body.dataset.eveMode = on ? "on" : "off";
  }

  destroy() {
    this.#root.innerHTML = "";
  }
}
