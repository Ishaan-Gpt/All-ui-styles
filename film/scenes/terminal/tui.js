// terminal/tui.js: a tiny TUI renderer on a 9x18 cell grid (procedural box, block and braille glyphs, like a real
// GPU terminal draws them) + the workspace content as pure functions of t.
import { clamp, lerp, inv, smooth, noise1, rand, rnd, mooviGeom, mooviLife, MOOVI } from '../../core.js';

export const CW = 9, CH = 18, COLS = 213, ROWS = 60;
export const P = {
  bg: '#0C1016', pane: '#0E131A', sel: '#1C2836', line: '#26303C', fg: '#C8D3DE', dim: '#5F6B78', mut: '#8793A0',
  ice: '#7FC8E8', blue: '#6AA2E0', green: '#9ECE84', yellow: '#E6C07B', orange: '#E5996B', red: '#E06C75', mag: '#C49BE3', white: '#F2F6FA',
};
const F = (b) => `${b ? 700 : 400} 15px "JetBrains Mono"`;
export function put(g, s, c, r, col = P.fg, bold = false) { g.font = F(bold); g.letterSpacing = '0px'; g.fillStyle = col; g.fillText(s, c * CW, r * CH + 13); }
export function bgc(g, c, r, n, col, rows = 1) { g.fillStyle = col; g.fillRect(c * CW, r * CH, n * CW, rows * CH); }
// rounded box through cell centres, title set into the top border
export function pane(g, c0, r0, c1, r1, title, active, right = '') {
  const x0 = c0 * CW + 4.5, y0 = r0 * CH + 9.5, x1 = c1 * CW + 4.5, y1 = r1 * CH + 9.5;
  g.strokeStyle = active ? P.ice : P.line; g.lineWidth = 1; g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 8); g.stroke();
  if (title) { bgc(g, c0 + 2, r0, title.length + 2, P.bg); put(g, ' ' + title + ' ', c0 + 2, r0, active ? P.ice : P.mut, true); }
  if (right) { bgc(g, c1 - right.length - 3, r0, right.length + 2, P.bg); put(g, ' ' + right + ' ', c1 - right.length - 3, r0, P.dim); }
}
// 1/8-cell block meter with a colour ramp (cells coloured by their position along the bar)
export function meter(g, c, r, n, v, ramp = [P.green, P.yellow, P.red], track = true) {
  const w = v * n * CW;
  if (track) { g.fillStyle = '#1A222C'; g.fillRect(c * CW, r * CH + 4, n * CW, CH - 8); }
  for (let i = 0; i < n; i++) {
    const x0 = c * CW + i * CW, fw = clamp(w - i * CW, 0, CW); if (fw <= 0) break;
    const k = i / Math.max(1, n - 1); g.fillStyle = k < 0.55 ? ramp[0] : k < 0.8 ? ramp[1] : ramp[2];
    g.fillRect(x0, r * CH + 3, Math.round(fw * 8 / CW) * CW / 8, CH - 6);
  }
}
// braille dot (cell c,r ; dot column dx 0..1, dot row dy 0..3)
export function dot(g, c, r, dx, dy) { g.fillRect(c * CW + 2 + dx * 4, r * CH + 2.5 + dy * 4, 2.4, 2.4); }
// a braille spinner (8 dots, one missing, rotating)
const SPIN = [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [0, 3], [0, 2], [0, 1]];
export function spinner(g, c, r, t, col = P.ice) { const k = Math.floor(t * 12) % 8; g.fillStyle = col; SPIN.forEach(([dx, dy], i) => { if (i !== k) dot(g, c, r, dx, dy); }); }
// block-letter banner (5x5 pixel font in half-block cells: 1 col x 1/2 row per pixel)
const GL = { M: ['10001', '11011', '10101', '10001', '10001'], O: ['01110', '10001', '10001', '10001', '01110'], V: ['10001', '10001', '10001', '01010', '00100'], I: ['111', '010', '010', '010', '111'] };
export function banner(g, s, c, r, cols) {
  let x = c * CW;
  for (const ch of s) {
    const gl = GL[ch];
    gl.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') { g.fillStyle = cols[j]; g.fillRect(x + i * CW * 2, r * CH + j * CH / 2, CW * 2 - 1, CH / 2 - 1); } });
    x += (gl[0].length + 1) * CW * 2;
  }
}

// ---------------- layout ----------------
export const L = { cpu: [0, 1, 57, 15], mem: [0, 16, 57, 23], proc: [0, 24, 57, 49], mv: [58, 1, 150, 46], log: [151, 1, 212, 28], jobs: [151, 29, 212, 46], sh: [58, 47, 212, 58] };
const PROCS = [['kelo', 41], ['moovi', 37], ['jellyd', 22], ['halotick', 18], ['brisk', 12], ['tovel', 9], ['plaza', 7], ['spoked', 6], ['nimod', 5], ['lune', 4], ['pell', 3.5],
  ['rivo', 3], ['tamsa', 2.6], ['orvin', 2.2], ['sela', 1.9], ['fenno', 1.5], ['ombra', 1.2], ['kiri', 1.0], ['vimo', 0.8], ['nora', 0.6], ['dovek', 0.4], ['aster', 0.3], ['wisp', 0.2]];
export function bakeStatic() {
  const cv = new OffscreenCanvas(1920, 1080), g = cv.getContext('2d');
  g.fillStyle = P.bg; g.fillRect(0, 0, 1920, 1080);
  bgc(g, 59, 2, 91, P.pane, 44);
  // tab bar
  bgc(g, 0, 0, COLS, '#0A0D12');
  const tabs = [' 1 procs ', ' 2 moovi ', ' 3 logs ', ' 4 net '];
  let c = 1; tabs.forEach((s, i) => { if (i === 1) { bgc(g, c, 0, s.length, P.ice); put(g, s, c, 0, '#0C1016', true); } else put(g, s, c, 0, P.mut); c += s.length + 1; put(g, '|', c - 1, 0, P.line); });
  put(g, 'nimo@kelo', 186, 0, P.mut);
  // panes
  pane(g, ...L.cpu, 'cpu', false, '8 cores 3.2 GHz'); pane(g, ...L.mem, 'mem', false, '16 GiB'); pane(g, ...L.proc, 'procs', false, 'sort cpu%');
  pane(g, ...L.mv, 'moovi.live', true, '15 fps  jelly  8 spk'); pane(g, ...L.log, 'log', false, 'follow'); pane(g, ...L.jobs, 'jobs', false, '4 running'); pane(g, ...L.sh, 'shell', false, 'zsh-ish');
  // mem labels
  ['used', 'cache', 'swap', 'gel'].forEach((s, i) => put(g, s, 2, 17 + i * 1.5 | 0, P.mut));
  // proc header
  bgc(g, 1, 25, 56, '#141B24'); put(g, '  PID NAME         CPU%  ', 1, 25, P.mut, true); put(g, 'MEM   TIME', 41, 25, P.mut, true);
  // moovi pane banner + help
  banner(g, 'MOOVI', 61, 2, ['#F2F6FA', '#CFE6F7', '#A9D3EE', '#7FC8E8', '#5E9BD8']);
  put(g, 'q quit  w wave  l look  h halo', 61, 6, P.dim);
  put(g, 'jelly renderer v0.8', 128, 2, P.mut); put(g, 'ascii  9x18 cells', 128, 3, P.dim);
  // status bar (starts right of the calm corner)
  bgc(g, 58, 59, COLS - 58, '#101720'); bgc(g, 58, 59, 8, P.ice); put(g, ' kelo ', 59, 59, '#0C1016', true);
  put(g, '1:procs  2:moovi*  3:logs  4:net', 68, 59, P.mut);
  return cv;
}

// ---------------- live content ----------------
const T_BASE = 14 * 3600 + 2 * 60 + 7; // 14:02:07 at 46.5
export const clock = (t, ms = false) => { const s = T_BASE + (t - 46.5); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = Math.floor(s) % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` + (ms ? '.' + String(Math.floor((s % 1) * 1000)).padStart(3, '0') : ''); };
const cpuV = (n) => clamp(0.32 + 0.22 * noise1(n * 0.11, 1) + 0.14 * noise1(n * 0.47, 2) + 0.05 * noise1(n * 1.7, 3) + (n > 474 && n < 484 ? 0.28 : 0));
export function liveLeft(g, t) {
  // braille cpu graph
  const n0 = Math.floor(t * 10), gw = 54 * 2, gh = 7 * 4;
  for (let i = 0; i < gw; i++) {
    const h = Math.round(cpuV(n0 - (gw - 1 - i)) * gh);
    for (let d = 0; d < h; d++) { const k = d / gh; g.fillStyle = k < 0.45 ? P.green : k < 0.7 ? P.yellow : P.red; dot(g, 2 + (i >> 1), 9 - Math.floor(d / 4), i & 1, 3 - (d % 4)); }
  }
  const cur = cpuV(n0); put(g, 'total', 2, 2, P.mut); put(g, String(Math.round(cur * 100)).padStart(3) + '%', 8, 2, P.white, true);
  put(g, 'load ' + (1.2 + cur * 2).toFixed(2) + ' ' + (1.4 + 0.3 * noise1(t * 0.2, 4)).toFixed(2) + ' 1.31', 30, 2, P.dim);
  for (let i = 0; i < 8; i++) {
    const c = 2 + (i % 2) * 28, row = 11 + (i >> 1);
    const v = clamp(0.25 + 0.55 * (0.5 + 0.5 * noise1(Math.floor(t * 6) / 6 * 0.8 + i * 3, 5)));
    put(g, 'C' + i, c, row, P.mut); meter(g, c + 3, row, 17, v); put(g, String(Math.round(v * 100)).padStart(3) + '%', c + 21, row, P.fg);
  }
  // mem meters
  const mv = [0.52 + 0.02 * noise1(t, 6), 0.31, 0.06, 0.74 + 0.04 * noise1(t * 0.7, 7)], mt = ['8.31 GiB', '4.96 GiB', '0.98 GiB', '11.8 GiB'];
  mv.forEach((v, i) => { const r = 17 + (i * 1.5 | 0); meter(g, 9, r, 34, v, i === 3 ? [P.ice, P.blue, P.mag] : [P.green, P.yellow, P.red]); put(g, mt[i], 46, r, P.fg); });
  // procs (re-sorted each 0.5 s), selection moves on 47.0 / 48.0
  const tick = Math.floor((t - 40) / 0.5), rows = PROCS.map(([n, c], i) => [n, c * (0.8 + 0.4 * (0.5 + 0.5 * noise1(tick * 0.9 + i * 7, 8))), 1000 + Math.floor(rand(i, 9) * 8000), i]);
  rows.sort((a, b) => b[1] - a[1]);
  const sel = t < 47.0 ? 1 : t < 48.0 ? 2 : 1;
  rows.slice(0, 23).forEach(([n, c, pid, i], k) => {
    const r = 26 + k; if (k === sel) bgc(g, 1, r, 56, P.sel);
    put(g, String(pid).padStart(5), 1, r, k === sel ? P.white : P.dim); put(g, n.padEnd(12), 7, r, n === 'moovi' ? P.ice : k === sel ? P.white : P.fg, n === 'moovi');
    put(g, c.toFixed(1).padStart(5), 20, r, c > 20 ? P.orange : c > 8 ? P.yellow : P.fg);
    meter(g, 26, r, 12, clamp(c / 50), [P.green, P.yellow, P.red], false);
    put(g, (rand(i, 10) * 900 + 40).toFixed(0).padStart(4) + 'M', 41, r, P.mut); put(g, `${Math.floor(rand(i, 11) * 59)}:${String(Math.floor(rand(i, 12) * 59)).padStart(2, '0')}.${Math.floor(rand(i, 13) * 99)}`, 47, r, P.dim);
  });
  bgc(g, 2, 49, 14, P.bg); put(g, ' 23/214 procs ', 2, 49, P.dim);
}
// log lines
const MODS = ['halo', 'jelly', 'eyes', 'render', 'looks', 'net', 'audio', 'sched'];
const MSG = { halo: ['tick spoke=%d ease=back', 'step 1/8 overshoot 0.19'], jelly: ['squash 1.03 bounce ok', 'gel temp 36.6'], eyes: ['blink 150ms', 'look x=%f y=%f'],
  render: ['frame %d in 11.2ms', 'ascii pass 1932 cells'], looks: ['fetched h%d.look 2.1MB', 'cache hit h%d'], net: ['peer kelo rtt 12ms', 'sync 48 chunks'], audio: ['beat %d @120bpm', 'cue hi armed'], sched: ['job bake halo +4%', 'idle 61%'] };
export function logLine(n) {
  const m = MODS[Math.floor(rand(n, 20) * MODS.length)], arr = MSG[m], s = arr[Math.floor(rand(n, 21) * arr.length)];
  const lv = rand(n, 22) < 0.12 ? 'DBG' : rand(n, 23) < 0.06 ? 'WRN' : 'INF';
  return { m, lv, s: s.replace('%d', String(Math.floor(rand(n, 24) * 8) + 1)).replace('%f', (rand(n, 25) * 2 - 1).toFixed(2)).replace('%f', (rand(n, 26) * 2 - 1).toFixed(2)) };
}
const logCount = (t) => Math.floor(7 * (t - 40) + 14 * smooth(inv(47.5, 48.4, t)));
export function liveRight(g, t) {
  const N = logCount(t), rows = 26;
  for (let k = 0; k < rows; k++) {
    const n = N - (rows - 1 - k), r = 2 + k; if (n < 0) continue;
    let L = logLine(n);
    const wave = n >= logCount(47.5) && n < logCount(47.5) + 12 && t >= 47.5;
    if (wave) L = { m: 'gesture', lv: n === logCount(47.5) ? 'INF' : 'DBG', s: n === logCount(47.5) ? 'wave start hand=R 9.0Hz' : 'hand R y=' + (-43 + 6 * Math.sin(n)).toFixed(1) };
    const ts = clock(46.5 + (n - logCount(46.5)) / 7, true).slice(-9);
    put(g, ts, 152, r, P.dim);
    put(g, L.lv, 162, r, L.lv === 'WRN' ? P.yellow : L.lv === 'DBG' ? P.mag : P.green, true);
    put(g, L.m.padEnd(8), 166, r, wave ? P.ice : P.blue);
    put(g, L.s.slice(0, 37), 175, r, k === rows - 1 ? P.white : P.fg);
  }
  // jobs
  const J = [['pull looks h4-h8', 0.18, 0.11, P.ice], ['bake halo atlas', 0.52, 0.06, P.green], ['index footage', 0.07, 0.15, P.yellow], ['render preview', 0.71, 0.05, P.mag]];
  J.forEach(([name, p0, rate, col], i) => {
    const r = 30 + i * 4, p = clamp(p0 + rate * (t - 44)), done = p >= 1;
    if (done) put(g, 'ok', 153, r, P.green, true); else spinner(g, 153, r, t + i * 0.3, col);
    put(g, name, 156, r, P.fg, true); put(g, (done ? 'done' : (2 + 9 * rand(i, 30) + noise1(t * 2, 31 + i)).toFixed(1) + ' MB/s'), 197, r, P.dim);
    put(g, '[', 153, r + 1, P.line); meter(g, 154, r + 1, 40, p, [col, col, col]); put(g, ']', 194, r + 1, P.line);
    put(g, String(Math.floor(p * 100)).padStart(3) + '%', 196, r + 1, P.white); put(g, 'eta ' + (done ? '0:00' : '0:' + String(Math.ceil((1 - p) / rate) % 60).padStart(2, '0')), 202, r + 1, P.dim);
  });
}
// ---------------- the shell ----------------
const CMD1 = 'moovi wave --hi', CMD2 = 'play kelo';
const typed = (s, t0, t1, t) => { const n = Math.floor(clamp((t - t0) / (t1 - t0)) * s.length + 1e-6); return s.slice(0, n); };
export const ENTER1 = 47.5, ENTER2 = 48.88;
export function liveShell(g, t) {
  const lines = [
    [['› ', P.ice], ['moovi status', P.fg]],
    [['  moovi 0.8.2  ', P.mut], ['jelly ok', P.green], ['  halo 8/8 spokes  eyes 2  mood calm', P.mut]],
    [['› ', P.ice], ['moovi look --left', P.fg]],
    [['  looked left in 0.31s', P.mut]],
  ];
  const c1 = t < ENTER1 ? typed(CMD1, 46.62, 47.32, t) : CMD1;
  lines.push([['› ', P.ice], [c1, P.white]]);
  let cursorLine = lines.length - 1, cursorCol = 2 + c1.length;
  if (t >= ENTER1) {
    const wk = clamp((t - ENTER1) / 0.85);
    lines.push([['  waving ', P.fg], ['#', 'BAR', wk], ['  9.0 Hz  hand R', P.mut]]);
    if (t >= 48.38) lines.push([['  ok ', P.green], ['waved in 0.85s ', P.fg], ['  hi!', P.ice]]);
    if (t >= 48.42) { const c2 = t < ENTER2 ? typed(CMD2, 48.46, 48.8, t) : CMD2; lines.push([['› ', P.ice], [c2, P.white]]); cursorLine = lines.length - 1; cursorCol = 2 + c2.length; }
    else cursorLine = -1;
    if (t >= ENTER2) { lines.push([['  booting kelo.rom ', P.fg], ['8-bit', P.yellow], ['  printing frame...', P.mut]]); cursorLine = -1; }
  }
  const vis = 10, first = Math.max(0, lines.length - vis);
  // prompt context line
  put(g, 'nimo@kelo', 60, 48, P.green, true); put(g, '~/moovi', 70, 48, P.blue, true); put(g, 'main', 78, 48, P.mag); put(g, clock(t), 202, 48, P.dim);
  for (let i = first; i < lines.length; i++) {
    const r = 49 + (i - first); let c = 60;
    for (const seg of lines[i]) {
      if (seg[1] === 'BAR') { put(g, '[', c, r, P.line); meter(g, c + 1, r, 24, seg[2], [P.ice, P.ice, P.white]); put(g, ']', c + 25, r, P.line); c += 26; continue; }
      put(g, seg[0], c, r, seg[1], seg[1] === P.white); c += seg[0].length;
    }
  }
  if (cursorLine >= first) {
    const typing = (t > 46.62 && t < 47.36) || (t > 48.46 && t < 48.84);
    if (typing || Math.floor(t * 1.9 * 2) % 2 === 0) bgc(g, 60 + cursorCol, 49 + cursorLine - first, 1, P.ice);
  }
  // status bar right side
  put(g, 'cpu ' + Math.round(cpuV(Math.floor(t * 10)) * 100) + '%  mem 52%  ' + clock(t).slice(0, 5) + '  nimo', 180, 59, P.mut);
  put(g, clock(t), 204, 0, P.mut);
}

// ---------------- Moovi in characters ----------------
const RAMP = ' .:-=+*#%@';
const RC = ['#3A5F86', '#4877A6', '#5E92C2', '#7FB0DA', '#A3CBEA', '#B8D8F0', '#CFE6F7', '#E3F0FA', '#F2F7FC', '#FFFFFF'];
const LX = -0.42, LY = -0.62, LZ = 0.66;
export function asciiMoovi(g, t, ox = 960, oy = 590, s = 3.4, pose = {}) {
  const tq = Math.floor(t * 15) / 15, life = mooviLife(tq), geo = mooviGeom(tq, { life, pose });
  const c0 = Math.floor((ox - 270) / CW), c1 = Math.ceil((ox + 270) / CW), r0 = Math.floor((oy - 460) / CH), r1 = Math.ceil((oy + 230) / CH);
  const b = geo.body, h = geo.halo;
  const cellU = CW / s, cellV = CH / s;
  const inside = (u, v) => {
    const k = mooviHit(geo, u, v); return k;
  };
  g.font = F(true); g.letterSpacing = '0px';
  const sphereLum = (nx, ny) => { const nn = Math.min(0.999, nx * nx + ny * ny), nz = Math.sqrt(1 - nn);
    const l = 0.3 + 0.62 * Math.max(0, nx * LX + ny * LY + nz * LZ) + 0.2 * Math.pow(1 - nz, 3), sp = Math.pow(Math.max(0, nx * LX * 1.4 + ny * LY * 1.4 + nz * 0.55), 18); return clamp(l + sp * 0.6); };
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const u = (c * CW + CW / 2 - ox) / s, v = (r * CH + CH / 2 - oy) / s;
    const k = mooviHit(geo, u, v); if (!k) continue;
    const x = c * CW, y = r * CH;
    let ch = ' ', col = '#FFF', bgk = 0;
    // eyes on quadrant blocks (2 x 2 sub-cells a cell): fg = ink, bg = the body's cell colour
    let eq = 0, eyeHit = null;
    for (const e of geo.eyes) for (let q = 0; q < 4; q++) {
      const qu = (x + 2.25 + (q & 1) * 4.5 - ox) / s, qv = (y + 4.5 + (q >> 1) * 9 - oy) / s;
      if (((qu - e.x) / e.rx) ** 2 + ((qv - e.y) / e.ry) ** 2 <= 1) { eq |= 1 << q; eyeHit = e; }
    }
    if (eq) {
      const nx = (u - b.x) / b.rx, ny = (v - b.y) / b.ry, bk = Math.pow(sphereLum(nx, ny), 1.15);
      g.fillStyle = `rgb(${18 + 44 * bk | 0},${30 + 76 * bk | 0},${44 + 104 * bk | 0})`; g.fillRect(x, y, CW, CH);
      const e = eyeHit, hx = e.x + e.rx * 0.3, hy = e.y - e.ry * 0.4, gx = e.x - e.rx * 0.28, gy = e.y + e.ry * 0.34;
      for (let q = 0; q < 4; q++) if (eq & (1 << q)) {
        const qx = x + (q & 1) * 4.5, qy = y + (q >> 1) * 9, qu = (qx + 2.25 - ox) / s, qv = (qy + 4.5 - oy) / s, ey = (qv - e.y) / e.ry;
        let col = ey > 0.5 ? '#1A3B78' : '#04070C';
        if (e.ry > 4 && Math.abs(qu - hx) <= 2.4 && Math.abs(qv - hy) <= 2.6) col = '#FFFFFF';
        else if (e.ry > 4 && Math.abs(qu - gx) <= 1.4 && Math.abs(qv - gy) <= 1.4) col = '#C9DDF2';
        g.fillStyle = col; g.fillRect(qx, qy, 4.5, 9);
      }
      continue;
    }
    if (k === 'knob' || k === 'hub') {
      const h2 = geo.halo; let q = { x: h2.x, y: h2.y, r: h2.hub + 0.5 };
      if (k === 'knob') { let bd = 1e9; for (const sp of h2.spokes) { const dd = Math.hypot(u - sp.x, v - sp.y); if (dd < bd) { bd = dd; q = { x: sp.x, y: sp.y, r: h2.knob + 1 }; } } }
      const lum = sphereLum((u - q.x) / q.r, (v - q.y) / q.r), i = Math.min(9, Math.max(2, Math.round(lum * 9)));
      ch = RAMP[i]; col = RC[Math.min(9, i + 1)]; bgk = lum;
    } else if (k === 'halo') {
      // ring and spokes on a braille canvas (2 x 4 dots a cell), the way TUIs draw fine lines
      const h2 = geo.halo; g.fillStyle = '#1C3550'; g.fillRect(x, y, CW, CH);
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 2; dx++) {
        const px = x + 3.2 + dx * 4, py = y + 3.7 + dy * 4, uu = (px - ox) / s, vv = (py - oy) / s;
        const ddx = uu - h2.x, ddy = (vv - h2.y) / h2.tilt, rr2 = Math.hypot(ddx, ddy);
        let on = Math.abs(rr2 - h2.R) <= h2.T * 0.72, ring = on;
        if (!on) for (const sp of h2.spokes) { const sx = sp.x - h2.x, sy = sp.y - h2.y, l2 = sx * sx + sy * sy, kk = clamp(((uu - h2.x) * sx + (vv - h2.y) * sy) / l2); if (Math.hypot(uu - h2.x - sx * kk, vv - h2.y - sy * kk) <= h2.spoke / 2 + 0.25) { on = true; break; } }
        if (on) { g.fillStyle = ring ? '#F2F7FC' : '#A9D3EE'; g.fillRect(px - 1.3, py - 1.3, 2.6, 2.6); }
      }
      continue;
    } else {
      const edge = !mooviHit(geo, u + cellU, v) || !mooviHit(geo, u - cellU, v) || !mooviHit(geo, u, v - cellV) || !mooviHit(geo, u, v + cellV);
      let nx = (u - b.x) / b.rx, ny = (v - b.y) / b.ry;
      if (nx * nx + ny * ny > 1) {
        const hs = [...geo.hands, ...geo.feet]; let best = null, bd = 1e9; for (const q of hs) { const dd = Math.hypot(u - q.x, v - q.y); if (dd < bd) { bd = dd; best = q; } }
        if (best && bd < best.r + 4) { nx = (u - best.x) / (best.r + 2); ny = (v - best.y) / (best.r + 2); } else { nx *= 0.6; ny *= 0.6; }
      }
      const lum = sphereLum(nx, ny); bgk = lum;
      if (edge) { ch = edgeChar(nx, ny); col = '#F2F7FC'; bgk = Math.max(0.25, lum * 0.8); }
      else { const i = Math.min(9, Math.max(1, Math.round(lum * 9))); ch = RAMP[i]; col = RC[Math.min(9, i + 2)]; }
    }
    // cell background: the shape is filled with ice cells (inverse video), the glyph rides on top
    const bk = Math.pow(bgk, 1.15);
    g.fillStyle = `rgb(${18 + 44 * bk | 0},${30 + 76 * bk | 0},${44 + 104 * bk | 0})`; g.fillRect(x, y, CW, CH);
    g.fillStyle = col; g.fillText(ch, x, y + 13);
  }
  return geo;
}
function dirChar(a) { // a line direction (radians, screen y down) -> - \ | /
  let d = ((a % Math.PI) + Math.PI) % Math.PI; const k = Math.round(d / (Math.PI / 4)) % 4;
  return ['-', '\\', '|', '/'][k];
}
function edgeChar(nx, ny) { // outline glyph from the outward normal
  const a = Math.atan2(ny, nx), k = Math.round(a / (Math.PI / 4));
  return { 0: ')', 1: '/', 2: '_', 3: '\\', 4: '(', '-4': '(', '-3': '/', '-2': '-', '-1': '\\' }[k] ?? 'o';
}
function spokeAngle(geo, u, v) {
  const h = geo.halo; let best = 0, bd = 1e9;
  for (const s of h.spokes) { const dx = s.x - h.x, dy = s.y - h.y, l2 = dx * dx + dy * dy, k = clamp(((u - h.x) * dx + (v - h.y) * dy) / l2), d = Math.hypot(u - h.x - dx * k, v - h.y - dy * k); if (d < bd) { bd = d; best = Math.atan2(dy, dx); } }
  return best;
}
// hit test: body / eye / halo ring / spoke / knob / hub
function mooviHit(g, x, y) {
  const h = g.halo;
  for (const s of h.spokes) if ((x - s.x) ** 2 + (y - s.y) ** 2 <= (h.knob + 1) ** 2) return 'knob';
  if ((x - h.x) ** 2 + ((y - h.y)) ** 2 <= (h.hub + 0.5) ** 2) return 'hub';
  const dx = x - h.x, dy = (y - h.y) / h.tilt, r = Math.hypot(dx, dy);
  if (Math.abs(r - h.R) <= h.T + 1.2) return 'halo';
  for (const s of h.spokes) { const sx = s.x - h.x, sy = s.y - h.y, l2 = sx * sx + sy * sy, k = clamp(((x - h.x) * sx + (y - h.y) * sy) / l2); if (Math.hypot(x - h.x - sx * k, y - h.y - sy * k) <= h.spoke / 2 + 1.6) return 'halo'; }
  for (const e of g.eyes) if (((x - e.x) / e.rx) ** 2 + ((y - e.y) / e.ry) ** 2 <= 1) return 'eye';
  const b = g.body; if (((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2 <= 1) return 'body';
  for (const f of g.feet) if ((x - f.x) ** 2 + (y - f.y) ** 2 <= f.r * f.r) return 'body';
  for (const a of g.arms) { const ddx = a.b.x - a.a.x, ddy = a.b.y - a.a.y, k = clamp(((x - a.a.x) * ddx + (y - a.a.y) * ddy) / (ddx * ddx + ddy * ddy)); if (Math.hypot(x - a.a.x - ddx * k, y - a.a.y - ddy * k) <= a.r) return 'body'; }
  for (const q of g.hands) if ((x - q.x) ** 2 + (y - q.y) ** 2 <= q.r * q.r) return 'body';
  return null;
}
