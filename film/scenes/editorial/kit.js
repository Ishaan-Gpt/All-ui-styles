// editorial kit: baked photographs (the cover sweep, four strip photos), drawn icons, copy, text layout.
import { clamp, lerp, rng, fbm, noise2, FONT } from '../../core.js';

export const C = {
  paper: '#F4F0E8', ink: '#1A1714', grey: '#6E675E', grey2: '#A39C92', spot: '#B8402A', mast: '#C23B22',
  hair: 'rgba(26,23,20,0.28)',
};
export const PHOTO = { x: 610, y: 96, w: 700, h: 822 };

export const COPY = {
  kicker: 'PORTRAITS  —  COVER STORY',
  head: [['The quiet', false], ['wheel that', false], ['turns.', true]],
  stand: 'He says almost nothing, and still the whole studio leans in. A winter afternoon with the season’s softest star.',
  credits: [['WORDS', 'Ilsa Varo'], ['PHOTOGRAPHS', 'Teo Brand'], ['STYLING', 'Nimo Bay']],
  body: 'When the lights come up on the paper sweep, Moovi does not move. He waits, round and patient, while the halo above him clicks forward one spoke at a time, as if counting the room. Teo lifts the camera and the whole studio goes quiet.',
  body2: 'Nobody tells him where to stand. He finds the light on his own, and he keeps it.',
  quote: ['I only turn when the', 'music asks me to.'],
  strip: [['Fig. 2', 'Ice study'], ['Fig. 3', 'The sweep, lit'], ['Fig. 4', 'Kelo lake, dusk'], ['Fig. 5', 'Softbox grid']],
};

// greedy wrap with measureText; returns lines
export function wrap(g, text, width, firstIndent = 0, indentLines = 0) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) {
    const tryS = cur ? cur + ' ' + w : w, ind = lines.length < indentLines ? firstIndent : 0;
    if (g.measureText(tryS).width > width - ind && cur) { lines.push(cur); cur = w; } else cur = tryS;
  }
  if (cur) lines.push(cur);
  return lines;
}

function grainOn(g, w, h, amt, seed) {
  const im = g.getImageData(0, 0, w, h), d = im.data, r = rng(seed);
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(im, 0, 0);
}

// the seamless sweep the cover is shot on (oversized for parallax): 860 x 1000, photo origin at (80, 90)
export function bakeSweep() {
  const w = 860, h = 1000, c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  const floorY = 90 + 610;
  let gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#6F879C'); gr.addColorStop(0.45, '#93A9BC'); gr.addColorStop(floorY / h, '#AFC0CE'); gr.addColorStop(1, '#C9D5DF');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // the background light: a soft pool behind the subject
  gr = g.createRadialGradient(430, 560, 20, 430, 560, 420); gr.addColorStop(0, 'rgba(226,234,240,0.55)'); gr.addColorStop(1, 'rgba(226,234,240,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // key falloff: brighter left, darker right edge
  gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,30,45,0.22)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // the sweep's curve: a soft horizon band where wall bends into floor
  gr = g.createLinearGradient(0, floorY - 90, 0, floorY + 60); gr.addColorStop(0, 'rgba(30,45,60,0)'); gr.addColorStop(0.6, 'rgba(30,45,60,0.06)'); gr.addColorStop(1, 'rgba(255,255,255,0.05)');
  g.fillStyle = gr; g.fillRect(0, floorY - 90, w, 150);
  // paper texture: mottling + creases of a used roll
  const mw = 215, mh = 250, mc = new OffscreenCanvas(mw, mh), mg = mc.getContext('2d'), mi = mg.createImageData(mw, mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const v = 128 + fbm(x * 0.04, y * 0.04, 5, 4) * 70, i = (y * mw + x) * 4; mi.data[i] = mi.data[i + 1] = mi.data[i + 2] = v; mi.data[i + 3] = 255; }
  mg.putImageData(mi, 0, 0);
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.14; g.drawImage(mc, 0, 0, w, h); g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 3; g.filter = 'blur(3px)';
  for (const [x0, x1] of [[180, 210], [640, 600]]) { g.beginPath(); g.moveTo(x0, 0); g.bezierCurveTo(x0 + 10, 300, x1 - 10, 500, x1, floorY); g.stroke(); }
  // a light stand out of focus at the right edge, with its clamp
  g.filter = 'blur(7px)'; g.fillStyle = 'rgba(28,32,38,0.85)'; g.fillRect(762, 0, 14, h); g.fillRect(744, 300, 50, 30);
  g.filter = 'none';
  grainOn(g, w, h, 9, 11);
  return c;
}

// four little photographs for the strip (2x, 296 x 208)
export function bakeThumbs() {
  const out = [], w = 296, h = 208;
  const mk = () => { const c = new OffscreenCanvas(w, h); return [c, c.getContext('2d')]; };
  { // ice macro: crystalline facets in cold light
    const [c, g] = mk(); let gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#16304A'); gr.addColorStop(0.5, '#5E8DB4'); gr.addColorStop(1, '#D8EAF6');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(3);
    for (let i = 0; i < 46; i++) {
      const x = r() * w, y = r() * h, s = 18 + r() * 60, a = r() * 6.28; g.beginPath();
      for (let k = 0; k < 5; k++) { const aa = a + k * 1.257 + r() * 0.4, rr = s * (0.5 + r() * 0.6); g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); }
      g.closePath(); g.fillStyle = `rgba(${200 + r() * 55 | 0},${225 + r() * 30 | 0},255,${0.05 + r() * 0.14})`; g.fill();
      g.strokeStyle = `rgba(255,255,255,${0.15 + r() * 0.35})`; g.lineWidth = 1 + r(); g.stroke();
    }
    g.filter = 'blur(6px)'; for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 8, 0, 6.28); g.fill(); } g.filter = 'none';
    grainOn(g, w, h, 14, 4); out.push(c);
  }
  { // the sweep, lit: an empty studio
    const [c, g] = mk(); g.fillStyle = '#26292E'; g.fillRect(0, 0, w, h);
    let gr = g.createLinearGradient(0, 40, 0, h); gr.addColorStop(0, '#8C9BA8'); gr.addColorStop(0.55, '#B9C6D1'); gr.addColorStop(1, '#D8E0E6');
    g.fillStyle = gr; g.beginPath(); g.moveTo(70, 30); g.lineTo(240, 30); g.lineTo(250, 150); g.quadraticCurveTo(250, 190, 290, 208); g.lineTo(10, 208); g.quadraticCurveTo(60, 190, 60, 150); g.closePath(); g.fill();
    g.filter = 'blur(4px)'; g.fillStyle = '#F6F8FA'; g.fillRect(8, 22, 44, 70); g.filter = 'none';
    g.fillStyle = '#121416'; g.fillRect(28, 92, 3, 116); g.fillRect(262, 60, 3, 148); g.fillRect(246, 52, 34, 16);
    gr = g.createRadialGradient(150, 130, 5, 150, 130, 110); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    grainOn(g, w, h, 16, 5); out.push(c);
  }
  { // Kelo lake at dusk: frozen, low sun
    const [c, g] = mk(); let gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, '#2B3260'); gr.addColorStop(0.6, '#C9708A'); gr.addColorStop(1, '#F7C39A');
    g.fillStyle = gr; g.fillRect(0, 0, w, 120);
    g.fillStyle = '#FFE6C2'; g.beginPath(); g.arc(196, 110, 13, 0, 6.28); g.fill();
    g.fillStyle = '#3A2F4A'; g.beginPath(); g.moveTo(0, 120);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, 104 + noise2(x * 0.02, 1, 7) * 12 + (x < 120 ? -10 : 0)); g.lineTo(w, 122); g.closePath(); g.fill();
    gr = g.createLinearGradient(0, 120, 0, h); gr.addColorStop(0, '#E7B49C'); gr.addColorStop(1, '#5D6E92'); g.fillStyle = gr; g.fillRect(0, 120, w, h - 120);
    g.fillStyle = 'rgba(255,236,210,0.6)'; for (let y = 124; y < h; y += 5) g.fillRect(196 - 30 + (y % 3) * 4, y, 60 - (y - 124) * 0.3, 1.5);
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1; const r = rng(9);
    for (let i = 0; i < 10; i++) { g.beginPath(); let x = r() * w, y = 130 + r() * 70; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.3) * 40; y += (r() - 0.5) * 10; g.lineTo(x, y); } g.stroke(); }
    grainOn(g, w, h, 14, 6); out.push(c);
  }
  { // softbox grid detail
    const [c, g] = mk(); g.fillStyle = '#17191C'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(150, 104); g.rotate(-0.12);
    let gr = g.createRadialGradient(0, 0, 10, 0, 0, 140); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#C9D3DC'); g.fillStyle = gr; g.fillRect(-120, -78, 240, 156);
    g.strokeStyle = 'rgba(20,22,26,0.55)'; g.lineWidth = 2;
    for (let x = -120; x <= 120; x += 15) { g.beginPath(); g.moveTo(x, -78); g.lineTo(x, 78); g.stroke(); }
    for (let y = -78; y <= 78; y += 15) { g.beginPath(); g.moveTo(-120, y); g.lineTo(120, y); g.stroke(); }
    g.strokeStyle = '#0B0C0E'; g.lineWidth = 10; g.strokeRect(-124, -82, 248, 164); g.restore();
    grainOn(g, w, h, 14, 7); out.push(c);
  }
  return out;
}

// icons: one 1.6 px stroke family on a 20 px grid
export function icon(g, kind, x, y, col) {
  g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.6; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  if (kind === 'search') { g.arc(-2, -2, 6.5, 0, 6.283); g.moveTo(3, 3); g.lineTo(8, 8); }
  else if (kind === 'mark') { g.moveTo(-6, -9); g.lineTo(6, -9); g.lineTo(6, 9); g.lineTo(0, 4); g.lineTo(-6, 9); g.closePath(); }
  else if (kind === 'menu') { g.moveTo(-9, -5); g.lineTo(9, -5); g.moveTo(-9, 1); g.lineTo(9, 1); g.moveTo(-9, 7); g.lineTo(3, 7); }
  else if (kind === 'share') { g.arc(-5, 0, 2.5, 0, 6.283); g.moveTo(8.5, -6); g.arc(6, -6, 2.5, 0, 6.283); g.moveTo(8.5, 6); g.arc(6, 6, 2.5, 0, 6.283); g.moveTo(-3, -1); g.lineTo(4, -5); g.moveTo(-3, 1); g.lineTo(4, 5); }
  else if (kind === 'arrowR') { g.moveTo(-6, 0); g.lineTo(6, 0); g.moveTo(2, -4); g.lineTo(6, 0); g.lineTo(2, 4); }
  else if (kind === 'arrowL') { g.moveTo(6, 0); g.lineTo(-6, 0); g.moveTo(-2, -4); g.lineTo(-6, 0); g.lineTo(-2, 4); }
  g.stroke();
  if (kind === 'play') { g.beginPath(); g.moveTo(-3, -5); g.lineTo(5, 0); g.lineTo(-3, 5); g.closePath(); g.fill(); }
  g.restore();
}
