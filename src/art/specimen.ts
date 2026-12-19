import { FORMS, sampleOf } from '../data/samples';

/** Every sample in its clear cube, drawn by one shader. */

const VERTEX = 'attribute vec2 at;void main(){gl_Position=vec4(at,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 size, corner;
uniform mat3 turn;
uniform int form;
uniform float rough, metal, seed, time;
uniform vec3 base, glow;

float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float hash3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float box(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
mat2 spin(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }

// A broken lump: flat faces in directions spread evenly around a ball.
float chunk(vec3 p, float r){
  float d = -9.;
  for (int i = 0; i < 13; i++) {
    float f = float(i), y = 1. - (f + .5) / 6.5, a = f * 2.39996 + seed;
    vec3 n = normalize(vec3(sqrt(1. - y * y) * cos(a), y, sqrt(1. - y * y) * sin(a)) + .5 * (vec3(hash(f + seed), hash(f + seed + 20.), hash(f + seed + 40.)) - .5));
    d = max(d, dot(p, n) - r * (.74 + .34 * hash(f * 3.1 + seed)));
  }
  return d;
}
// Six-sided needles growing out of one point.
float needles(vec3 p){
  float d = 9.;
  for (int i = 0; i < 6; i++) {
    float f = float(i) + seed * 7.;
    vec3 q = p + vec3(0., .6, 0.);
    q.xz *= spin(hash(f) * 6.28);
    q.xy *= spin((hash(f + 9.) - .5) * 1.5);
    q.xz *= spin(hash(f + 5.) * 6.28);
    float h = .8 + .62 * hash(f + 3.), r = .16 + .13 * hash(f + 6.);
    vec2 a = abs(q.xz);
    float side = max(a.x * .866 + a.y * .5, a.y) - r;
    d = min(d, max(max(side, (q.y - h + (a.x + a.y) * .62)), -q.y));
  }
  return d;
}
// Bismuth grows as square stairs.
float stairs(vec3 p){
  p.xz *= spin(.35); p.xy *= spin(.22);
  float d = 9.;
  for (int i = 0; i < 5; i++) {
    float f = float(i);
    float outer = box(p - vec3(0., -.42 + f * .17, 0.), vec3(.64 - f * .07, .085, .64 - f * .07), .01);
    float inner = box(p - vec3(0., -.42 + f * .17, 0.), vec3(.50 - f * .075, .2, .50 - f * .075), .01);
    d = min(d, i == 0 ? outer : max(outer, -inner));
  }
  return min(d, box(p - vec3(.36, -.06, -.3), vec3(.2, .4, .2), .01));
}
float shape(vec3 p){
  if (form == 3) return (length(p * vec3(.86, 1.14, 1.)) - .6 + .30 * (noise(p * 2.4 + seed) - .5) + .10 * (noise(p * 6. + seed) - .5)) * .7;
  if (form == 4) return max(chunk(p, .74), length(p) - .86) - .008;
  if (form == 5) return needles(p) - .006;
  if (form == 6) { vec3 q = p; q.xz *= spin(.5); q.x *= 1. + .12 * q.y; return box(q, vec3(.74, .25, .4), .06) + .012 * noise(q * 9. + seed) * rough; }
  if (form == 7) return length(p * vec3(1., 1.16, 1.)) - .56;
  if (form == 8) { float r = length(p.xz); return max(p.y + .78 + r * .62 - .62 + .09 * noise(p * 7. + seed), max(-p.y - .62, r - .95)) * .55; }
  if (form == 10) {
    float d = length(p * vec3(.8, 1.25, .86) - vec3(-.08, -.42, .06)) - .44;
    d = smin(d, length(p - vec3(.5, -.36, .34)) - .17, .1);
    return min(d, length(p - vec3(-.52, -.4, .46)) - .12) * .75;
  }
  if (form == 11) return stairs(p);
  return 9.;
}
vec3 bend(vec3 p){
  vec2 e = vec2(.0025, 0.);
  vec3 n = vec3(shape(p + e.xyy) - shape(p - e.xyy), shape(p + e.yxy) - shape(p - e.yxy), shape(p + e.yyx) - shape(p - e.yyx));
  if (rough > .2) n = normalize(n) + .5 * rough * rough * (vec3(noise(p * 34.), noise(p * 34. + 9.), noise(p * 34. + 19.)) - .5);
  return normalize(n);
}

float panel(vec3 d, vec3 to, vec3 side, vec2 half_, float soft){
  float f = dot(d, to);
  if (f <= 0.) return 0.;
  vec2 q = abs(vec2(dot(d, side), dot(d, cross(to, side)))) / f;
  return smoothstep(half_.x + soft, half_.x - soft, q.x) * smoothstep(half_.y + soft, half_.y - soft, q.y);
}
// A photo studio: one big lamp, one narrow one, and a dark room.
vec3 studio(vec3 d, float r){
  float soft = .03 + r * .9;
  vec3 c = mix(vec3(.035, .04, .045), vec3(.22, .24, .255), smoothstep(-.5, 1., d.y));
  c += vec3(2.5, 2.45, 2.35) * panel(d, normalize(vec3(-.62, .66, .55)), normalize(vec3(.66, .0, .74)), vec2(.62, .38), soft) / (1. + r * 1.6);
  c += vec3(1.5, 1.6, 1.75) * panel(d, normalize(vec3(.94, .12, .25)), normalize(vec3(-.25, 0., .94)), vec2(.13, 1.), soft) / (1. + r * 2.);
  c += vec3(.9, .95, 1.) * panel(d, normalize(vec3(-.2, .3, -1.)), vec3(1., 0., 0.), vec2(.9, .22), soft) / (1. + r * 2.);
  return c;
}
float fresnel(float c, float f0){ return f0 + (1. - f0) * pow(1. - clamp(c, 0., 1.), 5.); }

#define TALL (form == 9 ? .3 : .5)
#define WIDE (form == 9 ? .42 : .27)
// A glass bulb for everything that would run or float away.
float bulb(vec3 p){ p.y -= clamp(p.y, -TALL, TALL); return length(p) - WIDE; }

vec4 inside(vec3 o, vec3 d, float far){
  vec3 light = vec3(0.);
  float a = 0.;
  if (form == 0) {
    for (int i = 0; i < 4; i++) {
      float f = float(i) + seed;
      vec3 q = (vec3(hash(f), hash(f + 4.), hash(f + 8.)) - .5) * 1.1;
      float off = length(cross(q - o, d));
      float blink = pow(.5 + .5 * sin(time * (1.1 + hash(f)) + f * 2.), 12.);
      light += glow * blink * (.0009 / (off * off + .0007));
    }
    return vec4(light, 0.);
  }
  if (form == 1 || form == 2 || form == 9) {
    float t = 0., near = 9., path = 0.;
    vec3 hit = vec3(0.); bool in_ = false; bool wet = false; vec3 wetAt = vec3(0.);
    for (int i = 0; i < 60; i++) {
      vec3 p = o + d * t;
      float b = bulb(p);
      near = min(near, b);
      if (b < .004 && !in_) { in_ = true; hit = p; }
      if (in_ && b > .01 && path > .02) break;
      float s = in_ ? .03 : max(b, .004);
      if (in_ && b < 0.) {
        path += s;
        if (form == 9 && !wet && (turn * p).y < -.1 + .012 * sin(p.x * 9. + time)) { wet = true; wetAt = p; break; }
      }
      t += s;
      if (t > far) break;
    }
    if (in_) {
      vec3 n = normalize(vec3(hit.x, hit.y - clamp(hit.y, -TALL, TALL), hit.z));
      float f = fresnel(-dot(d, n), .05);
      float flicker = form == 1 ? 1. + .05 * sin(time * 7.) : 1.;
      if (form == 1) { float k = min(path / .54, 1.); light += (glow * (.25 + 1.5 * k * k) + vec3(.9) * pow(k, 9.)) * flicker; a = .35 + .5 * k; }
      else if (form == 2) { light += base * path * 1.1; a = clamp(path * 1.3, 0., .75); }
      else if (wet) { vec3 wn = normalize(vec3(wetAt.x, wetAt.y - clamp(wetAt.y, -TALL, TALL), wetAt.z)); light += base * (.5 + .5 * studio(turn * reflect(d, wn), .5)) + .05; a = 1.; }
      else { light += vec3(.55, .16, .03) * path * .35; a = clamp(path * .5, 0., .5); }
      light += studio(turn * reflect(d, n), .02) * f;
      a = max(a, f * .8);
    }
    if (form == 1) light += glow * .34 * exp(-max(near, 0.) * 3.2);
    return vec4(light, a);
  }
  float t = 0.;
  float closest = 9.;
  for (int i = 0; i < 80; i++) {
    float s = shape(o + d * t);
    closest = min(closest, s);
    if (s < .0012) {
      vec3 p = o + d * t, n = bend(p), r = reflect(d, n);
      vec3 wn = turn * n, wr = turn * r;
      float face = -dot(d, n);
      float shadow = clamp(.35 + .65 * shape(p + n * .16) / .16, .25, 1.);
      vec3 tone = base;
      if (form == 11) tone = .35 + .42 * cos(6.283 * (vec3(.0, .33, .62) + p.y * .75 + face * .4 + .35 * noise(p * 1.6)));
      vec3 lit = vec3(.16) + 1.25 * max(dot(wn, normalize(vec3(-.5, .72, .5))), 0.) + .25 * max(dot(wn, vec3(.94, .12, .25)), 0.);
      vec3 shine = studio(wr, rough);
      vec3 c = metal > .5
        ? tone * (shine * 1.15 + lit * (.12 + .5 * rough)) + vec3(.5) * shine * fresnel(face, 0.)
        : tone * lit * .95 + shine * fresnel(face, .05) * (1.15 - rough);
      c = c * shadow + glow * (.55 + .5 * (1. - face));
      return vec4(c, 1.);
    }
    t += s;
    if (t > far) break;
  }
  light += glow * .3 * exp(-closest * 5.);
  return vec4(light, 0.);
}

vec2 slab(vec3 o, vec3 d){
  vec3 m = 1. / d, k = abs(m) , a = -m * o - k, b = -m * o + k;
  return vec2(max(max(a.x, a.y), a.z), min(min(b.x, b.y), b.z));
}
vec3 faceOf(vec3 p){ vec3 a = abs(p); return a.x > a.y && a.x > a.z ? vec3(sign(p.x), 0., 0.) : a.y > a.z ? vec3(0., sign(p.y), 0.) : vec3(0., 0., sign(p.z)); }
// How close a point on a face is to the rim of that face.
float rim(vec3 p){ vec3 a = abs(p); float hi = max(a.x, max(a.y, a.z)), lo = min(a.x, min(a.y, a.z)); return a.x + a.y + a.z - hi - lo; }

void main(){
  vec2 uv = ((gl_FragCoord.xy - corner) * 2. - size) / size.y;
  vec3 wo = vec3(0., 0., 6.4), wd = normalize(vec3(uv * .292, -1.));
  vec3 o = wo * turn, d = wd * turn;
  vec2 s = slab(o, d);
  if (s.x > s.y) { gl_FragColor = vec4(0.); return; }
  vec3 p = o + d * s.x, n = faceOf(p);
  vec3 rd = refract(d, n, 1. / 1.07);
  float far = slab(p + rd * .001, rd).y;
  vec4 c = inside(p, rd, far);
  vec3 q = p + rd * far;

  float F = fresnel(-dot(d, n), .045);
  vec3 sheen = studio(turn * reflect(d, n), .05);
  float edge = smoothstep(.955, .985, rim(p)), back = smoothstep(.95, .99, rim(q));
  // Acrylic: a breath of haze, bright rims, and the lamps mirrored in the near faces.
  vec3 rgb = c.rgb + (1. - c.a) * (vec3(.018, .021, .022) + back * .10 * (.5 + studio(turn * faceOf(q), .4)));
  float a = max(c.a, .10 + back * .2);
  rgb = rgb * (1. - F) + sheen * F * 1.1 + edge * (.10 + .20 * studio(turn * normalize(n + p * .6), .25));
  a = max(a, F + edge * .45);
  rgb = rgb / (1. + .22 * rgb);
  rgb = pow(max(rgb, 0.), vec3(1. / 2.2));
  a = clamp(max(a, max(rgb.r, max(rgb.g, rgb.b)) * .92), 0., 1.);
  gl_FragColor = vec4(min(rgb, vec3(a)), a);
}`;

/** The place on the page for one sample. Put it in something with data-turn, and people can turn it by hand. */
export const sampleHtml = (n: number) => `<canvas class="sample" data-sample="${n}" width="2" height="2" aria-hidden="true"></canvas>`;

export interface Pose {
  yaw: number;
  pitch: number;
}

export interface Job {
  target: CanvasRenderingContext2D;
  n: number;
  pose: Pose;
  seconds: number;
}

/** Samples are drawn side by side on one hidden sheet, because copying one sheet is much faster than one canvas per sample. */
const SHEET = 1536;

type Surface = HTMLCanvasElement | OffscreenCanvas;
type Painter = (jobs: readonly Job[]) => void;
let painter: Painter | null | undefined;

function surfaceWithGl(): { surface: Surface; gl: WebGLRenderingContext } | null {
  const options = { alpha: true, premultipliedAlpha: true, antialias: false };
  if (typeof OffscreenCanvas !== 'undefined') {
    const surface = new OffscreenCanvas(SHEET, SHEET);
    const gl = surface.getContext('webgl', options);
    if (gl) return { surface, gl };
  }
  const surface = document.createElement('canvas');
  surface.width = surface.height = SHEET;
  const gl = surface.getContext('webgl', options) as WebGLRenderingContext | null;
  return gl && { surface, gl };
}

function setUp(): Painter | null {
  const ready = surfaceWithGl();
  if (!ready) return null;
  const { surface, gl } = ready;
  // After the graphics card drops everything, start again with the next frame.
  surface.addEventListener('webglcontextlost', () => { painter = undefined; });
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'at');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('The samples cannot be drawn.', gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader)).join('\n'));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.clearColor(0, 0, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const spots = { size: at('size'), corner: at('corner'), turn: at('turn'), form: at('form'), rough: at('rough'), metal: at('metal'), seed: at('seed'), time: at('time'), base: at('base'), glow: at('glow') };

  function draw({ n, pose, seconds }: Job, x: number, y: number, pixels: number): void {
    const { form, base, rough, metal, glow, seed } = sampleOf(n);
    const [cy, sy, cp, sp] = [Math.cos(pose.yaw), Math.sin(pose.yaw), Math.cos(pose.pitch), Math.sin(pose.pitch)];
    gl.viewport(x, y, pixels, pixels);
    gl.uniform2f(spots.size, pixels, pixels);
    gl.uniform2f(spots.corner, x, y);
    gl.uniformMatrix3fv(spots.turn, false, [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
    gl.uniform1i(spots.form, FORMS[form]);
    gl.uniform1f(spots.rough, rough);
    gl.uniform1f(spots.metal, metal ? 1 : 0);
    gl.uniform1f(spots.seed, seed);
    gl.uniform1f(spots.time, seconds);
    gl.uniform3fv(spots.base, base);
    gl.uniform3fv(spots.glow, glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Copies the finished sheet to the canvases on the page. */
  function handOut(places: { job: Job; x: number; y: number; pixels: number }[]): void {
    const sheet = 'transferToImageBitmap' in surface ? surface.transferToImageBitmap() : surface;
    for (const { job: { target }, x, y, pixels } of places) {
      target.clearRect(0, 0, pixels, pixels);
      target.drawImage(sheet, x, SHEET - y - pixels, pixels, pixels, 0, 0, pixels, pixels);
    }
    if ('close' in sheet) sheet.close();
  }

  return (jobs) => {
    let places: Parameters<typeof handOut>[0] = [];
    let [x, y, row] = [0, 0, 0];
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const job of jobs) {
      const pixels = job.target.canvas.width;
      if (x + pixels > SHEET) [x, y, row] = [0, y + row, 0];
      if (y + pixels > SHEET) {
        handOut(places);
        places = [];
        [x, y, row] = [0, 0, 0];
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      draw(job, x, y, pixels);
      places.push({ job, x, y, pixels });
      x += pixels;
      row = Math.max(row, pixels);
    }
    if (places.length) handOut(places);
  };
}

/** Draws samples onto square canvases. Returns false when this browser cannot do it. */
export function paintSamples(jobs: readonly Job[]): boolean {
  if (painter === undefined) painter = setUp();
  painter?.(jobs);
  return !!painter;
}
