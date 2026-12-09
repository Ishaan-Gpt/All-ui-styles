// liquidglass/lens.js: the liquid-glass renderer. One full-screen WebGL2 pass over the content texture:
// every control and Moovi himself are 2D signed-distance shapes (smooth-unioned, so they merge like liquid), lifted
// into a slab with a flat top and a round bevel (Moovi: a full dome). Per pixel: refraction (the bevel pulls in the
// world beyond the edge, the top magnifies), chromatic dispersion, frost (pre-blurred texture), vibrancy, a specular
// rim facing the light, a weaker counter-rim, a 1 px inner border, a caustic crescent and a soft drop shadow.
const VS = `#version 300 es
layout(location=0) in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D uBg, uBl;
uniform vec2 uRes; uniform float uScale, uRH;
uniform int uN;
uniform vec4 uE[14]; uniform vec4 uP[14];     // element: centre.xy, half-size.xy | radius, bevel, frost, tint
uniform vec4 uBody, uFeet, uArmL, uArmR, uRad, uHalo, uHalo2; uniform vec2 uSpk[8]; uniform float uHub;
uniform float uMK, uUK, uMag, uMoovi; uniform vec4 uLight; uniform vec4 uDrop;  // drop: alpha, mag, -, -
out vec4 o;
const vec3 ICE = vec3(.81, .90, .97);
float smin(float a, float b, float k){ if (k <= .001) return min(a, b); float h = clamp(.5 + .5*(b - a)/k, 0., 1.); return mix(b, a, h) - k*h*(1. - h); }
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float sdSeg(vec2 p, vec2 a, vec2 b, float r){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba)/dot(ba, ba), 0., 1.); return length(pa - ba*h) - r; }
float sdEll(vec2 p, vec2 r){ float k0 = length(p/r); float k1 = length(p/(r*r)); return k0*(k0 - 1.)/max(k1, 1e-4); }
float dBodyF(vec2 p){
  float u = uRad.w;
  float d = sdEll(p - uBody.xy, uBody.zw);
  d = smin(d, length(p - uFeet.xy) - uRad.x, 12.*u);
  d = smin(d, length(p - uFeet.zw) - uRad.x, 12.*u);
  float aL = smin(sdSeg(p, uArmL.xy, uArmL.zw, uRad.y), length(p - uArmL.zw) - uRad.z, 5.*u);
  float aR = smin(sdSeg(p, uArmR.xy, uArmR.zw, uRad.y), length(p - uArmR.zw) - uRad.z, 5.*u);
  return smin(d, min(aL, aR), 7.*u);
}
float limbW(vec2 p){
  float u = uRad.w;
  float d = sdEll(p - uBody.xy, uBody.zw);
  float f = min(length(p - uFeet.xy), length(p - uFeet.zw)) - uRad.x;
  float aL = min(sdSeg(p, uArmL.xy, uArmL.zw, uRad.y), length(p - uArmL.zw) - uRad.z);
  float aR = min(sdSeg(p, uArmR.xy, uArmR.zw, uRad.y), length(p - uArmR.zw) - uRad.z);
  return max(smoothstep(-6.*u, 4.*u, d - min(aL, aR)), .6*smoothstep(-4.*u, 6.*u, d - f));
}
float dHaloF(vec2 p){
  float u = uRad.w; vec2 h = p - uHalo.xy; float L = length(h);
  float reach = 41.*u + uHalo2.z;
  if (L > reach + 120.) return 1e4;
  float cr = cos(-uHalo2.y), sr = sin(-uHalo2.y);
  vec2 q = vec2(cr*h.x - sr*h.y, sr*h.x + cr*h.y); q.y /= uHalo2.x;
  float d = (abs(length(q) - uHalo.z) - uHalo.w)*mix(uHalo2.x, 1., .55);
  for (int i = 0; i < 8; i++){ d = smin(d, sdSeg(p, uHalo.xy, uSpk[i], uHalo2.w), 1.6*u); d = smin(d, length(p - uSpk[i]) - uHalo2.z, 2.2*u); }
  return smin(d, L - uHub, 2.*u);
}
// scene: total distance + which family (Moovi weight) + nearest UI element
float dUI(vec2 p, out int idx){
  float d = 1e5, best = 1e5; idx = 1;
  for (int i = 1; i < 14; i++){ if (i >= uN) break; float di = sdBox(p - uE[i].xy, uE[i].zw, uP[i].x); if (di < best){ best = di; idx = i; } d = smin(d, di, uUK); }
  return d;
}
float scene(vec2 p, out float wM, out int idx, out float isHalo){
  float du = dUI(p, idx);
  float db = 1e5, dh = 1e5; isHalo = 0.;
  if (uMoovi > .5){
    vec2 bb = abs(p - vec2(uBody.x, uBody.y - 150.*uRad.w*.5)) - vec2(95.*uRad.w, 125.*uRad.w);
    float bd = length(max(bb, 0.));
    if (bd > 120.){ db = 1e4; dh = 1e4; } else { db = dBodyF(p); dh = dHaloF(p); }
  }
  float dm = min(db, dh); isHalo = step(dh, db);
  wM = smoothstep(-6., 6., du - dm);
  return smin(du, dm, uMK);
}
float sceneD(vec2 p){ float w, h; int i; return scene(p, w, i, h); }
vec3 bgAt(vec2 q, float frost){ vec2 uv = clamp(q/uRes, vec2(.0005), vec2(.9995)); vec3 a = texture(uBg, uv).rgb; if (frost > .01) a = mix(a, texture(uBl, uv).rgb, frost); return a; }
vec3 refr(vec2 q, vec2 off, float frost, float disp){
  return vec3(bgAt(q + off*(1. + disp), frost).r, bgAt(q + off, frost).g, bgAt(q + off*(1. - disp), frost).b);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRH - gl_FragCoord.y)*uScale;
  float wM, isH; int idx;
  float d = scene(p, wM, idx, isH);
  vec3 col;
  if (d > 46.){ col = texture(uBg, p/uRes).rgb; }
  else {
    float e = .75*uScale;
    vec2 gr = vec2(sceneD(p + vec2(e, 0.)) - d, sceneD(p + vec2(0., e)) - d)/e;
    vec2 gd = normalize(gr + 1e-5);
    vec3 outside = texture(uBg, p/uRes).rgb;
    float dOff = d - gr.y*16. - gr.x*6.;
    outside *= 1. - (1. - smoothstep(-10., 38., dOff))*.26;
    if (d > 1.5){ col = outside; }
    else {
      float s = max(-d, 0.);
      float wl = (uMoovi > .5 && wM > .01) ? limbW(p) : 0.;
      float bev = mix(uP[idx].y, mix(mix(50.*uRad.w, 9.5*uRad.w, wl), 6.*uRad.w, isH), wM);
      float x = clamp(s/bev, 0., 1.), cx = sqrt(max(1. - (1. - x)*(1. - x), 1e-4));
      float slope = min((1. - x)/cx, 5.);
      vec3 n = normalize(vec3(gd*slope, 1.));
      float frost = mix(uP[idx].z, 0., wM), tint = mix(uP[idx].w, .21, wM);
      // magnification: about the body centre (Moovi) or the element centre (controls)
      vec2 c = mix(uE[idx].xy, isH > .5 ? uHalo.xy : uBody.xy, wM);
      float mag = mix(1.035, isH > .5 ? 1.08 : uMag, wM);
      vec2 q = c + (p - c)/mag;
      float amt = bev*(1. - cx)*mix(.95, .85, wM);
      vec2 off = gd*amt;
      float disp = .07 - .02*wM;
      vec3 g = refr(q, off, frost, disp);
      // selection droplet: a second, stronger lens floating over the tab bar
      float dd = sdBox(p - uE[0].xy, uE[0].zw, uP[0].x);
      float dropA = uDrop.x*(1. - smoothstep(-1., 1., dd));
      vec3 rimD = vec3(0.);
      if (dropA > 0.){
        float sd = max(-dd, 0.), xd = clamp(sd/uP[0].y, 0., 1.), cd = sqrt(max(1. - (1. - xd)*(1. - xd), 1e-4));
        vec2 gD = normalize(p - uE[0].xy + 1e-4); gD = normalize(vec2(sign(p.x - uE[0].x)*max(abs(p.x - uE[0].x) - uE[0].z + uP[0].x, 0.), p.y - uE[0].y) + 1e-4);
        vec2 q2 = uE[0].xy + (p - uE[0].xy)/uDrop.y + gD*uP[0].y*(1. - cd);
        vec3 g2 = refr(q2, vec2(0.), .0, .1);
        g2 = mix(g2, vec3(1.), .14);
        float e2 = 1. - cd; rimD = vec3(.9)*pow(e2, 2.)*(.5 + .5*max(dot(gD, normalize(uLight.xy)), 0.));
        g = mix(g, g2 + rimD, dropA);
      }
      // vibrancy + tint (Moovi: his ice)
      float l = dot(g, vec3(.299, .587, .114));
      g = mix(vec3(l), g, 1.18)*1.05 + .015;
      g = mix(g, mix(vec3(1.), ICE, wM), tint);
      // specular rim facing the light, weaker counter-rim, inner border, fresnel
      float edge = 1. - n.z;
      vec2 L = normalize(uLight.xy);
      float fa = dot(gd, L);
      float sweep = exp(-pow(dot(p, normalize(vec2(1., .55))) - uLight.z, 2.)/(2.*90.*90.))*uLight.w;
      float hi = pow(edge, 1.4)*(.85*pow(max(fa, 0.), 1.4) + .30*pow(max(-fa, 0.), 1.6)) + sweep*pow(edge, .7)*.9;
      g += vec3(1., .99, .97)*hi;
      g = mix(g, mix(vec3(.96, .97, 1.), vec3(.84, .93, 1.), wM), pow(edge, 3.)*(.22 + .12*wM));
      g += vec3(.55)*(1. - smoothstep(.6, 2.2, s))*(.45 + .55*max(fa, 0.));                 // 1 px inner light border
      g *= 1. - .16*wM*smoothstep(.02, .12, x)*(1. - smoothstep(.12, .35, x))*(1. - isH);        // dark band inside a thick lens rim
      float cau = wM*(1. - isH)*smoothstep(.15, .45, x)*(1. - smoothstep(.45, .85, x))*pow(max(-fa, 0.), 2.);
      g += vec3(1., .96, .9)*.22*cau;                                                           // caustic crescent opposite the light
      g += sweep*.06*(1. - edge);
      float a = clamp(.5 - d, 0., 1.);
      col = mix(outside, g, a);
    }
  }
  o = vec4(col, 1.);
}`;

let G = null;
export function initLens(scale = 1) {
  const RW = Math.round(1920 / scale), RH = Math.round(1080 / scale);
  const cv = new OffscreenCanvas(RW, RH), gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('lens: ' + gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('lens link: ' + gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const tBg = tex(), tBl = tex();
  const U = {}; for (const n of ['uBg', 'uBl', 'uRes', 'uScale', 'uRH', 'uN', 'uE', 'uP', 'uBody', 'uFeet', 'uArmL', 'uArmR', 'uRad', 'uHalo', 'uHalo2', 'uSpk', 'uHub', 'uMK', 'uUK', 'uMag', 'uMoovi', 'uLight', 'uDrop']) U[n] = gl.getUniformLocation(p, n);
  gl.uniform1i(U.uBg, 0); gl.uniform1i(U.uBl, 1);
  G = { gl, cv, p, tBg, tBl, U, RW, RH, scale, E: new Float32Array(56), P: new Float32Array(56), S: new Float32Array(16) };
  return G;
}
// s: { bg, bl (canvases), els: [[cx,cy,hx,hy, r,bevel,frost,tint], ...] (els[0] = droplet), m: moovi geometry in px or null,
//      mk, uk, mag, light:[lx,ly,sweepPos,sweepAmt], drop:[alpha, mag] }
export function drawLens(s) {
  const { gl, U } = G;
  gl.viewport(0, 0, G.RW, G.RH);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.bg);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.tBl); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.bl);
  gl.uniform2f(U.uRes, 1920, 1080); gl.uniform1f(U.uScale, G.scale); gl.uniform1f(U.uRH, G.RH);
  G.E.fill(0); G.P.fill(0);
  s.els.forEach((e, i) => { for (let k = 0; k < 4; k++) { G.E[i * 4 + k] = e[k]; G.P[i * 4 + k] = e[4 + k]; } });
  gl.uniform1i(U.uN, s.els.length); gl.uniform4fv(U.uE, G.E); gl.uniform4fv(U.uP, G.P);
  const m = s.m;
  gl.uniform1f(U.uMoovi, m ? 1 : 0);
  if (m) {
    gl.uniform4f(U.uBody, m.body.x, m.body.y, m.body.rx, m.body.ry);
    gl.uniform4f(U.uFeet, m.feet[0].x, m.feet[0].y, m.feet[1].x, m.feet[1].y);
    gl.uniform4f(U.uArmL, m.arms[0].a.x, m.arms[0].a.y, m.arms[0].b.x, m.arms[0].b.y);
    gl.uniform4f(U.uArmR, m.arms[1].a.x, m.arms[1].a.y, m.arms[1].b.x, m.arms[1].b.y);
    gl.uniform4f(U.uRad, m.footR, m.armR, m.handR, m.ppu);
    gl.uniform4f(U.uHalo, m.halo.x, m.halo.y, m.halo.R, m.halo.T); gl.uniform4f(U.uHalo2, m.halo.tilt, m.halo.roll, m.halo.knob, m.halo.spoke);
    m.halo.spokes.forEach((sp, i) => { G.S[i * 2] = sp.x; G.S[i * 2 + 1] = sp.y; }); gl.uniform2fv(U.uSpk, G.S); gl.uniform1f(U.uHub, m.halo.hub);
  }
  gl.uniform1f(U.uMK, s.mk || 0); gl.uniform1f(U.uUK, s.uk || 0); gl.uniform1f(U.uMag, s.mag || 1.25);
  gl.uniform4f(U.uLight, ...s.light); gl.uniform4f(U.uDrop, s.drop[0], s.drop[1], 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return G.cv;
}
