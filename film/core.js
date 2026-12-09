// core.js: shared, pure helpers for "100 UI Styles with Moovi". Everything is a pure function of t (seconds).
// No Math.random, no Date, no timers. Seeded randomness only.
export const W = 1920, H = 1080, BPM = 120, BEAT = 0.5, BAR = 2.0;

// ---------- timeline (scene seconds) ----------
// Style i (1-based) spans [1.5 + 3(i-1), 1.5 + 3i). Film 1 = 01-50 (1.5-151.5), film 2 = 51-100 (151.5-301.5).
// Film time = scene time - 1.5 (film 1) or - 151.5 (film 2).
export const STYLES = [
  ['neobrutal', 'Neobrutalism'], ['skeuo', 'Skeuomorphism'], ['glass', 'Glassmorphism'], ['neumorph', 'Neumorphism'],
  ['liquidmetal', 'Liquid metal'], ['flat', 'Flat design'], ['clay', 'Claymorphism'], ['liquidglass', 'Liquid glass'],
  ['elevation', 'Paper and ink elevation'], ['swissgrid', 'Swiss grid UI'], ['rawweb', 'Raw HTML brutalism'], ['y2k', 'Y2K glossy gel'],
  ['vaporui', 'Vaporwave UI'], ['cyberhud', 'Cyberpunk HUD'], ['fui', 'Sci-fi FUI'], ['terminal', 'Terminal TUI'],
  ['pixelui', '8-bit game UI'], ['bevel90s', '90s bevelled desktop'], ['memphis', 'Memphis'], ['bauhausui', 'Bauhaus UI'],
  ['editorial', 'Editorial magazine'], ['minimal', 'Minimalism'], ['maximal', 'Maximalism'], ['isometric', 'Isometric UI'],
  ['soft3d', 'Soft 3D icons'], ['glow', 'Gradient glow orbs'], ['arui', 'AR overlay'], ['holo', 'Holographic iridescence'],
  ['spatial', 'Spatial glass panels'], ['ambient', 'Ambient voice orb'], ['chat', 'Conversational chat'], ['dense', 'Data-dense dashboard'],
  ['cards', 'Card stack'], ['masonry', 'Masonry wall'], ['split', 'Split screen'], ['scrolly', 'Scrollytelling'],
  ['parallax', 'Parallax depth'], ['micro', 'Micro-interactions'], ['toggles', 'Tactile switches and knobs'], ['wireframe', 'Lo-fi wireframe'],
  ['doodle', 'Hand-drawn doodle UI'], ['scrapbook', 'Scrapbook collage'], ['grain', 'Grain and noise'], ['duotone', 'Duotone'],
  ['acid', 'Acid graphics'], ['neonline', 'Neon outline'], ['mono', 'Monochrome'], ['antidesign', 'Anti-design'],
  ['typobrutal', 'Typographic brutalism'], ['icestudio', 'Icy studio glass'],
  ['aurora', 'Aurora mesh gradients'], ['darkoled', 'True-black OLED'], ['bento', 'Bento grid'], ['kinetictype', 'Kinetic typography'],
  ['dopamine', 'Dopamine colour'], ['pastel', 'Pastel soft UI'], ['biophilic', 'Biophilic organic UI'], ['luxury', 'Luxury dark and gold'],
  ['flatillu', 'Flat corporate illustration'], ['gamified', 'Gamified UI'], ['eink', 'E-ink paper display'], ['autocluster', 'Instrument cluster'],
  ['watchface', 'Smartwatch complications'], ['widgets', 'Widget home screen'], ['morphpill', 'Morphing status pill'], ['cmdpalette', 'Command palette'],
  ['nodeeditor', 'Node editor'], ['infinitecanvas', 'Infinite canvas'], ['spreadsheet', 'Spreadsheet grid'], ['mapui', 'Map UI'],
  ['cassette', 'Cassette deck'], ['rpghud', 'Fantasy RPG HUD'], ['holotable', 'Hologram table'], ['lowpolyweb', 'Low-poly 3D web'],
  ['shaderhero', 'WebGL fluid hero'], ['particles', 'Particle morph'], ['gooey', 'Gooey blob morph'], ['gianttype', 'Giant type hero'],
  ['lineart', 'Line-art UI'], ['dataviz', 'Data-viz as art'], ['acrylic', 'Acrylic reveal light'], ['web1', 'Web 1.0 homepage'],
  ['newsprint', 'Newspaper web'], ['denseportal', 'Dense portal'], ['superapp', 'Super-app tiles'], ['rtl', 'Arabic RTL calligraphic UI'],
  ['highcontrast', 'High-contrast mode'], ['monocode', 'Brutalist monospace'], ['stickers', 'Sticker and badge UI'], ['cutpaper', 'Cut-paper UI'],
  ['audioplug', 'Audio plug-in'], ['glasscockpit', 'Glass cockpit'], ['clinical', 'Clinical UI'], ['trading', 'Trading terminal'],
  ['onebitdesk', '1-bit 80s desktop'], ['lcd', 'LCD virtual pet'], ['genai', 'Generative-AI interface'], ['amber', 'Amber CRT'],
  ['tactilegloss', 'Tactile gloss'], ['finale', 'All 100'],
];
export const TL = {};
STYLES.forEach(([id], i) => { TL[id] = [1.5 + 3 * i, 1.5 + 3 * (i + 1)]; });
export const NAMES = Object.fromEntries(STYLES.map(([id, n]) => [id, n]));
export const NUM = Object.fromEntries(STYLES.map(([id], i) => [id, i + 1]));
export const NEXT = Object.fromEntries(STYLES.map(([id], i) => [id, STYLES[i + 1]?.[0] ?? null]));
export const DURATION = 301.5;
export const START = 1.5;
export const VIDEOS = [[1.5, 151.5], [151.5, 301.5]];

// ---------- maths ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const inv = (a, b, x) => clamp((x - a) / (b - a));          // 0..1 progress of x through [a,b]
export const smooth = (k) => k * k * (3 - 2 * k);
export const mixc = (c1, c2, k) => c1.map((v, i) => lerp(v, c2[i], k)); // rgb arrays
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const hex = (h) => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };

// cubic-bezier easing (After Effects style). Returns f(k) for k in 0..1.
export function bez(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t;
  const dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return (k) => {
    if (k <= 0) return 0; if (k >= 1) return 1;
    let t = k; for (let i = 0; i < 8; i++) { const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= (sx(t) - k) / d; }
    t = clamp(t); return sy(t);
  };
}
export const E = {
  ramp: bez(0.86, 0, 0.07, 1),     // speed ramp: slow, whip, slow
  hard: bez(0.95, 0, 0.05, 1),
  out: bez(0.16, 1, 0.3, 1),       // long soft settle
  in: bez(0.7, 0, 0.84, 0),
  inOut: bez(0.65, 0, 0.35, 1),
  outBack: bez(0.34, 1.32, 0.64, 1),
  linear: k => k,
};
export const tw = (t, t0, t1, a, b, e = E.inOut) => lerp(a, b, e(inv(t0, t1, t)));
// keyframes: kf(t, [[t0,v0],[t1,v1,ease],...]) ; ease on a key applies to the segment arriving at it.
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    if (t <= t1) { const [t0, v0] = keys[i - 1]; return lerp(v0, v1, (e || E.inOut)(inv(t0, t1, t))); }
  }
  return keys[keys.length - 1][1];
}
// closed-form damped spring step response: 0 -> 1, small overshoot.
export function spring(dt, freq = 2.2, damp = 0.55) {
  if (dt <= 0) return 0;
  const w = 2 * Math.PI * freq, z = damp, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + (z * w / wd) * Math.sin(wd * dt));
}
export const logScale = (s0, s1, k) => Math.exp(lerp(Math.log(s0), Math.log(s1), k));

// ---------- seeded randomness + noise ----------
export function hash(n) { n = (n | 0) ^ 0x9e3779b9; n = Math.imul(n ^ (n >>> 16), 0x85ebca6b); n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
export const rand = (i, seed = 0) => hash(i * 374761393 + seed * 668265263);
export const rnd = (i, seed, a, b) => lerp(a, b, rand(i, seed));
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = smooth(f); return lerp(rand(i, seed), rand(i + 1, seed), u) * 2 - 1; }
export function noise2(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = smooth(xf), v = smooth(yf);
  const r = (a, b) => hash(a * 374761393 + b * 668265263 + seed * 982451653);
  return lerp(lerp(r(xi, yi), r(xi + 1, yi), u), lerp(r(xi, yi + 1), r(xi + 1, yi + 1), u), v) * 2 - 1;
}
export const fbm = (x, y, seed = 0, oct = 4) => { let a = 0.5, s = 0; for (let o = 0; o < oct; o++) { s += a * noise2(x, y, seed + o * 17); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };
export const drift = (t, seed, amp = 6) => ({ x: noise1(t * 0.35, seed) * amp, y: noise1(t * 0.3, seed + 9) * amp * 0.7, r: noise1(t * 0.22, seed + 3) * 0.0025 });

// =====================================================================================
// MOOVI: the canonical character (from Edit Easy, apps/studio/src/site/lib/character: MooviRenderer + halo).
// A round icy jelly creature: a soft body, two tall ink eyes with highlights, pseudopod arms ending in ball hands,
// two drop feet, and his halo, a jelly wheel (ring + 8 spokes with a ball on every tip) floating above, tipped
// toward you, that turns in STEPS (one spoke at a time, with a jelly overshoot), never a constant spin.
// 2D units: origin = body centre, y DOWN, 60 units = the body's x radius (the 3D shader's 1.0).
// =====================================================================================
export const MOOVI = {
  // identity: icy white body, ice-blue subsurface, ink eyes. Keep these (or the style's translation) recognisable.
  color: { ice: '#CFE6F7', iceWhite: '#F7FAFD', milk: '#FBFCFF', ink: '#0E1A2B', iris: '#294D8F', deep: '#8EBEE3' },
  body: { rx: 60, ry: 56 },                       // ellipse at (0,0)
  feet: [[-22, 52, 10], [24, 51, 10]],            // drop feet (x, y, r), smooth-unioned under the body
  shoulders: [[-48, 6], [48, 3]],
  arm: 7.2, hand: 10,                             // pseudopod tube radius, ball-hand radius
  eyes: [[-18, -1], [18, -1]], eyeR: [10, 12.4],  // tall ellipses (rx, ry), as they read through the jelly; highlight upper-right, glint lower-left
  halo: { y: -89, R: 24, T: 4.4, tilt: 0.75, K: 40.8, knob: 7.4, spoke: 3.4, hub: 7.7, roll: -0.10 }, // tilt = ry/rx of the ring
};
// Anchor pose used at EVERY style boundary (screen px): front-on, body centre at (960, 590), 3.4 px per unit.
// Body spans x 756..1164, y 400..780; feet reach y ~801; halo knobs top ~y 158; arms out to x ~705..1215.
export const ANCHOR = { x: 960, y: 590, s: 3.4 };

// hand positions (units) per pose; blend with mooviPose(). 'idle' = resting "hi" arm (his default).
export const POSES = {
  idle: { L: [-74, 12], R: [65, -24] },
  wave: { L: [-74, 12], R: [70, -43] },        // + a 9 Hz wiggle added in mooviPose
  point: { L: [-74, 12], R: [87, -13] },
  frame: { L: [-26, -14], R: [26, -2] },         // director's frame in front of his eyes
  cheer: { L: [-60, -52], R: [60, -52] },
  down: { L: [-70, 20], R: [70, 20] },
  hug: { L: [-40, 26], R: [40, 26] },
};
// mooviPose(t, weights): weights {wave:0..1, point, frame, cheer, down, hug}. Returns hand positions (units).
export function mooviPose(t, w = {}) {
  let L = [...POSES.idle.L], R = [...POSES.idle.R];
  R[1] += -2.4 * Math.sin(t * 2);
  for (const k of ['point', 'frame', 'cheer', 'down', 'hug', 'wave']) {
    const a = w[k] || 0; if (a <= 0) continue;
    const P = POSES[k];
    let pl = P.L, pr = P.R;
    if (k === 'wave') pr = [P.R[0] + 6 * Math.sin(t * 9), P.R[1] - 6 * Math.sin(t * 9 + 1)];
    if (k === 'cheer') { pl = [P.L[0], P.L[1] - 5 * Math.sin(t * 8)]; pr = [P.R[0], P.R[1] - 5 * Math.sin(t * 8 + 1)]; }
    L = [lerp(L[0], pl[0], a), lerp(L[1], pl[1], a)]; R = [lerp(R[0], pr[0], a), lerp(R[1], pr[1], a)];
  }
  return { L, R };
}
// the halo's stepped turn, pure of t: `rate` steps per second (1 at rest). Each step = 1/8 turn with a back-ease.
export function haloAngle(t, rate = 1, phase = 0) {
  const x = t * rate + phase, n = Math.floor(x), f = x - n;
  const move = Math.min(0.42, 0.8 / Math.max(rate, 1e-3)) * rate, k = Math.min(1, f / Math.max(move, 1e-3));
  const c = 1.9, e = 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
  return (n + e) * Math.PI / 4;
}
// Moovi's alive-ness, shared so every style breathes, bounces and blinks the same way (pure of t).
export function mooviLife(t, seed = 1) {
  const bounce = 0.5 + 0.5 * Math.sin(t * 2.4);
  let open = 1;                                         // blinks: 150 ms, every ~2.5-5.5 s
  for (let k = 0; k < 140; k++) {
    const bt = k * 2.9 + rnd(k, seed, -0.6, 0.9) + 0.8;
    const d = t - bt; if (d > -0.075 && d < 0.075) { open = Math.abs(d) / 0.075; break; }
    if (bt > t + 1) break;
  }
  const look = { x: noise1(t * 0.4, seed + 5) * 2.2, y: noise1(t * 0.33, seed + 6) * 1.4 }; // eye shift in units
  return {
    bounce, open, look,
    lift: -(-3.6 + 4.8 * bounce),                      // body y offset in units (negative = up)
    squash: 1 + 0.03 * Math.sin(t * 4.8),             // body y scale (x scale = 1/sqrt)
    halo: haloAngle(t, 1),                             // halo wheel angle (radians)
    haloBob: -(3 * Math.sin(t * 1.7) + 4.8 * bounce), // halo y offset in units
  };
}
// mooviGeom(t, o): the resolved 2D geometry for a frame: everything a style needs to rebuild him in its own medium.
// o: { life, pose: weights for mooviPose, halo: angle override, spin: halo rate }
export function mooviGeom(t, o = {}) {
  const L = o.life || mooviLife(t), M = MOOVI, P = mooviPose(t, o.pose || {});
  const sy = L.squash, sx = 1 / Math.sqrt(sy), by = L.lift;
  const body = { x: 0, y: by, rx: M.body.rx * sx, ry: M.body.ry * sy };
  const feet = M.feet.map(([x, y, r]) => ({ x, y, r }));
  const sh = M.shoulders.map(([x, y]) => ({ x: x * sx, y: y + by }));
  const hands = [P.L, P.R].map(([x, y]) => ({ x, y: y + by * 0.8, r: M.hand }));
  const arms = [0, 1].map(i => ({ a: sh[i], b: hands[i], r: M.arm }));
  const eyes = M.eyes.map(([x, y]) => ({ x: x + L.look.x, y: y + by + L.look.y, rx: M.eyeR[0], ry: M.eyeR[1] * Math.max(0.07, L.open) }));
  const ang = o.halo != null ? o.halo : (o.spin != null ? haloAngle(t, o.spin) : L.halo);
  const hc = { x: 0, y: M.halo.y + L.haloBob + by * 0.5 };
  const h = M.halo, spokes = [];
  for (let i = 0; i < 8; i++) {
    const a = ang + i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    // ring in the xz plane, tipped: screen = (x, z * tilt), rolled a little; z>0 is the front
    const rot = (x, y) => [x * Math.cos(h.roll) - y * Math.sin(h.roll), x * Math.sin(h.roll) + y * Math.cos(h.roll)];
    const [kx, ky] = rot(c * h.K, s * h.K * h.tilt);
    spokes.push({ x: hc.x + kx, y: hc.y + ky, front: s, angle: a });
  }
  return { body, feet, arms, hands, eyes, halo: { ...hc, R: h.R, T: h.T, tilt: h.tilt, roll: h.roll, angle: ang, spokes, knob: h.knob, spoke: h.spoke, hub: h.hub } };
}
// a clockwise (y-down) quad from a to b of half-width r, so nonzero fills union with arcs instead of cancelling
function capsule(p, a, b, r) {
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * r, ny = dx / l * r;
  const q = [[a.x - nx, a.y - ny], [b.x - nx, b.y - ny], [b.x + nx, b.y + ny], [a.x + nx, a.y + ny]];
  let area = 0; for (let i = 0; i < 4; i++) { const [x0, y0] = q[i], [x1, y1] = q[(i + 1) % 4]; area += x0 * y1 - x1 * y0; }
  if (area < 0) q.reverse();
  p.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) p.lineTo(q[i][0], q[i][1]); p.closePath();
}
// Path2D of his body silhouette (body + feet + arms + hands, nonzero union), in units. Halo separate: haloPath().
export function mooviPath(g) {
  const p = new Path2D();
  p.ellipse(g.body.x, g.body.y, g.body.rx, g.body.ry, 0, 0, Math.PI * 2);
  for (const f of g.feet) { p.moveTo(f.x + f.r, f.y); p.arc(f.x, f.y, f.r, 0, Math.PI * 2); }
  for (const a of g.arms) capsule(p, a.a, a.b, a.r);
  for (const h of g.hands) { p.moveTo(h.x + h.r, h.y); p.arc(h.x, h.y, h.r, 0, Math.PI * 2); }
  return p;
}
// halo: haloPath = spokes + knobs + hub (fill, nonzero); haloRing = the ring's centre line (stroke it, lineWidth 2*T)
export function haloPath(g) {
  const h = g.halo, p = new Path2D();
  for (const s of h.spokes) {
    capsule(p, h, s, h.spoke / 2);
    p.moveTo(s.x + h.knob, s.y); p.arc(s.x, s.y, h.knob, 0, Math.PI * 2);
  }
  p.moveTo(h.x + h.hub, h.y); p.arc(h.x, h.y, h.hub, 0, Math.PI * 2);
  return p;
}
export function haloRing(g) { const h = g.halo, p = new Path2D(); p.ellipse(h.x, h.y, h.R, h.R * h.tilt, h.roll, 0, Math.PI * 2); return p; }
// Point test in units (for pixel / grid / ASCII / dot styles): is (x,y) inside his body or halo?
export function mooviInside(g, x, y, { halo = true } = {}) {
  const b = g.body; if (((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2 <= 1) return 'body';
  for (const f of g.feet) if ((x - f.x) ** 2 + (y - f.y) ** 2 <= f.r * f.r) return 'body';
  for (const a of g.arms) {
    const dx = a.b.x - a.a.x, dy = a.b.y - a.a.y, k = clamp(((x - a.a.x) * dx + (y - a.a.y) * dy) / (dx * dx + dy * dy));
    if (Math.hypot(x - a.a.x - dx * k, y - a.a.y - dy * k) <= a.r) return 'body';
  }
  for (const h of g.hands) if ((x - h.x) ** 2 + (y - h.y) ** 2 <= h.r * h.r) return 'body';
  for (const e of g.eyes) if (((x - e.x) / e.rx) ** 2 + ((y - e.y) / e.ry) ** 2 <= 1) return 'eye';
  if (halo) {
    const h = g.halo, dx = x - h.x, dy = (y - h.y) / h.tilt, r = Math.hypot(dx, dy);
    if (Math.abs(r - h.R) <= h.T) return 'halo';
    for (const s of h.spokes) if ((x - s.x) ** 2 + (y - s.y) ** 2 <= h.knob * h.knob) return 'halo';
  }
  return null;
}

// drawMoovi: the reference 2D render (soft jelly, ice subsurface, ink eyes). A style must NOT just paste this:
// it is the canonical look to translate into the style's own material. Options:
//   life, pose, halo/spin (see mooviGeom), body: fill override (string or (ctx,g)=>style), rim, eyes: false to skip,
//   haloOn: false to skip the halo, shadow: contact shadow alpha (0 = none)
export function drawMoovi(ctx, x, y, s, o = {}) {
  const g = o.geom || mooviGeom(o.t ?? 0, o), C = MOOVI.color;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.shadow !== 0) {
    const sh = o.shadow ?? 0.25, gr = ctx.createRadialGradient(0, 64, 2, 0, 64, 70);
    gr.addColorStop(0, `rgba(40,70,110,${sh})`); gr.addColorStop(1, 'rgba(40,70,110,0)');
    ctx.save(); ctx.scale(1, 0.22); ctx.translate(0, 64 / 0.22 - 64); ctx.fillStyle = gr; ctx.fillRect(-80, -10, 160, 150); ctx.restore();
  }
  const body = mooviPath(g);
  let fill = o.body;
  if (!fill) {
    const gr = ctx.createRadialGradient(-14, -22, 6, 0, 0, 78);
    gr.addColorStop(0, C.milk); gr.addColorStop(0.55, C.iceWhite); gr.addColorStop(0.85, C.ice); gr.addColorStop(1, C.deep);
    fill = gr;
  } else if (typeof fill === 'function') fill = fill(ctx, g);
  if (o.rim !== false) { ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,170,215,0.6)'; ctx.stroke(body); } // outer edge only: the fill covers inner seams
  ctx.fillStyle = fill; ctx.fill(body);
  if (o.rim !== false) {
    ctx.save(); ctx.clip(body);
    const r = ctx.createRadialGradient(-18, -30, 4, -18, -30, 40); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = r; ctx.fillRect(-70, -70, 100, 90);
    ctx.restore();
  }
  if (o.eyes !== false) drawMooviEyes(ctx, g, o.eyeInk);
  if (o.haloOn !== false) {
    const hg = ctx.createLinearGradient(0, g.halo.y - 40, 0, g.halo.y + 30); hg.addColorStop(0, C.milk); hg.addColorStop(1, C.ice);
    ctx.save(); ctx.lineWidth = g.halo.T * 2 + 2.4; ctx.strokeStyle = 'rgba(120,170,215,0.6)'; ctx.stroke(haloRing(g)); ctx.lineWidth = 2.4; ctx.stroke(haloPath(g));
    ctx.fillStyle = o.haloFill || hg; ctx.fill(haloPath(g));
    ctx.lineWidth = g.halo.T * 2; ctx.strokeStyle = o.haloFill || hg; ctx.stroke(haloRing(g));
    ctx.restore();
  }
  ctx.restore();
  return g;
}
export function drawMooviEyes(ctx, g, ink = MOOVI.color.ink, iris = MOOVI.color.iris) {
  for (const e of g.eyes) {
    ctx.save(); ctx.translate(e.x, e.y);
    ctx.beginPath(); ctx.ellipse(0, 0, e.rx, e.ry, 0, 0, Math.PI * 2);
    const gr = ctx.createLinearGradient(0, -e.ry, 0, e.ry); gr.addColorStop(0, ink); gr.addColorStop(0.55, ink); gr.addColorStop(1, iris);
    ctx.fillStyle = gr; ctx.fill();
    if (e.ry > 2.5) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(e.rx * 0.3, -e.ry * 0.4, e.rx * 0.22, Math.min(e.rx * 0.22, e.ry * 0.25), 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(-e.rx * 0.28, e.ry * 0.34, e.rx * 0.09, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

// ---------- finishing layers ----------
const _grain = {};
export function grain(ctx, t, amount = 0.06, seed = 7) {
  const key = seed;
  if (!_grain[key]) {
    const c = new OffscreenCanvas(256, 256), g = c.getContext('2d'), im = g.createImageData(256, 256), r = rng(seed);
    for (let i = 0; i < im.data.length; i += 4) { const v = (r() * 255) | 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); _grain[key] = c;
  }
  const f = Math.floor(t * 24), ox = (rand(f, 3) * 256) | 0, oy = (rand(f, 4) * 256) | 0;
  ctx.save(); ctx.globalAlpha = amount; ctx.globalCompositeOperation = 'overlay';
  const pat = ctx.createPattern(_grain[key], 'repeat'); pat.setTransform(new DOMMatrix().translate(ox, oy));
  ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); ctx.restore();
}
export function vignette(ctx, amount = 0.35, color = '0,0,0') {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.0);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${amount})`);
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
export function camera(ctx, { z = 1, fx = W / 2, fy = H / 2, cx = W / 2, cy = H / 2, r = 0 } = {}) {
  ctx.translate(cx, cy); ctx.rotate(r); ctx.scale(z, z); ctx.translate(-fx, -fy);
}
const _layers = {};
export function layer(name, w = W, h = H) {
  let c = _layers[name];
  if (!c || c.width !== w || c.height !== h) { c = _layers[name] = new OffscreenCanvas(w, h); }
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  return [c, g];
}
// rounded rectangle path helper (UI work uses it constantly); r can be a number or [tl,tr,br,bl]
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// continuous-corner ("squircle") path: superellipse corners, the soft UI corner. n ~ 4-5.
export function squircle(ctx, x, y, w, h, r, n = 4.5) {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath();
  const corner = (cx, cy, a0) => { for (let i = 0; i <= 12; i++) { const a = a0 + (i / 12) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    ctx.lineTo(cx + Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * r, cy + Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * r); } };
  corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
  ctx.closePath();
}
export const FONT = {
  display: '"Anton"', grot: '"Bricolage Grotesque"', sans: '"Inter Tight"', wide: '"Archivo"',
  serif: '"Instrument Serif"', fraunces: '"Fraunces"', mono: '"JetBrains Mono"',
};
