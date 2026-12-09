// soft3d/icons.js: a tiny WebGL2 raymarcher for soft-3D glossy icons (inflated SDF glyphs in candy plastic, lit by
// one shared pastel studio: a rounded-rect key softbox top-left, a peach rim strip back-right, a cool top fill).
// renderIcon() draws one icon (supersampled) into a reusable canvas; bakeIcon() returns a private copy (setup only).
// STUDIO_GLSL is shared with Moovi's moovigl shader so he sits in exactly the same light.

export const STUDIO_GLSL = `
float softbox(vec3 r, vec3 d, vec2 hs, float rad){
  float f = dot(r, d); if (f <= 0.) return 0.;
  vec3 u = normalize(cross(d, vec3(0., 1., 0.))); vec3 v = cross(u, d);
  vec2 q = vec2(dot(r, u), dot(r, v))/f;
  vec2 e = abs(q) - hs + rad; float sd = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - rad;
  return smoothstep(.035, -.035, sd)*(.78 + .22*smoothstep(-hs.y, hs.y, q.y));
}
vec3 envBase(vec3 r){
  vec3 sky = mix(vec3(.84, .82, .97), vec3(1., .99, 1.), smoothstep(-.1, .9, r.y));
  vec3 flo = vec3(.97, .85, .84);
  return mix(flo*.9, sky, smoothstep(-.3, .06, r.y));
}
vec3 envLights(vec3 r){
  return softbox(r, normalize(vec3(-.62, .58, .52)), vec2(.40, .28), .13)*vec3(1.75, 1.72, 1.66)
       + softbox(r, normalize(vec3(.88, .22, -.2)), vec2(.09, .55), .07)*vec3(1.5, 1.02, .82)
       + softbox(r, normalize(vec3(.2, .96, .18)), vec2(.26, .10), .08)*vec3(.55, .62, .82);
}
// glossy candy plastic in the studio. base = albedo (sRGB-ish), ao 0..1, sh = key shadow 0..1, gloss 0..1
vec3 plastic(vec3 base, vec3 n, vec3 v, float ao, float sh, float gloss){
  vec3 L = normalize(vec3(-.62, .58, .52));
  float wrap = clamp((dot(n, L) + .4)/1.4, 0., 1.)*mix(.45, 1., sh);
  vec3 deep = base*base*vec3(.92, .9, 1.02);                       // saturated shade side, never grey
  vec3 dif = mix(deep*.9, base*1.04, smoothstep(.0, .9, wrap));
  dif += base*.10*clamp(n.y, 0., 1.);                               // cool top fill lifts the tops
  dif += vec3(.10, .05, .03)*clamp(-n.y, 0., 1.)*base;             // warm floor bounce
  dif *= mix(.55, 1., ao);
  vec3 r = reflect(-v, n);
  float F = .05 + .95*pow(1. - clamp(dot(n, v), 0., 1.), 5.);
  vec3 col = mix(dif, envBase(r)*mix(.6, 1., ao), F*.55*gloss);
  col += envLights(r)*(.30 + .70*F)*gloss*mix(.25, 1., ao)*mix(.35, 1., sh);
  return col;
}`;

const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uExt; uniform int uShape; uniform float uTile, uGloss;
uniform vec3 uCol, uColB, uCol2, uTileA, uTileB; uniform mat3 uRot;
out vec4 outColor;
${STUDIO_GLSL}
float smin(float a, float b, float k){ float h = clamp(.5 + .5*(b - a)/k, 0., 1.); return mix(b, a, h) - k*h*(1. - h); }
float dot2(vec2 v){ return dot(v, v); }
float sdRoundBox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float sdBox2(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba)/dot(ba, ba), 0., 1.); return length(pa - ba*h) - r; }
float sdEll(vec3 p, vec3 r){ float k0 = length(p/r); float k1 = length(p/(r*r)); return k0*(k0 - 1.)/k1; }
float sdHeart2(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) return sqrt(dot2(p - vec2(.25, .75))) - sqrt(2.)/4.;
  return sqrt(min(dot2(p - vec2(0., 1.)), dot2(p - .5*max(p.x + p.y, 0.))))*sign(p.x - p.y); }
float sdStar5(vec2 p, float r, float rf){
  const vec2 k1 = vec2(.809016994375, -.587785252292); const vec2 k2 = vec2(-k1.x, k1.y);
  p.x = abs(p.x); p -= 2.*max(dot(k1, p), 0.)*k1; p -= 2.*max(dot(k2, p), 0.)*k2; p.x = abs(p.x); p.y -= r;
  vec2 ba = rf*vec2(-k1.y, k1.x) - vec2(0, 1); float h = clamp(dot(p, ba)/dot(ba, ba), 0., r);
  return length(p - ba*h)*sign(p.y*ba.x - p.x*ba.y); }
float sdTri(vec2 p, float r){ const float k = 1.7320508; p.x = abs(p.x) - r; p.y = p.y + r/k;
  if (p.x + k*p.y > 0.) p = vec2(p.x - k*p.y, -k*p.x - p.y)/2.; p.x -= clamp(p.x, -2.*r, 0.); return -length(p)*sign(p.y); }
float sdRoundCone(vec3 p, float r1, float r2, float h){ vec2 q = vec2(length(p.xz), p.y); float b = (r1 - r2)/h, a = sqrt(1. - b*b), k = dot(q, vec2(-b, a));
  if (k < 0.) return length(q) - r1; if (k > a*h) return length(q - vec2(0., h)) - r2; return dot(q, vec2(a, b)) - r1; }
float sdTorus(vec3 p, vec2 t){ return length(vec2(length(p.xz) - t.x, p.y)) - t.y; }
// puffy extrusion of a 2D SDF: rounded edges + an inflated bulge toward the middle
float puffy(float d2, float z, float h, float r, float bulge){
  vec2 w = vec2(d2 + r, abs(z) - (h - r) - bulge*smoothstep(0., .32, -d2));
  return (min(max(w.x, w.y), 0.) + length(max(w, 0.)) - r)*.8;
}
vec2 U(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
vec2 glyph(vec3 p){
  if (uShape == 0) { float d = sdHeart2(p.xy*1.12 + vec2(0., .6))/1.12 - .03; return vec2(puffy(d, p.z, .15, .15, .06), 0.); }
  if (uShape == 1) { float d = sdStar5(p.xy, .62, .5) - .06; return vec2(puffy(d, p.z, .12, .12, .10), 0.); }
  if (uShape == 2 || uShape == 3) {
    vec3 q = p*vec3(1., 1., 1.5);
    float d = length(q - vec3(-.36, -.10, 0.)) - .28; d = smin(d, length(q - vec3(.02, .10, 0.)) - .38, .14);
    d = smin(d, length(q - vec3(.40, -.08, 0.)) - .27, .14); d = smin(d, sdCap(q, vec3(-.42, -.2, 0.), vec3(.44, -.2, 0.), .2), .12);
    vec2 r = vec2(d/1.5, 0.);
    if (uShape == 3) r = U(r, vec2(length(p - vec3(.30, .34, -.22)) - .32, 1.));
    return r; }
  if (uShape == 4) {                                            // bell
    vec3 q = p - vec3(0., -.12, 0.);
    float d = sdRoundCone(q, .40, .24, .40); d = max(d, -(q.y + .26));
    d = smin(d, sdTorus(q - vec3(0., -.27, 0.), vec2(.42, .07)), .08);
    d = smin(d, length(p - vec3(0., .52, 0.)) - .09, .05);
    vec2 r = vec2(d, 0.); r = U(r, vec2(length(p - vec3(.0, -.50, .04)) - .12, 1.)); return r; }
  if (uShape == 5) { vec2 q = vec2(-p.y, p.x - .06); float d = sdTri(q, .42) - .12; return vec2(puffy(d, p.z, .12, .12, .07), 0.); }
  if (uShape == 6) {                                            // chat bubble + three dots
    float b = sdBox2(p.xy - vec2(0., .06), vec2(.62, .44), .30);
    float tail = sdTri(vec2(p.x + .30, p.y + .36)*vec2(1., -1.)*1.0, .2) - .04;
    float d = smin(b, tail, .06); vec2 r = vec2(puffy(d - .0, p.z, .12, .12, .07), 0.);
    for (int i = 0; i < 3; i++) r = U(r, vec2(length(p - vec3(-.26 + .26*float(i), .06, .17)) - .085, 1.));
    return r; }
  if (uShape == 7) {                                            // music note: two heads, stems, beam
    float d = sdEll(p - vec3(-.30, -.40, 0.), vec3(.20, .15, .15)); d = min(d, sdEll(p - vec3(.34, -.30, 0.), vec3(.20, .15, .15)));
    d = smin(d, sdCap(p, vec3(-.14, -.38, 0.), vec3(-.14, .40, 0.), .055), .05); d = smin(d, sdCap(p, vec3(.50, -.28, 0.), vec3(.50, .50, 0.), .055), .05);
    d = smin(d, sdRoundBox(p - vec3(.18, .47, 0.), vec3(.36, .08, .07), .06) , .05);
    return vec2(d, 0.); }
  if (uShape == 8) return vec2(length(p) - .62, 0.);
  if (uShape == 9) return vec2(sdTorus(p.xzy, vec2(.44, .2)), 0.);
  if (uShape == 10) return vec2(sdCap(p, vec3(-.42, 0., 0.), vec3(.42, 0., 0.), .3), 0.);
  if (uShape == 11) {                                           // pedestal puck (seen from above at an angle via uRot)
    vec2 d2 = vec2(length(p.xz) - .86, abs(p.y) - .16); float d = min(max(d2.x, d2.y), 0.) + length(max(d2 + .1, 0.)) - .1;
    vec2 r = vec2(d, 2.); vec2 t2 = vec2(length(p.xz) - .70, abs(p.y - .17) - .02); r = U(r, vec2(min(max(t2.x, t2.y), 0.) + length(max(t2, 0.)) - .015, 0.)); return r; }
  if (uShape == 12) {                                           // lightning bolt (6-point polygon)
    vec2 V[6] = vec2[](vec2(.14, .66), vec2(-.36, -.04), vec2(-.03, -.04), vec2(-.16, -.66), vec2(.36, .08), vec2(.03, .08));
    vec2 q = p.xy; float d = dot(q - V[0], q - V[0]), s = 1.;
    for (int i = 0, j = 5; i < 6; j = i, i++){ vec2 e = V[j] - V[i], w = q - V[i]; vec2 b = w - e*clamp(dot(w, e)/dot(e, e), 0., 1.); d = min(d, dot(b, b));
      bvec3 c = bvec3(q.y >= V[i].y, q.y < V[j].y, e.x*w.y > e.y*w.x); if (all(c) || all(not(c))) s *= -1.; }
    d = s*sqrt(d) - .05;
    return vec2(puffy(d, p.z, .11, .11, .05), 0.); }
  if (uShape == 13) {                                           // magnifier: ring + handle
    float d = sdTorus((p - vec3(-.1, .12, 0.)).xzy, vec2(.34, .11));
    d = smin(d, sdCap(p, vec3(.16, -.14, 0.), vec3(.48, -.48, 0.), .12), .06);
    vec2 r = vec2(d, 0.); r = U(r, vec2(sdEll(p - vec3(-.1, .12, 0.), vec3(.25, .25, .06)), 1.)); return r; }
  return vec2(length(p) - .5, 0.);
}
vec2 map(vec3 p){
  p = uRot*p;
  if (uTile > .5) {
    vec2 t = vec2(sdRoundBox(p - vec3(0., 0., -.14), vec3(.82, .82, .14), .14) , 2.);
    float tl = sdBox2(p.xy, vec2(.82, .82), .36); t.x = max(t.x, tl);          // squircle-ish outline
    vec2 g = glyph((p - vec3(0., 0., .12))/.6); g.x *= .6;
    return U(t, g);
  }
  return glyph(p);
}
vec3 nrm(vec3 p){ const vec2 k = vec2(1., -1.); const float h = .0012;
  return normalize(k.xyy*map(p + k.xyy*h).x + k.yyx*map(p + k.yyx*h).x + k.yxy*map(p + k.yxy*h).x + k.xxx*map(p + k.xxx*h).x); }
float ao(vec3 p, vec3 n){ float o = 0., s = 1.; for (int i = 1; i <= 5; i++){ float h = .03*float(i); o += (h - map(p + n*h).x)*s; s *= .7; } return clamp(1. - 2.2*o, 0., 1.); }
float shadow(vec3 p, vec3 L){ float r = 1., t = .02; for (int i = 0; i < 28; i++){ float h = map(p + L*t).x; r = min(r, 9.*h/t); t += clamp(h, .02, .2); if (r < .001 || t > 2.5) break; } return clamp(r, 0., 1.); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 w = (px - uRes*.5)/(uRes.y*.5)*uExt; w.y = -w.y;
  vec3 ro = vec3(w, 3.), rd = vec3(0., 0., -1.);
  float t = 1.2; vec2 h = vec2(1.); bool hit = false;
  for (int i = 0; i < 90; i++){ h = map(ro + rd*t); if (h.x < .0008){ hit = true; break; } t += h.x; if (t > 5.) break; }
  if (!hit){ outColor = vec4(0.); return; }
  vec3 p = ro + rd*t, n = nrm(p), v = -rd;
  vec3 po = uRot*p;                                              // object space for gradients
  float o = ao(p, n), sh = shadow(p + n*.01, normalize(vec3(-.62, .58, .52)));
  vec3 base;
  if (h.y < .5) base = mix(uColB, uCol, smoothstep(-.7, .7, po.y + .25*po.x*0.));
  else if (h.y < 1.5) base = uCol2;
  else base = mix(uTileB, uTileA, smoothstep(-.9, .9, po.y));
  vec3 col = plastic(base, n, v, o, sh, uGloss);
  col += vec3(1.)*.012*(fract(sin(dot(px, vec2(12.9898, 78.233)))*43758.5453) - .5);   // dither
  outColor = vec4(col, 1.);
}`;

export const SHAPES = { heart: 0, star: 1, cloud: 2, cloudsun: 3, bell: 4, play: 5, chat: 6, note: 7, sphere: 8, torus: 9, capsule: 10, puck: 11, bolt: 12, lens: 13 };
let gl = null, cv = null, prog = null, U = null;
function init() {
  cv = new OffscreenCanvas(64, 64);
  gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('soft3d icons: ' + gl.getShaderInfoLog(s)); return s; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `#version 300 es\nlayout(location=0) in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('soft3d link: ' + gl.getProgramInfoLog(prog));
  U = {}; for (const n of ['uRes', 'uExt', 'uShape', 'uTile', 'uGloss', 'uCol', 'uColB', 'uCol2', 'uTileA', 'uTileB', 'uRot']) U[n] = gl.getUniformLocation(prog, n);
}
const h2v = (h) => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
function rotM(yaw, pitch, roll = 0) {
  // object rotation applied to world points: R = Rz(roll) * Rx(pitch) * Ry(yaw); column-major for GLSL
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
  const Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rx = [[1, 0, 0], [0, cx, -sx], [0, sx, cx]], Rz = [[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]];
  const mul = (A, B) => A.map((r, i) => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const M = mul(Rz, mul(Rx, Ry));
  return new Float32Array([M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]);
}
const outs = new Map();
// o: { shape, size (px, square), ss (supersample), col, colB, col2, tile: [top, bottom] | null, yaw, pitch, roll, ext, gloss, key }
export function renderIcon(o) {
  if (!gl) init();
  const size = o.size, ss = o.ss ?? 2, N = Math.round(size * ss);
  if (cv.width !== N || cv.height !== N) { cv.width = N; cv.height = N; }
  gl.viewport(0, 0, N, N); gl.useProgram(prog);
  gl.uniform2f(U.uRes, N, N); gl.uniform1f(U.uExt, o.ext ?? (o.tile ? 1.08 : 1.0)); gl.uniform1i(U.uShape, SHAPES[o.shape] ?? 8);
  gl.uniform1f(U.uTile, o.tile && !o.plate ? 1 : 0); gl.uniform1f(U.uGloss, o.gloss ?? 1);
  const c = h2v(o.col || '#ffffff'), cb = h2v(o.colB || o.col || '#ffffff');
  gl.uniform3f(U.uCol, ...c); gl.uniform3f(U.uColB, ...cb); gl.uniform3f(U.uCol2, ...h2v(o.col2 || '#ffffff'));
  gl.uniform3f(U.uTileA, ...h2v(o.tile?.[0] || '#ffffff')); gl.uniform3f(U.uTileB, ...h2v(o.tile?.[1] || '#dddddd'));
  gl.uniformMatrix3fv(U.uRot, false, rotM(o.yaw ?? -0.32, o.pitch ?? 0.22, o.roll ?? 0));
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const key = o.key || 'icon'; let c2 = outs.get(key);
  if (!c2 || c2.width !== size) { c2 = new OffscreenCanvas(size, size); outs.set(key, c2); }
  const g = c2.getContext('2d'); g.clearRect(0, 0, size, size); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, size, size);
  return c2;
}
export function bakeIcon(o) {
  const src = renderIcon({ ...o, key: '__bake' }), c = new OffscreenCanvas(o.size, o.size);
  c.getContext('2d').drawImage(src, 0, 0); return c;
}
