// @MX:NOTE: 슬라이더 + 키보드 + 토글 입력 통합. AbortController로 cleanup.

export class Controls {
  #abortCtl;
  #aSlider; #bSlider; #eveToggle; #onChange;

  constructor({ aSlider, bSlider, eveToggle, onChange = () => {} }) {
    this.#aSlider = aSlider;
    this.#bSlider = bSlider;
    this.#eveToggle = eveToggle;
    this.#onChange = onChange;
    this.#abortCtl = new AbortController();
  }

  init() {
    const sig = this.#abortCtl.signal;
    let raf = null;
    const debouncedSlider = (key) => (e) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        this.#onChange({ [key]: BigInt(e.target.value) });
      });
    };

    if (this.#aSlider) {
      this.#aSlider.addEventListener("input", debouncedSlider("a"), { signal: sig });
    }
    if (this.#bSlider) {
      this.#bSlider.addEventListener("input", debouncedSlider("b"), { signal: sig });
    }
    if (this.#eveToggle) {
      this.#eveToggle.addEventListener("change", (e) => {
        this.#onChange({ eveMode: !!e.target.checked });
      }, { signal: sig });
    }
  }

  /**
   * 전역 키보드 단축키 바인딩.
   * @param {object} handlers - { onTogglePlay, onNext, onPrev, onReset, onEve, onHelp }
   */
  bindKeyboard(handlers = {}) {
    const sig = this.#abortCtl.signal;
    document.addEventListener("keydown", (e) => {
      // 입력 필드에서는 단축키 무시 (?만 예외)
      const tag = e.target?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      switch (e.key) {
        case " ":
        case "Spacebar":
          if (!isTyping) { e.preventDefault(); handlers.onTogglePlay?.(); }
          break;
        case "ArrowRight":
          if (!isTyping) { e.preventDefault(); handlers.onNext?.(); }
          break;
        case "ArrowLeft":
          if (!isTyping) { e.preventDefault(); handlers.onPrev?.(); }
          break;
        case "r":
        case "R":
          if (!isTyping) handlers.onReset?.();
          break;
        case "e":
        case "E":
          if (!isTyping) handlers.onEve?.();
          break;
        case "?":
          handlers.onHelp?.();
          break;
      }
    }, { signal: sig });
  }

  destroy() {
    this.#abortCtl.abort();
  }
}
