// liquidglass/photo.js: the photo-like world under the glass, baked once. A dusk lagoon: layered ridges in haze, a low
// sun, cloud streaks lit from below, shore lights, a boat, water with the sky's reflection, the sun's glitter path.
// Returned as separate planes for parallax: sky (with far ridges) and water+shore.
import { rng, noise1, fbm, clamp, lerp } from '../../core.js';

export const PW = 2300, PH = 1300, HZ = 742;     // plane size, horizon y in plane px
const SUN = [1240, 690];

function ridge(g, y0, amp, f, seed, col, top) {
  g.beginPath(); g.moveTo(0, PH);
  for (let x = 0; x <= PW; x += 6) g.lineTo(x, y0 - amp * (0.55 + 0.45 * fbm(x * f, 0.5, seed, 4)) - (top ? top(x) : 0));
  g.lineTo(PW, PH); g.closePath(); g.fillStyle = col; g.fill();
}
export function bakePhoto() {
  const c = new OffscreenCanvas(PW, PH), g = c.getContext('2d'), R = rng(11);
  // sky
  const sk = g.createLinearGradient(0, 0, 0, HZ);
  sk.addColorStop(0, '#141A42'); sk.addColorStop(0.28, '#33306A'); sk.addColorStop(0.52, '#7A3F7E'); sk.addColorStop(0.72, '#D0607A'); sk.addColorStop(0.88, '#F69A6A'); sk.addColorStop(1, '#FFD1A0');
  g.fillStyle = sk; g.fillRect(0, 0, PW, HZ + 4);
  // sun glow
  let rg = g.createRadialGradient(SUN[0], SUN[1], 0, SUN[0], SUN[1], 900); rg.addColorStop(0, 'rgba(255,226,170,0.85)'); rg.addColorStop(0.25, 'rgba(255,160,110,0.35)'); rg.addColorStop(1, 'rgba(255,140,110,0)');
  g.globalCompositeOperation = 'lighter'; g.fillStyle = rg; g.fillRect(0, 0, PW, HZ); g.globalCompositeOperation = 'source-over';
  // cloud streaks: long soft bands, lit from below near the sun
  g.save(); g.filter = 'blur(6px)';
  for (let i = 0; i < 46; i++) {
    const y = lerp(90, 600, Math.pow(R(), 0.8)), x = R() * PW, w = 260 + R() * 760, h = 8 + R() * 26 * (1 - y / 900);
    const near = Math.exp(-((x - SUN[0]) ** 2) / (2 * 700 * 700)) * clamp((y - 150) / 450);
    const lit = `rgba(${255},${lerp(150, 205, near) | 0},${lerp(150, 160, near) | 0},${lerp(0.18, 0.55, near)})`;
    const dk = `rgba(${lerp(70, 110, y / 600) | 0},${lerp(50, 60, y / 600) | 0},${lerp(110, 120, y / 600) | 0},${0.35 + 0.2 * R()})`;
    g.fillStyle = dk; g.beginPath(); g.ellipse(x, y, w / 2, h, (R() - 0.5) * 0.04, 0, Math.PI * 2); g.fill();
    g.fillStyle = lit; g.beginPath(); g.ellipse(x + 10, y + h * 0.45, w / 2 * 0.9, h * 0.45, 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  // a few stars high up
  for (let i = 0; i < 90; i++) { const x = R() * PW, y = R() * 260, a = 0.25 + 0.6 * R() * (1 - y / 260); g.fillStyle = `rgba(255,240,230,${a})`; g.fillRect(x, y, 1.6, 1.6); }
  // sun disc
  rg = g.createRadialGradient(SUN[0], SUN[1], 0, SUN[0], SUN[1], 70); rg.addColorStop(0, '#FFF8E8'); rg.addColorStop(0.55, '#FFE6B8'); rg.addColorStop(1, 'rgba(255,214,160,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(SUN[0], SUN[1], 70, 0, Math.PI * 2); g.fill();
  // ridges, far to near, each in thinner haze
  ridge(g, HZ - 30, 120, 0.0018, 3, '#A9628A', (x) => 60 * Math.exp(-((x - 600) ** 2) / (2 * 260 * 260)) + 90 * Math.exp(-((x - 1900) ** 2) / (2 * 220 * 220)));
  g.fillStyle = 'rgba(255,170,140,0.25)'; g.fillRect(0, HZ - 200, PW, 200);
  ridge(g, HZ - 4, 80, 0.003, 7, '#6E4677', (x) => 70 * Math.exp(-((x - 300) ** 2) / (2 * 200 * 200)));
  g.fillStyle = 'rgba(255,150,130,0.16)'; g.fillRect(0, HZ - 140, PW, 140);
  ridge(g, HZ + 6, 46, 0.006, 9, '#3D2B55', (x) => 120 * Math.exp(-((x - 120) ** 2) / (2 * 260 * 260)) + 90 * Math.exp(-((x - 2200) ** 2) / (2 * 200 * 200)));
  // shore town lights
  for (let i = 0; i < 160; i++) { const x = R() * PW, y = HZ - 2 - R() * 14 * (1 + Math.exp(-((x - 120) ** 2) / 1e5) * 4); const a = 0.5 + R() * 0.5;
    g.fillStyle = `rgba(255,${200 + R() * 40 | 0},${120 + R() * 60 | 0},${a})`; g.fillRect(x, y, 2.2, 2.2); }
  // water: the sky flipped, darker, with horizontal ripple structure
  g.save(); g.translate(0, 2 * HZ + 6); g.scale(1, -1); g.globalAlpha = 0.9; g.drawImage(c, 0, HZ - 560, PW, 560, 0, HZ - 560, PW, 560); g.restore();
  const wd = g.createLinearGradient(0, HZ, 0, PH); wd.addColorStop(0, 'rgba(40,20,60,0.25)'); wd.addColorStop(0.4, 'rgba(25,18,52,0.55)'); wd.addColorStop(1, 'rgba(12,12,36,0.8)');
  g.fillStyle = wd; g.fillRect(0, HZ + 6, PW, PH - HZ);
  // ripples: soft, blurred wave bands (no hard scanlines), longer and fainter toward the horizon
  g.save(); g.filter = 'blur(2.5px)';
  for (let i = 0; i < 260; i++) {
    const v = Math.pow(R(), 1.5), y = HZ + 10 + v * (PH - HZ), w = lerp(80, 420, v) * (0.5 + R()), x = R() * PW, th = lerp(1.5, 5, v);
    g.fillStyle = R() < 0.5 ? `rgba(255,190,170,${0.04 + 0.06 * (1 - v)})` : `rgba(10,8,30,${0.07 + 0.1 * v})`;
    g.beginPath(); g.ellipse(x, y, w / 2, th, 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  // the sun's glitter path: soft glints that cluster into a column
  g.save(); g.filter = 'blur(1.2px)';
  for (let i = 0; i < 700; i++) {
    const v = Math.pow(R(), 1.3), y = HZ + 8 + v * (PH - HZ), spread = lerp(30, 260, v), x = SUN[0] + (R() + R() + R() - 1.5) * spread;
    const w = lerp(5, 26, v) * (0.4 + R()), a = (0.2 + 0.5 * R()) * (1 - 0.5 * v);
    g.fillStyle = `rgba(255,${210 + R() * 40 | 0},${150 + R() * 60 | 0},${a})`; g.beginPath(); g.ellipse(x, y, w / 2, lerp(0.8, 2, v), 0, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  // a small sailboat silhouette on the water, right of the sun
  g.save(); g.translate(1660, HZ + 40); g.fillStyle = '#1C1433';
  g.beginPath(); g.moveTo(-34, 0); g.lineTo(36, 0); g.lineTo(26, 9); g.lineTo(-26, 9); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -66); g.lineTo(26, -6); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-3, -4); g.lineTo(-3, -50); g.lineTo(-24, -6); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,190,140,0.35)'; g.fillRect(-30, 11, 60, 2); g.restore();
  // grain (film): breaks banding in the gradients
  const im = g.getImageData(0, 0, PW, PH), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(im, 0, 0);
  return c;
}
