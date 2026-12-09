// 16 / 100 Terminal TUI, t 46.5 -> 49.5 (valid from 45.9 for fui's iris, Moovi at ANCHOR). Canvas 2D.
// A tuned tiling terminal workspace (cpu braille graph, cores, mem, procs, log, jobs, shell, tab bar, status line) in
// one dark scheme; Moovi is a live 15 fps ASCII render in the focused pane. The shell drives the shot: `moovi wave
// --hi` is typed, Enter lands on the 47.5 beat, he waves, the log records the gesture; then `play kelo` boots the
// next style. The camera pulls back to show the monitor on a desk (bezel, screen light on the wall, a backlit
// keyboard out of focus in front) and pushes back to ANCHOR.
//
// Five ideas (hero): 1 green text on black / 2 a system monitor / 3 Moovi typed by a cursor / 4 a full tiling TUI
// workspace with Moovi as a live pane (BUILT) / 5 ...and the shell drives him and boots the next style (BUILT).
// Moovi's action: 1 waves / 2 is typed in / 3 compiles / 4 a 15 fps ASCII render with a halo spinner (BUILT) /
// 5 `moovi wave --hi` makes him wave, logged line by line (BUILT).
// Transition out [48.9, 49.5) into 17 pixelui: 1 clear screen / 2 CRT power-off / 3 scroll up / 4 (BUILT) the
// terminal PRINTS the next frame row by row as output: each fresh text row first appears as coloured character
// cells, then resolves; a block cursor races the print head / 5 type the frame char by char.
import { W, H, TL, NEXT, clamp, lerp, inv, smooth, E, bez, kf, noise1, rand, grain, layer } from '../core.js';
import { CW, CH, P, bakeStatic, liveLeft, liveRight, liveShell, asciiMoovi, ENTER1, ENTER2 } from './terminal/tui.js';

const T0 = TL.terminal[0], T1 = TL.terminal[1], TX = T1 - 0.6, NX = NEXT.terminal; // 46.5, 49.5, 48.9, 'pixelui'
const PR0 = 48.92, PRD = 0.0075, ROWS = 60; // print start, seconds per row
let B = null;

function cam(t) {
  const z = kf(t, [[46.5, 1], [47.62, 0.8, bez(0.5, 0, 0.3, 1)], [48.86, 1, bez(0.55, 0, 0.35, 1)], [49.5, 1.012, E.linear]]);
  const fx = 960 + kf(t, [[46.5, 0], [47.62, -30, bez(0.5, 0, 0.3, 1)], [48.86, 0, bez(0.55, 0, 0.35, 1)]]);
  const fy = 590 + kf(t, [[46.5, 0], [47.62, 70, bez(0.5, 0, 0.3, 1)], [48.86, 0, bez(0.55, 0, 0.35, 1)]]);
  const r = kf(t, [[46.5, 0], [47.62, 0.006], [48.86, 0]]);
  return { z, fx, fy, r };
}
function plane(g, cm, k) {
  const s = 1 + (cm.z - 1) * k, ax = 960 + (cm.fx - 960) * k, ay = 590 + (cm.fy - 590) * k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.translate(960, 590); g.rotate(cm.r * k); g.scale(s, s); g.translate(-ax, -ay);
}

async function setup() {
  const stat = bakeStatic();
  // the room around the monitor (world coords, margin 420 x 360)
  const MX = 420, MY = 360, room = new OffscreenCanvas(W + 2 * MX, H + 2 * MY), rg = room.getContext('2d');
  let gr = rg.createLinearGradient(0, 0, 0, room.height); gr.addColorStop(0, '#07090D'); gr.addColorStop(0.7, '#0A0E14'); gr.addColorStop(1, '#05070A');
  rg.fillStyle = gr; rg.fillRect(0, 0, room.width, room.height);
  // screen light on the wall (cool, from the panel)
  gr = rg.createRadialGradient(MX + 960, MY + 540, 300, MX + 960, MY + 540, 1500); gr.addColorStop(0, 'rgba(90,150,200,0.22)'); gr.addColorStop(1, 'rgba(90,150,200,0)');
  rg.fillStyle = gr; rg.fillRect(0, 0, room.width, room.height);
  // wall texture: fine plaster noise + a vertical panel seam
  const im = rg.getImageData(0, 0, room.width, room.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rand(i >> 2, 3) - 0.5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  rg.putImageData(im, 0, 0);
  rg.fillStyle = 'rgba(0,0,0,0.35)'; rg.fillRect(MX - 260, 0, 3, MY + 1180);
  // desk: a dark wood top lit by the screen from above
  const DY = MY + H + 96;
  gr = rg.createLinearGradient(0, DY, 0, room.height); gr.addColorStop(0, '#1A1F27'); gr.addColorStop(0.06, '#11151B'); gr.addColorStop(1, '#07090C');
  rg.fillStyle = gr; rg.fillRect(0, DY, room.width, room.height - DY);
  for (let i = 0; i < 40; i++) { rg.fillStyle = `rgba(255,255,255,${0.012 + rand(i, 4) * 0.015})`; rg.fillRect(0, DY + 8 + i * 7 + rand(i, 5) * 4, room.width, 1); }
  gr = rg.createRadialGradient(MX + 960, DY, 50, MX + 960, DY, 1300); gr.addColorStop(0, 'rgba(120,180,225,0.18)'); gr.addColorStop(1, 'rgba(120,180,225,0)');
  rg.fillStyle = gr; rg.fillRect(0, DY, room.width, room.height - DY);
  // monitor stand neck
  rg.fillStyle = '#15191F'; rg.fillRect(MX + 880, MY + H + 20, 160, 80); rg.fillStyle = 'rgba(255,255,255,0.06)'; rg.fillRect(MX + 880, MY + H + 20, 2, 80);
  rg.fillStyle = '#12161B'; rg.beginPath(); rg.ellipse(MX + 960, DY + 14, 260, 16, 0, 0, 7); rg.fill();
  // bezel (world coords, the screen is 0..W x 0..H)
  const bez = new OffscreenCanvas(W + 80, H + 80), bg = bez.getContext('2d');
  bg.fillStyle = '#16191E'; bg.beginPath(); bg.roundRect(0, 0, W + 80, H + 80, 22); bg.fill();
  gr = bg.createLinearGradient(0, 0, 0, H + 80); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.1, 'rgba(255,255,255,0.02)'); gr.addColorStop(1, 'rgba(0,0,0,0.3)');
  bg.fillStyle = gr; bg.fill();
  bg.strokeStyle = 'rgba(200,220,240,0.28)'; bg.lineWidth = 1.5; bg.beginPath(); bg.roundRect(1, 1, W + 78, H + 78, 22); bg.stroke();
  bg.fillStyle = '#05070A'; bg.fillRect(36, 36, W + 8, H + 8);
  bg.fillStyle = 'rgba(127,200,232,0.8)'; bg.beginPath(); bg.arc(W + 40 - 60, H + 60, 2.5, 0, 7); bg.fill(); // power led
  // keyboard (out of focus, backlit, in front): baked blurred
  const kb = new OffscreenCanvas(1500, 300), kg = kb.getContext('2d');
  kg.filter = 'blur(7px)';
  kg.fillStyle = '#0E1116'; kg.beginPath(); kg.roundRect(40, 40, 1420, 260, 24); kg.fill();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) {
    const x = 70 + c * 92 + r * 18, y = 64 + r * 58;
    kg.fillStyle = '#232A35'; kg.beginPath(); kg.roundRect(x, y, 82, 50, 8); kg.fill();
    kg.fillStyle = 'rgba(170,210,240,0.22)'; kg.fillRect(x + 6, y + 2, 70, 4);                 // top edge catching the screen
    kg.fillStyle = `rgba(127,200,232,${0.16 + rand(r * 20 + c, 6) * 0.1})`; kg.fillRect(x + 6, y + 44, 70, 3); // backlight bleed
    kg.fillStyle = 'rgba(200,225,245,0.3)'; kg.fillRect(x + 14, y + 16, 12, 3);                // legend
  }
  // screen glass: window reflection (soft diagonal band + mullion)
  const refl = new OffscreenCanvas(1400, 1400), fg = refl.getContext('2d');
  fg.filter = 'blur(30px)'; fg.translate(700, 700); fg.rotate(-0.5);
  const rgd = fg.createLinearGradient(-300, 0, 300, 0); rgd.addColorStop(0, 'rgba(200,225,255,0)'); rgd.addColorStop(0.5, 'rgba(200,225,255,0.07)'); rgd.addColorStop(1, 'rgba(200,225,255,0)');
  fg.fillStyle = rgd; fg.fillRect(-300, -700, 600, 1400); fg.fillStyle = 'rgba(0,0,0,0.05)'; fg.fillRect(-12, -700, 24, 1400);
  // dust on the glass
  const dust = new OffscreenCanvas(W, H), dg = dust.getContext('2d');
  for (let i = 0; i < 220; i++) { dg.fillStyle = `rgba(200,220,240,${0.04 + rand(i, 7) * 0.06})`; const r = 0.6 + rand(i, 8) * 1.4; dg.beginPath(); dg.arc(rand(i, 9) * W, rand(i, 10) * H, r, 0, 7); dg.fill(); }
  B = { stat, room, MX, MY, bez, kb, refl, dust };
}

const waveW = (t) => smooth(inv(ENTER1, ENTER1 + 0.12, t)) * (1 - smooth(inv(48.28, 48.42, t)));
function screen(t) {
  const [sc, S] = layer('term-S');
  S.drawImage(B.stat, 0, 0);
  liveLeft(S, t); liveRight(S, t); liveShell(S, t);
  // moovi pane live header
  S.font = '400 15px "JetBrains Mono"'; S.fillStyle = P.dim;
  const fr = Math.floor(t * 15);
  S.fillText(`frame ${String(fr % 10000).padStart(4, '0')}  halo ${Math.floor(t + 0.08) % 8 + 1}/8  ${t >= ENTER1 && t < 48.42 ? 'wave' : 'idle'}`, 61 * CW, 44 * CH + 13);
  S.fillStyle = P.mut; S.fillText('x 960  y 590  s 3.4', 131 * CW, 44 * CH + 13);
  asciiMoovi(S, t, 960, 590, 3.4, { wave: waveW(t) });
  // bloom of the bright text (half res, additive)
  const [bc, bg] = layer('term-bl', 480, 270); bg.clearRect(0, 0, 480, 270); bg.filter = 'blur(2px)'; bg.drawImage(sc, 0, 0, 480, 270); bg.filter = 'none';
  S.globalCompositeOperation = 'lighter'; S.globalAlpha = 0.32; S.drawImage(bc, 0, 0, W, H); S.globalAlpha = 1; S.globalCompositeOperation = 'source-over';
  return sc;
}

function render(ctx, t, api) {
  if (!B) return;
  const cm = cam(t), sc = screen(t);
  ctx.save();
  if (cm.z < 0.999) { plane(ctx, cm, 1); ctx.drawImage(B.room, -B.MX, -B.MY); plane(ctx, cm, 1); ctx.drawImage(B.bez, -40, -40); }
  plane(ctx, cm, 1); ctx.drawImage(sc, 0, 0);
  // glass: window reflection sliding against the camera, dust
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(B.refl, 900 - (cm.fx - 960) * 3 - 700 + (t - 46.5) * 40, -160);
  ctx.globalAlpha = 0.8; ctx.drawImage(B.dust, 0, 0); ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  // panel falloff at the screen edges
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (cm.z < 0.999) { plane(ctx, cm, 1.3); ctx.globalAlpha = smooth(clamp((1 - cm.z) / 0.12)); ctx.drawImage(B.kb, 700, 1120); ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); }
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  grain(ctx, t, 0.035, 16);
  if (t >= PR0) printNext(ctx, t, api);
  ctx.restore();
}

// ---------------- transition: the terminal prints the next frame, row by row ----------------
function printNext(ctx, t, api) {
  const n = (t - PR0) / PRD; if (n <= 0) return;
  const [nc, N] = layer('term-N'); N.clearRect(0, 0, W, H); api.renderScene(NX, N, t);
  const done = Math.min(ROWS, Math.floor(n));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (done >= ROWS && t > PR0 + ROWS * PRD + 0.06) { ctx.drawImage(nc, 0, 0); ctx.restore(); return; }
  // the quantised copy: one coloured cell per half text-cell (9 x 9 px)
  const [qc, Q] = layer('term-Q', 214, 120); Q.imageSmoothingEnabled = true; Q.clearRect(0, 0, 214, 120); Q.drawImage(nc, 0, 0, 214 * 9, 1080, 0, 0, 214, 120);
  ctx.imageSmoothingEnabled = false;
  for (let r = 0; r < Math.min(ROWS, Math.ceil(n)); r++) {
    const age = t - (PR0 + r * PRD), y = r * CH;
    if (age >= 0.075) ctx.drawImage(nc, 0, y, W, CH, 0, y, W, CH);
    else {
      ctx.drawImage(qc, 0, r * 2, 214, 2, 0, y, 214 * 9, CH);
      // fresh rows: a faint character-cell grid (the cells being printed)
      ctx.fillStyle = 'rgba(12,16,22,0.35)'; for (let x = 0; x < W; x += CW) ctx.fillRect(x, y, 1, CH);
    }
  }
  ctx.imageSmoothingEnabled = true;
  // the print head: a bright scan row + a block cursor racing along it
  if (n < ROWS) {
    const r = Math.floor(n), f = n - r, y = r * CH;
    ctx.fillStyle = 'rgba(127,200,232,0.16)'; ctx.fillRect(0, y, W, CH);
    ctx.fillStyle = P.ice; ctx.fillRect(Math.floor(f * COLSW / CW) * CW, y, CW, CH);
    ctx.fillStyle = 'rgba(127,200,232,0.5)'; ctx.fillRect(0, y + CH - 1, W, 1);
  }
  ctx.restore();
}
const COLSW = 1917;

export default { t0: T0, t1: T1, setup, render };
