// 17 pixelui: the native-resolution pixel art (320 x 180, 1 native px = 6 screen px). Palette, baked parallax layers,
// hand-pixelled icons, the chest, and Moovi's sprite rasteriser (selective outline, 4-tone ice ramp, rim light).
import { clamp, lerp, rand, rng, noise1, noise2, fbm, mooviGeom } from '../../core.js';

export const NW = 320, NH = 180, PX = 6;
export const P = {
  sky: ['#2A5BC4', '#3A72D6', '#4E8AE6', '#68A3F0', '#86BCF6', '#A8D2F9', '#C9E5FB', '#E8F6FC'],
  sun0: '#FFFBE6', sun1: '#FFF1B0', sun2: '#FFE08A',
  cl0: '#FFFFFF', cl1: '#E4F2FC', cl2: '#B4D3EE', cl3: '#8DB6E2',
  m0: '#5A7DB6', m1: '#7397CC', m2: '#93B6E4', m3: '#B2CDEE', sn0: '#F4F9FF', sn1: '#D2E3F5', sn2: '#A9C3E3',
  h0: '#1F5A31', h1: '#2E7D3C', h2: '#46A24A', h3: '#74CB5C', h4: '#A6E36E',
  t0: '#123F28', t1: '#1B5A34', t2: '#2A7A3F', t3: '#3F9A4A', t4: '#62BA55',
  st0: '#4C4766', st1: '#6E6888', st2: '#958FAE', st3: '#BDB7D2', roof0: '#7A2228', roof1: '#B33A36', roof2: '#DE5E4A',
  wf: ['#FFFFFF', '#CDEEFF', '#8FD3F7', '#56A9EC', '#2F7BD0'], rock0: '#3E3A52', rock1: '#5C5674', rock2: '#7E77962',
  g0: '#1E6A2E', g1: '#2F8A38', g2: '#4DB043', g3: '#7BD456', g4: '#B8F07A',
  d0: '#3E2416', d1: '#5E3720', d2: '#8A532E', d3: '#B06F3C', d4: '#D4935A', d5: '#EDB77E',
  ui0: '#050A1E', ui1: '#10183A', ui2: '#18245A', ui3: '#24357A', uiL: '#FFFFFF', uiB: '#9FC4EE',
  gold: '#FFD34A', gold2: '#C08A1E', red: '#E8443A', red2: '#9A2430', hp: '#5CE06A', hp2: '#2E9A44', mp: '#4FB4FF', mp2: '#2A6FD0',
  xp: '#FFB33C', xp2: '#C06A1E', white: '#FFFFFF', grey: '#8A92B8',
  // Moovi ramp
  o0: '#16234A', o1: '#3B5D9C', mv0: '#5E8ECB', mv1: '#9CC5EC', mv2: '#D2E8F9', mv3: '#F4FAFF', ink: '#0E1A2B', iris: '#2F5CA8',
};
P.rock2 = '#7E7796';
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
export const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
const cv = (w, h) => { const c = new OffscreenCanvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const px = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

// ---------------- sky (static, ordered dither between bands) + the low morning sun ----------------
export const SUN = { x: 52, y: 66 };
function bakeSky() {
  const [c, g] = cv(NW, NH + 20);
  const n = P.sky.length;
  for (let y = 0; y < NH + 20; y++) for (let x = 0; x < NW; x++) {
    const dx = x - SUN.x, dy = (y - SUN.y) * 1.25, d = Math.hypot(dx, dy);
    let v = clamp(Math.pow(y / 128, 1.15)) * (n - 1) + clamp(1 - d / 120) * 1.6;
    v = clamp(v, 0, n - 1);
    const i0 = Math.floor(v), f = v - i0;
    px(g, x, y, P.sky[Math.min(n - 1, i0 + (f > bay(x, y) ? 1 : 0))]);
    if (d < 21) { const k = d < 7 ? 0 : d < 10.5 ? 1 : d < 15 ? 2 : 3; const th = d < 7 ? 1 : d < 10.5 ? 0.99 : d < 15 ? 0.62 : 0.3;
      if (k < 3 ? (k < 2 || bay(x, y) < th) : bay(x, y) < th * (1 - (d - 15) / 6)) px(g, x, y, [P.sun0, P.sun1, P.sun2, P.sky[n - 1]][k]); }
  }
  return c;
}
// ---------------- clouds (a 640 px wrapping strip, flat-bottomed cumulus lit from the upper left) ----------------
function bakeClouds() {
  const [c, g] = cv(640, 90), R = rng(71);
  const clouds = [[40, 46, 1.0], [190, 30, 0.75], [300, 60, 1.25], [455, 40, 0.9], [560, 64, 0.7]];
  for (const [cx, cy, s] of clouds) {
    const blobs = []; const nb = 5 + Math.floor(R() * 3);
    for (let i = 0; i < nb; i++) { const k = i / (nb - 1) - 0.5; blobs.push([cx + k * 46 * s, cy - (1 - Math.abs(k) * 1.6) * 8 * s - R() * 4 * s, (7 + R() * 6) * s * (1 - Math.abs(k) * 0.6)]); }
    const base = cy + 6 * s;
    for (let y = Math.floor(cy - 30 * s); y < base; y++) for (let x = Math.floor(cx - 40 * s); x < cx + 40 * s; x++) {
      let inside = false, lit = 0;
      for (const [bx, by, br] of blobs) { const d = Math.hypot(x - bx, y - by); if (d < br) { inside = true; lit = Math.max(lit, ((bx - x) * 0.7 + (by - y) * 0.9) / br); } }
      if (!inside) continue;
      const lw = (base - y) < 3 ? -0.6 : 0, L = lit + lw;
      const col = L > 0.35 ? P.cl0 : L > 0.0 ? (L > 0.12 || bay(x, y) < 0.5 ? P.cl1 : P.cl0) : L > -0.45 ? P.cl1 : (bay(x, y) < 0.5 ? P.cl2 : P.cl1);
      px(g, ((x % 640) + 640) % 640, y, (base - y) < 2 ? P.cl2 : col);
    }
  }
  return c;
}
// ---------------- far snowy peaks ----------------
function bakePeaks(W) {
  const [c, g] = cv(W, NH);
  const peaks = [[10, 70], [58, 52], [104, 74], [150, 46], [196, 68], [238, 50], [286, 62], [330, 56], [372, 72], [420, 48]];
  const hAt = (x) => { let y = 200; for (const [p, h] of peaks) { const d = Math.abs(x - p); y = Math.min(y, h + d * 0.92 + noise1(x * 0.35, 5) * 2.2); } return y; };
  for (let x = 0; x < W; x++) {
    const top = Math.round(hAt(x)), slopeL = hAt(x + 1) > hAt(x - 1) ? 1 : 0; // 1: the face falls away to the right (lit side: left faces)
    let pk = peaks[0]; for (const p of peaks) if (Math.abs(x - p[0]) < Math.abs(x - pk[0])) pk = p;
    const lit = x < pk[0];
    for (let y = top; y < NH; y++) {
      const depth = y - top, snowLine = pk[1] + 14 + noise1(x * 0.5, 9) * 4 + (lit ? 2 : 0);
      let col;
      if (y < snowLine) col = lit ? (depth < 1 ? P.sn0 : P.sn0) : (bay(x, y) < 0.35 ? P.sn1 : P.sn2);
      else {
        const crev = noise2(x * 0.25, y * 0.12, 3) > 0.45;
        col = lit ? (crev ? P.m1 : P.m2) : (crev ? P.m0 : P.m1);
        if (y > 104) col = bay(x, y) < (y - 104) / 10 ? P.m3 : col; // atmospheric haze at the foot
        if (y > 112) col = P.m3;
      }
      if (depth === 0) col = lit ? P.sn0 : (y < snowLine ? P.sn1 : P.m2);
      px(g, x, y, col);
    }
  }
  return c;
}
// ---------------- mid hills, a castle (lit from the left), a cliff with a waterfall hole ----------------
export const FALL = { x: 236, y0: 84, y1: 124, w: 9 };
function bakeHills(W) {
  const [c, g] = cv(W, NH);
  const hAt = (x) => 104 + Math.sin(x * 0.045) * 7 + Math.sin(x * 0.11 + 1) * 3 + noise1(x * 0.2, 12) * 1.5 - (x > 210 && x < 262 ? 16 * Math.sin(Math.PI * (x - 210) / 52) : 0);
  for (let x = 0; x < W; x++) {
    const top = Math.round(hAt(x)), lit = hAt(x + 2) > hAt(x - 2);
    for (let y = top; y < NH; y++) {
      const d = y - top; let col = d < 2 ? (lit ? P.h4 : P.h3) : d < 4 ? (lit ? P.h3 : P.h2) : (fbm(x * 0.12, y * 0.12, 4, 3) > 0.12 ? P.h1 : P.h2);
      if (d > 12) col = bay(x, y) < 0.5 ? P.h1 : P.h0;
      px(g, x, y, col);
    }
    // tiny round trees dotting the hills
  }
  const R = rng(33);
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(R() * W), y = Math.round(hAt(x)) + 3 + Math.floor(R() * 10);
    if (x > 200 && x < 270) continue;
    px(g, x - 1, y - 2, P.t2, 3, 1); px(g, x - 2, y - 1, P.t2, 5, 2); px(g, x - 2, y - 1, P.t3, 2, 1); px(g, x - 1, y + 1, P.t1, 3, 1); px(g, x, y + 2, P.d1);
  }
  // the cliff: stacked rock with a lit left edge
  for (let y = FALL.y0 - 6; y < FALL.y1 + 4; y++) for (let x = FALL.x - 14; x < FALL.x + FALL.w + 16; x++) {
    const e = Math.abs(x - (FALL.x + FALL.w / 2)) - (14 + Math.floor((y - FALL.y0) * 0.12) + noise1(y * 0.4, 2) * 2);
    if (e > 0 || y < FALL.y0 - 6 + Math.abs(x - FALL.x - 4) * 0.25) continue;
    const blk = noise2(x * 0.3, y * 0.22, 8);
    px(g, x, y, e > -2 ? P.rock0 : blk > 0.3 ? P.rock2 : blk > -0.2 ? P.rock1 : P.rock0);
    if (x < FALL.x - 8 && e > -3) px(g, x, y, P.rock2);
  }
  for (let x = FALL.x - 16; x < FALL.x + FALL.w + 18; x++) { const y = FALL.y0 - 7 + Math.round(Math.abs(x - FALL.x - 4) * 0.25); px(g, x, y, P.h3); px(g, x, y + 1, P.h2); }
  // the castle (towers, crenellations, slit windows, roofs)
  const cx0 = 46, base = 100;
  const tower = (x, w, h, roof) => {
    for (let y = base - h; y < base + 8; y++) for (let xx = x; xx < x + w; xx++) px(g, xx, y, xx === x ? P.st3 : xx > x + w - 3 ? P.st1 : ((y + (xx >> 2)) % 4 === 0 ? P.st1 : P.st2));
    if (roof) { for (let r = 0; r < roof; r++) { const ww = Math.max(1, Math.round((w + 2) * (r / roof))); px(g, x + w / 2 - ww / 2 | 0, base - h - roof + r, P.roof1, ww, 1); px(g, (x + w / 2 - ww / 2 | 0), base - h - roof + r, P.roof2); px(g, (x + w / 2 + ww / 2 | 0) - 1, base - h - roof + r, P.roof0); } }
    else for (let k = 0; k < w; k += 2) px(g, x + k, base - h - 2, P.st2, 1, 2);
    for (let y = base - h + 5; y < base; y += 7) px(g, x + (w >> 1), y, P.st0, 1, 3);
  };
  tower(cx0, 22, 14, 0); tower(cx0 - 6, 8, 24, 9); tower(cx0 + 20, 8, 22, 8); tower(cx0 + 8, 7, 30, 10);
  px(g, cx0 + 9, base + 1, P.st0, 4, 7); px(g, cx0 + 10, base, P.st0, 2, 1);
  return c;
}
// ---------------- near tree line ----------------
function bakeTrees(W) {
  const [c, g] = cv(W, NH), R = rng(5);
  const trees = []; for (let x = -6; x < W + 10; x += 9 + Math.floor(R() * 8)) trees.push([x, 112 + Math.floor(R() * 8), 8 + Math.floor(R() * 5)]);
  for (const [tx, ty, r] of trees) {
    for (let y = ty - r; y < 140; y++) for (let x = tx - r - 2; x < tx + r + 2; x++) {
      const dy = y - ty, wob = noise1((x + y) * 0.7, tx) * 1.3, d = Math.hypot(x - tx, dy * 1.1);
      if (y > ty + 2) { if (Math.abs(x - tx) < Math.max(r, 6) + 1 + wob) px(g, x, y, P.t0); continue; }
      if (d > r + wob) continue;
      const L = ((tx - x) * 0.75 + (ty - y) * 0.85) / r;
      const leaf = noise2(x * 0.6, y * 0.6, tx) > 0.25;
      px(g, x, y, d > r - 1 + wob ? P.t0 : L > 0.45 ? (leaf ? P.t4 : P.t3) : L > -0.1 ? (leaf ? P.t3 : P.t2) : (leaf ? P.t2 : P.t1));
    }
  }
  return c;
}
// ---------------- ground tiles (grass lip, dirt strata, pebbles) ----------------
export const GROUND = 134;
function bakeGround(W) {
  const [c, g] = cv(W, NH);
  for (let x = 0; x < W; x++) {
    const blade = rand(x, 41) > 0.55 ? (rand(x, 42) > 0.6 ? 2 : 1) : 0;
    for (let y = GROUND - blade; y < NH; y++) {
      const d = y - GROUND; let col;
      if (d < 0) col = P.g4;
      else if (d < 1) col = P.g3;
      else if (d < 3) col = rand(x * 7 + y, 3) > 0.8 ? P.g3 : P.g2;
      else if (d < 5) col = P.g1;
      else if (d < 6 + (rand(x >> 1, 9) > 0.6 ? 2 : 0)) col = P.g0; // grass drips
      else {
        const strata = Math.sin((y + noise1(x * 0.08, 4) * 3) * 0.55) > 0.82;
        col = strata ? P.d2 : P.d3;
        const dd = (y - GROUND - 6) / 34; if (bay(x, y) < dd * 0.9) col = strata ? P.d1 : P.d2;
        if (d > 30 && bay(x, y) < (d - 30) / 18) col = P.d1;
      }
      px(g, x, y, col);
    }
  }
  const R = rng(9); // pebbles: lit top-left, dark bottom-right
  for (let i = 0; i < W * 0.12; i++) {
    const x = Math.floor(R() * W), y = GROUND + 9 + Math.floor(R() * 36), w = 2 + Math.floor(R() * 3);
    if (x < 96 && y > 150) continue; // keep the caption corner calm
    px(g, x, y, P.d4, w, 1); px(g, x - 1, y + 1, P.d4, 1, 1); px(g, x, y + 1, P.d3, w, 1); px(g, x + w, y + 1, P.d1); px(g, x, y + 2, P.d1, w, 1);
  }
  return c;
}
// ---------------- foreground fringe (two sway frames) ----------------
function bakeFringe(W, f) {
  const [c, g] = cv(W, NH), R = rng(17);
  for (let i = 0; i < 22; i++) {
    const x = Math.floor(R() * W), h = 4 + Math.floor(R() * 5), kind = R();
    for (let b = -2; b <= 2; b++) {
      const hh = h - Math.abs(b) * 1.5; if (hh < 2) continue;
      for (let y = 0; y < hh; y++) { const sway = (y > hh * 0.5 ? (f ? 1 : 0) : 0) * (b >= 0 ? 1 : 0); px(g, x + b * 2 + sway, GROUND + 3 - y, y > hh - 2 ? P.g4 : y > hh * 0.5 ? P.g3 : P.g1); }
    }
    if (kind > 0.55) { const fx = x + (f ? 1 : 0), fy = GROUND + 2 - h; const pc = kind > 0.8 ? P.gold : P.white; px(g, fx - 1, fy, pc); px(g, fx + 1, fy, pc); px(g, fx, fy - 1, pc); px(g, fx, fy + 1, pc); px(g, fx, fy, P.red); }
  }
  return c;
}
// ---------------- icons (12 x 12), palette letters ----------------
const IC = { o: '#0B0F24', w: '#FFFFFF', r: '#E8443A', R: '#9A2430', y: '#FFD34A', Y: '#C08A1E', b: '#4FB4FF', B: '#2A5FC0', c: '#CFE6F7',
  g: '#5CE06A', G: '#2E8A3E', n: '#B0703A', N: '#6B3E1E', s: '#9A94B4', S: '#4C4766', p: '#FF8FB0' };
const ICONS = {
  potion: ['....oooo....', '....oNNo....', '....owwo....', '...oowwoo...', '..owwwwwwo..', '.owrrrrrrRo.', '.orrwrrrrRo.', '.orwrrrrrRo.', '.orrrrrrRRo.', '.oRrrrrRRRo.', '..oRRRRRRo..', '...oooooo...'],
  key: ['............', '..ooo.......', '.oyyyo......', 'oyyooyo.....', 'oyo..oyooooo', 'oyyooyyyyyyo', '.oyyyoYoYoYo', '..ooo.o.o.o.', '............', '............', '............', '............'],
  gem: ['...oooooo...', '..occwwcco..', '.occwccccco.', 'occccccccBBo', 'oBccccccBBBo', '.oBBccccBBo.', '..oBBccBBo..', '...oBBBBo...', '....oBBo....', '.....oo.....', '............', '............'],
  shield: ['.oooooooooo.', 'oBbbbybbbbBo', 'oBbwbybbbbBo', 'oByyyyyyyyBo', 'oBbbbybbbbBo', '.oBbbybbbBo.', '.oBbbybbbBo.', '..oBbybbBo..', '...oBybBo...', '....oBBo....', '.....oo.....', '............'],
  apple: ['.....oo.....', '.....oNo.go.', '......oNgGo.', '..oooooooo..', '.orrwrrrrRo.', 'orwwrrrrrRRo', 'orwrrrrrrRRo', 'orrrrrrrrRRo', 'orrrrrrrRRRo', '.oRrrrrRRRo.', '..oRRoRRRo..', '...oo.ooo...'],
  scroll: ['.oooooooooo.', 'oywwwwwwwwYo', '.oYYYYYYYYo.', '.owwwwwwwwo.', '.owSSSSSSwo.', '.owwwwwwwwo.', '.owSSSSwwwo.', '.owwwwwwwwo.', '.owSSSSSSwo.', '.oYYYYYYYYo.', 'oywwwwwwwwYo', '.oooooooooo.'],
  bomb: ['........y...', '.......yoy..', '......oN....', '.....oNo....', '...oooooo...', '..oSSSSSSo..', '.oSwwSSSSSo.', '.oSwSSSSSSo.', '.oSSSSSSSSo.', '.oSSSSSSSSo.', '..oSSSSSSo..', '...oooooo...'],
  boot: ['..ooooo.....', '..onnnno....', '..onwnno....', '..oyyyyo....', '..onnnno....', '..onnnnoo...', '..onnnnnnoo.', '..onnnnnnnno', '..oNNNNNNNNo', '..oooooooooo', '............', '............'],
  star: ['.....oo.....', '....oyyo....', '....oyyo....', 'oooooyyooooo', 'oyyyyyyyyyYo', '.oyywyyyyYo.', '..oyyyyyYo..', '..oyyyyyYo..', '.oyyyooyyYo.', '.oyyo..oyYo.', '.ooo....ooo.', '............'],
  feather: ['.........oo.', '........owwo', '.......owcwo', '......owcwo.', '.....owcwo..', '....owcwo...', '...owcwo....', '..owcwo.....', '..occo......', '.oNoo.......', 'oNo.........', 'oo..........'],
  heart: ['.oo.oo.', 'orrorRo', 'owrrrRo', 'orrrrRo', '.orrRo.', '..oRo..', '...o...'],
  heartE: ['.oo.oo.', 'oSSoSSo', 'oSSSSSo', 'oSSSSSo', '.oSSSo.', '..oSo..', '...o...'],
  coin: ['..ooo..', '.oyyYo.', 'oyywyYo', 'oyywyYo', 'oyywyYo', '.oYYYo.', '..ooo..'],
  hand: ['.oo.....', 'owwo....', 'owwooooo', 'owwwwwwo', 'owwwwwwo', '.owwwwo.', '..oooo..'],
  arrow: ['ooooooo', '.owwwo.', '..owo..', '...o...'],
  wheel: ['..o.o.o..', '...ooo...', 'o.owwwo.o', '.owoooow.', 'owoo.oowo', '.owoooow.', 'o.owwwo.o', '...ooo...', '..o.o.o..'],
};
const ICON_C = {};
export function icon(name) {
  if (ICON_C[name]) return ICON_C[name];
  const rows = ICONS[name], [c, g] = cv(rows[0].length, rows.length);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') px(g, x, y, IC[ch]); }));
  return (ICON_C[name] = c);
}
// ---------------- 9-slice box (dark rim, white + light-blue border, inner shade, navy fill) ----------------
export function box(g, x, y, w, h, fill = P.ui1) {
  px(g, x + 1, y, P.ui0, w - 2, 1); px(g, x + 1, y + h - 1, P.ui0, w - 2, 1); px(g, x, y + 1, P.ui0, 1, h - 2); px(g, x + w - 1, y + 1, P.ui0, 1, h - 2);
  px(g, x + 2, y + 1, P.uiL, w - 4, 1); px(g, x + 1, y + 2, P.uiL, 1, h - 4); px(g, x + 2, y + h - 2, P.uiB, w - 4, 1); px(g, x + w - 2, y + 2, P.uiB, 1, h - 4);
  px(g, x + 2, y + 2, P.uiB, w - 4, 1); px(g, x + 2, y + 2, P.uiB, 1, h - 4);
  px(g, x + 3, y + 3, P.ui0, w - 6, 1); px(g, x + 3, y + 3, P.ui0, 1, h - 6);
  px(g, x + 4, y + 4, fill, w - 7, h - 7);
  px(g, x + 4, y + 4, P.ui2, w - 7, Math.max(1, (h - 7) >> 2)); // a lighter band at the top of the fill (hardware gradient)
  px(g, x + 1, y + 1, P.uiL); px(g, x + w - 2, y + 1, P.uiB); px(g, x + 1, y + h - 2, P.uiB); px(g, x + w - 2, y + h - 2, P.uiB);
}
// a segmented bar: k in 0..1 (fill), n segments
export function bar(g, x, y, w, h, k, c1, c2, n = 0) {
  px(g, x, y, P.ui0, w, h); px(g, x + 1, y + 1, '#2A2F55', w - 2, h - 2);
  const fw = Math.round((w - 2) * clamp(k));
  if (fw > 0) { px(g, x + 1, y + 1, c1, fw, h - 2); px(g, x + 1, y + h - 2, c2, fw, 1); px(g, x + 1, y + 1, P.white, Math.max(0, fw - 1), 1); g.globalAlpha = 1; }
  if (n) for (let i = 1; i < n; i++) px(g, x + Math.round(i * (w - 2) / n), y + 1, P.ui0, 1, h - 2);
}
// ---------------- the chest (open: 0 closed .. 1 open), lit from the left ----------------
export function chest(g, x, y, open, glow = 0) {
  // body 18 x 9, its bottom on y
  const by = y - 9;
  px(g, x, by, P.ui0, 18, 9); px(g, x + 1, by + 1, P.d3, 16, 7); px(g, x + 1, by + 1, P.d4, 1, 7); px(g, x + 15, by + 1, P.d2, 1, 7);
  px(g, x + 1, by + 7, P.d2, 16, 1);
  for (const bx of [3, 13]) { px(g, x + bx, by + 1, P.gold, 2, 7); px(g, x + bx + 1, by + 1, P.gold2, 1, 7); }
  for (let k = 0; k < 3; k++) px(g, x + 2, by + 3 + k * 2, P.d2, 14, 1);
  if (open < 0.5) {
    // lid 18 x 6, rounded top
    const ly = by - 6;
    px(g, x + 1, ly, P.ui0, 16, 1); px(g, x, ly + 1, P.ui0, 1, 5); px(g, x + 17, ly + 1, P.ui0, 1, 5);
    px(g, x + 1, ly + 1, P.d4, 16, 1); px(g, x + 1, ly + 2, P.d3, 16, 3); px(g, x + 1, ly + 1, P.d5, 1, 4); px(g, x + 16, ly + 2, P.d2, 1, 3);
    px(g, x, ly + 5, P.gold2, 18, 1); px(g, x + 1, ly + 5, P.gold, 16, 1);
    for (const bx of [3, 13]) { px(g, x + bx, ly + 1, P.gold, 2, 4); px(g, x + bx + 1, ly + 1, P.gold2, 1, 4); }
    px(g, x + 7, ly + 4, P.ui0, 4, 4); px(g, x + 8, ly + 4, P.gold, 2, 3); px(g, x + 8, ly + 5, P.ui0, 1, 1);
  } else {
    // open: the lid tipped back (thin band above), dark inside with the gem's glow
    const ly = by - 9;
    px(g, x, ly, P.ui0, 18, 5); px(g, x + 1, ly + 1, P.d2, 16, 3); px(g, x + 1, ly + 1, P.d3, 16, 1);
    for (const bx of [3, 13]) px(g, x + bx, ly + 1, P.gold2, 2, 3);
    px(g, x + 1, by - 4, P.ui0, 16, 4); px(g, x + 2, by - 3, P.d0, 14, 3);
    if (glow > 0) { px(g, x + 3, by - 3, glow > 0.5 ? P.sun1 : P.gold, 12, 2); px(g, x + 6, by - 4, P.sun0, 6, 1); }
    px(g, x, by, P.gold2, 18, 1); px(g, x + 1, by, P.gold, 16, 1);
  }
}
// ---------------- Moovi's sprite ----------------
// Rasterises his canonical geometry at native resolution: screen px (6x+3) per native column. Returns nothing:
// writes into the ImageData-backed sprite canvas and blits it to g at (0,0) of the native frame.
const SPR = { c: null, g: null, im: null, lab: null, tone: null };
const COL = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RAMP = [P.o0, P.mv0, P.mv1, P.mv2, P.mv3, '#FFFFFF', P.o1, P.ink, P.iris, '#FFFFFF'].map(COL);
// sx, sy: screen position of his body centre; geom: mooviGeom; box: native rect to raster
export function sprite(g, G, sx, sy, X0 = 100, Y0 = 18, SW = 120, SH = 128, k = 3.4) {
  if (!SPR.c || SPR.c.width !== SW || SPR.c.height !== SH) {
    SPR.c = new OffscreenCanvas(SW, SH); SPR.g = SPR.c.getContext('2d'); SPR.im = SPR.g.createImageData(SW, SH);
    SPR.lab = new Int8Array(SW * SH); SPR.tone = new Int8Array(SW * SH);
  }
  const lab = SPR.lab, tone = SPR.tone; lab.fill(0); tone.fill(-1);
  const b = G.body, h = G.halo, Lx = -0.55, Ly = -0.66, Lz = 0.51;
  const shade = (nx, ny, extra = 0) => { const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); const I = nx * Lx + ny * Ly + nz * Lz + extra; return I; };
  const toneOf = (I, x, y) => I > 0.93 ? 5 : I > 0.66 ? 4 : I > 0.36 ? ((I > 0.62 && ((x + y) & 1)) ? 4 : 3) : I > 0.02 ? ((I < 0.06 && ((x + y) & 1)) ? 1 : 2) : 1;
  const hr = h.R, hry = h.R * h.tilt;
  const spokes = h.spokes;
  for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) {
    const X = X0 + i, Y = Y0 + j, ux = ((X * 6 + 3) - sx) / k, uy = ((Y * 6 + 3) - sy) / k;
    let L = 0, I = 0, pr = -1;
    // halo (priority order: back knob 1 < back spoke 2 < ring 3 < front spoke 4 < hub 5 < front knob 6)
    const hx = ux - h.x, hy = uy - h.y;
    if (Math.abs(hx) < 50 && Math.abs(hy) < 36) {
      for (const s of spokes) {
        const front = s.front >= 0, dx = ux - s.x, dy = uy - s.y, d2 = dx * dx + dy * dy, kr = h.knob * (0.9 + 0.1 * (s.front + 1) / 2);
        if (d2 <= kr * kr) { const p = front ? 6 : 1; if (p > pr) { pr = p; L = 5; const d = Math.sqrt(d2) / kr; I = d > 0.8 ? -1 : shade(dx / kr, dy / kr, front ? 0.05 : -0.25); } }
        const ax = s.x - h.x, ay = s.y - h.y, aa = ax * ax + ay * ay, t = clamp((hx * ax + hy * ay) / aa), ex = hx - ax * t, ey = hy - ay * t;
        if (ex * ex + ey * ey <= (h.spoke * 0.75) ** 2) { const p = front ? 4 : 2; if (p > pr) { pr = p; L = 4; I = front ? 0.5 : 0.1; } }
      }
      const rr = Math.hypot(hx, hy / h.tilt);
      if (Math.abs(rr - hr) <= h.T * 1.05) { const p = 3; if (p > pr) { pr = p; L = 3; const dr = (rr - hr) / h.T; I = (hy < 0 ? 0.45 : 0.8) - Math.abs(dr) * 0.35 + (hy < -hry * 0.3 && dr < 0 ? 0.15 : 0); } }
      if (hx * hx + hy * hy <= h.hub * h.hub) { const p = 5; if (p > pr) { pr = p; L = 6; I = shade(hx / h.hub, hy / h.hub); } }
    }
    if (!L) {
      // body + feet + arms + hands (one union), eyes inside
      const nx = (ux - b.x) / b.rx, ny = (uy - b.y) / b.ry, e = nx * nx + ny * ny;
      if (e <= 1) {
        L = 1; I = shade(nx, ny);
        for (const ey of G.eyes) { const ex2 = (ux - ey.x) / ey.rx, ey2 = (uy - ey.y) / ey.ry; if (ex2 * ex2 + ey2 * ey2 <= 1) { L = 2; I = ey2 > 0.25 ? 1 : 0; if (ey.ry > 4 && ((ex2 - 0.32) ** 2 / 0.09 + (ey2 + 0.45) ** 2 / 0.08 < 1)) I = 2; if (ey.ry > 4 && ((ex2 + 0.34) ** 2 / 0.03 + (ey2 - 0.42) ** 2 / 0.03 < 1)) I = 3; }
          else if (ey.ry <= 4 && Math.abs(uy - ey.y) < 1.8 && Math.abs(ux - ey.x) < ey.rx) { L = 2; I = 0; } }
      } else {
        for (const hd of G.hands) { const dx = ux - hd.x, dy = uy - hd.y; if (dx * dx + dy * dy <= hd.r * hd.r) { L = 7; I = shade(dx / hd.r, dy / hd.r); } }
        if (!L) for (const f of G.feet) { const dx = ux - f.x, dy = uy - f.y - b.y * 0; if (dx * dx + dy * dy <= f.r * f.r) { L = 8; I = shade(dx / f.r, dy / f.r) - 0.15; } }
        if (!L) for (const a of G.arms) {
          const ax = a.b.x - a.a.x, ay = a.b.y - a.a.y, t = clamp(((ux - a.a.x) * ax + (uy - a.a.y) * ay) / (ax * ax + ay * ay)), ex = ux - a.a.x - ax * t, ey = uy - a.a.y - ay * t;
          if (ex * ex + ey * ey <= a.r * a.r) { L = 9; I = shade(ex / a.r, ey / a.r) - 0.05; }
        }
      }
    }
    if (!L) continue;
    const id = j * SW + i; lab[id] = L;
    if (L === 2) tone[id] = 7 + (I === 1 ? 1 : I === 2 || I === 3 ? 2 : 0);
    else if (I === -1) tone[id] = 0;
    else tone[id] = toneOf(I, X, Y);
  }
  // rim light: shadow-side body pixels on the right edge catch the sky; contact lines where an arm meets the body
  const d = SPR.im.data;
  for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) {
    const id = j * SW + i, L = lab[id]; let c;
    if (!L) {
      // outline: any 4-neighbour filled
      let n = 0, lit = 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= SW || jj >= SH) continue; const q = jj * SW + ii; if (lab[q]) { n++; if (tone[q] >= 4) lit++; } }
      if (!n) { d[id * 4 + 3] = 0; continue; }
      c = RAMP[lit ? 6 : 0];
    } else {
      let tn = tone[id];
      if (L !== 2 && L !== 3) {
        const rgt = i + 1 < SW ? lab[id + 1] : 0, dn = j + 1 < SH ? lab[id + SW] : 0;
        if (!rgt && tn <= 2 && (L === 1 || L === 7)) tn = 3;            // bounce light on the shadow edge
        if ((L === 9 || L === 7) && ((i > 0 && lab[id - 1] === 1) || (i + 1 < SW && lab[id + 1] === 1) || (dn === 1))) tn = 0; // contact line
        if (L === 8 && j > 0 && lab[id - SW] === 1) tn = Math.min(tn, 1);
        if (L === 1 && dn === 8) tn = 1;
      }
      c = RAMP[tn];
    }
    d[id * 4] = c[0]; d[id * 4 + 1] = c[1]; d[id * 4 + 2] = c[2]; d[id * 4 + 3] = 255;
  }
  SPR.g.putImageData(SPR.im, 0, 0);
  g.drawImage(SPR.c, X0, Y0);
}

export function bake() {
  return {
    sky: bakeSky(), clouds: bakeClouds(), peaks: bakePeaks(460), hills: bakeHills(460), trees: bakeTrees(460),
    ground: bakeGround(460), fringe: [bakeFringe(520, 0), bakeFringe(520, 1)],
  };
}
export { px, cv };
