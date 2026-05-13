// @MX:NOTE: 4단계 stepper 상태 머신. play/pause/next/prev/reset 통합.

export class Stepper {
  #step = 0;
  #playing = false;
  #timerId = null;
  #total;
  #interval;
  #onChange;

  constructor({ totalSteps = 4, intervalMs = 1600, onChange = () => {} } = {}) {
    this.#total = totalSteps;
    this.#interval = intervalMs;
    this.#onChange = onChange;
  }

  get currentStep() { return this.#step; }
  get isPlaying() { return this.#playing; }
  get totalSteps() { return this.#total; }

  next() {
    this.#step = (this.#step + 1) % this.#total;
    this.#emit();
  }

  prev() {
    this.#step = (this.#step - 1 + this.#total) % this.#total;
    this.#emit();
  }

  goto(step) {
    const n = Math.max(0, Math.min(this.#total - 1, step | 0));
    if (n === this.#step) return;
    this.#step = n;
    this.#emit();
  }

  play() {
    if (this.#playing) return;
    this.#playing = true;
    this.#emit();
    this.#timerId = setInterval(() => {
      if (this.#step === this.#total - 1) {
        // 마지막 단계에 도달하면 일시정지
        this.pause();
        return;
      }
      this.next();
    }, this.#interval);
  }

  pause() {
    if (!this.#playing) return;
    this.#playing = false;
    if (this.#timerId !== null) {
      clearInterval(this.#timerId);
      this.#timerId = null;
    }
    this.#emit();
  }

  toggle() {
    if (this.#playing) this.pause();
    else this.play();
  }

  reset() {
    this.pause();
    this.#step = 0;
    this.#emit();
  }

  destroy() {
    this.pause();
    this.#onChange = () => {};
  }

  #emit() {
    this.#onChange({ step: this.#step, playing: this.#playing });
  }
}
