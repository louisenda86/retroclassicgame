// NIGHT DROP — native frame. 384x216, 48x27 cells of 8x8. Runs in Node and in the browser.
export const W = 384, H = 216, C = 8, CW = 48, CH = 27;

export const rgb = h => typeof h === 'number' ? h : parseInt(h.replace('#', ''), 16);
export const R = c => (c >> 16) & 255, G = c => (c >> 8) & 255, B = c => c & 255;
export const pack = (r, g, b) => (clamp(r, 0, 255) << 16) | (clamp(g, 0, 255) << 8) | clamp(b, 0, 255);
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => pack(lerp(R(a), R(b), t) | 0, lerp(G(a), G(b), t) | 0, lerp(B(a), B(b), t) | 0);
export const mul = (c, k) => pack((R(c) * k) | 0, (G(c) * k) | 0, (B(c) * k) | 0);
export const add = (a, b) => pack(R(a) + R(b), G(a) + G(b), B(a) + B(b));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---- deterministic randomness -------------------------------------------------
export function rng(seed = 1) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.chance = p => f() < p;
  return f;
}
export function hash(x, y, s = 0) {
  let h = Math.imul((x | 0) ^ 0x27d4eb2d, 0x165667b1) ^ Math.imul((y | 0) + 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 1, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
export function noise(x, y, s = 0) { // value noise
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), u), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), u), v);
}
export const fbm = (x, y, s = 0, o = 3) => { let a = .5, t = 0, n = 0; for (let i = 0; i < o; i++) { t += a * noise(x, y, s + i * 17); n += a; x *= 2.03; y *= 2.03; a *= .5; } return t / n; };
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
export const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];

// ---- frame ----------------------------------------------------------------------
const glowOf = (c, g) => !g ? 0 : typeof g === 'number' ? mul(c, g) : mul(g[0], g[1]);
// a motif is a few short strings. read them once: 1 ink, 2 bright, 3 dark, 0 paper
const INK = new WeakMap(), inked = m => { let q = INK.get(m); if (!q) { const n = m.length, w = m[0].length; q = new Uint8Array(n * w); for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) { const h = m[j][i]; q[j * w + i] = h === '#' ? 1 : h === '+' ? 2 : h === '-' ? 3 : 0; } INK.set(m, q); } return q; };
export class Px {
  constructor(w = W, h = H, bg = 0) { this.w = w; this.h = h; this.c = new Uint32Array(w * h).fill(rgb(bg)); this.g = new Uint32Array(w * h); this.clipR = null; this.ox = 0; this.oy = 0; }
  // g: glow. number = own colour * g ; [colour, amount] = explicit
  set(x, y, c, g = 0) {
    x = Math.floor(x) + this.ox; y = Math.floor(y) + this.oy;
    if (c == null || x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    if (this.clipR && !this.clipR(x, y)) return this;
    const i = y * this.w + x; this.c[i] = c;
    this.g[i] = !g ? 0 : typeof g === 'number' ? mul(c, g) : mul(g[0], g[1]);
    return this;
  }
  get(x, y) { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.c[y * this.w + x]; }
  clip(fn) { this.clipR = fn; return this; }
  unclip() { this.clipR = null; return this; }
  at(x, y, fn) { const a = this.ox, b = this.oy; this.ox += x | 0; this.oy += y | 0; fn(this); this.ox = a; this.oy = b; return this; }
  fill(c, g) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.set(x, y, c, g); return this; }
  rect(x, y, w, h, c, g) {
    if (c == null) return this; if (this.clipR) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c, g); return this; }
    x = Math.floor(x) + this.ox; y = Math.floor(y) + this.oy; const x1 = Math.min(this.w, x + Math.ceil(w)), y1 = Math.min(this.h, y + Math.ceil(h)), z = glowOf(c, g); x = Math.max(0, x); y = Math.max(0, y); if (!(x1 > x)) return this;
    for (; y < y1; y++) { const q = y * this.w; if (x1 - x < 12) for (let i = q + x; i < q + x1; i++) { this.c[i] = c; this.g[i] = z; } else { this.c.fill(c, q + x, q + x1); this.g.fill(z, q + x, q + x1); } } return this;
  }
  box(x, y, w, h, c, g) { this.rect(x, y, w, 1, c, g).rect(x, y + h - 1, w, 1, c, g).rect(x, y + 1, 1, h - 2, c, g).rect(x + w - 1, y + 1, 1, h - 2, c, g); return this; }
  // rounded-corner filled box (cuts r corner pixels in a stepped way)
  rbox(x, y, w, h, r, c, g) { for (let j = 0; j < h; j++) { const d = Math.min(j, h - 1 - j); const k = d < r ? r - d : 0; for (let i = k; i < w - k; i++) this.set(x + i, y + j, c, g); } return this; }
  line(x0, y0, x1, y1, c, g, dash) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0;
    for (;;) { if (!dash || dash(n)) this.set(x0, y0, c, g); n++; if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    return this;
  }
  path(pts, c, g, dash) { for (let i = 1; i < pts.length; i++) this.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, g, dash); return this; }
  brush(pts, r, c, g) { // round brush along a polyline, r may be fn(t)
    let tot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
    let acc = 0; for (let i = 1; i < pts.length; i++) { const n = Math.max(1, Math.ceil(seg[i - 1] * 2)); for (let k = 0; k <= n; k++) { const t = k / n, x = lerp(pts[i - 1][0], pts[i][0], t), y = lerp(pts[i - 1][1], pts[i][1], t); const q = tot ? (acc + seg[i - 1] * t) / tot : 0; this.disc(x, y, typeof r === 'function' ? r(q) : r, typeof c === 'function' ? c(q) : c, g); } acc += seg[i - 1]; }
    return this;
  }
  disc(cx, cy, r, c, g) { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r * r + .01) this.set(x, y, typeof c === 'function' ? c(x, y) : c, g); } return this; }
  ring(cx, cy, r, c, g, dash) { const n = Math.ceil(r * 8); let last = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r), k = x + ',' + y; if (k !== last && (!dash || dash(a, i))) this.set(x, y, c, g); last = k; } return this; }
  ell(cx, cy, rx, ry, c, g) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1.0001) this.set(x, y, typeof c === 'function' ? c(x, y, dx, dy) : c, g); } return this; }
  poly(pts, c, g) { // even-odd scanline fill sampled at pixel centres
    let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) { const yc = y + .5, xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - .5); x <= Math.floor(xs[i + 1] - .5); x++) this.set(x, y, typeof c === 'function' ? c(x, y) : c, g); }
    return this;
  }
  // per-pixel shader over a box; fn returns colour | [colour, glow] | null
  shade(x, y, w, h, fn) { const X = Math.floor(x) + this.ox, Y = Math.floor(y) + this.oy, W = this.w, H = this.h, c = this.c, g = this.g; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = fn(x + i, y + j, i, j); if (v == null) continue; const a = X + i, b = Y + j; if (a < 0 || b < 0 || a >= W || b >= H || this.clipR && !this.clipR(a, b)) continue; const q = b * W + a; if (typeof v === 'number') { c[q] = v; g[q] = 0; } else if (v[0] != null) { c[q] = v[0]; g[q] = v[1] ? glowOf(v[0], v[1]) : 0; } } return this; }
  // ascii sprite. pal: char -> colour | [colour, glow]
  spr(rows, x, y, pal, o = {}) {
    const s = o.scale || 1, h = rows.length, w = Math.max(...rows.map(r => r.length));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const sx = o.flip ? w - 1 - i : i, sy = o.flop ? h - 1 - j : j, ch = rows[sy][sx]; if (ch === undefined || ch === ' ' || ch === '.') continue;
      let p = typeof pal === 'function' ? pal(ch, sx, sy) : pal[ch]; if (p == null) continue; let gg = o.glow || 0; if (Array.isArray(p)) { gg = p[1]; p = p[0]; }
      const tx = o.rot90 ? (h - 1 - j) : i, ty = o.rot90 ? i : j;
      for (let b = 0; b < s; b++) for (let a = 0; a < s; a++) this.set(x + tx * s + a, y + ty * s + b, p, gg);
    }
    return this;
  }
  // outline any sprite silhouette (drawn first, behind)
  halo(rows, x, y, c, o = {}) { const s = o.scale || 1; for (const [dx, dy] of o.eight ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.spr(rows, x + dx * (o.d || 1), y + dy * (o.d || 1), () => c, { flip: o.flip, scale: s }); return this; }
  // 8x8 (or any) 1-bit motif with ink/paper attribute
  mot(m, cx, cy, ink, paper = null, o = {}) {
    if (!m) return this; const x = Math.floor(o.px ? cx : cx * C) + this.ox, y = Math.floor(o.px ? cy : cy * C) + this.oy, n = m.length, w = m[0].length, q = inked(m), W = this.w, H = this.h, c = this.c, g = this.g, clip = this.clipR, flip = o.flip, flop = o.flop, rot = o.rot;
    const hi = o.hi ?? ink, lo = o.lo ?? paper, g1 = ink == null ? 0 : glowOf(ink, o.g), g2 = hi == null ? 0 : glowOf(hi, o.g), g3 = lo == null ? 0 : glowOf(lo, o.pg), g0 = paper == null ? 0 : glowOf(paper, o.pg);
    for (let j = 0; j < n; j++) { const Y = y + j; if (Y < 0 || Y >= H) continue; for (let i = 0; i < w; i++) {
      const X = x + i; if (X < 0 || X >= W) continue; let a = flip ? w - 1 - i : i, b = flop ? n - 1 - j : j; if (rot) { const t = a; a = b; b = n - 1 - t; } const k = a < w ? q[b * w + a] : 0, v = k === 1 ? ink : k === 2 ? hi : k === 3 ? lo : paper; if (v == null || clip && !clip(X, Y)) continue;
      const z = Y * W + X; c[z] = v; g[z] = k === 1 ? g1 : k === 2 ? g2 : k === 3 ? g3 : g0;
    } } return this;
  }
  blit(src, x, y, o = {}) { const s = o.scale || 1; for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) { const k = j * src.w + i, c = src.c[k]; if (o.key != null && c === o.key) continue; for (let b = 0; b < s; b++) for (let a = 0; a < s; a++) this.set(x + i * s + a, y + j * s + b, o.map ? o.map(c, i, j) : c, src.g[k] ? [src.g[k], o.glow ?? 1] : 0); } return this; }
  clone() { const p = new Px(this.w, this.h); p.c.set(this.c); p.g.set(this.g); return p; }
  bytes(which = 'c') { const s = this[which], d = new Uint8Array(this.w * this.h * 4); for (let i = 0; i < s.length; i++) { d[i * 4] = R(s[i]); d[i * 4 + 1] = G(s[i]); d[i * 4 + 2] = B(s[i]); d[i * 4 + 3] = 255; } return d; }
}

// ---- splines ------------------------------------------------------------------------
export function catmull(p, n = 12, closed = false) {
  const out = [], N = p.length, g = i => closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)];
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3))); } }
  if (!closed) out.push(p[N - 1]); return out;
}

// ---- per-cell light: modern 2D light, spent in 8x8 attribute steps ---------------------
export class Light {
  constructor(solid) { this.s = solid; this.l = new Float32Array(CW * CH); this.k = new Int8Array(CW * CH).fill(-1); }
  add(x, y, r, i = 1, id = 0, o = {}) { // px coords
    for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++) {
      const tx = cx * C + 4, ty = cy * C + 4, d = Math.hypot(tx - x, ty - y); if (d > r) continue;
      let v = i * Math.pow(1 - d / r, o.pow || 1.4), block = 0; const n = Math.ceil(d / 3);
      if (!o.through) for (let k = 1; k < n; k++) { const px = lerp(x, tx, k / n), py = lerp(y, ty, k / n), qx = px >> 3, qy = py >> 3; if ((qx !== cx || qy !== cy) && this.s(qx, qy)) { block += o.block ?? .15; if (block >= 1) break; } }
      v *= Math.max(0, 1 - block); const q = cy * CW + cx; if (v > this.l[q]) this.k[q] = id; this.l[q] = Math.max(this.l[q], v) + Math.min(this.l[q], v) * .35;
    } return this;
  }
  at(cx, cy) { return cx < 0 || cy < 0 || cx >= CW || cy >= CH ? 0 : this.l[cy * CW + cx]; }
  id(cx, cy) { return this.k[cy * CW + cx]; }
  step(cx, cy, n, jit = .12, s = 0) { return clamp(Math.floor((this.at(cx, cy) + (hash(cx, cy, 77 + s) - .5) * jit) * n), 0, n - 1); }
}
