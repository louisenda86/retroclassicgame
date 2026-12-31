// Things more than one tape needs.
import { Px, W, H, C, CW, CH, clamp, lerp, mix, mul, hash, rng, bayer, noise, fbm, catmull } from '../../px.js';
import { M, pickOf, BRICKS, KEYS } from '../../glyphs.js'; import { MK, NO, Fr, art, bake, trim, spin, rnd, SNOW } from '../frame.js'; import { spawn, KINDS } from '../foes.js';
import { AIR, WALL, ONE, HURT, WATER, PIT, LOW, sideBase, topBase, mend } from '../rooms.js';
export { Px, W, H, C, CW, CH, clamp, lerp, mix, mul, hash, rng, bayer, noise, fbm, catmull, M, pickOf, BRICKS, KEYS, MK, NO, Fr, art, bake, trim, spin, rnd, SNOW, spawn, KINDS, AIR, WALL, ONE, HURT, WATER, PIT, LOW, sideBase, topBase, mend };
export const TAU = Math.PI * 2, NC = CW * CH, wrapA = a => ((a + 9 * Math.PI) % TAU) - Math.PI;
export const cells = fn => { for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) fn(x, y, y * CW + x); };
export const fade = (p, k) => { const c = p.c, g = p.g, q = (k * 256) | 0; for (let i = 0; i < c.length; i++) { const v = c[i], z = g[i]; c[i] = (((v & 0xff00ff) * q >>> 8) & 0xff00ff) | (((v & 0xff00) * q >>> 8) & 0xff00); if (z) g[i] = (((z & 0xff00ff) * q >>> 8) & 0xff00ff) | (((z & 0xff00) * q >>> 8) & 0xff00); } return p; };
// light, counted in 8x8 squares. stone in the way eats it.
export class Lum {
  constructor(st) { this.l = new Float32Array(NC); this.st = st; }
  clear(v = 0) { this.l.fill(v); return this; }
  at(x, y) { const cx = x >> 3, cy = y >> 3; return cx < 0 || cy < 0 || cx >= CW || cy >= CH ? 0 : this.l[cy * CW + cx]; }
  add(x, y, r, i = 1, o = {}) {
    const st = this.st, L = this.l, blk = o.block ?? .34, x0 = Math.max(0, (x - r) >> 3), x1 = Math.min(CW - 1, (x + r) >> 3), y0 = Math.max(0, (y - r) >> 3), y1 = Math.min(CH - 1, (y + r) >> 3);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const tx = cx * 8 + 4, ty = cy * 8 + 4, dx = tx - x, dy = ty - y, d = Math.sqrt(dx * dx + dy * dy); if (d > r) continue; let v = i * (1 - d / r); if (o.a != null) { const q = Math.abs(wrapA(Math.atan2(dy, dx) - o.a)); if (q > o.w) continue; v *= Math.min(1, (o.w - q) * 5) * 1.5; } if (o.sq) v = i * Math.sqrt(Math.max(0, 1 - d / r)); if (st && blk) { const n = (d / 7) | 0; let b = 0; for (let k = 1; k < n; k++) { const qx = (x + dx * k / n) >> 3, qy = (y + dy * k / n) >> 3; if ((qx !== cx || qy !== cy) && qx >= 0 && qy >= 0 && qx < CW && qy < CH && st[qy * CW + qx]) { b += blk; if (b >= 1) break; } } if (b >= 1) continue; v *= 1 - b; } const q = cy * CW + cx, p = L[q]; L[q] = v > p ? v + p * .4 : p + v * .4; }
    return this;
  }
}
// a room is painted once for every amount of light. asked for ahead of time, it is painted one coat a frame
export const layers = (R, n, fn) => { const L = []; for (let i = 0; i < n; i++) if (R.only != null && i !== R.only) continue; else if (R.G.lazy) R.todo.push(() => { L[i] = fn(i); }); else L[i] = fn(i); return L; };
export function mkBoss(G, k, o) { const f = spawn(G, k, o.x, o.y, { boss: 1, heavy: 1, fly: 1, exact: 1, fixed: 1, ...o }); f.hp = f.hp0 = o.hp; f.t = 0; f.dir = o.dir ?? -1; f.onDie = G => { f.dying = 1; f.dt = 0; f.parts = () => []; G.bossDown(f); return false; }; G.boss = f; G.foes.push(f); return f; }
export const foe = (R, k, x, y, o = {}) => R.foes.push({ k, x, y, ...o });
// how far into the tape is this room? 0 at the start, 1 at the thing that lives there
export const deep = (G, R) => R.q.deep ?? 0;
export function populate(G, R, table, o = {}) { // table: [kind, from-depth, weight]
  if (R.q === G.map.start) return; const d = deep(G, R), n = o.n ?? Math.round(lerp(1.6, 4.2, d) + (R.r() - .5) * 1.2), pool = table.filter(t => d >= t[1]); if (!pool.length) return; const tot = pool.reduce((a, b) => a + b[2], 0); const sp = R.spots(n, { far: 11, gap: 7, ...o }); for (const [x, y] of sp) { let u = R.r() * tot, k = pool[0][0]; for (const p of pool) { u -= p[2]; if (u <= 0) { k = p[0]; break; } } foe(R, k, x, y); }
}
export const dot3 = (G, x, y, r, fn) => { for (let i = 0; i < 6; i++) fn(x + (rnd() - .5) * r, y + (rnd() - .5) * r); };
// parts that tumble when something big comes apart
export function chunks(G, sp, x, y, n, o = {}) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = 1 + rnd() * (o.v ?? 2.4), S = sp[i % sp.length]; G.fx.push({ life: o.life ?? 90, x: x + (rnd() - .5) * (o.w ?? 40), y: y + (rnd() - .5) * (o.h ?? 40), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 1.5), tick(G, f) { f.x += f.vx; f.y += f.vy; f.vy += o.g ?? .12; f.vx *= .99; }, draw(F, f) { if (f.t > (o.life ?? 90) - 20 && f.t & 2) return; if (typeof S === 'number') F.bar(f.x, f.y, 2 + (i % 3), 2 + (i % 2), S); else F.put(S, f.x, f.y, i & 1); } }); } }
