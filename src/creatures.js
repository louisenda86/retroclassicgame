// The things that were recorded. Each tape has one.
import { catmull, hash, bayer, mix, mul, rng, lerp, noise, clamp } from './px.js';
import { M } from './glyphs.js';

// silhouettes are drawn into a mask first so we can outline and shade them as one body
export class Mask { constructor() { this.m = new Map(); } set(x, y, v = 1) { this.m.set((Math.floor(y) << 12) + (Math.floor(x) + 1024), v); } get(x, y) { return this.m.get((Math.floor(y) << 12) + (Math.floor(x) + 1024)) || 0; }
  brush(pts, r, v) { const q = pts; for (let i = 1; i < q.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) * 2)); for (let k = 0; k <= n; k++) { const t = (i - 1 + k / n) / (q.length - 1), x = lerp(q[i - 1][0], q[i][0], k / n), y = lerp(q[i - 1][1], q[i][1], k / n), R = typeof r === 'function' ? r(t) : r; for (let b = Math.floor(y - R); b <= Math.ceil(y + R); b++) for (let a = Math.floor(x - R); a <= Math.ceil(x + R); a++) if ((a - x) ** 2 + (b - y) ** 2 <= R * R + .01) this.set(a, b, v); } } return this; }
  each(fn) { for (const [k, v] of this.m) fn((k & 4095) - 1024, k >> 12, v); return this; }
  outline(p, c, eight = true) { this.each((x, y) => { for (const [a, b] of eight ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!this.get(x + a, y + b)) p.set(x + a, y + b, c); }); return this; }
  paint(p, fn) { this.each((x, y, v) => { const c = fn(x, y, v); if (c != null) Array.isArray(c) ? p.set(x, y, c[0], c[1]) : p.set(x, y, c); }); return this; } }

const taper = (...r) => t => { const k = t * (r.length - 1), i = Math.min(r.length - 2, Math.floor(k)); return lerp(r[i], r[i + 1], k - i); };

// 02 — THE AERIAL. A stag whose antlers are rooftop antennas; every dead television in the grass wakes as it passes.
export function stag(p, X, Y, o = {}) {
  const T = 0xd8935a, D = 0x9a5a34, S = 0x6e3b22, HI = 0xf2c48c, BN = 0xf4ecd8;
  p.at(X, Y, q => {
    const m = new Mask();
    const k = o.leg || 0; // 0 = as recorded, +-1 = walking
    m.brush(catmull([[17, 32], [20 - k * 2, 43], [16 - k * 5, 52], [19 - k * 8, 63 - (k > 0 ? 2 : 0)]]), taper(5, 2.6, 1.3, 1.2), 2).brush(catmull([[45, 34], [50 + k * 2, 44], [47 + k * 5, 52], [51 + k * 8, 59]]), taper(3.4, 2, 1.2, 1.1), 2); // far legs
    m.brush(catmull([[10, 30], [22, 26], [34, 27], [45, 30]]), taper(8.5, 8.6, 8.8, 8.4), 1).brush(catmull([[10, 32], [6 + k * 2, 42], [10 + k * 5, 52], [8 + k * 9, 63]]), taper(6.4, 2.8, 1.5, 1.3), 1).brush(catmull([[43, 34], [43 - k * 2, 44], [41 - k * 4, 53], [42 - k * 7, 63 - (k < 0 ? 2 : 0)]]), taper(4, 2.2, 1.4, 1.2), 1);
    if (o.low) { m.brush(catmull([[46, 28], [56, 26], [64, 28]]), taper(7.5, 5.4, 4.4), 1).brush(catmull([[64, 28], [70, 32], [76, 38]]), taper(4.8, 3.8, 2.2), 1).brush([[62, 24], [57, 20]], taper(1.6, .8), 1); }
    else m.brush(catmull([[46, 28], [53, 18], [57, 10]]), taper(7.5, 5, 4), 1).brush(catmull([[56, 8], [62, 11], [69, 16]]), taper(4.6, 3.6, 2.1), 1).brush([[54, 5], [49, 1]], taper(1.6, .8), 1).brush([[60, 5], [62, 0]], taper(1.6, .8), 1); m.brush([[3, 26], [0, 31]], taper(2.4, 1.2), 3);
    m.outline(q, o.line ?? 0x080500);
    m.paint(q, (x, y, v) => v === 3 ? BN : v === 2 ? (y > 58 ? 0x2a160c : S) : y > 60 ? 0x2a160c : (x < 48 && y < 40 && y > 24 + 8 + bayer(x, y) * 3) ? D : (y < 22 + bayer(x, y) * 3 && x < 46 && x > 6) ? HI : (x > 40 && x < 60 && (x - 40) * .9 + y * .2 > 15 + bayer(x, y) * 4 && y > 14 && y < 34) ? D : x > 66 ? 0x2a160c : T);
    for (const [x, y] of [[14, 25], [20, 23], [26, 25], [32, 23], [18, 29], [25, 30], [32, 29], [37, 26]]) q.rect(x, y, 2, 1, BN);
    if (o.low) { q.rect(69, 29, 2, 2, 0x0a0502); q.set(70, 29, 0xffffff, 1); } else { q.rect(61, 8, 2, 2, 0x0a0502); q.set(61, 8, 0xffffff, 1); }
    // aerials
    const mast = (x0, y0, x1, y1, n, w0, w1, c) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; q.brush([[x0, y0], [x1, y1]], .9, 0x080500); q.line(x0, y0, x1, y1, c, .5); q.line(x0 + 1, y0, x1 + 1, y1, mul(c, .6), .2); for (let i = 0; i < n; i++) { const t = .30 + i / (n - 1) * .70, w = lerp(w0, w1, i / (n - 1)), mx = x0 + dx * t, my = y0 + dy * t; q.brush([[mx - nx * (w + 1), my - ny * (w + 1)], [mx + nx * (w + 1), my + ny * (w + 1)]], .8, 0x080500); } for (let i = 0; i < n; i++) { const t = .30 + i / (n - 1) * .70, w = lerp(w0, w1, i / (n - 1)), mx = x0 + dx * t, my = y0 + dy * t; q.line(mx - nx * w, my - ny * w, mx + nx * w, my + ny * w, i === 1 ? HI : c, .6); for (const s of [-1, 1]) q.set(mx + nx * w * s, my + ny * w * s, 0xffffff, 1); } };
    if (o.low) { mast(64, 23, 88, -12, 6, 11, 5, BN); mast(66, 24, 108, 6, 6, 11, 5, BN); return; }
    mast(56, 3, 40, -44, 7, 13, 5, BN); mast(59, 3, 82, -38, 7, 13, 5, BN);
    if (o.free) return; // coax running down its back
    q.brush(catmull([[56, 4], [47, 10], [38, 17], [22, 16], [6, 21], [-8, 33], [-30, 38], [-60, 34]]), .5, 0x1a1a14); q.brush(catmull([[56, 3], [47, 9], [38, 16], [22, 15], [6, 20]]), .5, 0x8a8a76);
  });
}
export function arcs(p, x, y, n, c, o = {}) { for (let i = 1; i <= n; i++) { const r = (o.r0 || 6) + i * (o.dr || 6); for (let a = o.a0 ?? -.6; a < (o.a1 ?? .6); a += .8 / r) { const k = Math.floor(a * r / 3); if (k % 2) continue; p.set(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), c, (o.g ?? .8) * (1 - i / (n + 2))); } } }
export function telly(p, x, y, on = 0, o = {}) { // little dead television
  const b = o.b ?? 0x3a2c22, h = o.h ?? 0x6a5038; p.rbox(x, y, 14, 11, 1, 0x050400); p.rbox(x + 1, y + 1, 12, 9, 1, b); p.rect(x + 2, y + 1, 10, 1, h); p.rect(x + 2, y + 2, 8, 6, 0x070a08); p.set(x + 11, y + 3, h); p.set(x + 11, y + 5, h); p.line(x + 6, y, x + 3, y - 4, h); p.line(x + 7, y, x + 10, y - 5, h); if (on) { p.shade(x + 2, y + 2, 8, 6, (a, c, i, j) => [hash(i, j, x) > .4 ? 0xe8ffe8 : 0x8fd8c0, on]); if (o.eye) { p.rect(x + 4, y + 3, 4, 4, 0x061008); p.rect(x + 5, y + 4, 2, 2, 0xf6fff0, 1); } } }
