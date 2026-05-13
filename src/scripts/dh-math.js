// @MX:ANCHOR fan_in≥3: color-mix-canvas / math-panel / calculator / eve-panel 모두 사용
// @MX:REASON 디피-헬먼 수학 단일 진실 출처 — 분산 구현 시 정합성 깨짐

/**
 * Diffie-Hellman 수학 유틸리티.
 * 모든 큰 수는 BigInt로 처리하여 정밀도 손실을 막는다.
 */
export class DHMath {
  /**
   * 빠른 모듈러 거듭제곱 (square-and-multiply).
   * base^exp mod m
   */
  static modPow(base, exp, mod) {
    base = BigInt(base);
    exp = BigInt(exp);
    mod = BigInt(mod);
    if (mod === 1n) return 0n;
    let result = 1n;
    base = base % mod;
    while (exp > 0n) {
      if (exp & 1n) result = (result * base) % mod;
      exp >>= 1n;
      base = (base * base) % mod;
    }
    return result;
  }

  /**
   * DH 한 라운드 전체 계산.
   * @returns {{ A:BigInt, B:BigInt, sAlice:BigInt, sBob:BigInt, equal:boolean }}
   */
  static computeStep(p, g, a, b) {
    p = BigInt(p);
    g = BigInt(g);
    a = BigInt(a);
    b = BigInt(b);
    const A = DHMath.modPow(g, a, p);
    const B = DHMath.modPow(g, b, p);
    const sAlice = DHMath.modPow(B, a, p);
    const sBob = DHMath.modPow(A, b, p);
    return { A, B, sAlice, sBob, equal: sAlice === sBob };
  }

  /**
   * 도청자(Eve)가 알 수 있는 정보만 반환.
   * a, b, shared 비밀은 '?' 마스킹.
   */
  static eveSees(p, g, A, B) {
    return {
      p: String(p), g: String(g),
      A: String(A), B: String(B),
      a: "?", b: "?", shared: "?"
    };
  }

  /** 소수 판정. n < 2^32에서 결정론적 Miller-Rabin. */
  static isPrime(n) {
    n = BigInt(n);
    if (n < 2n) return false;
    if (n < 4n) return true;
    if (n % 2n === 0n) return false;
    const witnesses = [2n, 3n, 5n, 7n, 11n, 13n];
    let d = n - 1n;
    let r = 0n;
    while (d % 2n === 0n) { d /= 2n; r += 1n; }
    outer: for (const a of witnesses) {
      if (a >= n) continue;
      let x = DHMath.modPow(a, d, n);
      if (x === 1n || x === n - 1n) continue;
      for (let i = 0n; i < r - 1n; i++) {
        x = (x * x) % n;
        if (x === n - 1n) continue outer;
      }
      return false;
    }
    return true;
  }

  /** n 이상에서 가장 가까운 소수 반환. */
  static nearestPrime(n) {
    n = BigInt(n);
    if (n < 2n) return 2n;
    let candidate = n;
    if (candidate % 2n === 0n) candidate += 1n;
    while (!DHMath.isPrime(candidate)) candidate += 2n;
    return candidate;
  }

  /**
   * 숫자 → HSL 매핑. 0..p-1을 0..360°로 균등 분포.
   * @returns {{ h:number, s:number, l:number }}
   */
  static numberToHsl(n, p, sat = 65, light = 55) {
    const N = Number(n);
    const P = Number(p);
    const h = ((N / Math.max(P, 1)) * 360) % 360;
    return { h, s: sat, l: light };
  }

  /**
   * HSL 가중 평균 합성 (직관적 색 섞기).
   * 수학과 무관 — 시각화 전용.
   */
  static colorMix(c1, c2, weight = 0.5) {
    const w = Math.max(0, Math.min(1, weight));
    // 각도 평균은 원형 거리 고려
    const h1 = c1.h, h2 = c2.h;
    let dh = h2 - h1;
    if (dh > 180) dh -= 360;
    if (dh < -180) dh += 360;
    const h = (h1 + w * dh + 360) % 360;
    const s = c1.s * (1 - w) + c2.s * w;
    const l = c1.l * (1 - w) + c2.l * w;
    return { h, s, l };
  }

  static hslToCss({ h, s, l }) {
    return `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`;
  }
}

// 콘솔 실험용 (nakov 톤 차용, step017_chunk1)
if (typeof window !== "undefined") {
  window.DH = DHMath;
}
