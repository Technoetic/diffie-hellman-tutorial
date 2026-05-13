// @MX:NOTE: 4단계 색깔 비유 캔버스 렌더러. HiDPI 지원 (animated-curves 패턴 차용).

import { DHMath } from "./dh-math.js";

const PUBLIC_HSL = { h: 50, s: 90, l: 60 };   // 노란 (g와 무관, 시각용 고정)
const ALICE_BASE_HSL = { h: 340, s: 75, l: 55 }; // 분홍 base
const BOB_BASE_HSL = { h: 195, s: 75, l: 55 };   // 시안 base

export class ColorMixCanvas {
  #canvas; #ctx;
  #w; #h;
  #ro;
  #needsInit = false;

  constructor(canvas) {
    this.#canvas = canvas;
  }

  init() {
    const ctx = this.#canvas.getContext("2d", { alpha: false });
    const ratio = window.devicePixelRatio || 1;
    const rect = this.#canvas.getBoundingClientRect();
    const w = rect.width || 480;
    const h = rect.height || 320;
    this.#canvas.width = Math.floor(w * ratio);
    this.#canvas.height = Math.floor(h * ratio);
    this.#canvas.style.width = `${w}px`;
    this.#canvas.style.height = `${h}px`;
    ctx.scale(ratio, ratio);
    this.#ctx = ctx;
    this.#w = w;
    this.#h = h;
    if (!this.#ro && typeof ResizeObserver !== "undefined") {
      this.#ro = new ResizeObserver(() => { this.#needsInit = true; });
      this.#ro.observe(this.#canvas);
    }
  }

  /** 현재 슬라이더 a/b 값으로 색을 살짝 변조해 시각적 다양성 부여. */
  #aliceColor(a) {
    const shift = Number(BigInt(a) % 30n) - 15;
    return { h: (ALICE_BASE_HSL.h + shift + 360) % 360, s: ALICE_BASE_HSL.s, l: ALICE_BASE_HSL.l };
  }
  #bobColor(b) {
    const shift = Number(BigInt(b) % 30n) - 15;
    return { h: (BOB_BASE_HSL.h + shift + 360) % 360, s: BOB_BASE_HSL.s, l: BOB_BASE_HSL.l };
  }

  render(state) {
    if (!this.#ctx || this.#needsInit) {
      this.init();
      this.#needsInit = false;
    }
    const ctx = this.#ctx;
    const { w, h } = { w: this.#w, h: this.#h };
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = getComputedStyle(this.#canvas).getPropertyValue("--cv-bg") || "#FAFAF7";
    ctx.fillRect(0, 0, w, h);

    const step = state.currentStep ?? 0;
    const a = state.a ?? 6n;
    const b = state.b ?? 15n;

    const yellow = PUBLIC_HSL;
    const aliceC = this.#aliceColor(a);
    const bobC = this.#bobColor(b);
    const mixA = DHMath.colorMix(yellow, aliceC, 0.5);
    const mixB = DHMath.colorMix(yellow, bobC, 0.5);
    const shared = DHMath.colorMix(mixA, bobC, 0.5);

    // 레이아웃: 양쪽에 Alice, Bob. 가운데에 공개 노랑. 단계마다 강조
    const cx = w / 2;
    const aliceX = w * 0.18;
    const bobX = w * 0.82;
    const topY = h * 0.26;
    const midY = h * 0.55;
    const botY = h * 0.85;
    const R = Math.min(w, h) * 0.10;

    // 이름표
    ctx.font = `${R * 0.55}px ui-sans-serif, system-ui, "Helvetica Neue", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#333";
    ctx.fillText("앨리스", aliceX, h * 0.06);
    ctx.fillText("밥", bobX, h * 0.06);
    ctx.fillText("공개 채널", cx, h * 0.06);

    // 단계별 그리기
    if (step >= 0) {
      // 모두에게 노란 공개색 (도화지)
      this.#drawCircle(cx, topY, R, yellow, "g (공개)");
    }
    if (step >= 1) {
      // 비밀 색
      this.#drawCircle(aliceX, topY, R, aliceC, `a = ${a}`);
      this.#drawCircle(bobX, topY, R, bobC, `b = ${b}`);
    }
    if (step >= 2) {
      // 혼합 색 (공개 채널에 노출)
      this.#drawArrow(aliceX, topY + R, cx - R, midY);
      this.#drawArrow(bobX, topY + R, cx + R, midY);
      this.#drawCircle(cx - R * 1.3, midY, R * 0.9, mixA, "A = g^a mod p");
      this.#drawCircle(cx + R * 1.3, midY, R * 0.9, mixB, "B = g^b mod p");
    }
    if (step >= 3) {
      // 공유 비밀
      this.#drawArrow(cx + R * 0.5, midY + R * 0.6, aliceX + R * 0.7, botY - R * 0.6);
      this.#drawArrow(cx - R * 0.5, midY + R * 0.6, bobX - R * 0.7, botY - R * 0.6);
      this.#drawCircle(aliceX, botY, R, shared, "공유");
      this.#drawCircle(bobX, botY, R, shared, "공유");

      // 두 결과를 잇는 = 표시
      ctx.beginPath();
      ctx.moveTo(aliceX + R, botY - 3);
      ctx.lineTo(bobX - R, botY - 3);
      ctx.moveTo(aliceX + R, botY + 3);
      ctx.lineTo(bobX - R, botY + 3);
      ctx.strokeStyle = "#6B4E9B";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  #drawCircle(x, y, r, hsl, label) {
    const ctx = this.#ctx;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = DHMath.hslToCss(hsl);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.12)";
    ctx.lineWidth = 1;
    ctx.stroke();
    if (label) {
      ctx.fillStyle = "#333";
      ctx.font = `${Math.max(11, r * 0.36)}px ui-monospace, "JetBrains Mono", "Courier New", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(label, x, y + r + 4);
    }
  }

  #drawArrow(fromX, fromY, toX, toY) {
    const ctx = this.#ctx;
    ctx.strokeStyle = "#9A9A95";
    ctx.fillStyle = "#9A9A95";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
    // 화살촉
    const angle = Math.atan2(toY - fromY, toX - fromX);
    const headLen = 8;
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  }

  destroy() {
    this.#ro?.disconnect();
    if (this.#ctx) {
      this.#ctx.clearRect(0, 0, this.#w, this.#h);
    }
  }
}
