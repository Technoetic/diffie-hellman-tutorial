# 디피-헬먼 키 교환법 · 인터랙티브 튜토리얼

당신의 카톡·아이메시지·HTTPS가 어떻게 안전한지, **색깔 섞기로 5분만에 직관으로 이해**할 수 있는 한국어 학습용 인터랙티브 웹 튜토리얼.

🔗 **데모**: https://technoetic.github.io/diffie-hellman-tutorial/

## 특징

- **순수 정적 사이트** — HTML + CSS + Vanilla JS, 외부 의존 0, 60.6KB 단일 파일
- **8 섹션 구성** — 동기 / 사례 / 색깔 비유 / 수학 변환 / 계산기 / 도청자 시뮬레이션 / 한계 / 요약
- **인터랙티브 요소**
  - 슬라이더로 비밀값 a, b 조절 (캔버스·수학·계산기 즉시 동기화)
  - 4단계 stepper (▶ 재생 / ◀ ▶│ 이동 / R 리셋)
  - 계산기에 직접 p, g, a, b 입력 (소수 검증 + 가까운 소수 추천)
  - Eve 시점 토글 (E 키)로 도청자가 보는 정보 가시화
  - 도움말 모달 (? 키)
- **키보드 단축키**: Space / ←→ / R / E / ?
- **반응형**: Desktop 2-column / Mobile 단일 칼럼 stack
- **접근성**: WCAG 2.1 AA 위반 0건 (axe-core 검증)
- **Lighthouse**: Performance 90 / Accessibility 95 / Best Practices 100

## 대중 앱 사례

- **WhatsApp / Signal**: Signal Protocol = X3DH (Extended Triple Diffie-Hellman)
- **iMessage**: ECDH (Curve25519) → 2024년부터 PQ3
- **HTTPS**: TLS 핸드셰이크의 ECDHE

## 로컬 실행

```bash
npm install
npm run dev
# http://localhost:5173 에서 확인
```

또는 빌드된 단일 파일을 그대로 브라우저로 열기:

```bash
npm run build
# dist/index.html 을 더블클릭
```

## 테스트

```bash
npm test           # vitest 40 cases
npm run test:e2e   # Playwright 6 cases
```

## 라이선스

MIT
