// 뷰티블라썸 팝업북 소개 30 s (9:16). 엔진: xikhar/papercraft (MIT) harness.js + lib/ 그대로, 이 파일이 세계·연출.
//
// PAPER SPEC (papercraft SKILL.md 3절)
// BRIEF    뷰티블라썸의원 소개, 홈페이지(beautyblossom.kr) 문구·색·로고. 9:16 30 s. 평평한 종이 지도 + 주인공으로 시작,
//          주인공이 곁을 지날 때 소품이 접힌 축으로 일어남, 끝에 전체 종이 모형 1 s 이상. 글자는 HTML 오버레이만.
// SUBJECT  합정역 3번 출구 → 메디원메디컬센터(6·8층에 꽃잎 창) → 네 가지 약속(01 Global 산호 아치·지구본, 02 Trusted
//          앰플·정품 인증 로제트, 03 Specialized 시술 의자·병풍, 04 Safety 달항아리·매화) → 한강 둔치. 주인공 = 브랜드 마크
//          (네 장 꽃잎)를 인쇄한 종이 원반 두 장을 끼운 "꽃잎 바퀴"가 굴러간다.
// PALETTE  코코아 #3a2622(잉크) · 블러시 #e9918e(주인공·리드) · 아이보리 #f7f0e8 · 로즈 #f2b9b2 · 틸 #3f7f7a, 골드 #d4a24c(악센트)
//          바닥 #e6dccd(밝고 탁한 종이), 잔디 #c2c49b, 강 #9fb6b8, 그림자 누출 #a0603c(따뜻한 호박색)
// LIGHT    낮, 키 왼쪽 위 [-0.8,0.95,0.55] 3.0, 정면 채움 0.8, 그림자 따뜻한 호박색
// LENS     fov 26(16:9 기준, 세로 프레임은 harness가 짧은 변 기준으로 환산), 피치 44→54, 추적 중 초점띠 0.3, 전체샷 0.62
// FORMAT   1080x1920, 60 fps, 30 s, 릴스·쇼츠 안전영역(아래 320 px, 오른쪽 120 px 비움)
// MOTION   FlapSpring 경첩(접힌 축 회전만, 8-15 % 넘침, 1 s 안에 정지), 그룹 안에서 0.07 s 간격, 카메라는 주인공 추적 한 동작 →
//          24.2-26.2 s 크레인 업으로 전체샷, 26.2-27.2 글자 없이 전체 모형, 27.2- 엔드카드
// TYPES    십자 끼움(나무·앰플·달항아리·지구본·주인공), 상자 접기(출구·건물·약상자), V접기(병풍), 구멍 뚫린 카드(아치), 단일 카드(덤불·의자)
// SOUND    음악(MotionElements 라이선스곡) + 종이 접힘 소리(harness 로그, 음악보다 16-20 dB 아래)
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { crossCard, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { polarCameraPos, checkContinuity, smootherstep } from 'papercraft/lib/paper-motion.js';
import { createHarness } from './harness.js';
import { buildOverlay, renderOverlay, BEAT } from './overlay.js';

const C = {
  ground: '#ebe3d8', washA: '#e2d8cb', washB: '#f0e9df', lawn: '#c2c49b', lawnB: '#b3b78a', trail: '#f6e6dd', trailEdge: '#e2c3b7',
  road: '#bdb2a8', roadLine: '#f3ece0', walk: '#eee5d9', river: '#9fb6b8', riverDeep: '#7f9ea1', plaza: '#ece2d5',
  cocoa: '#3a2622', blush: '#e9918e', blushD: '#c96f6b', rose: '#f2b9b2', ivory: '#f7f0e8', teal: '#3f7f7a', gold: '#d4a24c',
  green: '#a6b27a', greenD: '#7f8f58', greenL: '#c5cc98', stone: '#cfc6ba', glass: '#c9dcda', glassD: '#8fa6a6', wall: '#ebe3d6', wood: '#b07a4c',
};
const BAR8 = 8 * BEAT;
const RISE = { exit: 4 * BEAT, building: BAR8 + BEAT, arch: 2 * BAR8 + BEAT, ampoule: 3 * BAR8 + BEAT, chair: 4 * BAR8 + BEAT, jar: 5 * BAR8 + BEAT };

// ---- 주인공의 길 (지도에 인쇄되는 꽃잎 길 = 리딩 라인, 화면 안에서 두 번 이상 굽는다) ------------------------------------
const CTRL = [[5, 14], [3.6, 6], [1.6, -2], [2.2, -10], [3.6, -18], [1.2, -26], [-2.4, -33], [-1.6, -41], [2.4, -48.5], [3.1, -55], [0.6, -61.5]];
const PATH = P2.pathLine(CTRL, { step: 0.2 }).pts;
const SL = [0]; for (let i = 1; i < PATH.length; i++) SL.push(SL[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
const S_END = SL[SL.length - 1];
function pathAt(s) {
  s = Math.max(0, Math.min(S_END, s));
  let lo = 0, hi = SL.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (SL[m] <= s) lo = m; else hi = m; }
  const u = (s - SL[lo]) / Math.max(1e-6, SL[hi] - SL[lo]), [ax, az] = PATH[lo], [bx, bz] = PATH[hi];
  const L = Math.hypot(bx - ax, bz - az) || 1;
  return { x: ax + (bx - ax) * u, z: az + (bz - az) * u, tx: (bx - ax) / L, tz: (bz - az) / L };
}
const sNear = (x, z) => { let b = 0, d = Infinity; PATH.forEach(([px, pz], i) => { const e = (px - x) ** 2 + (pz - z) ** 2; if (e < d) { d = e; b = i; } }); return SL[b]; };

// ---- 장면 배치 ---------------------------------------------------------------------------------------------------
const SPOT = {
  exit: [9.4, 10.2], building: [-7.2, -7.6], arch: null, globe: [8.6, -21.5], ampoule: [-6.4, -30.5], box: [-4.2, -27.8],
  seal: [-8.8, -27.2], chair: [7.4, -44.5], screen: [8.6, -48.2], jar: [-5.6, -56.2], plum: [-9.2, -59.2],
};
const S_ARCH = sNear(3.6, -18.5);
const S_KEY = { exit: 2.2, building: sNear(...SPOT.building) + 1, arch: S_ARCH, ampoule: sNear(...SPOT.ampoule), chair: sNear(...SPOT.chair), jar: sNear(...SPOT.jar) };

// ---- 주인공 진행 s(t): 단조 3차 보간(Fritsch-Carlson) — 소품이 일어나는 박자에 맞춰 그 소품 3 단위 앞에 있다 -----------
const KEYS = [[0, 0], [0.9, 0], [RISE.building, S_KEY.building - 4], [RISE.arch, S_KEY.arch - 3.6], [RISE.ampoule, S_KEY.ampoule - 3],
  [RISE.chair, S_KEY.chair - 3], [RISE.jar, S_KEY.jar - 3], [24.0, S_END - 0.6], [30, S_END - 0.4]];
const heroS = (() => {
  const n = KEYS.length, xs = KEYS.map((k) => k[0]), ys = KEYS.map((k) => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m.push(0); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])); m.push(0);
  return (t) => {
    if (t <= xs[0]) return ys[0]; if (t >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], u = (t - xs[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1];
  };
})();

// ---- 하네스 -----------------------------------------------------------------------------------------------------
const H = createHarness({
  ground: C.ground, bounds: { x0: -48, x1: 48, z0: -96, z1: 30 }, autoOpen: false, roam: true, crossTurn: 40,
  size: [1080, 1920], view: { pitch: 46, dist: 32, fov: 26, target: [4, 1.5, 10] },
  light: { shadowExtent: 52, leak: '#a4644a', key: '#fff0e2', fill: '#f4e8de', sky: '#fff7f0', ground: '#c8b8a8' },
  lens: { greenDesat: 0.12, exposure: 0.96, tint: [0.995, 0.99, 0.99], saturation: 1.0, haze: '#ece2d6', hazeAmount: 0.16, contrast: 1.12 },
});
const { THREE } = H;
let seed = 900;
const opt = (o = {}) => ({ paper: H.paper, seed: seed++, thickness: 0.08, edgeWidth: 0.07, pxPerUnit: 48, effects: 1, ...o });

// ---- 인쇄 도구 -----------------------------------------------------------------------------------------------------
// 브랜드 마크 꽃잎(홈페이지 마크와 같은 렌즈 곡선: 반지름 25 단위 위치, 접선 방향 렌즈, 45°마다 네 장)
function petalMark(g, cx, cy, s, color) {
  g.fillStyle = color;
  for (let k = 0; k < 4; k++) {
    const a = (-45 + 90 * k) * Math.PI / 180;
    g.save(); g.translate(cx, cy); g.rotate(-a); g.scale(s / 50, s / 50);
    g.beginPath(); g.moveTo(25, -19); g.bezierCurveTo(33, -8, 33, 8, 25, 19); g.bezierCurveTo(17, 8, 17, -8, 25, -19); g.closePath(); g.fill();
    g.restore();
  }
}
const flower5 = (g, x, y, r, petal, centre) => {
  g.fillStyle = petal; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + 0.3; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.36, a, 0, Math.PI * 2); g.fill(); }
  if (centre) { g.fillStyle = centre; g.beginPath(); g.arc(x, y, r * 0.26, 0, Math.PI * 2); g.fill(); }
};
const circlePts = (r, cy, n = 72) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [Math.cos(a) * r, cy + Math.sin(a) * r]; });
const roundTop = (w, h, r, n = 10) => { const p = [[-w / 2, 0], [w / 2, 0]]; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([w / 2 - r + Math.cos(a) * r, h - r + Math.sin(a) * r]); } for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI / 2; p.push([-w / 2 + r + Math.cos(a) * r, h - r + Math.sin(a) * r]); } return p; };
const mirrorProfile = (right) => [...right.map(([x, y]) => [x, y]), ...right.slice().reverse().map(([x, y]) => [-x, y])];

// ---- 바닥: 종이 지도 -----------------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, water }) => {
  washes([C.washA, C.washB, C.washA, '#e4d4c4']);
  // 오른쪽 큰길(양화로 느낌): 차도, 차선, 횡단보도
  const roadX = (z) => 15.5 + Math.sin(z * 0.06) * 1.2;
  const road = []; for (let z = 31; z >= -16; z -= 1) road.push([roadX(z) - 3.6, z]); for (let z = -16; z <= 31; z += 1) road.push([roadX(z) + 3.6, z]);
  torn(road, C.road, 'rgba(250,244,232,0.55)');
  g.fillStyle = C.roadLine; for (let z = 30; z > -15; z -= 2.4) { g.fillRect(X(roadX(z)) - 0.09 * ppu, Z(z), 0.18 * ppu, 1.2 * ppu); }
  for (let k = 0; k < 7; k++) { const x = roadX(1) - 3.1 + k * 1.03; g.fillRect(X(x), Z(-0.4), 0.55 * ppu, 2.6 * ppu); }
  // 보도(옅은 타일) — 출구에서 건물까지
  torn([[6.5, 18], [11.3, 18], [11.6, 3], [10, -12], [-1, -13], [-2, 2], [1.5, 18]], C.walk);
  g.strokeStyle = 'rgba(160,130,110,0.18)'; g.lineWidth = 0.05 * ppu;
  for (let z = 17; z > -12; z -= 1.1) { g.beginPath(); g.moveTo(X(-1.5), Z(z)); g.lineTo(X(11.3), Z(z)); g.stroke(); }
  // 정원 잔디 조각(찢긴 종이)
  const patch = (cx, cz, rx, rz, col, n = 22) => torn(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, w = 1 + 0.12 * Math.sin(a * 3 + cx) + (rnd() - 0.5) * 0.08; return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]; }), col);
  for (const [cx, cz, rx, rz, c] of [[-9, -20, 7, 6, C.lawn], [10, -27, 6.5, 7, C.lawnB], [-9, -36, 6.5, 6, C.lawnB], [10, -40, 6, 5, C.lawn], [-2, -47, 4, 3, C.lawn],
    [11, -53, 6, 5, C.lawnB], [-11, -50, 6, 5.5, C.lawn], [-14, -8, 5, 7, C.lawnB], [21, -30, 6, 9, C.lawn], [-20, -28, 6, 9, C.lawn]]) patch(cx, cz, rx, rz, c);
  // 강둑 광장
  patch(-4.5, -58.5, 7.5, 5, C.plaza, 30);
  // 한강(멀리, 지도 위쪽): 물 조각 + 잔물결
  const riverEdge = (x) => -66.5 + Math.sin(x * 0.11) * 1.6 + Math.sin(x * 0.27 + 1) * 0.7;
  const rv = []; for (let x = -50; x <= 50; x += 1) rv.push([x, riverEdge(x)]); rv.push([50, -97], [-50, -97]);
  water(rv, { colors: [C.river, C.riverDeep], rim: '#efe6d8', inset: 0.75, flow: 0 });
  // 꽃잎 길: 어두운 테두리 띠 → 밝은 길 → 길 위 꽃잎 표시와 잔티
  torn(bandOf(PATH, 1.45), C.trailEdge, 'rgba(250,240,230,0.6)');
  torn(bandOf(PATH, 1.2), C.trail, 'rgba(255,250,244,0.7)');
  for (let i = 0; i < PATH.length; i += 9) {
    const [x, z] = PATH[i], a = rnd() * 6.28, d = (rnd() - 0.5) * 1.4;
    g.save(); g.translate(X(x + d), Z(z + (rnd() - 0.5) * 0.6)); g.rotate(a); g.globalAlpha = 0.55;
    g.fillStyle = rnd() < 0.7 ? C.rose : C.blush; g.beginPath(); g.ellipse(0, 0, 0.24 * ppu, 0.11 * ppu, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  g.globalAlpha = 1;
  // 잔디 위 꽃 무더기(군집)
  for (let k = 0; k < 520; k++) {
    const x = -24 + rnd() * 48, z = -64 + rnd() * 50, n = Math.sin(x * 0.31) * Math.cos(z * 0.27) + Math.sin(x * 0.11 + z * 0.17);
    if (n < 0.75 || Math.abs(x - pathAt(sNear(x, z)).x) < 2.2) continue;
    g.fillStyle = [C.rose, C.ivory, C.blush, '#e9d38a'][k % 4]; g.globalAlpha = 0.75; g.beginPath(); g.arc(X(x), Z(z), (0.09 + rnd() * 0.08) * ppu, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  // 지도 기호: 강가 점선 산책로
  g.setLineDash([0.5 * ppu, 0.45 * ppu]); line(Array.from({ length: 101 }, (_, i) => [-50 + i, riverEdge(-50 + i) + 2.2]), 0.12, 'rgba(120,90,70,0.35)'); g.setLineDash([]);
});

// ---- 인쇄(그림) — 이 세계의 소품을 직접 그린다 ----------------------------------------------------------------------
const paintHero = (P) => {
  const { box } = P, cx = 0, cy = (box.y0 + box.y1) / 2, R = box.h / 2;
  P.gradient('#fbf4ec', '#efe3d8', 0.5); P.felt(0.5);
  P.layer((g) => { g.beginPath(); g.arc(cx, cy, R * 0.97, 0, Math.PI * 2); g.arc(cx, cy, R * 0.8, 0, Math.PI * 2, true); g.fill(); }, C.cocoa, { lip: 0.8 });
  P.layer((g) => petalMark(g, cx, cy, R * 1.25, C.blush), C.blush, { lip: 1, depth: 0.8 });
  P.draw((g) => { g.strokeStyle = 'rgba(250,236,220,0.9)'; g.lineWidth = R * 0.035; g.setLineDash([R * 0.09, R * 0.07]); g.beginPath(); g.arc(cx, cy, R * 0.885, 0, Math.PI * 2); g.stroke(); });
  P.layer((g) => { g.beginPath(); g.arc(cx, cy, R * 0.09, 0, Math.PI * 2); g.fill(); }, C.gold, { lip: 0.6 });
};
const paintExitFront = (P) => {
  const { box } = P;
  P.gradient('#5f7a6c', '#465e53', 0.3); P.felt(0.6);
  P.layer((g) => { for (const x of [-1.55, 0.95]) g.fillRect(x, 0.15, 0.6, 1.95); }, C.glass, { lip: 0.8 });
  P.layer((g) => { g.fillRect(box.x0, box.y1 - 0.42, box.w, 0.2); }, '#86b26c', { lip: 0.6 });          // 2호선 초록 띠
  P.layer((g) => { g.fillRect(box.x0, box.y1 - 0.22, box.w, 0.14); }, '#b9814a', { lip: 0.6 });          // 6호선 황토 띠
  P.layer((g) => { g.beginPath(); g.arc(1.25, box.y1 - 0.8, 0.26, 0, Math.PI * 2); g.fill(); }, C.ivory, { lip: 0.7 });
  P.draw((g) => { g.fillStyle = C.teal; g.beginPath(); g.arc(1.25, box.y1 - 0.8, 0.16, 0, Math.PI * 2); g.fill(); });
};
const paintExitSide = (P) => { const { box } = P; P.gradient('#5f7a6c', '#4b6357', 0.2); P.felt(0.5); P.layer((g) => g.fillRect(box.x0 + 0.3, 0.2, box.w - 0.6, 1.9), C.glass, { lip: 0.8 }); P.layer((g) => g.fillRect(box.x0, 2.25, box.w, 0.18), '#86b26c', { lip: 0.5 }); };
const paintRoof = (col, stripe) => (P) => { P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.1), 0.3); P.felt(0.5); if (stripe) P.marks('stripe', { color: stripe, alpha: 0.35, size: 0.18 }); };
const paintBuildingFront = (P) => {
  const { box } = P, w = box.w;
  P.gradient('#f1eadf', '#d8cec1', 0.25); P.felt(0.7);
  P.layer((g) => { for (let x = -w / 2 + 0.25; x < w / 2; x += w / 4) g.fillRect(x, 1.6, 0.3, box.h - 1.9); }, '#e2d7c9', { lip: 0.7, shade: 0.5 });
  for (let f = 0; f < 8; f++) {
    const y = 1.85 + f * 1.38, ours = f === 5 || f === 7;          // 6층·8층 = 뷰티블라썸
    P.layer((g) => { for (let i = 0; i < 4; i++) g.fillRect(-w / 2 + 0.75 + i * (w / 4), y, w / 4 - 0.75, 0.86); }, ours ? '#f2c6bf' : '#8fa3a4', { lip: 0.8 });
    if (ours) P.layer((g) => { for (let i = 0; i < 4; i++) petalMark(g, -w / 2 + 0.375 + (i + 0.5) * (w / 4), y + 0.43, 0.62, C.blush); }, C.blush, { lip: 0.6, depth: 0.6 });
    else P.draw((g) => { g.fillStyle = 'rgba(255,250,240,0.35)'; for (let i = 0; i < 4; i++) g.fillRect(-w / 2 + 0.85 + i * (w / 4), y + 0.08, 0.16, 0.7); });
  }
  P.layer((g) => g.fillRect(-w / 2, 0, w, 1.45), '#d9cbb9', { lip: 0.6 });
  P.layer((g) => { g.fillRect(-1.5, 0, 3, 1.25); }, '#9fb3b2', { lip: 0.8 });
  P.layer((g) => { g.beginPath(); g.moveTo(-1.9, 1.28); g.lineTo(1.9, 1.28); g.lineTo(1.6, 1.62); g.lineTo(-1.6, 1.62); g.closePath(); g.fill(); }, C.blush, { lip: 0.8 });
  P.draw((g) => { g.fillStyle = C.cocoa; g.fillRect(-0.03, 0.05, 0.06, 1.15); });
};
const paintBuildingSide = (P) => {
  const { box } = P; P.gradient('#e8e0d4', '#cfc4b6', 0.2); P.felt(0.6);
  for (let f = 0; f < 8; f++) { const y = 1.85 + f * 1.38, ours = f === 5 || f === 7; P.layer((g) => { for (let x = box.x0 + 0.5; x < box.x1 - 0.9; x += 1.45) g.fillRect(x, y, 0.95, 0.8); }, ours ? '#f2c6bf' : '#8fa3a4', { lip: 0.7 }); }
};
const paintTree = (lead, accA, accB, flowers) => (P) => {
  const { box, r } = P, cx = 0, top = box.y1, crownY = box.y0 + box.h * 0.36;
  P.gradient(P2.shade(lead, 0.12), P2.shade(lead, -0.12), 0.35); P.felt(0.9);
  P.layer((g) => { P2.fillLimb(g, 0, box.y0, 0.05, crownY, 0.02, top - box.h * 0.22, box.w * 0.075, box.w * 0.03); for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; P2.fillLimb(g, 0, crownY + box.h * 0.08, Math.sin(a) * box.w * 0.18, crownY + box.h * 0.25, Math.sin(a) * box.w * 0.34, crownY + box.h * (0.34 + 0.12 * Math.cos(a)), box.w * 0.035, box.w * 0.012); } }, '#6e4a32', { lip: 0.6 });
  P.layer((g) => { for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.42; const x = cx + Math.cos(a) * box.w * d, y = crownY + box.h * 0.32 + Math.sin(a) * box.h * d * 0.62; g.fillStyle = i % 3 === 2 ? P2.shade(lead, -0.18) : i % 2 ? accA : accB; P2.fillLeaf(g, x, y, box.w * 0.14, a, 0.32); } }, accA, { lip: 0.8 });
  if (flowers) P.layer((g) => { for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = 0.15 + r() * 0.3; flower5(g, cx + Math.cos(a) * box.w * d, crownY + box.h * 0.34 + Math.sin(a) * box.h * d * 0.6, box.w * 0.05, flowers, C.gold); } }, flowers, { lip: 0.6, depth: 0.7 });
  P.innerShade('#3c2a16', { alpha: 0.35 });
};
const paintPlum = (P) => {
  const { box, r } = P, crownY = box.y0 + box.h * 0.3;
  P.gradient('#f7dcd5', '#ecc3bb', 0.4); P.felt(0.8);
  P.layer((g) => { P2.fillLimb(g, 0, box.y0, -0.3, crownY, 0.2, box.y1 - box.h * 0.25, box.w * 0.08, box.w * 0.03); for (let i = 0; i < 6; i++) { const a = -1.1 + i * 0.44; P2.fillLimb(g, 0.05, crownY + box.h * (0.05 + 0.04 * i), Math.sin(a) * box.w * 0.2, crownY + box.h * 0.28, Math.sin(a) * box.w * 0.4, crownY + box.h * (0.38 + 0.1 * Math.cos(a * 1.3)), box.w * 0.035, box.w * 0.01); } }, '#4a3026', { lip: 0.5 });
  P.layer((g) => { for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 0.1 + Math.sqrt(r()) * 0.34; flower5(g, Math.cos(a) * box.w * d, crownY + box.h * 0.36 + Math.sin(a) * box.h * d * 0.6, box.w * 0.055, i % 3 ? C.blush : C.ivory, i % 3 ? C.ivory : C.gold); } }, C.blush, { lip: 0.8, depth: 0.8 });
  P.innerShade('#5a2a24', { alpha: 0.28 });
};
const paintBush = (lead, flower) => (P) => {
  const { box, r } = P;
  P.gradient(P2.shade(lead, 0.1), P2.shade(lead, -0.15), 0.4); P.felt(0.9);
  P.layer(P2.shape.mound(r, { w: box.w * 0.72, h: box.h * 0.62, lobes: 5, depth: 0.12 }).map(([x, y]) => [x, y + box.y0]), P2.mix(lead, '#efe2b8', 0.45), { rim: 0.7, lip: 0.8 });
  P.layer((g) => { for (let i = 0; i < 9; i++) flower5(g, box.x0 + box.w * (0.12 + 0.76 * r()), box.y0 + box.h * (0.25 + 0.55 * r()), box.h * 0.12, i % 3 ? flower : C.ivory, C.gold); }, flower, { lip: 0.7, depth: 0.7 });
};
const paintArch = (P) => {
  const { box } = P;
  P.gradient('#f0a49f', '#d97f7a', 0.3); P.felt(0.7);
  P.layer((g) => { g.beginPath(); archPath(g, 2.25, 3.0, 2.25); archPath(g, 1.85, 2.75, 1.85, true); g.fill('evenodd'); }, C.ivory, { lip: 0.8, rim: 0.6 });
  P.layer((g) => { petalMark(g, box.x0 + 0.85, box.y1 - 0.85, 1.2, C.cocoa); petalMark(g, box.x1 - 0.85, box.y1 - 0.85, 1.2, C.cocoa); }, C.cocoa, { lip: 0.6, depth: 0.7 });
  P.layer((g) => { for (const x of [box.x0 + 0.35, box.x1 - 0.95]) g.fillRect(x, 0, 0.6, 0.55); }, '#c56a66', { lip: 0.6 });
};
function archPath(g, half, legH, r, back = false) {   // 반원 아치 윤곽(바닥에서 legH까지 세로, 위는 반원)
  const pts = []; pts.push([-half, 0]); pts.push([-half, legH]); for (let i = 0; i <= 24; i++) { const a = Math.PI - i / 24 * Math.PI; pts.push([Math.cos(a) * r, legH + Math.sin(a) * r]); } pts.push([half, 0]);
  const seq = back ? pts.slice().reverse() : pts; seq.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
}
const paintGlobe = (P) => {
  const cy = 2.35, R = 1.25;
  P.fill(C.gold); P.felt(0.5);
  P.layer((g) => { g.beginPath(); g.arc(0, cy, R, 0, Math.PI * 2); g.fill(); }, '#bcd7d2', { lip: 0.9, shade: 0.8 });
  P.layer((g) => { g.fillStyle = C.rose; for (const [x, y, rx, ry, a] of [[-0.45, 0.35, 0.42, 0.3, 0.4], [0.35, -0.25, 0.5, 0.36, -0.3], [0.55, 0.6, 0.25, 0.18, 0.8], [-0.4, -0.6, 0.28, 0.2, 0.2]]) { g.beginPath(); g.ellipse(x, cy + y, rx, ry, a, 0, Math.PI * 2); g.fill(); } }, C.rose, { lip: 0.7, depth: 0.6 });
  P.draw((g) => { g.strokeStyle = 'rgba(58,38,34,0.45)'; g.lineWidth = 0.035; g.beginPath(); g.ellipse(0, cy, R * 0.45, R, 0, 0, Math.PI * 2); g.moveTo(-R, cy); g.lineTo(R, cy); g.stroke(); });
  P.layer((g) => { g.beginPath(); g.arc(0, cy, R + 0.12, -2.4, 0.75); g.arc(0, cy, R + 0.01, 0.75, -2.4, true); g.fill(); }, '#b8862f', { lip: 0.6 });
};
const globeOutline = () => {
  const cy = 2.35, R = 1.38, pw = 0.16, pts = [[-0.85, 0], [0.85, 0], [0.85, 0.28], [pw, 0.28]];
  const a0 = -Math.PI / 2 + Math.asin(pw / R); for (let i = 0; i <= 48; i++) { const a = a0 + i / 48 * (2 * Math.PI - 2 * Math.asin(pw / R)); pts.push([Math.cos(a) * R, cy + Math.sin(a) * R]); }
  pts.push([-pw, 0.28], [-0.85, 0.28]); return pts;
};
const ampOutline = (w, h) => mirrorProfile([[w * 0.42, 0], [w / 2, 0.12], [w / 2, h * 0.68], [w * 0.2, h * 0.8], [w * 0.17, h * 0.86], [w * 0.28, h * 0.92], [w * 0.22, h], [0.001, h]]);
const paintAmp = (liquid) => (P) => {
  const { box } = P;
  P.gradient('#f8eeea', '#e7d6d2', 0.6); P.felt(0.4);
  P.layer((g) => g.fillRect(box.x0, 0.12, box.w, box.h * 0.48), liquid, { lip: 0.8 });
  P.layer((g) => g.fillRect(box.x0, box.h * 0.36, box.w, box.h * 0.16), C.ivory, { lip: 0.7 });
  P.draw((g) => { petalMark(g, 0, box.h * 0.44, box.w * 0.34, C.blush); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(box.x0 + box.w * 0.18, 0.3, box.w * 0.1, box.h * 0.5); });
  P.layer((g) => g.fillRect(box.x0, box.h * 0.8, box.w, box.h * 0.07), C.gold, { lip: 0.6 });
};
const paintBoxFront = (P) => { const { box } = P; P.gradient('#fbf5ee', '#e9ddd2', 0.3); P.felt(0.5); P.layer((g) => g.fillRect(box.x0, box.h * 0.12, box.w, box.h * 0.16), C.teal, { lip: 0.6 }); P.layer((g) => { g.fillRect(-0.12, box.h * 0.38, 0.24, box.h * 0.46); g.fillRect(-0.34, box.h * 0.53, 0.68, 0.24); }, C.blush, { lip: 0.8 }); };
const paintSeal = (P) => {
  const cy = 1.25;
  P.fill(C.blushD); P.felt(0.5);
  P.layer((g) => { g.beginPath(); g.arc(0, cy, 0.72, 0, Math.PI * 2); g.fill(); }, C.gold, { lip: 0.9 });
  P.layer((g) => { g.beginPath(); g.arc(0, cy, 0.5, 0, Math.PI * 2); g.fill(); }, C.ivory, { lip: 0.7 });
  P.draw((g) => { g.strokeStyle = C.teal; g.lineWidth = 0.13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-0.24, cy); g.lineTo(-0.06, cy - 0.2); g.lineTo(0.28, cy + 0.22); g.stroke(); });
};
const sealOutline = () => { const cy = 1.25, pts = [[-0.42, 0], [-0.12, 0.3], [0.12, 0.3], [0.42, 0], [0.3, 0.62]]; for (let i = 0; i <= 64; i++) { const a = -Math.PI / 2 + 0.55 + i / 64 * (2 * Math.PI - 1.1), rr = 0.86 + 0.05 * Math.cos(a * 16); pts.push([Math.cos(a) * rr, cy + Math.sin(a) * rr]); } pts.push([-0.3, 0.62]); return pts; };
const CHAIR = [[-1.3, 0], [1.3, 0], [1.3, 0.24], [0.35, 0.24], [0.35, 0.82], [1.05, 0.82], [2.15, 0.56], [2.27, 0.9], [1.1, 1.2], [-0.55, 1.2], [-1.35, 2.6], [-1.78, 2.48], [-0.98, 0.86], [-0.35, 0.82], [-0.35, 0.24], [-1.3, 0.24]];
const paintChair = (P) => {
  P.fill('#e8dccf'); P.felt(0.5);
  P.layer((g) => { g.beginPath(); g.moveTo(1.05, 0.85); g.lineTo(2.18, 0.6); g.lineTo(2.26, 0.88); g.lineTo(1.1, 1.18); g.lineTo(-0.55, 1.18); g.lineTo(-1.34, 2.57); g.lineTo(-1.74, 2.47); g.lineTo(-0.96, 0.9); g.closePath(); g.fill(); }, '#e9a29d', { lip: 0.9 });
  P.draw((g) => { g.strokeStyle = 'rgba(255,240,232,0.8)'; g.lineWidth = 0.04; g.setLineDash([0.09, 0.07]); g.beginPath(); g.moveTo(1.1, 1.08); g.lineTo(-0.5, 1.08); g.lineTo(-1.25, 2.45); g.stroke(); g.setLineDash([]); });
  P.layer((g) => { g.fillRect(-0.35, 0.24, 0.7, 0.6); g.fillRect(-1.3, 0, 2.6, 0.24); }, C.cocoa, { lip: 0.6 });
};
const paintScreen = (P) => {
  const { box, r } = P;
  P.fill('#3d2a24'); P.felt(0.4);
  P.layer((g) => { for (const x of [box.x0 + 0.12, 0.08]) g.fillRect(x, 0.35, box.w / 2 - 0.2, box.h - 0.55); }, '#f5ece2', { lip: 0.8 });
  P.layer((g) => { P2.fillLimb(g, box.x0 + 0.3, 0.6, -0.6, 2.2, 1.6, 2.9, 0.09, 0.03); P2.fillLimb(g, -0.5, 1.9, 0.2, 2.0, 0.9, 1.6, 0.05, 0.02); }, '#5a3a2c', { lip: 0.5 });
  P.layer((g) => { for (let i = 0; i < 12; i++) flower5(g, -1.3 + r() * 2.9, 1.5 + r() * 1.5, 0.14, i % 3 ? C.blush : C.rose, C.gold); }, C.blush, { lip: 0.6, depth: 0.6 });
};
const JAR = mirrorProfile([[0.55, 0], [0.62, 0.14], [1.1, 0.5], [1.42, 1.1], [1.46, 1.55], [1.36, 2.05], [1.0, 2.5], [0.62, 2.78], [0.66, 2.9], [0.74, 3.0], [0.001, 3.0]]);
const paintJar = (P) => {
  const { box } = P;
  P.gradient('#fffdf8', '#efeee8', 0.7); P.felt(0.3);
  P.innerShade('#9aa8a6', { alpha: 0.3, blurPx: 26 });
  P.draw((g) => { g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-0.55, 1.75, 0.18, 0.62, 0.15, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(150,140,130,0.25)'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(-1.42, 1.5); g.quadraticCurveTo(0, 1.38, 1.42, 1.5); g.stroke(); });
  P.layer((g) => g.fillRect(box.x0, 2.86, box.w, 0.14), '#e9e4da', { lip: 0.6 });
};
const paintLamp = (P) => { const { box } = P; P.fill(C.cocoa); P.felt(0.3); P.layer((g) => { g.beginPath(); g.ellipse(0, box.y1 - 0.42, 0.26, 0.3, 0, 0, Math.PI * 2); g.fill(); }, '#f6e6c4', { lip: 0.6 }); };
const lampOutline = () => { const top = 3.4; return [[-0.35, 0], [0.35, 0], [0.35, 0.18], [0.11, 0.18], [0.11, top - 0.8], [0.4, top - 0.7], [0.42, top - 0.2], [0, top], [-0.42, top - 0.2], [-0.4, top - 0.7], [-0.11, top - 0.8], [-0.11, 0.18], [-0.35, 0.18]]; };
const paintStool = (P) => { P.fill(C.cocoa); P.layer((g) => { g.fillRect(-0.55, 0.62, 1.1, 0.22); }, '#e9a29d', { lip: 0.8 }); };
const STOOL = [[-0.42, 0], [-0.3, 0], [-0.1, 0.62], [0.1, 0.62], [0.3, 0], [0.42, 0], [0.2, 0.62], [0.55, 0.62], [0.55, 0.86], [-0.55, 0.86], [-0.55, 0.62], [-0.2, 0.62]];
const paintBench = (P) => { P.fill(C.wood); P.felt(0.6); P.layer((g) => { for (let y = 0.55; y < 1.6; y += 0.28) g.fillRect(-1.25, y, 2.5, 0.2); }, '#c48d5c', { lip: 0.7 }); P.layer((g) => { g.fillRect(-1.2, 0, 0.18, 0.95); g.fillRect(1.02, 0, 0.18, 0.95); }, C.cocoa, { lip: 0.5 }); };
const treeOutline = (r, w, h) => { const c = P2.shape.radial(r, { cx: 0, cy: h * 0.62, rx: w / 2, ry: h * 0.36, lobes: 8, depth: 0.1, stalk: { w: w * 0.12, base: 0 } }); return c; };
const flatBase = (pts) => pts.map(([x, y]) => [x, Math.max(0, y)]);

// ---- 조각 배치 ----------------------------------------------------------------------------------------------------
const rnd = P2.rng(4242);
const G = { exit: [], building: [], arch: [], ampoule: [], chair: [], jar: [] };   // 같은 순간에 일어나는 무리
const KEY = {};
const add = (group, h) => { G[group].push(h); return h; };

// 01 출구(상자 접기: 앞벽+옆벽+지붕), 문이 뚫려 있다
KEY.exit = add('exit', H.popup(null, null, { x: SPOT.exit[0], z: SPOT.exit[1], yaw: 0.42, height: 3.2,
  node: boxFold({ w: 3.6, d: 3.0, wallH: 2.6, roofH: 0.45, overhang: 0.25, paper: H.paper, seed: 71, print: { pxPerUnit: 48, effects: 1 },
    paints: { front: paintExitFront, gable: paintExitSide, roof: paintRoof('#3a4e45', null) }, holes: { front: [[[-0.75, 0.15], [0.75, 0.15], [0.75, 2.0], [-0.75, 2.0]]] } }) }));
// 02 메디원메디컬센터(8층, 6·8층 창에 꽃잎)
KEY.building = add('building', H.popup(null, null, { x: SPOT.building[0], z: SPOT.building[1], yaw: 0.38, height: 13,
  node: boxFold({ w: 7, d: 6, wallH: 13, roofH: 0.35, overhang: 0.18, paper: H.paper, seed: 73, print: { pxPerUnit: 40, effects: 1 },
    paints: { front: paintBuildingFront, gable: paintBuildingSide, roof: paintRoof('#bfb3a5', '#a89a8a') } }) }));
// 03 산호 아치: 길을 가로질러, 주인공이 구멍으로 통과한다
{
  // 바닥까지 뚫린 U자 윤곽(구멍 대신): 문턱이 없어 주인공이 그대로 굴러 지나간다. 밑변 두 토막이 접힘선
  const p = pathAt(S_ARCH), yaw = Math.atan2(-p.tx, -p.tz), outer = roundTop(6.2, 5.6, 1.4);
  const U = [[-3.1, 0], [-1.85, 0], [-1.85, 2.75]];
  for (let i = 1; i < 24; i++) { const a = Math.PI - i / 24 * Math.PI; U.push([Math.cos(a) * 1.85, 2.75 + Math.sin(a) * 1.85]); }
  U.push([1.85, 2.75], [1.85, 0], ...outer.slice(1).map(([x, y]) => [x, y]));
  KEY.arch = add('arch', H.popup(U, paintArch, { x: p.x, z: p.z, yaw, level: true }));
  SPOT.arch = [p.x, p.z];
}
add('arch', H.popup(globeOutline(), paintGlobe, { x: SPOT.globe[0] + 0.6, z: SPOT.globe[1], cross: true, scale: 1.45 }));
// 04 앰플 무리 + 약상자 + 정품 로제트
KEY.ampoule = add('ampoule', H.popup(ampOutline(1.0, 3.1), paintAmp('#eaa7a2'), { x: SPOT.ampoule[0], z: SPOT.ampoule[1], cross: true, scale: 1.55 }));
add('ampoule', H.popup(ampOutline(0.85, 2.4), paintAmp('#d9c27f'), { x: SPOT.ampoule[0] + 2.2, z: SPOT.ampoule[1] + 1.2, cross: true, scale: 1.55 }));
add('ampoule', H.popup(ampOutline(0.8, 1.9), paintAmp('#9ec7c0'), { x: SPOT.ampoule[0] - 2.0, z: SPOT.ampoule[1] + 1.5, cross: true, scale: 1.55 }));
add('ampoule', H.popup(null, null, { x: SPOT.box[0], z: SPOT.box[1], yaw: 0.5, height: 1.4, scale: 1.5,
  node: boxFold({ w: 2.2, d: 1.5, wallH: 1.3, roofH: 0.12, overhang: 0.06, paper: H.paper, seed: 77, print: { pxPerUnit: 56, effects: 1 }, paints: { front: paintBoxFront, gable: paintRoof('#efe6dc'), roof: paintRoof('#e9ddd2') } }) }));
add('ampoule', H.popup(sealOutline(), paintSeal, { x: SPOT.seal[0], z: SPOT.seal[1], yaw: 0.45, scale: 1.5 }));
// 05 시술 의자(옆모습 카드) + 병풍(V접기) + 스툴
KEY.chair = add('chair', H.popup(CHAIR, paintChair, { x: SPOT.chair[0] + 0.6, z: SPOT.chair[1], yaw: 0.2, level: true, scale: 1.6 }));
add('chair', H.popup(roundTop(4.4, 3.4, 0.5), paintScreen, { x: SPOT.screen[0] + 0.8, z: SPOT.screen[1] - 0.8, yaw: 0.35, cross: 'quarter', angle: 125, scale: 1.45 }));
add('chair', H.popup(STOOL, paintStool, { x: SPOT.chair[0] - 3.4, z: SPOT.chair[1] + 2.2, yaw: 0.5, scale: 1.5 }));
add('chair', H.popup(lampOutline(), paintLamp, { x: SPOT.chair[0] + 5.2, z: SPOT.chair[1] + 0.6, yaw: 0.5, scale: 1.3 }));
// 06 달항아리 + 매화 + 벤치
KEY.jar = add('jar', H.popup(JAR, paintJar, { x: SPOT.jar[0], z: SPOT.jar[1], cross: true, scale: 1.6 }));
add('jar', H.popup(treeOutline(rnd, 5.4, 6.4), paintPlum, { x: SPOT.plum[0] - 0.6, z: SPOT.plum[1] - 0.6, cross: true, sway: 0.5, scale: 1.35 }));
add('jar', H.popup(flatBase([[-1.3, 0], [1.3, 0], [1.3, 1.62], [-1.3, 1.62]]), paintBench, { x: SPOT.jar[0] + 4.4, z: SPOT.jar[1] - 2.2, yaw: 0.25, scale: 1.3 }));

// 거리·정원 채움: 각 무리에 붙어 같이 일어난다 (가로수 3종, 진달래 덤불, 가로등)
const TREE_V = [[C.green, C.greenL, '#d7d9a6', null], [C.greenD, C.green, C.rose, null], ['#9aa86f', '#c9cf9a', C.ivory, C.rose]];
const fill = [
  ['exit', 'tree', 12.2, 4.5], ['exit', 'tree', 12.6, -3], ['exit', 'bush', 6.6, 7.6], ['exit', 'lamp', 11.4, 13.5], ['exit', 'tree', 1.2, 10.8], ['exit', 'bush', 13.4, 11.2],
  ['building', 'tree', -1.4, -1.8], ['building', 'bush', -3.0, -4.2], ['building', 'tree', 12.4, -11], ['building', 'lamp', 6.2, -5.5], ['building', 'bush', -12.5, -3.2], ['building', 'tree', -13.4, -12.5],
  ['arch', 'bush', 0.6, -15.4], ['arch', 'bush', 6.6, -16.6], ['arch', 'tree', -6.2, -19.5], ['arch', 'tree', 11.2, -24.8], ['arch', 'bush', -2.0, -22.4], ['arch', 'tree', -11.4, -24],
  ['ampoule', 'tree', 7.4, -30.2], ['ampoule', 'bush', 4.8, -34.4], ['ampoule', 'tree', -11.6, -33.6], ['ampoule', 'bush', -9.5, -36.8], ['ampoule', 'lamp', 2.9, -29.6],
  ['chair', 'bush', 3.4, -40.2], ['chair', 'tree', 12.4, -42.6], ['chair', 'bush', 4.8, -51.2], ['chair', 'tree', -6.4, -45.2], ['chair', 'bush', -4.6, -41.6], ['chair', 'tree', 12.2, -52.6],
  ['jar', 'bush', -1.6, -54.6], ['jar', 'tree', 7.2, -58.6], ['jar', 'bush', -11.4, -55.4], ['jar', 'lamp', 4.2, -61.2], ['jar', 'tree', -13.8, -61.6],
];
const FRONT = { exit: [9.4, 10.2], building: [-7.2, -7.6], arch: [5.6, -20.4], ampoule: [-6.4, -30.5], chair: [8.4, -45.5], jar: [-5.6, -56.2] };
for (const [grp, kind, x, z] of fill) {
  const j = Math.floor(rnd() * 3), [fx, fz] = FRONT[grp];
  if (kind !== 'lamp' && (x - fx) * 0.48 + (z - fz) * 0.88 > 1.5 && Math.hypot(x - fx, z - fz) < 9) continue;   // 소품 앞(카메라 쪽) 가림 방지
  if (kind === 'tree') { const [l, a, b, f] = TREE_V[j], w = 4.2 + rnd() * 1.4, h = 6.2 + rnd() * 1.8; add(grp, H.popup(treeOutline(rnd, w, h), paintTree(l, a, b, f), { x, z, cross: true, sway: 0.6 })); }
  else if (kind === 'bush') { const w = 2.6 + rnd() * 1.2; add(grp, H.popup(P2.shape.mound(rnd, { w, h: w * 0.48, lobes: 6 }), paintBush(j === 1 ? C.greenD : C.green, j === 2 ? C.ivory : C.blush), { x, z, sway: 0.3 })); }
  else add(grp, H.popup(lampOutline(), paintLamp, { x, z }));
}


// 정원 채움(시드 고정): 각 무리 둘레 반지름 5-12에 나무·덤불·꽃무더기, 길(2.8 이내)과 다른 조각(2.4 이내)은 피한다
const taken = H.hinges.map((h) => [h.x, h.z]);
const ANCH = { exit: [9, 6], building: [-6, -9], arch: [5, -20], ampoule: [-6, -31], chair: [8, -45], jar: [-6, -57] };
for (const [grp, [ax, az]] of Object.entries(ANCH)) {
  let placed = 0;
  for (let tries = 0; tries < 400 && placed < 9; tries++) {
    const a = rnd() * Math.PI * 2, d = 5 + rnd() * 7, x = ax + Math.cos(a) * d, z = az + Math.sin(a) * d * 0.9;
    if (Math.abs(x - pathAt(sNear(x, z)).x) < 2.8 && Math.abs(z - pathAt(sNear(x, z)).z) < 2.8) continue;
    if (z < -64 || x > 12.5 && z > -14) continue;                                   // 강물·차도 위는 비움
    if (taken.some(([px, pz]) => (px - x) ** 2 + (pz - z) ** 2 < 2.4 * 2.4)) continue;
    if ((x - ax) * 0.48 + (z - az) * 0.88 > 1.5 && Math.hypot(x - ax, z - az) < 11) continue;   // 소품과 카메라 사이는 비워 가리지 않게
    taken.push([x, z]); placed++;
    const k = rnd(), j = Math.floor(rnd() * 3);
    if (k < 0.32) { const [l, aa, b, f] = TREE_V[j], w = 4 + rnd() * 1.6, h = 5.8 + rnd() * 2.2; add(grp, H.popup(treeOutline(rnd, w, h), paintTree(l, aa, b, f), { x, z, cross: true, sway: 0.6 })); }
    else { const w = 2.4 + rnd() * 1.4; add(grp, H.popup(P2.shape.mound(rnd, { w, h: w * (0.42 + rnd() * 0.12), lobes: 6 }), paintBush(j === 1 ? C.greenD : C.green, [C.blush, C.ivory, C.rose][j]), { x, z, sway: 0.3 })); }
  }
}

// ---- 주인공: 꽃잎 바퀴 (브랜드 마크 원반 두 장을 끼운 십자, 굴러간다) ------------------------------------------------
const HR = 1.25;
const hero = new THREE.Group(), roll = new THREE.Group(), orient = new THREE.Group();
{
  const disc = crossCard(circlePts(HR, HR, 72), opt({ paint: paintHero, folds: [], pxPerUnit: 96, back: 'mirror', angle: 90 }));
  disc.position.y = -HR; orient.rotation.y = Math.PI / 2; orient.add(disc); roll.add(orient); roll.position.y = HR; hero.add(roll);
  hero.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  H.scene.add(hero);
}
function poseHero(t) {
  const s = heroS(t), p = pathAt(s), q = pathAt(s + 0.6);
  hero.position.set(p.x, 0, p.z);
  hero.rotation.y = Math.atan2(-(q.x - p.x), -(q.z - p.z));
  roll.rotation.x = -s / HR;
  return p;
}
poseHero(0);

// ---- 연출: 박자에 맞춰, 주인공이 곁을 지날 때 각 무리가 접힌 축으로 일어난다 --------------------------------------------
for (const [k, t] of Object.entries(RISE)) H.cue(t, () => G[k].forEach((h, i) => H.fold(h, true, i === 0 ? 0 : 0.18 + i * 0.07)));
H.onStep((t) => { poseHero(t); renderOverlay(t); });
H.onRestart(() => { poseHero(0); renderOverlay(0); });

// ---- 카메라: 주인공을 따라가는 한 동작 → 24.2 s부터 크레인 업으로 전체 모형 -------------------------------------------
const WIDE = { tgt: [0.8, 2.0, -23.5], azim: 0.36, pitch: 62, dist: 132 };
const lerp = (a, b, k) => a + (b - a) * k;
// 구간마다 그 구간 소품을 바라보는 기준점(anchor)과 거리: 카메라 목표 = 주인공과 기준점의 중간, 구간 경계에서 1.4 s에 걸쳐 바뀐다
const SHOTS = [
  { t: 0, a: [8.4, 9.6], dist: 40, ty: 1.5, w: 0.42 },
  { t: BAR8 - 0.5, a: [-6.6, -8.6], dist: 52, ty: 4.6, w: 0.5 },
  { t: 2 * BAR8 - 0.6, a: [5.6, -20.4], dist: 42, ty: 1.8, w: 0.45 },
  { t: 3 * BAR8 - 0.6, a: [-6.2, -30.2], dist: 41, ty: 1.8, w: 0.5 },
  { t: 4 * BAR8 - 0.6, a: [8.4, -45.5], dist: 42, ty: 1.6, w: 0.5 },
  { t: 5 * BAR8 - 0.6, a: [-8.0, -58.2], dist: 45, ty: 2.2, w: 0.5 },
];
function shotAt(t) {
  let cur = { ...SHOTS[0], a: [...SHOTS[0].a] };
  for (let i = 1; i < SHOTS.length; i++) {
    const k = smootherstep(SHOTS[i].t, SHOTS[i].t + 1.4, t); if (k <= 0) break;
    const S = SHOTS[i]; cur = { a: [lerp(cur.a[0], S.a[0], k), lerp(cur.a[1], S.a[1], k)], dist: lerp(cur.dist, S.dist, k), ty: lerp(cur.ty, S.ty, k), w: lerp(cur.w, S.w, k) };
  }
  return cur;
}
function cam(t) {
  const s = heroS(t), p = pathAt(s), sh = shotAt(t);
  const tf = [lerp(p.x, sh.a[0], sh.w), sh.ty, lerp(p.z, sh.a[1], sh.w)];
  const azimF = 0.5 + 0.12 * Math.sin(t * 0.21 + 0.4), pitchF = 47 + 2 * Math.sin(t * 0.17);
  const distF = sh.dist * (1 - 0.06 * Math.sin(t * 0.33));
  const k = smootherstep(24.2, 26.2, t);
  const tgt = [0, 1, 2].map((i) => lerp(tf[i], WIDE.tgt[i], k));
  const azim = lerp(azimF, WIDE.azim, k), pitchDeg = lerp(pitchF, WIDE.pitch, k), dist = Math.exp(lerp(Math.log(distF), Math.log(WIDE.dist), k));
  return { tgt, yaw: azim, pitchDeg, dist, k, hero: p, pos: polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t, drift: 0.12 * (1 - k) }) };
}
const check = checkContinuity(cam, { duration: 30, fps: 60, maxPosStep: 2.2, maxDistStep: 2.5 });
if (!check.ok) console.warn('camera path jumps', JSON.stringify(check.issues.slice(0, 5)));
H.setCameraController((t, dt, ctx) => {
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(lerp(lerp(c.hero.x, c.tgt[0], 0.5), c.tgt[0], c.k), lerp(1.4, c.tgt[1], c.k), lerp(lerp(c.hero.z, c.tgt[2], 0.5), c.tgt[2], c.k));
  ctx.post.o.focusBand = lerp(0.42, 0.66, c.k); ctx.post.o.ramp = lerp(0.32, 0.45, c.k); ctx.post.o.maxBlur = lerp(14, 6, c.k);
  ctx.fitShadow(ctx.lights, ctx.target);
});

// ---- 검증 훅: 종이가 지면에서 뜨는지(접힘선 높이·최저점), 주인공이 땅에 닿는지 --------------------------------------
const _b = new THREE.Box3(), _v = new THREE.Vector3();
window.groundCheck = () => {
  // 인쇄된 바닥 = y 0. 서 있는(p>0.9) 모든 조각의 최저점이 바닥 위 몇 단위에 있는지: 0.12(카드 1.5장) 넘으면 "뜸"
  const rows = [], all = [];
  for (const [name, h] of Object.entries(KEY)) {
    h.group.updateMatrixWorld(true); _b.setFromObject(h.group);
    rows.push({ name, p: +h.p.toFixed(3), hingeY: +h.group.position.y.toFixed(3), minY: +_b.min.y.toFixed(3), topY: +_b.max.y.toFixed(2) });
  }
  for (const h of H.hinges) { if (h.p < 0.9) continue; h.group.updateMatrixWorld(true); _b.setFromObject(h.group); all.push(_b.min.y); }
  hero.updateMatrixWorld(true);
  let heroMin = Infinity; hero.traverse((o) => { if (!o.isMesh) return; const pos = o.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); heroMin = Math.min(heroMin, _v.y); } });
  const maxGap = all.length ? Math.max(...all) : null;
  return { pieces: rows, standing: all.length, standingMaxGap: maxGap == null ? null : +maxGap.toFixed(3), standingMinY: all.length ? +Math.min(...all).toFixed(3) : null,
    floating: all.filter((y) => y > 0.12).length, heroMinY: +heroMin.toFixed(3), heroPos: [+hero.position.x.toFixed(2), +hero.position.z.toFixed(2)] };
};
window.KEYP = () => Object.fromEntries(Object.entries(KEY).map(([k, h]) => [k, h.p]));
window.sceneInfo = { RISE, S_KEY, S_END, pieces: H.hinges.length, cameraOk: check.ok, cameraIssues: check.issues.length };

await buildOverlay();
H.start();
const T = Number(new URLSearchParams(location.search).get('t'));
if (T > 0) { window.__papercraft.restart(); window.__papercraft.step(T, 60); }
window.sceneReady = true;
