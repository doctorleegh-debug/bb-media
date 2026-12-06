// 자막·엔드카드: 종이 카드가 윗변(엔드카드는 아랫변) 접힘선을 축으로 내려와 펼쳐지고, 끝나면 다시 접혀 올라간다.
// 글자는 AI 생성이 아니라 HTML로 직접 그린다(프로젝트 규칙). 문구 출처: beautyblossom.kr 홈페이지(/17 소개, 메인 진료안내).
// 시간은 모두 초(fixed clock). 음악 118 BPM, 8박 = 4.068 s 단위로 블록을 둔다.
export const BEAT = 60 / 117.99;
const BAR8 = 8 * BEAT;

export const BLOCKS = [
  { id: 'title', cls: 'title', a: 0.25, b: 3.85, label: 'Where your beauty', big: 'Blossoms, every day.', ko: '당신의 하루를 빛나게, 뷰티블라썸' },
  { id: 'loc', a: BAR8 + 0.2, b: 2 * BAR8 - 0.15, label: 'Hapjeong · Exit 3', big: 'Right at Exit 3', ko: '합정역 3번 출구 바로 앞<br>메디원메디컬센터 6층·8층' },
  { id: 'v1', a: 2 * BAR8 + 0.25, b: 3 * BAR8 - 0.15, label: '01 · Global', big: 'Global Standard', ko: '국제적으로 검증된 기술과<br>정품 의료 장비' },
  { id: 'v2', a: 3 * BAR8 + 0.25, b: 4 * BAR8 - 0.15, label: '02 · Trusted', big: 'Genuine & Precise', ko: '정품 약물만, 정확한 정량으로' },
  { id: 'v3', a: 4 * BAR8 + 0.25, b: 5 * BAR8 - 0.15, label: '03 · Specialized', big: 'Designed for You', ko: '피부 특성과 라이프스타일을 살핀<br>1:1 맞춤 진료' },
  { id: 'v4', a: 5 * BAR8 + 0.25, b: 6 * BAR8 - 0.25, label: '04 · Safety', big: 'Safety, Always First', ko: '모든 과정에서<br>고객의 안전을 최우선으로' },
];
export const END_AT = 27.2;   // 26.2-27.2 s: 글자 없이 전체 종이 모형만

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// 종이 카드의 접힘 각: 빠르게 열리며 한 번 넘치고(약 10 %) 잦아든다, 닫힐 때는 부드럽게
const flapIn = (u) => (u <= 0 ? 0 : 1 - Math.exp(-7 * u) * Math.cos(9.5 * u));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

let root, cards = {}, end, items = [];
export function buildOverlay() {
  root = document.getElementById('ov');
  for (const B of BLOCKS) {
    const d = document.createElement('div');
    d.className = 'card' + (B.cls ? ' ' + B.cls : '');
    d.innerHTML = `<div class="label">${B.label}</div><div class="big">${B.big}</div><div class="rule"></div><div class="ko">${B.ko}</div>`;
    root.appendChild(d); cards[B.id] = d;
  }
  end = document.createElement('div'); end.id = 'end';
  end.innerHTML = `<img class="item mark" src="./assets/hp17-brandmark.png" alt="">
    <div><img class="item word" src="./assets/wordmark.png" alt=""></div>
    <div class="item kname">뷰티블라썸의원</div>
    <div class="item loc">서울 마포구 양화로 66 · 합정역 3번 출구 바로 앞</div>
    <div class="item tel">02 · 336 · 7511</div>
    <div class="item hours">평일 10:00 – 20:00 · 주말 10:00 – 16:30 · 점심시간 없이 진료</div>`;
  root.appendChild(end); items = [...end.querySelectorAll('.item')];
  fitOverlay(); addEventListener('resize', fitOverlay);
  return Promise.all([document.fonts.ready, ...[...root.querySelectorAll('img')].map((im) => im.decode().catch(() => null))]);
}
// 캔버스와 같은 배율로 맞춘다(harness는 ?size 프레임을 창 안에 맞춰 축소)
export function fitOverlay() {
  const k = Math.min(1, innerWidth / 1080, innerHeight / 1920);
  root.style.transform = `translate(-50%, -50%) scale(${k})`;
}
export function renderOverlay(t) {
  if (!root) return;
  for (const B of BLOCKS) {
    const d = cards[B.id];
    if (t < B.a || t > B.b + 0.5) { d.style.opacity = 0; continue; }
    const open = flapIn((t - B.a) / 0.9), close = ease((t - (B.b - 0.35)) / 0.45);
    const ang = -96 * (1 - open) - 96 * close;           // 윗변 접힘선 기준: -96° = 접혀 올라간 상태
    d.style.opacity = clamp((t - B.a) / 0.12) * (1 - ease((t - B.b) / 0.12));
    d.style.transform = `rotateX(${ang}deg)`;
    d.style.filter = `brightness(${1 - 0.18 * Math.min(1, Math.abs(ang) / 90)})`;
  }
  // 엔드카드: 아랫변 접힘선에서 일어난다
  if (t < END_AT) { end.style.opacity = 0; items.forEach((e) => (e.style.opacity = 0)); return; }
  const u = (t - END_AT) / 1.0, ang = 96 * (1 - flapIn(u));
  end.style.opacity = clamp(u / 0.1); end.style.transform = `rotateX(${ang}deg)`;
  items.forEach((e, i) => { const k = ease((t - END_AT - 0.45 - i * 0.12) / 0.45); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 14}px)`; });
}
