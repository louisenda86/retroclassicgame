// The live frame. Rooms are painted once (slow, detailed) and then mixed square by square every tick (fast).
import { Px, W, H, C, CW, CH, hash, clamp, mul } from '../px.js';
import { M } from '../glyphs.js';
export const NO = 0x1000000; // see-through
export const MK = {}; for (const k in M) { const m = M[k], b = new Uint8Array(8); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const ch = m[y] && m[y][x]; if (ch === '#' || ch === '+') b[y] |= 128 >> x; } MK[k] = b; }
let ns = 0x2f6e2b1; export const rnd = () => { ns ^= ns << 13; ns ^= ns >>> 17; ns ^= ns << 5; return (ns >>> 0) / 4294967296; }; // visual noise only, never game logic
export const dice = s => { const o = ns; ns = s; return o; }; // a film that must be the same every time brings its own
const SNOW = [0x0a0c0f, 0x1c2126, 0x3e464c, 0x8a9296, 0xe4e8ea];

export class Fr extends Px {
  constructor() { super(W, H, 0); }
  copy(p) { this.c.set(p.c); this.g.set(p.g); return this; }
  // every 8x8 square comes from one of several paintings of the same room
  mux(L, idx) { const c = this.c, g = this.g; let q = 0; for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++, q++) { const s = L[idx[q]], sc = s.c, sg = s.g; let i = (cy * W + cx) << 3; i = cy * 8 * W + cx * 8; for (let y = 0; y < 8; y++, i += W - 8) { for (let x = 0; x < 8; x++, i++) { c[i] = sc[i]; g[i] = sg[i]; } } } return this; }
  // multiply every square by a light step. K = Float/Int LUT triplets [r,g,b] 0..256
  lit(L, KR, KG, KB, keepGlow = 0) { const c = this.c, g = this.g; let q = 0; for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++, q++) { const s = L[q], r = KR[s], v = KG[s], b = KB[s]; if (r === 256 && v === 256 && b === 256) continue; let i = cy * 8 * W + cx * 8; for (let y = 0; y < 8; y++, i += W - 8) for (let x = 0; x < 8; x++, i++) { const p = c[i], R = ((p >> 16) & 255) * r >> 8, G = ((p >> 8) & 255) * v >> 8, B = (p & 255) * b >> 8; c[i] = ((R > 255 ? 255 : R) << 16) | ((G > 255 ? 255 : G) << 8) | (B > 255 ? 255 : B); if (g[i]) { const z = g[i]; g[i] = (((z >> 16) & 255) * r >> 8 > 255 ? 255 : ((z >> 16) & 255) * r >> 8) << 16 | (((z >> 8) & 255) * v >> 8 > 255 ? 255 : ((z >> 8) & 255) * v >> 8) << 8 | ((z & 255) * b >> 8 > 255 ? 255 : (z & 255) * b >> 8); } } } return this; }
  // one 8x8 motif at any pixel. paper < 0 = see-through. gi/gp = glow colours (0 = none)
  cel(m, x, y, ink, paper = -1, gi = 0, gp = 0) { x |= 0; y |= 0; const c = this.c, g = this.g; for (let j = 0; j < 8; j++) { const yy = y + j; if (yy < 0 || yy >= H) continue; const b = m[j]; let i = yy * W + x; for (let k = 0; k < 8; k++, i++) { const xx = x + k; if (xx < 0 || xx >= W) continue; if (b & (128 >> k)) { c[i] = ink; g[i] = gi; } else if (paper >= 0) { c[i] = paper; g[i] = gp; } } } return this; }
  dot(x, y, c, g = 0) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; this.c[i] = c; this.g[i] = g; }
  // baked sprite. mode 1 = one flat colour, 2 = checker, 3 = every other line, 4 = shadow, 5 = snow, 6 = tint*arg
  put(s, x, y, flip = 0, mode = 0, arg = 0) {
    x = Math.floor(x) - (flip ? s.w - 1 - s.ax : s.ax); y = Math.floor(y) - s.ay; const c = this.c, g = this.g, sc = s.c, sg = s.g, w = s.w, h = s.h;
    const x0 = x < 0 ? -x : 0, x1 = x + w > W ? W - x : w, y0 = y < 0 ? -y : 0, y1 = y + h > H ? H - y : h; if (x0 >= x1 || y0 >= y1) return this;
    for (let j = y0; j < y1; j++) { let d = (y + j) * W + x + x0; if (mode === 3 && ((y + j) & 1) === (arg & 1)) continue; for (let i = x0; i < x1; i++, d++) { const k = j * w + (flip ? w - 1 - i : i), v = sc[k]; if (v === NO) continue;
      switch (mode) { case 0: case 3: c[d] = v; g[d] = sg[k]; break; case 1: c[d] = arg; g[d] = arg; break; case 2: if (((x + i + y + j) & 1) === 0) { c[d] = arg || v; g[d] = arg ? 0 : sg[k]; } break; case 4: c[d] = arg; g[d] = 0; break; case 5: { const n = SNOW[(rnd() * 5) | 0]; c[d] = n; g[d] = n === 0xe4e8ea ? 0x505254 : 0; break; } case 6: c[d] = arg(v); g[d] = sg[k] ? arg(sg[k]) : 0; break; } } }
    return this;
  }
  bar(x, y, w, h, c, g = 0) { x |= 0; y |= 0; const x0 = Math.max(0, x), x1 = Math.min(W, x + (w | 0)), y0 = Math.max(0, y), y1 = Math.min(H, y + (h | 0)); for (let j = y0; j < y1; j++) { this.c.fill(c, j * W + x0, Math.max(j * W + x0, j * W + x1)); this.g.fill(g, j * W + x0, Math.max(j * W + x0, j * W + x1)); } return this; }
  // slide: old picture leaves, new one arrives
  slide(a, b, dx, dy, t) { const ox = Math.round(dx * W * t), oy = Math.round(dy * H * t), c = this.c, g = this.g; for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) { let sx = x + ox, sy = y + oy, s = a; if (sx < 0) { sx += W; s = b; } else if (sx >= W) { sx -= W; s = b; } if (sy < 0) { sy += H; s = b; } else if (sy >= H) { sy -= H; s = b; } const k = sy * W + sx, i = y * W + x; c[i] = s.c[k]; g[i] = s.g[k]; } } return this; }
  dim(k) { k = (k * 256) | 0; const c = this.c, g = this.g; for (let i = 0; i < c.length; i++) { const p = c[i], z = g[i]; c[i] = (((p & 0xff00ff) * k >>> 8) & 0xff00ff) | (((p & 0xff00) * k >>> 8) & 0xff00); if (z) g[i] = (((z & 0xff00ff) * k >>> 8) & 0xff00ff) | (((z & 0xff00) * k >>> 8) & 0xff00); } return this; }
}
// ---- baking -------------------------------------------------------------------------------
export function bake(w, h, ax, ay, fn) { const p = new Px(w, h, NO); fn(p); return trim({ w, h, ax, ay, c: p.c, g: p.g }); }
export function trim(s) { let x0 = s.w, y0 = s.h, x1 = -1, y1 = -1; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.c[y * s.w + x] !== NO) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return { w: 1, h: 1, ax: 0, ay: 0, c: new Uint32Array([NO]), g: new Uint32Array(1) }; const w = x1 - x0 + 1, h = y1 - y0 + 1, c = new Uint32Array(w * h), g = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { c[y * w + x] = s.c[(y + y0) * s.w + x + x0]; g[y * w + x] = s.g[(y + y0) * s.w + x + x0]; } return { w, h, ax: s.ax - x0, ay: s.ay - y0, c, g }; }
// ascii -> sprite, with a dark outline so it reads on anything
export function art(txt, pal, o = {}) { const rows = Array.isArray(txt) ? txt : txt.replace(/^\n|\n\s*$/g, '').split('\n').map(r => r.replace(/^ {4}/, '')); const w = Math.max(...rows.map(r => r.length)), h = rows.length, ln = o.line === undefined ? 0x040507 : o.line; return bake(w + 2, h + 2, 1 + (o.ax ?? (w >> 1)), 1 + (o.ay ?? h), p => { if (ln != null) p.halo(rows, 1, 1, ln); p.spr(rows, 1, 1, pal, { glow: o.g ?? .25 }); }); }
export function spin(s, n = 16) { const out = [], R = Math.ceil(Math.hypot(Math.max(s.ax, s.w - s.ax), Math.max(s.ay, s.h - s.ay))) + 1; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), w = R * 2 + 1, c = new Uint32Array(w * w).fill(NO), g = new Uint32Array(w * w); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const u = Math.round(x * ca + y * sa) + s.ax, v = Math.round(-x * sa + y * ca) + s.ay; if (u < 0 || v < 0 || u >= s.w || v >= s.h) continue; const q = v * s.w + u; c[(y + R) * w + x + R] = s.c[q]; g[(y + R) * w + x + R] = s.g[q]; } out.push(trim({ w, h: w, ax: R, ay: R, c, g })); } return out; }
export const glow = (c, k = 1) => mul(c, k);
export { SNOW };
