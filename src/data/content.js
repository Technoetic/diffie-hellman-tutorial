// @MX:NOTE: 한국어 카피 모음. 모든 UI 텍스트의 단일 출처.

export const COPY = {
  hero: {
    h1: "당신의 카톡은 어떻게 안전할까?",
    sub: "두 사람이 공개 채널에서 비밀을 만드는 마법. 색깔 섞기로 5분만에 직관으로 이해해봅시다.",
    cta: "시작하기 ↓",
  },

  usage: {
    h2: "거의 모든 앱에 숨어 있어요",
    cards: [
      {
        app: "WhatsApp",
        line: "20억 명이 매일 보내는 메시지가 끝과 끝에서 잠깁니다.",
        tech: "Signal Protocol = X3DH (Triple Diffie-Hellman)",
      },
      {
        app: "iMessage",
        line: "애플 기기 간 파란말풍선은 종단간 암호화됩니다.",
        tech: "ECDH (Curve25519) · 2024년부터 PQ3 단계 도입",
      },
      {
        app: "HTTPS",
        line: "주소창의 자물쇠 — 은행·쇼핑·검색 모든 웹 트래픽.",
        tech: "TLS 핸드셰이크의 키 교환: ECDHE",
      },
    ],
  },

  color: {
    h2: "색깔 섞기로 비밀을 만들어봅시다",
    intro: "앨리스와 밥은 같은 노란색에서 시작합니다. 각자 비밀 색을 골라 노란색과 섞어 친구에게 보냅니다. 받은 혼합색에 다시 자기 비밀색을 섞으면 둘은 신기하게도 같은 색을 만들어냅니다.",
    aLabel: "앨리스의 비밀 색",
    bLabel: "밥의 비밀 색",
    steps: [
      "1. 공개 색 합의",
      "2. 비밀 섞기",
      "3. 교환",
      "4. 공유 비밀 완성",
    ],
    stepCaptions: [
      "둘은 같은 노란색에서 출발합니다. 노란색은 누구나 볼 수 있어요.",
      "앨리스는 분홍을, 밥은 시안을 골라 노란색과 섞습니다. 비밀 색은 자기만 알아요.",
      "혼합색만 공개 채널로 보냅니다. 도청자가 보아도 원래 비밀 색은 알 수 없어요.",
      "받은 혼합색에 자기 비밀 색을 다시 섞으면, 둘은 같은 보라색에 도달합니다.",
    ],
  },

  math: {
    h2: "이제 색깔을 숫자로 바꿔봅시다",
    intro: "색깔 섞기는 사실 수학에서 \"모듈러 거듭제곱\" (g의 어떤 제곱을 p로 나눈 나머지)입니다.",
    tableHead: ["색깔 비유", "수학 표기"],
    tableRows: [
      ["공개 시작 색 (노랑)", "g = 5"],
      ["색의 도화지(범위)", "p = 23 (소수)"],
      ["앨리스 비밀 색", "a (Alice의 비밀)"],
      ["밥 비밀 색", "b (Bob의 비밀)"],
      ["앨리스 혼합 → 보내기", "A = g^a mod p"],
      ["밥 혼합 → 보내기", "B = g^b mod p"],
      ["앨리스의 공유 색", "s = B^a mod p"],
      ["밥의 공유 색", "s = A^b mod p"],
    ],
    stepFormulas: [
      "p = {p}, g = {g}",
      "a = {a}  (앨리스 비밀)\nb = {b}  (밥 비밀)",
      "A = g^a mod p = {g}^{a} mod {p} = {A}\nB = g^b mod p = {g}^{b} mod {p} = {B}",
      "B^a mod p = {B}^{a} mod {p} = {sA}\nA^b mod p = {A}^{b} mod {p} = {sB}\n→ 공유 비밀 = {shared}",
    ],
  },

  calc: {
    h2: "직접 입력해서 만져봅시다",
    intro: "원하는 값을 넣어보세요. 계산은 즉시 갱신됩니다.",
    labels: { p: "p (소수)", g: "g (밑)", a: "a (앨리스 비밀)", b: "b (밥 비밀)" },
    errors: {
      pNotPrime: "{p}는 소수가 아닙니다. 가까운 소수: {suggest}",
      gOutOfRange: "g는 1보다 크고 p보다 작아야 합니다.",
      aOutOfRange: "a는 1보다 크고 p보다 작아야 합니다.",
      bOutOfRange: "b는 1보다 크고 p보다 작아야 합니다.",
    },
    result: "공유 비밀 = ",
    matchOk: "✓ 양쪽 값이 일치합니다",
    matchFail: "✗ 일치하지 않습니다",
  },

  eve: {
    h2: "도청자 Eve는 무엇을 알까요?",
    toggle: "Eve의 시점 보기",
    sees: "Eve가 본 정보 (공개 채널)",
    hidden: "Eve가 모르는 정보 (각자 머릿속)",
    question: "Eve의 숙제: {g}의 몇 제곱을 {p}로 나눈 나머지가 {A}일까?",
    hint: "이게 \"이산로그 문제\"입니다. 작은 수에서는 풀리지만, 실제 앱은 2048비트 이상의 거대한 소수를 씁니다 — 슈퍼컴퓨터로도 사실상 풀 수 없어요.",
  },

  limits: {
    h2: "이게 끝일까요?",
    body: "기본 디피-헬먼만으로는 \"중간자 공격\"에 약합니다. 누군가 가운데서 끼어들어 양쪽과 별도로 비밀을 만들 수 있어요. 그래서 실제 앱은 \"디지털 서명\"으로 \"이 사람이 맞다\"는 보증을 추가하고, WhatsApp/Signal은 X3DH + Double Ratchet으로 더 정교하게 보강합니다.",
  },

  summary: {
    h2: "핵심 3가지",
    items: [
      "공개 채널에서도 두 사람이 같은 비밀을 만들 수 있다.",
      "비밀은 \"섞은 결과\"만 공개되고, 원래 재료는 각자만 안다.",
      "도청자는 \"섞기를 거꾸로 풀기\"를 해야 하는데, 큰 수에서는 사실상 불가능.",
    ],
    further: [
      { label: "위키피디아 (영문) — Diffie-Hellman key exchange", href: "https://en.wikipedia.org/wiki/Diffie%E2%80%93Hellman_key_exchange" },
      { label: "Practical Cryptography for Developers", href: "https://cryptobook.nakov.com/" },
      { label: "Signal Protocol 설명", href: "https://signal.org/docs/" },
    ],
  },

  footer: {
    license: "MIT License · 학습용 자료",
    note: "이 페이지는 정적 HTML+CSS+JS로만 만들어졌습니다. 외부 추적 없음.",
  },

  keyboard: {
    title: "키보드 단축키",
    keys: [
      ["Space", "재생/일시정지"],
      ["←  →", "단계 이전/다음"],
      ["R", "처음으로"],
      ["E", "Eve 시점 토글"],
      ["?", "이 도움말 열기/닫기"],
    ],
  },
};
