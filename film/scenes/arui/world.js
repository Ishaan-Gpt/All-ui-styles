// arui/world.js: the camera feed (a dusk café window seat), baked once. Screen coords at camera identity.
// Planes: OUT (street through the window, parallax 0.22), IN (wall, mullions, wainscot, lamp; 0.3), TABLE (oak plank
// plane, sheared by row), objects standing on the table (parallax by their base row).
import { W, H, clamp, lerp, rand, rnd, rng, noise2, fbm, smooth } from '../../core.js';

export const HY = 300, VPX = 960, FEET = 806, EDGE = 612, SILL = 560;
export const pf = (y) => (y - HY) / (FEET - HY);             // parallax factor of a table point at screen row y
export const depthAt = (y) => 0.12 + 0.58 * (780 / Math.max(1, y - HY) - 1) / (780 / (EDGE - HY) - 1);
export const BGX = 140;                                      // bg canvases are W + 2*BGX wide
const C = (w, h) => { const c = new OffscreenCanvas(w, h); return [c, c.getContext('2d')]; };

// ---------------- outside: dusk street ----------------
export function bakeOutside() {
  const w = W + 2 * BGX, h = 640, [c, g] = C(w, h), r = rng(27);
  const sky = g.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#1B2850'); sky.addColorStop(0.3, '#34417A'); sky.addColorStop(0.58, '#8C7AA4'); sky.addColorStop(0.8, '#EE9F6A'); sky.addColorStop(1, '#FFCB8C');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  // far rooftops (hazy) then the facade across the street
  g.fillStyle = '#6E5A7E'; let x = 0;
  while (x < w) { const bw = 60 + r() * 140, top = 250 + r() * 70; g.fillRect(x, top, bw, 400); if (r() < 0.3) g.fillRect(x + bw * 0.3, top - 30, 8, 30); x += bw; }
  x = -20; let i = 0;
  while (x < w) {
    const bw = 230 + r() * 260, top = 110 + r() * 120, tone = r();
    const fg = g.createLinearGradient(0, top, 0, 520); fg.addColorStop(0, tone < 0.5 ? '#4A3B4F' : '#54434A'); fg.addColorStop(1, '#2A2230');
    g.fillStyle = fg; g.fillRect(x, top, bw, 520 - top);
    g.fillStyle = 'rgba(255,190,140,0.25)'; g.fillRect(x, top, bw, 6);                         // cornice catching the sunset
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + bw - 6, top, 6, 520 - top);
    for (let wy = top + 30; wy < 400; wy += 62) for (let wx = x + 22; wx < x + bw - 40; wx += 54) {
      const lit = r(); g.fillStyle = lit < 0.42 ? (r() < 0.75 ? '#FFC77E' : '#CFE0FF') : lit < 0.55 ? '#7A5A5A' : '#231C2A';
      g.fillRect(wx, wy, 28, 38); if (lit < 0.42) { g.fillStyle = 'rgba(90,50,30,0.5)'; g.fillRect(wx + 13, wy, 2, 38); }
    }
    // shopfront: glowing glass, an awning, a sign shape (no letters)
    const sg = g.createLinearGradient(0, 420, 0, 520); sg.addColorStop(0, '#FFD9A0'); sg.addColorStop(1, '#E8904E');
    g.fillStyle = sg; g.fillRect(x + 20, 430, bw - 40, 90);
    g.fillStyle = ['#2F7F7A', '#B0413E', '#3A5A9A', '#C08A2E'][i % 4]; g.beginPath(); g.moveTo(x + 10, 410); g.lineTo(x + bw - 10, 410); g.lineTo(x + bw, 440); g.lineTo(x, 440); g.fill();
    g.fillStyle = ['#7DF0E0', '#FF7A9A', '#FFE08A', '#9AD0FF'][i % 4]; if (i % 2) { g.beginPath(); g.arc(x + bw * 0.7, 380, 16, 0, 7); g.fill(); } else g.fillRect(x + bw * 0.25, 372, bw * 0.3, 12);
    x += bw; i++;
  }
  // street + far kerb
  const st = g.createLinearGradient(0, 520, 0, 640); st.addColorStop(0, '#3A2C30'); st.addColorStop(1, '#1A1418'); g.fillStyle = st; g.fillRect(0, 520, w, 120);
  g.filter = 'blur(9px)'; g.drawImage(c, 0, 0); g.filter = 'none';
  // bokeh: street lamps, shop lights, windows (discs with a slightly brighter rim)
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 70; k++) {
    const bx = r() * w, by = k < 12 ? 300 + r() * 120 : 380 + r() * 170, br = k < 12 ? 26 + r() * 22 : 8 + r() * 20;
    const col = k < 12 ? [255, 196, 120] : [[255, 200, 130], [255, 150, 110], [140, 230, 220], [255, 230, 180], [170, 200, 255]][(r() * 5) | 0];
    const a = (k < 12 ? 0.42 : 0.28) * (0.6 + 0.4 * r());
    const rg = g.createRadialGradient(bx, by, 0, bx, by, br);
    rg.addColorStop(0, `rgba(${col},${a * 0.7})`); rg.addColorStop(0.86, `rgba(${col},${a})`); rg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = rg; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  return c;
}

// ---------------- inside: wall, window frame, wainscot (soft) ----------------
export const PANES = [[120, 690], [712, 1250], [1272, 1800]];
export function bakeInside() {
  const w = W + 2 * BGX, h = 640, [c, g] = C(w, h), o = BGX;
  // walls left/right of the opening, lit by the lamp from the left
  const wl = g.createLinearGradient(0, 0, 0, h); wl.addColorStop(0, '#5A4030'); wl.addColorStop(1, '#7A5638');
  g.fillStyle = wl; g.fillRect(0, 0, o + 120, h); g.fillRect(o + 1800, 0, w - o - 1800, h);
  // a little shelf with jars on the right wall
  g.fillStyle = '#3A281C'; g.fillRect(o + 1812, 300, 260, 12);
  for (let k = 0; k < 4; k++) { g.fillStyle = ['#C9A46A', '#8FB3A0', '#E2C9A0', '#A07B5C'][k]; g.fillRect(o + 1820 + k * 30, 250 - (k % 2) * 16, 22, 50 + (k % 2) * 16); }
  // window frame: posts, transom, sill, wainscot
  const wood = (x, y, ww, hh, base = '#2E1F16') => { const gr = g.createLinearGradient(x, 0, x + ww, 0); gr.addColorStop(0, '#4A3222'); gr.addColorStop(0.35, base); gr.addColorStop(1, '#1C130D'); g.fillStyle = gr; g.fillRect(x, y, ww, hh); };
  wood(o + 96, 0, 30, SILL); wood(o + 690, 0, 22, SILL); wood(o + 1250, 0, 22, SILL); wood(o + 1794, 0, 30, SILL);
  g.fillStyle = '#2A1C14'; g.fillRect(o + 96, 150, 1728, 20); g.fillStyle = 'rgba(255,200,150,0.25)'; g.fillRect(o + 96, 150, 1728, 2);
  const sl = g.createLinearGradient(0, SILL - 14, 0, SILL + 10); sl.addColorStop(0, '#8A6244'); sl.addColorStop(0.4, '#5E4030'); sl.addColorStop(1, '#2A1C14');
  g.fillStyle = sl; g.fillRect(0, SILL - 14, w, 24);
  const wn = g.createLinearGradient(0, SILL + 10, 0, EDGE + 20); wn.addColorStop(0, '#2A1B12'); wn.addColorStop(1, '#3E2A1C');
  g.fillStyle = wn; g.fillRect(0, SILL + 10, w, h - SILL);
  for (let x = 40; x < w; x += 220) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x, SILL + 18, 3, 40); g.fillStyle = 'rgba(255,190,140,0.07)'; g.fillRect(x + 3, SILL + 18, 2, 40); }
  // glass: faint reflections of the room on the panes
  for (const [a, b] of PANES) {
    const rg = g.createLinearGradient(o + a, 0, o + b, SILL); rg.addColorStop(0, 'rgba(255,220,190,0.0)'); rg.addColorStop(0.45, 'rgba(255,225,200,0.07)'); rg.addColorStop(0.5, 'rgba(255,225,200,0.0)'); rg.addColorStop(1, 'rgba(255,225,200,0.04)');
    g.fillStyle = rg; g.fillRect(o + a, 0, b - a, SILL - 14);
  }
  const [c2, g2] = C(w, h); g2.filter = 'blur(3.5px)'; g2.drawImage(c, 0, 0); return c2;
}

// ---------------- the table: oak planks converging to the vanishing point ----------------
export const TB = { x0: -260, y0: EDGE - 4, w: 2440, h: 1180 - EDGE };
export function bakeTable() {
  const { x0, y0, w, h } = TB, [c, g] = C(w, h), im = g.createImageData(w, h), d = im.data;
  const PL = 0.36;
  for (let py = 0; py < h; py++) {
    const y = y0 + py + 0.5, dy = Math.max(2, y - HY), v = 520 / dy;           // depth-ish
    const fade = 1;
    for (let px = 0; px < w; px++) {
      const x = x0 + px + 0.5, u = (x - VPX) / dy;
      const pid = Math.floor(u / PL), ul = u / PL - pid, pr = rand(pid, 71);
      const n = noise2(u * 9 + pid * 7, v * 2.2, 3) * 0.6 + noise2(u * 30, v * 7, 4) * 0.25;
      const ring = 0.5 + 0.5 * Math.sin((ul * 26 + n * 3.2 + pr * 9) * 2.4);
      const fine = noise2(u * 140, v * 3, 5) * 0.5 + 0.5;
      let k = 0.55 + 0.25 * ring + 0.12 * fine + (pr - 0.5) * 0.25;
      // seam between planks (anti-aliased in px)
      const edge = Math.min(ul, 1 - ul) * PL * dy; const seam = clamp(edge / 1.6);
      k *= 0.35 + 0.65 * seam;
      const i = (py * w + px) * 4;
      d[i] = 104 + 92 * k; d[i + 1] = 64 + 62 * k; d[i + 2] = 36 + 36 * k; d[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  // back edge bevel
  g.fillStyle = 'rgba(255,214,170,0.55)'; g.fillRect(0, EDGE - y0, w, 2); g.fillStyle = 'rgba(30,16,8,0.6)'; g.fillRect(0, 0, w, EDGE - y0);
  return c;
}
// the window mirrored in the varnish (static, drawn into the table bake with the notebook and the base shadows)
export function dressTable(table, outside) {
  const g = table.getContext('2d'), ox = -TB.x0, oy = -TB.y0;
  // mirrored window, fading into the table
  g.save(); g.globalAlpha = 0.2; g.globalCompositeOperation = 'screen';
  g.translate(0, (EDGE - TB.y0) * 2); g.scale(1, -0.45);
  g.drawImage(outside, ox - BGX - 120, -40, W + 2 * BGX + 240, 640);
  g.restore();
  const fg = g.createLinearGradient(0, EDGE - TB.y0, 0, EDGE - TB.y0 + 240); fg.addColorStop(0, 'rgba(120,76,44,0)'); fg.addColorStop(1, 'rgba(120,76,44,0)');
  // notebook (open, lying at an angle) + pen
  g.save(); g.translate(ox, oy);
  const Q = [[262, 706], [628, 690], [700, 852], [230, 874]];
  const quad = (pts) => { g.beginPath(); g.moveTo(...pts[0]); for (let k = 1; k < 4; k++) g.lineTo(...pts[k]); g.closePath(); };
  g.fillStyle = 'rgba(30,14,6,0.45)'; g.filter = 'blur(6px)'; quad(Q.map(([x, y]) => [x + 6, y + 8])); g.fill(); g.filter = 'none';
  g.fillStyle = '#5A3424'; quad(Q.map(([x, y], k) => [x + (k === 1 || k === 2 ? 4 : -4), y + (k > 1 ? 5 : -2)])); g.fill();
  const bl = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const P = (s, t) => bl(bl(Q[0], Q[1], s), bl(Q[3], Q[2], s), t);
  for (const [s0, s1] of [[0, 0.495], [0.505, 1]]) {
    const pg = g.createLinearGradient(...P(s0, 0), ...P(s1, 0)); pg.addColorStop(0, '#F3E9D6'); pg.addColorStop(1, s0 ? '#FBF4E6' : '#E9DCC4');
    g.fillStyle = pg; quad([P(s0, 0), P(s1, 0), P(s1, 1), P(s0, 1)]); g.fill();
  }
  g.strokeStyle = 'rgba(80,110,160,0.35)'; g.lineWidth = 1;
  for (let k = 1; k < 13; k++) { const t = k / 13; for (const [s0, s1] of [[0.04, 0.47], [0.53, 0.96]]) { g.beginPath(); g.moveTo(...P(s0, t)); g.lineTo(...P(s1, t)); g.stroke(); } }
  g.strokeStyle = 'rgba(60,40,30,0.5)'; g.beginPath(); g.moveTo(...P(0.5, 0)); g.lineTo(...P(0.5, 1)); g.stroke();
  // a pencil sketch on the right page: a round body, two eyes and a wheel (Moovi as a doodle)
  g.save(); const cxy = P(0.74, 0.55); g.translate(...cxy); g.transform(1, -0.04, 0.12, 0.42, 0, 0);
  g.strokeStyle = 'rgba(50,44,40,0.75)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, 40, 52, 48, 0, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,36,34,0.8)'; g.beginPath(); g.ellipse(-16, 36, 7, 10, 0, 0, 7); g.ellipse(16, 36, 7, 10, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(0, -46, 26, 11, 0, 0, 7); g.stroke();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(0, -46); g.lineTo(Math.cos(a) * 34, -46 + Math.sin(a) * 14); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * 34, -46 + Math.sin(a) * 14, 3.5, 0, 7); g.stroke(); }
  g.restore();
  // pen
  g.save(); g.translate(...P(0.2, 0.62)); g.rotate(-0.42);
  g.fillStyle = 'rgba(20,10,5,0.35)'; g.filter = 'blur(3px)'; g.fillRect(4, 8, 230, 10); g.filter = 'none';
  const pn = g.createLinearGradient(0, -6, 0, 6); pn.addColorStop(0, '#5C7FA8'); pn.addColorStop(0.4, '#2D4A70'); pn.addColorStop(1, '#14243A');
  g.fillStyle = pn; g.beginPath(); g.roundRect(0, -6, 210, 12, 6); g.fill(); g.fillStyle = '#D8D2C4'; g.beginPath(); g.moveTo(210, -5); g.lineTo(236, 0); g.lineTo(210, 5); g.fill();
  g.fillStyle = '#C9B37A'; g.fillRect(30, -7, 6, 14); g.restore();
  // base shadows of the standing objects
  const sh = (x, y, rx, ry, a) => { const rg = g.createRadialGradient(x, y, 0, x, y, rx); rg.addColorStop(0, `rgba(25,12,5,${a})`); rg.addColorStop(1, 'rgba(25,12,5,0)'); g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = rg; g.fillRect(x - rx, y - rx, rx * 2, rx * 2); g.restore(); };
  sh(345, 660, 150, 26, 0.55); sh(1588, 652, 80, 14, 0.5); sh(1700, 948, 240, 52, 0.5); sh(1345, 902, 120, 30, 0.35);
  g.restore();
  // depth of field: soften the far band and the near band (focus at Moovi's row)
  const [bc, bg] = C(table.width, table.height); bg.filter = 'blur(3.2px)'; bg.drawImage(table, 0, 0); bg.filter = 'none';
  const [mc, mg] = C(table.width, table.height); mg.drawImage(bc, 0, 0); mg.globalCompositeOperation = 'destination-in';
  const dm = mg.createLinearGradient(0, 0, 0, table.height);
  const yk = (y) => clamp((y - TB.y0) / table.height);
  dm.addColorStop(0, 'rgba(0,0,0,1)'); dm.addColorStop(yk(700), 'rgba(0,0,0,0.6)'); dm.addColorStop(yk(790), 'rgba(0,0,0,0)'); dm.addColorStop(yk(860), 'rgba(0,0,0,0)'); dm.addColorStop(yk(1010), 'rgba(0,0,0,1)'); dm.addColorStop(1, 'rgba(0,0,0,1)');
  mg.fillStyle = dm; mg.fillRect(0, 0, table.width, table.height);
  g.drawImage(mc, 0, 0);
  return table;
}

// ---------------- objects ----------------
// fern in a terracotta pot (base at 0,0 of the returned canvas's anchor)
export function bakeFern() {
  const [c, g] = C(460, 520), bx = 230, by = 500, r = rng(5);
  // pot
  const pg = g.createLinearGradient(bx - 80, 0, bx + 80, 0); pg.addColorStop(0, '#7A3E24'); pg.addColorStop(0.35, '#C8704A'); pg.addColorStop(0.7, '#A85A38'); pg.addColorStop(1, '#5A2C18');
  g.fillStyle = pg; g.beginPath(); g.moveTo(bx - 82, by - 150); g.lineTo(bx + 82, by - 150); g.lineTo(bx + 62, by - 4); g.quadraticCurveTo(bx, by + 6, bx - 62, by - 4); g.closePath(); g.fill();
  g.fillStyle = '#B86444'; g.fillRect(bx - 90, by - 168, 180, 26); g.fillStyle = 'rgba(255,210,170,0.4)'; g.fillRect(bx - 90, by - 168, 180, 3);
  g.fillStyle = '#3A2418'; g.beginPath(); g.ellipse(bx, by - 166, 84, 12, 0, 0, 7); g.fill();
  // fronds
  for (let f = 0; f < 15; f++) {
    const a = -Math.PI / 2 + (f / 14 - 0.5) * 2.6 + (r() - 0.5) * 0.2, len = 210 + r() * 110, bend = (a + Math.PI / 2) * 0.9;
    const x0 = bx + (r() - 0.5) * 40, y0 = by - 166;
    const pt = (s) => { const aa = a + bend * s * s; return [x0 + Math.cos(a) * len * s + Math.sin(bend) * len * 0.35 * s * s, y0 + Math.sin(a) * len * s + len * 0.55 * s * s * s]; };
    g.strokeStyle = '#3E5A26'; g.lineWidth = 2.2; g.beginPath(); for (let s = 0; s <= 1.001; s += 0.05) { const [x, y] = pt(s); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (let s = 0.12; s < 0.98; s += 0.045) {
      const [x, y] = pt(s), [x2, y2] = pt(s + 0.01), ang = Math.atan2(y2 - y, x2 - x), ll = 30 * (1 - s * 0.8) + 6;
      for (const sd of [-1, 1]) {
        g.save(); g.translate(x, y); g.rotate(ang + sd * 1.05);
        const lg = g.createLinearGradient(0, 0, ll, 0); lg.addColorStop(0, '#4E7A2E'); lg.addColorStop(1, f % 3 ? '#8DBA4E' : '#A6C960');
        g.fillStyle = lg; g.beginPath(); g.ellipse(ll / 2, 0, ll / 2, ll * 0.18, 0, 0, 7); g.fill(); g.restore();
      }
    }
  }
  const [c2, g2] = C(460, 520); g2.filter = 'blur(1.8px)'; g2.drawImage(c, 0, 0); return { c: c2, ax: bx, ay: by };
}
// latte cup + saucer
export function bakeCup() {
  const [c, g] = C(420, 300), cx = 210, base = 262;
  // saucer
  const sg = g.createRadialGradient(cx - 40, base - 40, 10, cx, base - 20, 200); sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(0.7, '#E9E4DC'); sg.addColorStop(1, '#B9B0A4');
  g.fillStyle = '#9A8F84'; g.beginPath(); g.ellipse(cx, base - 18, 196, 44, 0, 0, 7); g.fill();
  g.fillStyle = sg; g.beginPath(); g.ellipse(cx, base - 24, 192, 40, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(120,100,80,0.25)'; g.beginPath(); g.ellipse(cx, base - 26, 120, 22, 0, 0, 7); g.fill();
  // cup body
  const bw = 112, top = base - 170;
  const cg = g.createLinearGradient(cx - bw, 0, cx + bw, 0); cg.addColorStop(0, '#C9C1B6'); cg.addColorStop(0.25, '#FFFFFF'); cg.addColorStop(0.6, '#EFEAE3'); cg.addColorStop(1, '#9C9286');
  g.fillStyle = cg; g.beginPath(); g.moveTo(cx - bw, top); g.bezierCurveTo(cx - bw, top + 120, cx - 80, base - 30, cx, base - 30); g.bezierCurveTo(cx + 80, base - 30, cx + bw, top + 120, cx + bw, top); g.closePath(); g.fill();
  // handle
  g.strokeStyle = '#D8D0C6'; g.lineWidth = 16; g.beginPath(); g.ellipse(cx + bw + 14, top + 54, 30, 36, 0, -1.6, 1.7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx + bw + 12, top + 50, 30, 34, 0, -1.4, 0.4); g.stroke();
  // rim + latte with a rosetta
  g.fillStyle = '#F6F2EC'; g.beginPath(); g.ellipse(cx, top, bw, 30, 0, 0, 7); g.fill();
  const lg = g.createRadialGradient(cx, top + 2, 4, cx, top + 2, 104); lg.addColorStop(0, '#E9D3B4'); lg.addColorStop(0.55, '#B88152'); lg.addColorStop(1, '#6E3E1E');
  g.fillStyle = lg; g.beginPath(); g.ellipse(cx, top + 3, bw - 9, 24, 0, 0, 7); g.fill();
  g.save(); g.beginPath(); g.ellipse(cx, top + 3, bw - 10, 23, 0, 0, 7); g.clip(); g.translate(cx, top + 3); g.scale(1, 0.24);
  g.fillStyle = '#F4E8D6';
  for (let k = 0; k < 7; k++) { const yy = 60 - k * 20, ww = 62 - k * 7; g.beginPath(); g.ellipse(0, yy, ww, 14, 0, 0, 7); g.fill(); g.fillStyle = k % 2 ? '#F4E8D6' : '#EAD9BE'; }
  g.fillStyle = '#F7EDDD'; g.beginPath(); g.ellipse(0, -84, 28, 22, 0, 0, 7); g.fill();
  g.strokeStyle = '#C49668'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -100); g.lineTo(0, 90); g.stroke();
  g.restore();
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(cx - bw + 22, top + 52, 6, 40, -0.05, 0, 7); g.fill();
  const [c2, g2] = C(420, 300); g2.filter = 'blur(1.3px)'; g2.drawImage(c, 0, 0); return { c: c2, ax: cx, ay: base };
}
// candle in an amber glass (flame drawn live)
export function bakeCandle() {
  const [c, g] = C(140, 140), cx = 70, base = 130;
  const gg = g.createLinearGradient(cx - 40, 0, cx + 40, 0); gg.addColorStop(0, 'rgba(150,70,20,0.85)'); gg.addColorStop(0.3, 'rgba(255,170,80,0.75)'); gg.addColorStop(0.7, 'rgba(220,120,50,0.8)'); gg.addColorStop(1, 'rgba(110,50,15,0.9)');
  g.fillStyle = gg; g.beginPath(); g.moveTo(cx - 38, base - 90); g.lineTo(cx + 38, base - 90); g.lineTo(cx + 38, base - 6); g.quadraticCurveTo(cx, base + 4, cx - 38, base - 6); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,236,200,0.9)'; g.beginPath(); g.ellipse(cx, base - 40, 30, 7, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,230,190,0.8)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, base - 90, 38, 8, 0, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,240,210,0.6)'; g.fillRect(cx - 30, base - 84, 5, 70);
  const [c2, g2] = C(140, 140); g2.filter = 'blur(2px)'; g2.drawImage(c, 0, 0); return { c: c2, ax: cx, ay: base };
}
