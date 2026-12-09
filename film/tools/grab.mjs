// Grab frames from the live film page (deterministic seek, no MP4).
// node tools/grab.mjs --out frames/voxel --only voxel[,ink] 6 6.5 7 ...      -> one 1920x1080 jpg per time + sheet.jpg
// node tools/grab.mjs --out frames/x --range 6:28:0.5                         -> times from a range
// node tools/grab.mjs --sweep 0:120:0.25 [--slow 600] -> renders every t, reports mean/p95/max ms, exceptions + frames over --slow (no files)
// Options: --cols 4  --w 640 (sheet thumb width)  --port 4361
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'child_process';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2), opt = {}, times = [];
for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) opt[a[i].slice(2)] = a[++i]; else times.push(+a[i]); }
const rangeT = (r) => { const [s, e, st] = r.split(':').map(Number); const o = []; for (let t = s; t <= e + 1e-9; t += st) o.push(+t.toFixed(3)); return o; };
if (opt.range) times.push(...rangeT(opt.range));
const port = +(opt.port || 4361 + Math.floor(Math.random() * 500));
const srv = spawn(process.execPath, [path.join(DIR, 'tools/serve.cjs'), port], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 500));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  let q = 'grab=1'; if (opt.only) { const [o, ...rest] = opt.only.split(','); q += `&only=${o}`; if (rest.length) q += `&also=${rest.join(',')}`; }
  await page.goto(`http://localhost:${port}/film.html?${q}`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
  if (opt.sweep) {
    const ts = rangeT(opt.sweep), slow = +(opt.slow || 600); const res = await page.evaluate(({ ts, slow }) => { const out = [], ds = []; for (const t of ts) { const s = performance.now(); try { window.renderAt(t); } catch (e) { out.push({ t, err: e.message }); continue; } const d = performance.now() - s; ds.push(d); if (d > slow) out.push({ t, ms: Math.round(d) }); } ds.sort((a, b) => a - b); return { out, mean: Math.round(ds.reduce((a, b) => a + b, 0) / Math.max(1, ds.length)), p95: Math.round(ds[Math.floor(ds.length * 0.95)] || 0), max: Math.round(ds[ds.length - 1] || 0) }; }, { ts, slow });
    console.log(JSON.stringify({ frames: ts.length, mean_ms: res.mean, p95_ms: res.p95, max_ms: res.max, issues: res.out, console: errs.filter(e => !/GL Driver|favicon|404/.test(e)).slice(0, 20) }, null, 1));
  } else if (opt.stream) {
    // one frame at a time straight to disk (long renders): --stream 1
    const out = path.resolve(DIR, opt.out || 'frames/tmp'); fs.mkdirSync(out, { recursive: true });
    for (const t of times) {
      const d = await page.evaluate((t) => { window.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, t);
      fs.writeFileSync(path.join(out, `t${t.toFixed(2).padStart(6, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    }
    console.log('streamed', times.length, 'frames to', path.relative(DIR, out));
  } else {
    const out = path.resolve(DIR, opt.out || 'frames/tmp'); fs.mkdirSync(out, { recursive: true });
    const cols = +(opt.cols || 4), tw = +(opt.w || 480);
    const data = await page.evaluate(async ({ times, cols, tw }) => {
      const cv = document.getElementById('c'); const th = tw * 9 / 16, rows = Math.ceil(times.length / cols);
      const sh = document.createElement('canvas'); sh.width = cols * tw + (cols + 1) * 8; sh.height = rows * (th + 30) + 8; const g = sh.getContext('2d');
      g.fillStyle = '#161616'; g.fillRect(0, 0, sh.width, sh.height); g.font = '18px "JetBrains Mono"'; g.fillStyle = '#ccc';
      const shots = [];
      for (let i = 0; i < times.length; i++) {
        window.renderAt(times[i]); await new Promise(r => setTimeout(r, 0));
        shots.push(cv.toDataURL('image/jpeg', 0.9));
        const x = 8 + (i % cols) * (tw + 8), y = 8 + Math.floor(i / cols) * (th + 30);
        g.drawImage(cv, x, y, tw, th); g.fillText(times[i].toFixed(2) + 's', x, y + th + 21);
      }
      return { shots, sheet: sh.toDataURL('image/jpeg', 0.88) };
    }, { times, cols, tw });
    const w = (f, d) => fs.writeFileSync(path.join(out, f), Buffer.from(d.split(',')[1], 'base64'));
    data.shots.forEach((d, i) => w(`t${times[i].toFixed(2).padStart(6, '0')}.jpg`, d)); w('sheet.jpg', data.sheet);
    console.log('wrote', data.shots.length, 'frames + sheet.jpg to', path.relative(DIR, out));
    const E2 = errs.filter(e => !/GL Driver|favicon|404/.test(e)); if (E2.length) console.log('console:', E2.slice(0, 15).join('\n'));
  }
} finally { await browser.close(); srv.kill(); }
