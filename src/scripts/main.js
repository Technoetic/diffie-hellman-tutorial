// @MX:NOTE: 단방향 데이터플로우 컨트롤러. setState → 모든 renderer.render.

import { Stepper } from "./stepper.js";
import { Controls } from "./controls.js";
import { ColorMixCanvas } from "./color-mix-canvas.js";
import { MathPanel } from "./math-panel.js";
import { Calculator } from "./calculator.js";
import { EvePanel } from "./eve-panel.js";
import { COPY } from "../data/content.js";

export class App {
  #state = {
    p: 23n, g: 5n, a: 6n, b: 15n,
    currentStep: 0,
    isPlaying: false,
    eveMode: false,
  };
  #renderers = [];
  #stepper; #controls; #canvas; #math; #calc; #eve;
  #aSliderVal; #bSliderVal;
  #stepDots; #stepCaption;
  #pendingState = null;
  #rafId = null;

  constructor() {}

  init() {
    // 콘텐츠 텍스트 채우기
    this.#fillStaticCopy();

    // 진행 표시 활성화
    this.#initProgressNav();

    // Stepper
    this.#stepper = new Stepper({
      totalSteps: 4,
      intervalMs: 1700,
      onChange: ({ step, playing }) => {
        this.setState({ currentStep: step, isPlaying: playing });
      },
    });

    // 슬라이더 값 표시 요소
    this.#aSliderVal = document.querySelector("[data-a-value]");
    this.#bSliderVal = document.querySelector("[data-b-value]");
    this.#stepDots = document.querySelectorAll(".step-dots .dot");
    this.#stepCaption = document.querySelector("[data-step-caption]");

    // Renderers
    this.#canvas = new ColorMixCanvas(document.querySelector("canvas.color-mix"));
    this.#canvas.init();
    this.#renderers.push(this.#canvas);

    this.#math = new MathPanel(document.querySelector("[data-math-panel]"));
    this.#math.init();
    this.#renderers.push(this.#math);

    this.#calc = new Calculator(
      document.querySelector("[data-calculator]"),
      (patch) => this.setState(patch),
    );
    this.#calc.init();
    this.#renderers.push(this.#calc);

    this.#eve = new EvePanel(document.querySelector("[data-eve-panel]"));
    this.#eve.init();
    this.#renderers.push(this.#eve);

    // Controls
    this.#controls = new Controls({
      aSlider: document.querySelector("#slider-a"),
      bSlider: document.querySelector("#slider-b"),
      eveToggle: document.querySelector("#eve-toggle"),
      onChange: (patch) => this.setState(patch),
    });
    this.#controls.init();
    this.#controls.bindKeyboard({
      onTogglePlay: () => this.#stepper.toggle(),
      onNext: () => this.#stepper.next(),
      onPrev: () => this.#stepper.prev(),
      onReset: () => this.#stepper.reset(),
      onEve: () => {
        const next = !this.#state.eveMode;
        const t = document.querySelector("#eve-toggle");
        if (t) t.checked = next;
        this.setState({ eveMode: next });
      },
      onHelp: () => this.#toggleHelp(),
    });

    // 플레이어 버튼
    document.querySelector("[data-play]")?.addEventListener("click", () => this.#stepper.toggle());
    document.querySelector("[data-next]")?.addEventListener("click", () => this.#stepper.next());
    document.querySelector("[data-prev]")?.addEventListener("click", () => this.#stepper.prev());
    document.querySelector("[data-reset]")?.addEventListener("click", () => this.#stepper.reset());

    // 도움말 모달
    document.querySelector("[data-help-open]")?.addEventListener("click", () => this.#toggleHelp());
    document.querySelector("[data-help-close]")?.addEventListener("click", () => this.#toggleHelp(false));

    // initial render
    this.setState({});
  }

  setState(patch = {}) {
    if (!this.#pendingState) this.#pendingState = {};
    Object.assign(this.#pendingState, patch);
    if (this.#rafId !== null) return;
    this.#rafId = requestAnimationFrame(() => {
      this.#rafId = null;
      const merged = this.#pendingState;
      this.#pendingState = null;
      this.#commitState(merged);
    });
  }

  #commitState(patch) {
    Object.assign(this.#state, patch);
    this.#syncSliderDisplays();
    this.#syncStepDots();
    this.#syncStepCaption();
    this.#syncPlayButton();
    for (const r of this.#renderers) r.render(this.#state);
    if (patch.eveMode !== undefined) this.#eve.toggle(this.#state.eveMode);
  }

  #syncSliderDisplays() {
    if (this.#aSliderVal) this.#aSliderVal.textContent = String(this.#state.a);
    if (this.#bSliderVal) this.#bSliderVal.textContent = String(this.#state.b);
    const aSlider = document.querySelector("#slider-a");
    const bSlider = document.querySelector("#slider-b");
    if (aSlider && aSlider.value !== String(this.#state.a)) aSlider.value = String(this.#state.a);
    if (bSlider && bSlider.value !== String(this.#state.b)) bSlider.value = String(this.#state.b);
  }

  #syncStepDots() {
    this.#stepDots?.forEach((d, i) => {
      d.classList.toggle("active", i === this.#state.currentStep);
    });
  }

  #syncStepCaption() {
    if (this.#stepCaption) {
      const cap = COPY.color.stepCaptions[this.#state.currentStep] ?? "";
      this.#stepCaption.textContent = cap;
    }
  }

  #syncPlayButton() {
    const btn = document.querySelector("[data-play]");
    if (btn) btn.textContent = this.#state.isPlaying ? "❚❚ 일시정지" : "▶ 재생";
  }

  #fillStaticCopy() {
    const set = (sel, val) => { const el = document.querySelector(sel); if (el && val !== undefined) el.textContent = val; };
    set("[data-hero-h1]", COPY.hero.h1);
    set("[data-hero-sub]", COPY.hero.sub);
    set("[data-hero-cta]", COPY.hero.cta);

    set("[data-usage-h2]", COPY.usage.h2);
    const usageGrid = document.querySelector("[data-usage-grid]");
    if (usageGrid) {
      usageGrid.innerHTML = COPY.usage.cards.map(c => `
        <div class="card">
          <div class="card-app">${c.app}</div>
          <div>${c.line}</div>
          <div class="card-tech">${c.tech}</div>
        </div>
      `).join("");
    }

    set("[data-color-h2]", COPY.color.h2);
    set("[data-color-intro]", COPY.color.intro);
    set("[data-a-label]", COPY.color.aLabel);
    set("[data-b-label]", COPY.color.bLabel);

    set("[data-math-h2]", COPY.math.h2);
    set("[data-math-intro]", COPY.math.intro);
    const mTable = document.querySelector("[data-math-table]");
    if (mTable) {
      mTable.innerHTML = `
        <thead><tr><th>${COPY.math.tableHead[0]}</th><th>${COPY.math.tableHead[1]}</th></tr></thead>
        <tbody>${COPY.math.tableRows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</tbody>
      `;
    }

    set("[data-calc-h2]", COPY.calc.h2);
    set("[data-calc-intro]", COPY.calc.intro);

    set("[data-eve-h2]", COPY.eve.h2);
    set("[data-eve-toggle-label]", COPY.eve.toggle);

    set("[data-limits-h2]", COPY.limits.h2);
    set("[data-limits-body]", COPY.limits.body);

    set("[data-summary-h2]", COPY.summary.h2);
    const sumList = document.querySelector("[data-summary-list]");
    if (sumList) sumList.innerHTML = COPY.summary.items.map(i => `<li>${i}</li>`).join("");

    const further = document.querySelector("[data-further]");
    if (further) further.innerHTML = COPY.summary.further.map(
      f => `<li><a href="${f.href}" target="_blank" rel="noopener">${f.label}</a></li>`
    ).join("");

    set("[data-footer-license]", COPY.footer.license);
    set("[data-footer-note]", COPY.footer.note);

    // 도움말 모달
    const helpTbody = document.querySelector("[data-help-tbody]");
    if (helpTbody) helpTbody.innerHTML = COPY.keyboard.keys.map(
      k => `<tr><td>${k[0]}</td><td>${k[1]}</td></tr>`
    ).join("");
    set("[data-help-title]", COPY.keyboard.title);

    // 색 견본 (슬라이더 옆)
    const aSw = document.querySelector("[data-a-swatch]");
    const bSw = document.querySelector("[data-b-swatch]");
    if (aSw) aSw.style.background = "var(--color-alice)";
    if (bSw) bSw.style.background = "var(--color-bob)";
  }

  #initProgressNav() {
    const links = document.querySelectorAll(".progress-nav a");
    const targets = Array.from(links).map(a => document.querySelector(a.getAttribute("href")));
    const obs = new IntersectionObserver((entries) => {
      const visible = entries.filter(e => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      links.forEach(a => a.removeAttribute("aria-current"));
      const idx = targets.indexOf(visible.target);
      if (idx >= 0) links[idx].setAttribute("aria-current", "true");
    }, { threshold: [0.2, 0.5, 0.8] });
    targets.forEach(t => t && obs.observe(t));
  }

  #toggleHelp(forceState) {
    const dlg = document.querySelector("[data-help-dialog]");
    if (!dlg) return;
    const open = dlg.hasAttribute("open");
    const wantOpen = forceState === undefined ? !open : !!forceState;
    if (wantOpen) {
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    } else {
      if (typeof dlg.close === "function") dlg.close();
      else dlg.removeAttribute("open");
    }
  }

  destroy() {
    this.#stepper?.destroy();
    this.#controls?.destroy();
    for (const r of this.#renderers) r.destroy();
    this.#renderers = [];
  }
}

// 부팅 (async bootstrap 패턴, fire-and-forget 회피)
async function bootstrap() {
  // 폰트 준비를 병렬 대기 (Canvas 측정 정확도)
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise(res => setTimeout(res, 800)),
    ]);
  }
  const app = new App();
  app.init();
  window.__app = app;
}

const start = () => {
  bootstrap().catch((err) => {
    console.error("[bootstrap]", err);
    document.body.dataset.bootError = err.message;
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
