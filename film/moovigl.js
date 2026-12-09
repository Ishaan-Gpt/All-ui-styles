// moovigl.js: the REAL 3D Moovi (signed-distance jelly from Edit Easy's MooviRenderer), as a pure function of t.
// Orthographic, so it lines up exactly with the 2D canon in core.js (same units, same ANCHOR).
//
//   import { mooviGL } from '../moovigl.js';
//   const cv = mooviGL({ t, w: 560, h: 760, ppu: ANCHOR.s, cx: 280, cy: 470, pose: { wave: 1 }, shade: GLSL, scale: 0.5 });
//   ctx.drawImage(cv, ANCHOR.x - 280, ANCHOR.y - 470, 560, 760);   // canvas px (cx, cy) = his body centre
//
// shade: optional GLSL that defines
//   vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly)
// p = hit point (world, 1 unit = 60 canon units, y up), n = normal, rd = view ray (0,0,-1), thick = jelly thickness
// along the refracted ray, id = 0 body / 1 eye / 2 halo bubble, eyeCol = his eye colour at that point,
// jelly = the canonical jelly colour. Return premultiplied-free rgba (alpha = coverage, 1 for opaque materials).
// uniforms available to shade(): uTime, uA (vec4, free params from opts.params), uB (vec4).
// Multiple materials compile once each (cached by the GLSL string). scale renders at a fraction of w×h (SwiftShader).
import { mooviGeom, mooviLife, MOOVI } from './core.js';

const HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uPpu; uniform vec2 uC;
uniform vec3 uBody; uniform vec2 uSq; uniform vec3 uShL, uShR, uHandL, uHandR, uHaloPos; uniform float uHaloA, uBridge;
uniform vec2 uLook; uniform float uEyeH; uniform mat3 uRot; uniform vec4 uA, uB;
out vec4 outColor;
const vec3 ICE_WHITE = vec3(0.969, 0.980, 0.992);
const vec3 ICE = vec3(0.812, 0.902, 0.969);
const vec3 MILK = vec3(0.985, 0.990, 1.0);
const vec3 INK = vec3(0.055, 0.102, 0.169);
const vec3 IRIS = vec3(0.16, 0.30, 0.56);
const float TAU = 6.2831853;
float smin(float a, float b, float k){ float h = clamp(.5 + .5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
float sdEllipsoid(vec3 p, vec3 r){ float k0 = length(p/r); float k1 = length(p/(r*r)); return k0*(k0-1.)/k1; }
float sdCapsule(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0., 1.); return length(pa - ba*h) - r; }
float sdTorus(vec3 p, vec2 t){ vec2 q = vec2(length(p.xz)-t.x, p.y); return length(q) - t.y; }
float haloWheel(vec3 hp, float R, float T, float a){
  float ring = sdTorus(hp, vec2(R, T));
  float K = 1.7*R, rk = .31*R, rs = .78*T, rh = .32*R;
  float bound = length(hp) - (K + rk + .02);
  if (bound > .08) return bound;
  const float SEC = TAU/8.;
  float ang = mod(atan(hp.z, hp.x) - a + SEC*.5, SEC) - SEC*.5;
  float rho = length(hp.xz);
  vec3 q = vec3(cos(ang)*rho, hp.y, sin(ang)*rho);
  float d = smin(ring, sdCapsule(q, vec3(0.), vec3(K, 0., 0.), rs), .09*R);
  d = smin(d, length(q - vec3(K, 0., 0.)) - rk, .12*R);
  return smin(d, length(hp) - rh, .12*R);
}
mat3 haloRot(){ float a = .85, c = cos(a), s = sin(a); float r = -.10, cr = cos(r), sr = sin(r);
  mat3 rx = mat3(1.,0.,0., 0.,c,s, 0.,-s,c); mat3 rz = mat3(cr,sr,0., -sr,cr,0., 0.,0.,1.); return rz*rx; }
vec3 bodySpace(vec3 p){ vec3 bp = p - uBody; bp.y *= uSq.y; bp.xz *= uSq.x; return bp; }
vec3 haloSpace(vec3 p){ return haloRot()*(p - uHaloPos); }
float mapJelly(vec3 p){
  p = uRot*p;
  vec3 bp = bodySpace(p);
  float d = sdEllipsoid(bp, vec3(1.0, .93, .95));
  if (d < .12) d += .016*sin(bp.x*5. + uTime*3.1)*sin(bp.y*4. + uTime*2.6)*sin(bp.z*5. + uTime*2.2);
  float feet = min(length(p - vec3(-.36, -.86, .42)) - .17, length(p - vec3(.40, -.85, .36)) - .17);
  d = smin(d, feet, .22);
  float aL = smin(sdCapsule(p, uShL, uHandL, .12), length(p - uHandL) - .165, .10);
  float aR = smin(sdCapsule(p, uShR, uHandR, .12), length(p - uHandR) - .165, .10);
  d = smin(d, min(aL, aR), .26);
  d = smin(d, haloWheel(haloSpace(p), .4, .074, uHaloA), uBridge);
  return d;
}
vec3 eyeSpace(vec3 pc){ vec3 ep = bodySpace(pc); ep.xy -= uLook*vec2(.07, .05); return ep; }
float mapEyes(vec3 p){ vec3 ep = eyeSpace(uRot*p); vec3 er = vec3(.135, uEyeH, .06);
  return min(sdEllipsoid(ep - vec3(-.30, .02, .80), er), sdEllipsoid(ep - vec3(.30, .02, .80), er)); }
vec3 calcNormal(vec3 p){ const vec2 k = vec2(1., -1.); const float h = .0015;
  return normalize(k.xyy*mapJelly(p + k.xyy*h) + k.yyx*mapJelly(p + k.yyx*h) + k.yxy*mapJelly(p + k.yxy*h) + k.xxx*mapJelly(p + k.xxx*h)); }
vec3 eyeColor(vec3 p){
  vec3 ep = eyeSpace(uRot*p); float side = ep.x < 0. ? -1. : 1.;
  vec2 e = (ep.xy - vec2(.30*side, .02)) / vec2(.135, max(uEyeH, .01)); float r = length(e);
  vec3 col = mix(INK, IRIS, smoothstep(.15, .95, -e.y*.8 + .25)*smoothstep(1., .55, r));
  col = mix(col, INK*.5, 1. - smoothstep(.34, .42, length(e - vec2(0., -.05))));
  col = mix(col, IRIS*1.25, smoothstep(.80, .97, r)*.6);
  col = mix(col, vec3(1.), 1. - smoothstep(.18, .23, length(e - vec2(.30, .40))));
  col = mix(col, vec3(1.), (1. - smoothstep(.07, .10, length(e - vec2(-.28, -.34))))*.85);
  return col;
}
`;
const DEFAULT_SHADE = `
vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly){ return vec4(jelly, 1.); }`;
const MAIN = `
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);           // canvas px, y down
  vec2 w = (px - uC) / uPpu / 60.;                                    // world units, y up below
  vec3 ro = vec3(w.x, -w.y, 6.), rd = vec3(0., 0., -1.);
  float t = 3.4; bool hit = false;
  for (int i = 0; i < 72; i++){ float d = mapJelly(ro + rd*t); if (d < .0015){ hit = true; break; } t += d; if (t > 9.) break; }
  if (!hit){ outColor = vec4(0.); return; }
  vec3 p = ro + rd*t, n = calcNormal(p), v = -rd, L = normalize(vec3(.55, .95, .75));
  float fres = pow(1. - clamp(dot(n, v), 0., 1.), 3.), wrap = clamp((dot(n, L) + .5)/1.5, 0., 1.);
  vec3 rdIn = refract(rd, n, 1./1.33);
  float S[4] = float[](.08, .30, .75, 1.5); float ti = 1.8, prev = 0., dPrev = -.02;
  for (int i = 0; i < 4; i++){ float dj = mapJelly(p + rdIn*S[i]); if (dj > 0.){ ti = prev + (S[i] - prev)*(-dPrev)/(dj - dPrev); break; } prev = S[i]; dPrev = dj; }
  float id = 0.; vec3 ip = p; vec3 ep = eyeSpace(uRot*p);
  if (abs(abs(ep.x) - .30) < .24 && abs(ep.y - .02) < .26 && ep.z > .45){
    float te = .004; for (int i = 0; i < 24; i++){ float de = mapEyes(p + rdIn*te); if (de < .0015){ id = 1.; ip = p + rdIn*te; break; } te += max(de, .006); if (te > .25) break; }
  }
  vec3 trans = exp(-vec3(1.05, .52, .22)*ti); float scat = 1. - exp(-ti*1.2);
  vec3 milk = mix(ICE, MILK, smoothstep(.35, 1.5, ti));
  vec3 body = ICE_WHITE*trans*(1. - scat) + milk*scat*(.80 + .20*wrap);
  vec3 ec = id == 1. ? eyeColor(ip) : vec3(0.);
  if (id == 1.) body = mix(ec*mix(vec3(1.), trans, .5), body, .10);
  vec3 r = reflect(-L, n); float rv = max(dot(r, v), 0.);
  float spec = pow(rv, 140.)*1.1 + pow(rv, 18.)*.10 + pow(max(dot(reflect(-normalize(vec3(-.7, .5, .6)), n), v), 0.), 90.)*.45;
  vec3 jelly = body + vec3(spec) + ICE*fres*.30 + (.5 + .5*cos(TAU*(fres*1.3 + n.y*.25 + vec3(0., .33, .67))))*pow(fres, 1.6)*.20;
  vec4 c = shade(p, n, rd, ti, id, ec, jelly);
  outColor = vec4(c.rgb*c.a, c.a);
}`;

let gl = null, cv = null, vao = null;
const progs = new Map();
function init() {
  cv = new OffscreenCanvas(64, 64);
  gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error('moovigl needs WebGL2');
  vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}
function program(shade) {
  const key = shade || ''; if (progs.has(key)) return progs.get(key);
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('moovigl shader: ' + gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es\nlayout(location=0) in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + (shade || DEFAULT_SHADE) + MAIN)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('moovigl link: ' + gl.getProgramInfoLog(p));
  const u = {}; for (const n of ['uRes', 'uTime', 'uPpu', 'uC', 'uBody', 'uSq', 'uShL', 'uShR', 'uHandL', 'uHandR', 'uHaloPos', 'uHaloA', 'uBridge', 'uLook', 'uEyeH', 'uRot', 'uA', 'uB']) u[n] = gl.getUniformLocation(p, n);
  const o = { p, u }; progs.set(key, o); return o;
}
const out = new Map();
// returns an OffscreenCanvas of w×h (CSS px) holding him; draw it with drawImage(cv, x, y, w, h).
export function mooviGL(o) {
  if (!gl) init();
  const sc = o.scale ?? 0.5, W = Math.max(8, Math.round(o.w * sc)), H = Math.max(8, Math.round(o.h * sc));
  const t = o.t ?? 0, L = o.life || mooviLife(t), g = o.geom || mooviGeom(t, { life: L, pose: o.pose, halo: o.halo, spin: o.spin });
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  gl.viewport(0, 0, W, H);
  const { p, u } = program(o.shade);
  gl.useProgram(p); gl.bindVertexArray(vao);
  const U = (x, y) => [x / 60, -y / 60];
  const z = [0.34, 0.26];
  gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uTime, t); gl.uniform1f(u.uPpu, (o.ppu ?? 3.4) * sc);
  gl.uniform2f(u.uC, (o.cx ?? o.w / 2) * sc, (o.cy ?? o.h / 2) * sc);
  gl.uniform3f(u.uBody, 0, -g.body.y / 60, 0);
  const sq = L.squash; gl.uniform2f(u.uSq, Math.sqrt(sq), sq);
  gl.uniform3f(u.uShL, ...U(g.arms[0].a.x, g.arms[0].a.y), 0.18); gl.uniform3f(u.uShR, ...U(g.arms[1].a.x, g.arms[1].a.y), 0.15);
  gl.uniform3f(u.uHandL, ...U(g.hands[0].x, g.hands[0].y), z[0] + (o.handZ?.[0] || 0)); gl.uniform3f(u.uHandR, ...U(g.hands[1].x, g.hands[1].y), z[1] + (o.handZ?.[1] || 0));
  gl.uniform3f(u.uHaloPos, 0, -g.halo.y / 60, -0.05); gl.uniform1f(u.uHaloA, -g.halo.angle); gl.uniform1f(u.uBridge, o.bridge ?? 0.03);
  gl.uniform2f(u.uLook, L.look.x / 2.2, -L.look.y / 1.4); gl.uniform1f(u.uEyeH, 0.165 * Math.max(0.07, L.open));
  const ry = o.turn || 0, rx = o.tip || 0, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
  gl.uniformMatrix3fv(u.uRot, false, new Float32Array([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]));
  gl.uniform4fv(u.uA, o.params || [0, 0, 0, 0]); gl.uniform4fv(u.uB, o.params2 || [0, 0, 0, 0]);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  // copy out so several calls per frame do not overwrite each other
  const key = o.key || 'default'; let c = out.get(key);
  if (!c || c.width !== W || c.height !== H) { c = new OffscreenCanvas(W, H); out.set(key, c); }
  const g2 = c.getContext('2d'); g2.clearRect(0, 0, W, H); g2.drawImage(cv, 0, 0);
  return c;
}
export { MOOVI };
