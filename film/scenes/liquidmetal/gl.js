// liquidmetal/gl.js: one WebGL2 context for the liquid-chrome UI. One procedural studio environment (ENV) shared by
// the 2D heightfield chrome (beads, pills, drops, type plates) and by Moovi's moovigl shade, so every metal surface
// reflects the same softbox, strip lights and horizon.
// chromePass(): primitives (capsules/circles) smooth-unioned like surface tension -> height -> normal -> reflect(ENV).
// texPass(): the same shading from a baked height texture (R = bevelled height, G = coverage) for type plates.
// tidePass(): the transition sheet (the mercury floor rising as a rippled mirror of the next frame).

export const ENV = `
vec3 env(vec3 r){
  float el = asin(clamp(r.y, -1., 1.)), az = atan(r.x, r.z);
  vec3 c;
  if (el > 0.0) {
    c = mix(vec3(.62, .76, .96), vec3(.035, .055, .10), smoothstep(.0, .55, el));
    c += vec3(.10, .13, .2) * smoothstep(.5, 1.1, el);
    float sb = smoothstep(.72, .80, el) * (1. - smoothstep(.62, .78, abs(az) / 1.6));
    float gx = abs(fract(az * 2.4) - .5), gy = abs(fract(el * 7.) - .5), grid = smoothstep(.44, .5, max(gx, gy));
    c = mix(c, vec3(1.25, 1.3, 1.38) * (1. - .45 * grid), sb);
  } else {
    c = mix(vec3(.50, .57, .68), vec3(.20, .23, .30), smoothstep(-.05, -.6, el));
    c *= 1. - .78 * exp(-pow((el + .045) / .035, 2.));
  }
  c += vec3(1.3, 1.36, 1.45) * exp(-pow((el - .012) / .016, 2.)) * .9;              // the horizon kick
  float st = exp(-pow((abs(az) - 1.32) / .07, 2.)) * smoothstep(-.15, .05, el) * (1. - smoothstep(.65, .9, el));
  c += (az > 0. ? vec3(1.05, 1.1, 1.25) : vec3(.95, .9, 1.2)) * st * 1.15;           // two tall strip lights
  float bk = exp(-pow(az / .8, 2.)) * exp(-pow((el - .16) / .34, 2.));                // behind the camera: a big bounce card
  c += vec3(.50, .58, .70) * bk;
  return c;
}
vec3 chrome(vec3 n, vec3 tint){
  vec3 r = reflect(vec3(0., 0., -1.), n);
  float fr = pow(1. - clamp(n.z, 0., 1.), 4.);
  vec3 c = env(r) * mix(tint, vec3(1.), fr);
  c += vec3(.20, .36, .62) * pow(1. - clamp(n.z, 0., 1.), 2.) * .22;                  // cold blue sheen
  return c;
}`;

// Moovi in mercury: a moovigl shade()
export const MOOVI_SHADE = ENV + `
vec4 shade(vec3 p, vec3 n, vec3 rd, float thick, float id, vec3 eyeCol, vec3 jelly){
  vec3 nn = normalize(n + vec3(0., uA.x, 0.));
  vec3 c = chrome(nn, vec3(.80, .86, .95));
  float rim = pow(1. - clamp(n.z, 0., 1.), 3.);
  c += vec3(.55, .75, 1.) * rim * .18;                                                // ice-blue identity at the rim
  c += vec3(.10, .17, .30) * max(-n.y, 0.) + vec3(.06, .09, .14);                    // floor bounce: no dead navy belly
  if (id == 1.) { vec3 r = reflect(rd, n); c = eyeCol * .92 + env(r) * .10 + vec3(.01, .02, .05); }
  return vec4(c, 1.);
}`;

const HEADER = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uSc; uniform vec2 uOff; out vec4 o;
` + ENV + `
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.); return length(pa - ba * h); }
float smin(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
vec2 pix(){ return vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uSc + uOff; }
`;
const PRIM_FS = HEADER + `
uniform vec4 uP[20]; uniform vec4 uQ[20]; uniform int uN; uniform float uK, uR0, uTilt, uCy, uShade; uniform vec3 uTint;
float scene(vec2 p){ float d = 1e5; for (int i = 0; i < 20; i++){ if (i >= uN) break;
  vec4 P = uP[i], Q = uQ[i]; float di;
  if (Q.w > .5) { vec2 q = abs(p - P.xy) - Q.xy + P.z; di = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - P.z; }
  else di = sdSeg(p, P.xy, Q.xy) - P.z;
  if (Q.z > 0.) di = abs(di) - Q.z;
  d = smin(d, di, uK * P.w + .001); } return d; }
float hgt(float d){ float s = clamp(-d, 0., uR0); return sqrt(max(s * (2. * uR0 - s), 0.)); }
void main(){
  vec2 p = pix(); float d = scene(p);
  float e = .6, h = hgt(d), hx = hgt(scene(p + vec2(e, 0.))), hy = hgt(scene(p + vec2(0., e)));
  vec3 n = normalize(vec3(-(hx - h) / e, (hy - h) / e, 1.) + vec3(0., (uCy - p.y) * uTilt, 0.));
  vec3 c = chrome(n, uTint);
  float cov = clamp(.5 - d * uSc, 0., 1.);
  float ds = scene(p - vec2(0., 7.));
  float sh = (1. - smoothstep(-2., 16., ds)) * uShade;
  o = vec4(c * cov, cov) + vec4(0., 0., 0., sh * (1. - cov));
}`;
const TEX_FS = HEADER + `
uniform sampler2D uT; uniform vec4 uRect; uniform float uHmax, uTilt, uDim; uniform vec3 uTint;
float H16(vec2 uv){ vec4 s = texture(uT, uv); return (s.r * 65280. + s.b * 255.) / 65535. * uHmax; }
void main(){
  vec2 p = pix(); vec2 uv = (p - uRect.xy) / uRect.zw; vec2 ts = 1. / vec2(textureSize(uT, 0));
  vec4 s = texture(uT, uv);
  float h0 = H16(uv - vec2(ts.x, 0.)), h1 = H16(uv - vec2(0., ts.y)), hx = H16(uv + vec2(ts.x, 0.)), hy = H16(uv + vec2(0., ts.y));
  float k = uRect.z * ts.x * 2.;
  vec3 n0 = vec3(-(hx - h0) / k, (hy - h1) / k, 1.);
  vec3 n = normalize(n0 + vec3(0., (.5 - uv.y) * uTilt, 0.));
  vec3 c = chrome(n, uTint) * uDim;
  float cov = s.g;
  o = vec4(c * cov, cov);
}`;
const TIDE_FS = HEADER + `
uniform sampler2D uT; uniform float uK, uCalm, uTime;
float front(float x){ return mix(1180., -150., uK) + 22. * sin(x * .0062 + uTime * 6.) + 11. * sin(x * .017 - uTime * 9.) + 5. * sin(x * .041 + uTime * 13.); }
void main(){
  vec2 p = pix(); float f = front(p.x), s = p.y - f;
  if (s < -40.) { o = vec4(0.); return; }
  // the lip: a rounded bead of mercury riding the front
  float R = 30., lip = clamp((s + 0.) / (2. * R), 0., 1.);
  float A = (1. - uCalm) * exp(-max(s, 0.) / 260.);
  vec2 g = vec2(cos(p.x * .021 + p.y * .013 - uTime * 7.) * .7 + cos(p.x * .009 - p.y * .03 + uTime * 5.) * .5,
                sin(p.y * .024 + uTime * 8.) * .8 + sin(p.x * .015 + p.y * .006 - uTime * 4.) * .4) * A;
  float lh = s < 2. * R && s > -0. ? (1. - pow(lip * 2. - 1., 2.)) : 0.;
  float dl = s < 2. * R ? -(lip * 2. - 1.) * 1.6 : 0.;
  vec3 n = normalize(vec3(g.x * .6, -dl + g.y * .6, 1.));
  vec2 uv = (p + n.xy * vec2(1., -1.) * 26. * (1. - uCalm)) / vec2(1920., 1080.);
  vec3 img = texture(uT, vec2(uv.x, uv.y)).rgb;
  vec3 ch = chrome(n, vec3(.82, .88, .97));
  float onLip = s < 2. * R ? 1. : 0.;
  float tint = clamp(.45 * A, 0., 1.);
  vec3 c = mix(img, img * (ch * .75 + .22) + pow(max(ch - .85, 0.), vec3(2.)) * .6, tint);   // a cold mirror over the image
  c = mix(c, ch * mix(vec3(1.), img + .35, .3), onLip * lh * (1. - uCalm * .5));
  c += vec3(1.) * pow(max(0., 1. - abs(s - R * .55) / 5.), 2.) * .5 * (1. - uCalm);   // the specular line on the lip
  float cov = clamp((s + 1.) * 1., 0., 1.) * max(onLip, exp(-max(s - 2. * R, 0.) / 45.)) * (1. - uCalm * .8);
  float sh = s < 0. ? smoothstep(-40., 0., s) * .45 * (1. - uCalm) : 0.;
  o = vec4(c * cov, cov) + vec4(0., 0., 0., sh);
}`;

export function makeGL(w = 1920, h = 1080) {
  const cv = new OffscreenCanvas(w, h);
  const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const mk = (fs, names) => {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('lm shader: ' + gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es\nlayout(location=0) in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('lm link: ' + gl.getProgramInfoLog(p));
    const u = {}; for (const n of ['uRes', 'uSc', 'uOff', ...names]) u[n] = gl.getUniformLocation(p, n);
    return { p, u };
  };
  const P = mk(PRIM_FS, ['uP', 'uQ', 'uN', 'uK', 'uR0', 'uTilt', 'uCy', 'uShade', 'uTint']);
  const T = mk(TEX_FS, ['uT', 'uRect', 'uHmax', 'uTilt', 'uDim', 'uTint']);
  const D = mk(TIDE_FS, ['uT', 'uK', 'uCalm', 'uTime']);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const PB = new Float32Array(80), QB = new Float32Array(80);
  const G = {
    cv, gl,
    // view: canvas px = (screen px - off) * sc
    begin(sc = 1, off = [0, 0], size = null) {
      const W2 = size ? size[0] : Math.round(1920 * sc), H2 = size ? size[1] : Math.round(1080 * sc);
      if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; }
      gl.viewport(0, 0, W2, H2); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      G.sc = sc; G.off = off; G.W = W2; G.H = H2;
    },
    common(prog) { gl.useProgram(prog.p); gl.bindVertexArray(vao); gl.uniform2f(prog.u.uRes, G.W, G.H); gl.uniform1f(prog.u.uSc, G.sc); gl.uniform2f(prog.u.uOff, G.off[0], G.off[1]); },
    scissor(x0, y0, x1, y1) { // screen px box
      const sx0 = Math.max(0, Math.floor((x0 - G.off[0]) * G.sc)), sx1 = Math.min(G.W, Math.ceil((x1 - G.off[0]) * G.sc));
      const sy0 = Math.max(0, Math.floor((y0 - G.off[1]) * G.sc)), sy1 = Math.min(G.H, Math.ceil((y1 - G.off[1]) * G.sc));
      if (sx1 <= sx0 || sy1 <= sy0) return false;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(sx0, G.H - sy1, sx1 - sx0, sy1 - sy0); return true;
    },
    // prims: [[ax, ay, bx, by, r, k], ...] in screen px; box: [x0,y0,x1,y1]
    prims(prims, box, o = {}) {
      if (!G.scissor(...box)) return;
      G.common(P); const n = Math.min(20, prims.length);
      PB.fill(0); QB.fill(0);
      for (let i = 0; i < n; i++) { const q = prims[i]; PB.set([q[0], q[1], q[4], q[5] ?? 1], i * 4); QB.set([q[2], q[3], q[6] || 0, q[7] || 0], i * 4); }
      gl.uniform4fv(P.u.uP, PB); gl.uniform4fv(P.u.uQ, QB); gl.uniform1i(P.u.uN, n);
      gl.uniform1f(P.u.uK, o.k ?? 10); gl.uniform1f(P.u.uR0, o.r0 ?? 10); gl.uniform1f(P.u.uTilt, o.tilt ?? 0.0012);
      gl.uniform1f(P.u.uCy, o.cy ?? 540); gl.uniform1f(P.u.uShade, o.shade ?? 0.5); gl.uniform3fv(P.u.uTint, o.tint || [0.82, 0.87, 0.95]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    // a baked height texture drawn into rect [x,y,w,h] (screen px)
    texImg(t, rect, o = {}) {
      if (!G.scissor(rect[0], rect[1], rect[0] + rect[2], rect[1] + rect[3])) return;
      G.common(T); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(T.u.uT, 0);
      gl.uniform4f(T.u.uRect, ...rect); gl.uniform1f(T.u.uHmax, o.hmax ?? 30); gl.uniform1f(T.u.uTilt, o.tilt ?? 1.4);
      gl.uniform1f(T.u.uDim, o.dim ?? 1); gl.uniform3fv(T.u.uTint, o.tint || [0.8, 0.86, 0.95]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    nearest(t) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; },
    upload(src, t) { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return t; },
    tex,
    tide(t, k, calm, time) {
      gl.disable(gl.SCISSOR_TEST);
      G.common(D); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(D.u.uT, 0);
      gl.uniform1f(D.u.uK, k); gl.uniform1f(D.u.uCalm, calm); gl.uniform1f(D.u.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
  return G;
}
