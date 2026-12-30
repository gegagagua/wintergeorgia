import { GRID, patches, type PatchName } from "./patches";

/**
 * Small WebGL2 renderer for the relief scenes. No 3D library: one height field,
 * one road ribbon, falling snow. The caller owns the camera and the clock.
 */

export type Camera = {
  /** Point looked at, in degrees. */
  lat: number;
  lng: number;
  /** Compass direction the camera looks towards, degrees. */
  heading: number;
  /** Degrees above the horizon. */
  pitch: number;
  /** Kilometres from the point. */
  distance: number;
  /** Moves the point on screen: -1..1 of half the width / height. */
  shiftX?: number;
  shiftY?: number;
};

type Vec3 = [number, number, number];
type Patch = { texture: WebGLTexture; heights: Float32Array; road: WebGLBuffer; roadPoints: Vec3[]; roadCount: number };

const LIFT = 1.55; // Heights are drawn taller than real so relief reads from above.

const VERT = `#version 300 es
precision highp float;
uniform mat4 uView; uniform sampler2D uA, uB; uniform float uMix;
in vec2 aUv; out vec2 vUv; out vec3 vPos; out float vAlt;
void main(){
  float a = texture(uA, aUv).w, b = texture(uB, aUv).w;
  float wave = smoothstep(0., 1., clamp(uMix * 1.6 - length(aUv - .5) * .85, 0., 1.));
  float h = mix(a, b, wave);
  vUv = aUv; vAlt = h; vPos = vec3(aUv.x - .5, h, aUv.y - .5);
  gl_Position = uView * vec4(vPos, 1.);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uA, uB; uniform float uMix, uFogNear, uFogFar, uVeil, uAspect; uniform vec3 uEye, uSun; uniform vec2 uSize;
uniform vec3 cGlacier, cNight, cSnow, cIce, cDawn;
in vec2 vUv; in vec3 vPos; in float vAlt; out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
void main(){
  float wave = smoothstep(0., 1., clamp(uMix * 1.6 - length(vUv - .5) * .85, 0., 1.));
  vec3 n = normalize(mix(texture(uA, vUv).xyz, texture(uB, vUv).xyz, wave));
  mat2 r = mat2(.8, .6, -.6, .8);
  vec2 q = r * vUv;
  float g1 = noise(q * 260.), g2 = noise(r * q * 640. + 7.);
  // A little roughness hides the 200 m grid without speckling the slopes.
  n = normalize(n + (vec3(g1, 0., noise(q * 260. + 31.)) - vec3(.5, 0., .5)) * .13 + (vec3(g2, 0., noise(r * q * 640. + 51.)) - vec3(.5, 0., .5)) * .09);
  float light = clamp(dot(n, uSun), 0., 1.);
  float steep = 1. - n.y;
  // Bare rock where it is too steep for snow, forest in the valleys.
  float rock = smoothstep(.40, .60, steep + (g1 - .5) * .10);
  float wood = (1. - smoothstep(.012, .036, vAlt + (g1 - .5) * .008)) * smoothstep(.03, .16, steep);
  float day = smoothstep(.03, .74, light);
  vec3 shade = mix(cGlacier, cIce, .42);
  vec3 snow = mix(shade, mix(cSnow, cIce, .03), day);
  // First light warms only the slopes that face it, more so high up.
  snow = mix(snow, cDawn, .30 * smoothstep(.62, .95, light) * smoothstep(.03, .12, vAlt));
  vec3 stone = mix(mix(cNight, cGlacier, .5), mix(cGlacier, cIce, .5), light);
  vec3 c = mix(snow, stone, rock * .78);
  c = mix(c, mix(cNight, cGlacier, .55 + light * .6), wood * .6);
  // Contour lines, one per ~120 m.
  float k = vAlt * 260.; float w = fwidth(k);
  float line = 1. - smoothstep(0., 1.4, abs(fract(k - .5) - .5) / max(w, 1e-4));
  c = mix(c, cIce, line * .26 * (1. - smoothstep(.25, .8, w)));
  float d = distance(uEye, vPos);
  float fog = smoothstep(uFogNear, uFogFar, d);
  float edge = smoothstep(.40, .495, max(abs(vUv.x - .5), abs(vUv.y - .5)));
  vec2 s = gl_FragCoord.xy / uSize;
  // Mist behind the headline so text stays readable.
  float veil = uVeil * (uAspect > 1. ? 1. - smoothstep(.22, .62, s.x + (s.y - .6) * .12) : smoothstep(.34, .52, s.y));
  float a = (1. - max(fog, edge)) * (1. - veil * (uAspect > 1. ? .88 : .95));
  o = vec4(mix(cGlacier, c, a), 1.);
}`;

const ROAD_VERT = `#version 300 es
precision highp float;
uniform mat4 uView; uniform float uAspect, uWidth;
in vec3 aPos; in vec3 aNext; in vec2 aSide; out float vT;
void main(){
  vec4 p = uView * vec4(aPos, 1.), q = uView * vec4(aNext, 1.);
  vec2 d = q.xy / q.w - p.xy / p.w; d.x *= uAspect; d = normalize(d + 1e-6);
  vec2 off = vec2(-d.y / uAspect, d.x) * aSide.x * uWidth;
  p.xy += off * p.w; p.z -= .0012 * p.w; vT = aSide.y; gl_Position = p;
}`;
const ROAD_FRAG = `#version 300 es
precision highp float;
uniform float uDone, uAlpha, uVeil, uAspect; uniform vec2 uSize; uniform vec3 cDawn; in float vT; out vec4 o;
void main(){ if (vT > uDone) discard;
  float x = gl_FragCoord.x / uSize.x;
  // Keeps clear of the headline on wide screens.
  o = vec4(cDawn, 1.) * uAlpha * (uAspect > 1. ? mix(1., smoothstep(.36, .50, x), uVeil) : 1.); }`;

const SNOW_VERT = `#version 300 es
precision highp float;
uniform float uTime, uDpr; uniform vec2 uDrift; in vec4 aSeed; out float vA;
void main(){
  float z = .35 + aSeed.z * .65;
  float y = fract(aSeed.y - uTime * .035 * z * (1. + aSeed.w * .6));
  float x = fract(aSeed.x + uTime * .012 * z + sin(uTime * .5 + aSeed.w * 6.3) * .008 + uDrift.x * .05 * z);
  gl_Position = vec4(x * 2.1 - 1.05, y * 2.1 - 1.05 + uDrift.y * .05 * z, 0., 1.);
  gl_PointSize = (1.2 + z * z * 3.4) * uDpr; vA = .18 + z * .5;
}`;
const SNOW_FRAG = `#version 300 es
precision highp float;
uniform vec3 cSnow; in float vA; out vec4 o;
void main(){ float r = length(gl_PointCoord - .5); float a = vA * smoothstep(.5, .1, r); o = vec4(cSnow, 1.) * a; }`;

const pause = () => new Promise<void>((done) => setTimeout(done, 0));

const cache = new Map<PatchName, Promise<Float32Array>>();

/** Heights in metres, row by row from the north-west corner. */
export function loadHeights(name: PatchName): Promise<Float32Array> {
  let hit = cache.get(name);
  if (!hit) {
    hit = (async () => {
      const res = await fetch(`/terrain/${name}.bin`);
      if (!res.ok || !res.body) throw new Error(`terrain ${name}: ${res.status}`);
      const bytes = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
      const out = new Float32Array(GRID * GRID);
      let at = 0;
      for (let row = 0; row < GRID; row++) {
        let value = row ? (out[(row - 1) * GRID] ?? 0) / 2 : 0;
        for (let col = 0; col < GRID; col++) {
          let z = 0;
          for (let shift = 0; ; shift += 7) {
            const b = bytes[at++] ?? 0;
            z |= (b & 127) << shift;
            if (b < 128) break;
          }
          value += z & 1 ? -(z + 1) / 2 : z / 2;
          out[row * GRID + col] = value * 2;
        }
      }
      return out;
    })();
    hit.catch(() => cache.delete(name));
    cache.set(name, hit);
  }
  return hit;
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

function cssColor(name: string): Vec3 {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace("#", "");
  const n = parseInt(hex, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export class TerrainScene {
  private gl: WebGL2RenderingContext;
  private programs: { land: WebGLProgram; road: WebGLProgram; snow: WebGLProgram };
  private loaded = new Map<PatchName, Patch>();
  private uniforms = new Map<string, WebGLUniformLocation | null>();
  private grid: { uv: WebGLBuffer; index: WebGLBuffer; count: number };
  private seeds: WebGLBuffer;
  private colors: Record<string, Vec3>;
  private matrix = new Float32Array(16);
  private from: PatchName | null = null;
  private to: PatchName | null = null;
  private flakes: number;
  /** 0 shows the old area, 1 the new one. */
  mix = 1;
  /** Share of the road drawn. */
  road = 0;
  veil = 1;

  constructor(
    private canvas: HTMLCanvasElement,
    { flakes = 260 }: { flakes?: number } = {},
  ) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power" });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    this.flakes = flakes;
    this.programs = {
      land: this.program(VERT, FRAG),
      road: this.program(ROAD_VERT, ROAD_FRAG),
      snow: this.program(SNOW_VERT, SNOW_FRAG),
    };
    this.colors = {
      cGlacier: cssColor("--gw-glacier"),
      cNight: cssColor("--gw-night"),
      cSnow: cssColor("--gw-snow"),
      cIce: cssColor("--gw-ice"),
      cDawn: cssColor("--gw-dawn-soft"),
    };
    const uv = new Float32Array(GRID * GRID * 2);
    for (let j = 0, i = 0; j < GRID; j++) for (let k = 0; k < GRID; k++) {
      uv[i++] = (k + 0.5) / GRID;
      uv[i++] = (j + 0.5) / GRID;
    }
    const index = new Uint32Array((GRID - 1) ** 2 * 6);
    for (let j = 0, i = 0; j < GRID - 1; j++) for (let k = 0; k < GRID - 1; k++) {
      const a = j * GRID + k;
      index.set([a, a + GRID, a + 1, a + 1, a + GRID, a + GRID + 1], i);
      i += 6;
    }
    this.grid = { uv: this.buffer(uv), index: this.buffer(index, gl.ELEMENT_ARRAY_BUFFER), count: index.length };
    this.seeds = this.buffer(Float32Array.from({ length: flakes * 4 }, (_, i) => (Math.sin(i * 78.233 + 1) * 43758.5453) % 1).map(Math.abs));
  }

  private program(vs: string, fs: string): WebGLProgram {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type);
      if (!s) throw new Error("shader");
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
    return p;
  }

  private buffer(data: Float32Array | Uint32Array, target: number = this.gl.ARRAY_BUFFER): WebGLBuffer {
    const b = this.gl.createBuffer();
    this.gl.bindBuffer(target, b);
    this.gl.bufferData(target, data, this.gl.STATIC_DRAW);
    return b;
  }

  private at(p: WebGLProgram, key: string, name: string) {
    const id = key + name;
    if (!this.uniforms.has(id)) this.uniforms.set(id, this.gl.getUniformLocation(p, name));
    return this.uniforms.get(id) ?? null;
  }

  async load(name: PatchName): Promise<void> {
    if (this.loaded.has(name)) return;
    const metres = await loadHeights(name);
    if (this.loaded.has(name)) return;
    const { gl } = this;
    const patch = patches[name];
    const scale = LIFT / (patch.km * 1000);
    const heights = metres.map((m) => m * scale);
    const h = (x: number, y: number) =>
      heights[Math.min(GRID - 1, Math.max(0, y)) * GRID + Math.min(GRID - 1, Math.max(0, x))] ?? 0;
    const texels = new Float32Array(GRID * GRID * 4);
    for (let y = 0; y < GRID; y++) {
      // In slices, so taps and scrolling stay quick on slow phones.
      if (y % 24 === 23) await pause();
      for (let x = 0; x < GRID; x++) {
      const n = unit([(h(x - 1, y) - h(x + 1, y)) * GRID * 0.5, 1, (h(x, y - 1) - h(x, y + 1)) * GRID * 0.5]);
      const at = (y * GRID + x) * 4;
      texels[at] = n[0];
      texels[at + 1] = n[1];
      texels[at + 2] = n[2];
      texels[at + 3] = h(x, y);
      }
    }
    if (this.loaded.has(name)) return;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GRID, GRID, 0, gl.RGBA, gl.FLOAT, texels);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) {
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    const roadPoints: Vec3[] = [];
    for (let i = 0; i < patch.road.length; i += 2) {
      const u = patch.road[i] ?? 0;
      const v = patch.road[i + 1] ?? 0;
      roadPoints.push([u - 0.5, sample(heights, u, v) + 0.0012, v - 0.5]);
    }
    const strip: number[] = [];
    roadPoints.forEach((p, i) => {
      const last = i === roadPoints.length - 1;
      const prev = roadPoints[i - 1] ?? p;
      const next = roadPoints[i + 1] ?? [2 * p[0] - prev[0], 2 * p[1] - prev[1], 2 * p[2] - prev[2]];
      const t = last ? 1 : i / (roadPoints.length - 1);
      for (const side of [-1, 1]) strip.push(...p, ...(next as Vec3), side, t);
    });
    this.loaded.set(name, { texture, heights, road: this.buffer(new Float32Array(strip)), roadPoints, roadCount: roadPoints.length * 2 });
  }

  has(name: PatchName) {
    return this.loaded.has(name);
  }

  /** Makes `name` the area being shown; animate `mix` from 0 to 1 to morph into it. */
  show(name: PatchName, morph = false) {
    if (this.to !== name) {
      this.from = morph ? this.to : null;
      this.to = name;
      this.mix = this.from ? 0 : 1;
    }
  }

  /** Height of a place in scene units. */
  private place(name: PatchName, lat: number, lng: number): Vec3 {
    const p = patches[name];
    const u = (lng - p.lng) / (p.km / (111.32 * Math.cos((p.lat * Math.PI) / 180))) + 0.5;
    const v = 0.5 - (lat - p.lat) / (p.km / 111.2);
    const heights = this.loaded.get(name)?.heights;
    return [u - 0.5, heights ? sample(heights, u, v) : 0, v - 0.5];
  }

  /** Latitude, longitude and metres above sea level at a share of the road. */
  roadAt(name: PatchName, t: number) {
    const p = patches[name];
    const points = this.loaded.get(name)?.roadPoints ?? [];
    const f = Math.min(Math.max(t, 0), 1) * (points.length - 1);
    const a = points[Math.floor(f)] ?? [0, 0, 0];
    const b = points[Math.ceil(f)] ?? a;
    const m = a.map((v, i) => v + ((b[i] ?? 0) - v) * (f % 1)) as Vec3;
    return {
      lat: p.lat - (m[2] * p.km) / 111.2,
      lng: p.lng + (m[0] * p.km) / (111.32 * Math.cos((p.lat * Math.PI) / 180)),
      metres: p.base + ((m[1] - 0.0012) * p.km * 1000) / LIFT,
    };
  }

  /** Where a place is on the canvas, in CSS pixels. Call after draw(). */
  project(name: PatchName, lat: number, lng: number, raise = 0): { x: number; y: number; visible: boolean } {
    const [x, y0, z] = this.place(name, lat, lng);
    const y = y0 + raise;
    const m = this.matrix;
    const e = (r: number) => (m[r] ?? 0) * x + (m[r + 4] ?? 0) * y + (m[r + 8] ?? 0) * z + (m[r + 12] ?? 0);
    const w = e(3);
    return {
      x: ((e(0) / w) * 0.5 + 0.5) * this.canvas.clientWidth,
      y: (0.5 - (e(1) / w) * 0.5) * this.canvas.clientHeight,
      visible: w > 0 && Math.abs(e(0) / w) < 0.98 && Math.abs(e(1) / w) < 0.98,
    };
  }

  resize(maxDpr = 1.5) {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.round(this.canvas.clientWidth * dpr);
    const h = Math.round(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  draw(cam: Camera, time: number, drift: [number, number] = [0, 0]) {
    const { gl, canvas } = this;
    const to = this.to ? this.loaded.get(this.to) : undefined;
    if (!this.to || !to || !canvas.width || !canvas.height) return;
    const from = (this.from ? this.loaded.get(this.from) : undefined) ?? to;
    const km = patches[this.to].km;
    const aspect = canvas.width / canvas.height;

    const target = this.place(this.to, cam.lat, cam.lng);
    // While one area turns into another the ground under the camera moves with it.
    if (from !== to) {
      const m = Math.min(Math.max(this.mix, 0), 1);
      target[1] = sample(from.heights, target[0] + 0.5, target[2] + 0.5) * (1 - m) + target[1] * m;
    }
    const yaw = (cam.heading * Math.PI) / 180;
    const pitch = (cam.pitch * Math.PI) / 180;
    // Narrow screens see less width, so step back.
    const dist = (cam.distance / km) * (aspect < 1 ? 1.35 : 1);
    const eye: Vec3 = [
      target[0] - Math.sin(yaw) * Math.cos(pitch) * dist,
      target[1] + Math.sin(pitch) * dist,
      target[2] + Math.cos(yaw) * Math.cos(pitch) * dist,
    ];
    // Never inside the ground.
    const under = sample(to.heights, eye[0] + 0.5, eye[2] + 0.5);
    if (Math.abs(eye[0]) < 0.5 && Math.abs(eye[2]) < 0.5) eye[1] = Math.max(eye[1], under + 0.03);
    const z = unit(sub(eye, target));
    const x = unit(cross([0, 1, 0], z));
    const y = cross(z, x);
    const f = 1 / Math.tan((36 * Math.PI) / 360);
    const near = 0.01;
    const far = 4;
    const a = (far + near) / (near - far);
    const b = (2 * far * near) / (near - far);
    const sx = aspect < 1 ? 0 : (cam.shiftX ?? 0);
    const sy = aspect < 1 ? -0.52 : (cam.shiftY ?? 0);
    const tx = -dot(x, eye);
    const ty = -dot(y, eye);
    const tz = -dot(z, eye);
    const fx = f / aspect;
    this.matrix.set([
      fx * x[0] - sx * z[0], f * y[0] - sy * z[0], a * z[0], -z[0],
      fx * x[1] - sx * z[1], f * y[1] - sy * z[1], a * z[1], -z[1],
      fx * x[2] - sx * z[2], f * y[2] - sy * z[2], a * z[2], -z[2],
      fx * tx - sx * tz, f * ty - sy * tz, a * tz + b, -tz,
    ]);

    const g = this.colors.cGlacier ?? [0, 0, 0];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(g[0], g[1], g[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    const land = this.programs.land;
    gl.useProgram(land);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, from.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, to.texture);
    const u = (n: string) => this.at(land, "l", n);
    gl.uniform1i(u("uA"), 0);
    gl.uniform1i(u("uB"), 1);
    gl.uniform1f(u("uMix"), this.mix);
    gl.uniform1f(u("uFogNear"), dist * 1.25);
    gl.uniform1f(u("uFogFar"), dist * 1.25 + 0.8);
    gl.uniform1f(u("uVeil"), this.veil);
    gl.uniform1f(u("uAspect"), aspect);
    gl.uniform2f(u("uSize"), canvas.width, canvas.height);
    gl.uniform3fv(u("uEye"), eye);
    // Low sun from the side of the view, so every face of a ridge reads.
    const s = yaw + 1.25;
    gl.uniform3fv(u("uSun"), unit([Math.sin(s), 0.62, -Math.cos(s)]));
    for (const [k, v] of Object.entries(this.colors)) gl.uniform3fv(u(k), v);
    gl.uniformMatrix4fv(u("uView"), false, this.matrix);
    const uv = gl.getAttribLocation(land, "aUv");
    gl.bindBuffer(gl.ARRAY_BUFFER, this.grid.uv);
    gl.enableVertexAttribArray(uv);
    gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.grid.index);
    gl.drawElements(gl.TRIANGLES, this.grid.count, gl.UNSIGNED_INT, 0);
    gl.disableVertexAttribArray(uv);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    if (this.road > 0) {
      const road = this.programs.road;
      gl.useProgram(road);
      const r = (n: string) => this.at(road, "r", n);
      gl.uniformMatrix4fv(r("uView"), false, this.matrix);
      gl.uniform1f(r("uAspect"), aspect);
      gl.uniform1f(r("uWidth"), 3.4 / Math.max(canvas.clientHeight, 1));
      gl.uniform1f(r("uDone"), this.road);
      gl.uniform1f(r("uVeil"), this.veil);
      gl.uniform2f(r("uSize"), canvas.width, canvas.height);
      gl.uniform3fv(r("cDawn"), this.colors.cDawn ?? [1, 1, 1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, to.road);
      const slots = (["aPos", "aNext", "aSide"] as const).map((n) => gl.getAttribLocation(road, n));
      slots.forEach((loc, i) => {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, i === 2 ? 2 : 3, gl.FLOAT, false, 32, i * 12);
      });
      // Faint through the mountain, solid where it is in sight.
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1f(r("uAlpha"), 0.3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, to.roadCount);
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1f(r("uAlpha"), 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, to.roadCount);
      slots.forEach((loc) => gl.disableVertexAttribArray(loc));
    }

    if (this.flakes) {
      const snow = this.programs.snow;
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(snow);
      gl.uniform1f(this.at(snow, "s", "uTime"), time);
      gl.uniform1f(this.at(snow, "s", "uDpr"), canvas.width / Math.max(canvas.clientWidth, 1));
      gl.uniform2f(this.at(snow, "s", "uDrift"), drift[0], drift[1]);
      gl.uniform3fv(this.at(snow, "s", "cSnow"), this.colors.cSnow ?? [1, 1, 1]);
      const seed = gl.getAttribLocation(snow, "aSeed");
      gl.bindBuffer(gl.ARRAY_BUFFER, this.seeds);
      gl.enableVertexAttribArray(seed);
      gl.vertexAttribPointer(seed, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, this.flakes);
      gl.disableVertexAttribArray(seed);
    }
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

function sample(h: Float32Array, u: number, v: number): number {
  const x = Math.min(Math.max(u * GRID - 0.5, 0), GRID - 1.001);
  const y = Math.min(Math.max(v * GRID - 0.5, 0), GRID - 1.001);
  const i = Math.floor(x);
  const j = Math.floor(y);
  const g = (a: number, b: number) => h[b * GRID + a] ?? 0;
  const top = g(i, j) + (g(i + 1, j) - g(i, j)) * (x - i);
  const low = g(i, j + 1) + (g(i + 1, j + 1) - g(i, j + 1)) * (x - i);
  return top + (low - top) * (y - j);
}

/** The same view re-expressed over another area, so a morph starts without a jump. */
export function rebase(cam: Camera, from: PatchName, to: PatchName): Camera {
  const a = patches[from];
  const b = patches[to];
  const cos = (d: number) => Math.cos((d * Math.PI) / 180);
  return {
    ...cam,
    lat: b.lat + (cam.lat - a.lat) * (b.km / a.km),
    lng: b.lng + (cam.lng - a.lng) * (b.km / a.km) * (cos(a.lat) / cos(b.lat)),
    distance: cam.distance * (b.km / a.km),
  };
}

/** Between two cameras; the heading turns the short way round. */
export function blend(a: Camera, b: Camera, t: number): Camera {
  const l = (p: number, q: number) => p + (q - p) * t;
  const turn = ((((b.heading - a.heading) % 360) + 540) % 360) - 180;
  return {
    lat: l(a.lat, b.lat),
    lng: l(a.lng, b.lng),
    heading: a.heading + turn * t,
    pitch: l(a.pitch, b.pitch),
    distance: l(a.distance, b.distance),
    shiftX: l(a.shiftX ?? 0, b.shiftX ?? 0),
    shiftY: l(a.shiftY ?? 0, b.shiftY ?? 0),
  };
}

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
