// Mix: score/score.wav + every cue in cues/*.json -> mix.wav (48 kHz stereo, -14 LUFS, true peak <= -1 dB).
// node tools/mix.mjs   (cue: { t: SCENE seconds, sfx: "file in sfx/ or sfx-lib/", gain: 0..1 })
// music: music/medley.wav (the per-style medley, already in film time). Cue t is scene time; film time = t - START.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cues = [];
const sfxPath = (f) => [path.join(DIR, 'sfx', f), path.join(DIR, 'sfx-lib', f)].find((p) => fs.existsSync(p));
const VID = +(process.argv[process.argv.indexOf('--video') + 1] || 1) || 1;
const { VIDEOS } = await import(path.join(DIR, 'core.js'));
const [START, END] = VIDEOS[VID - 1];
for (const f of fs.readdirSync(path.join(DIR, 'cues')).filter(f => f.endsWith('.json'))) {
  try { for (const c of JSON.parse(fs.readFileSync(path.join(DIR, 'cues', f), 'utf8'))) { if (c.t < START || c.t >= END) continue; if (sfxPath(c.sfx)) cues.push({ ...c, t: c.t - START }); else console.warn('missing sfx', f, c.sfx); } }
  catch (e) { console.warn('bad cue file', f, e.message); }
}
const DUR = END - START;
const score = path.join(DIR, VID > 1 ? `music/medley${VID}.wav` : 'music/medley.wav');
const args = ['-y', '-v', 'error'];
const hasScore = fs.existsSync(score);
if (hasScore) args.push('-i', score); else args.push('-f', 'lavfi', '-t', String(DUR), '-i', 'anullsrc=r=48000:cl=stereo');
cues.forEach(c => args.push('-i', sfxPath(c.sfx)));
const parts = [], labels = ['[m]'];
parts.push(`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${hasScore ? 1 : 0}[m]`);
cues.forEach((c, i) => {
  const ms = Math.max(0, Math.round(c.t * 1000));
  parts.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${(c.gain ?? 0.5).toFixed(3)},adelay=${ms}|${ms}[c${i}]`);
  labels.push(`[c${i}]`);
});
parts.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0:dropout_transition=0,atrim=0:${DUR},loudnorm=I=-14:TP=-1.2:LRA=11,aresample=48000,afade=t=out:st=${DUR - 0.03}:d=0.03[out]`);
args.push('-filter_complex', parts.join(';'), '-map', '[out]', '-ar', '48000', '-ac', '2', path.join(DIR, VID > 1 ? `mix${VID}.wav` : 'mix.wav'));
execFileSync('ffmpeg', args, { stdio: 'inherit' });
console.log('mix.wav:', cues.length, 'cues', hasScore ? '+ score' : '(no score yet)');
