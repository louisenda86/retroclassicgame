// One room = one screen. Tiles, doors, ledges, and a check that you can really get from every door to every other door.
import { CW, CH, C, W, H, hash, rng, clamp } from '../px.js';
export const AIR = 0, WALL = 1, ONE = 2, HURT = 3, WATER = 4, PIT = 5, LOW = 6;
export function edge(G, q, d) { // both rooms work out the same doorway
  const L = G.L, other = G.map.R.get(q.l[d]), base = d === 'e' || d === 's' ? q.id : other.id, ax = d === 'e' || d === 'w' ? 1 : 2, h = hash(base, ax, G.k * 13 + 5), boss = q.ch === '!' || other.ch === '!';
  if (boss && L.bossDoor) { const [a, b] = L.bossDoor(ax === 1 ? 'x' : 'y'); return { a, b }; }
  if (L.view === 'side') { if (ax === 1) { const F = L.floors || [23, 23, 23, 15], f = F[Math.floor(h * F.length)]; return { a: f - 4, b: f }; } const Q = L.holes || [8, 21, 34], c = Q[Math.floor(h * Q.length)]; return { a: c, b: c + 6 }; }
  if (ax === 1) { const c = 7 + Math.floor(h * 10); return { a: c - 2, b: c + 3 }; } const c = 11 + Math.floor(h * 26); return { a: c - 3, b: c + 3 };
}
export class Room {
  constructor(G, q) { this.G = G; this.q = q; this.id = q.id; this.seed = (q.id * 131 + G.k * 7919) | 0; this.r = rng(this.seed + 11); this.s = new Uint8Array(CW * CH); this.idx = new Uint8Array(CW * CH); this.L = []; this.foes = []; this.picks = []; this.props = []; this.d = {}; this.t = 0; this.ledges = []; this.view = G.L.view; this.boss = q.ch === '!'; this.todo = []; this.ex = {}; for (const d in q.l) this.ex[d] = edge(G, q, d); }
  at(x, y) { if (x >= 0 && y >= 0 && x < CW && y < CH) return this.s[y * CW + x]; const e = this.ex; if (this.view === 'side' ? x < 0 && y < 0 : false) return WALL; if (x < 0) return e.w && y >= e.w.a && y < e.w.b ? AIR : WALL; if (x >= CW) return e.e && y >= e.e.a && y < e.e.b ? AIR : WALL; if (y < 0) return e.n && x >= e.n.a && x < e.n.b ? AIR : WALL; return e.s && x >= e.s.a && x < e.s.b ? AIR : WALL; }
  set(x, y, v) { if (x >= 0 && y >= 0 && x < CW && y < CH) this.s[y * CW + x] = v; return this; }
  fill(x, y, w, h, v) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v); return this; }
  ledge(x, y, w, v = ONE, k = 'l') { x = clamp(x, 0, CW - 1); w = Math.min(w, CW - x); for (let i = 0; i < w; i++) if (this.at(x + i, y) !== WALL) this.set(x + i, y, v); const l = { x, y, w, v, k }; this.ledges.push(l); return l; }
  // where could something stand? (side) / be (top)
  stand(x, y) { if (this.view !== 'side') return this.at(x, y) === AIR; const b = this.at(x, y + 1); return (b === WALL || b === ONE) && this.at(x, y) !== WALL && this.at(x, y) !== HURT && this.at(x, y - 1) !== WALL && this.at(x, y) !== ONE; }
  // walk + jump graph from a set of cells
  flood(sx, sy) {
    const D = new Int16Array(CW * CH).fill(-1), P = new Int32Array(CW * CH).fill(-1), q = [];
    if (this.view !== 'side') { const ok = (x, y) => { if (x < 0 || y < 0 || x >= CW || y >= CH) return false; const v = this.at(x, y); return v === AIR || v === LOW || v === WATER || v === ONE; }; if (!ok(sx, sy)) return [D, P]; D[sy * CW + sx] = 0; q.push(sy * CW + sx); while (q.length) { const c = q.shift(), x = c % CW, y = (c / CW) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (!ok(X, Y) || D[Y * CW + X] >= 0) continue; D[Y * CW + X] = D[c] + 1; P[Y * CW + X] = c; q.push(Y * CW + X); } } return [D, P]; }
    let y = sy; while (y < CH - 1 && !this.stand(sx, y)) y++; if (!this.stand(sx, y)) return [D, P]; D[y * CW + sx] = 0; q.push(y * CW + sx);
    const clear = (x0, y0, x1, y1) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let yy = Math.min(y0, y1); yy <= Math.max(y0, y1); yy++) if (this.at(x, yy) === WALL) return false; return true; };
    while (q.length) { const c = q.shift(), x = c % CW, yy = (c / CW) | 0; for (let Y = Math.max(1, yy - 4); Y < CH; Y++) for (let X = Math.max(0, x - 7); X <= Math.min(CW - 1, x + 7); X++) { const k = Y * CW + X; if (D[k] >= 0 || !this.stand(X, Y)) continue; const dx = Math.abs(X - x), up = yy - Y; if (up > 0 && dx > 7 - up * .5) continue; if (up <= 0 && dx > 7) continue; const top = Math.min(yy, Y) - 1; if (dx > 1 || up) { if (up >= 0 ? !(clear(x, yy, x, Math.max(0, top)) && clear(x, Math.max(0, top), X, Math.max(0, top)) && clear(X, Math.max(0, top), X, Y)) : !(clear(x, yy - 1, X, yy - 1) && clear(X, yy - 1, X, Y))) continue; } D[k] = D[c] + 1; P[k] = c; q.push(k); } }
    return [D, P];
  }
  door(d) { const e = this.ex[d]; if (!e) return null; if (this.view === 'side') return d === 'w' ? [1, e.b - 1] : d === 'e' ? [CW - 2, e.b - 1] : d === 's' ? [e.a + 2, (this.floor ?? 23) - 1] : [e.a + 2, 2]; const m = (e.a + e.b) >> 1; return d === 'w' ? [1, m] : d === 'e' ? [CW - 2, m] : d === 's' ? [m, CH - 2] : [m, 1]; }
  // somewhere sensible for a creature or a find, away from the doors
  spots(n, o = {}) { const r = o.r || this.r, ds = Object.keys(this.ex).map(d => this.door(d)), st = ds[0] || [24, 13], [D] = this.flood(...st), out = []; for (let t = 0; t < 400 && out.length < n; t++) { const x = r.int(o.x0 ?? 3, o.x1 ?? CW - 4), y = r.int(o.y0 ?? 2, o.y1 ?? CH - 4); if (D[y * CW + x] < 0 || !this.stand(x, y) || o.dry && this.at(x, y) === WATER) continue; if (this.view !== 'side' && (this.at(x + 1, y) !== AIR || this.at(x - 1, y) !== AIR || this.at(x, y - 1) !== AIR || this.at(x, y + 1) !== AIR)) continue; if (ds.some(d => Math.hypot(d[0] - x, d[1] - y) < (o.far ?? 9)) || out.some(p => Math.hypot(p[0] - x, p[1] - y) < (o.gap ?? 6))) continue; out.push([x, y]); } return out.map(([x, y]) => [x * 8 + 4, y * 8 + 8]); }
}
// ---- side view: a floor, walls where there are no doors, a way up to everything that is up ------------------
export function sideBase(R, o = {}) {
  const F = o.floor ?? 23, r = R.r, e = R.ex, cw = o.ceil ?? 1, th = o.thick ?? 2; R.floor = F; R.fill(0, 0, CW, cw, WALL).fill(0, 0, th, F, WALL).fill(CW - th, 0, th, F, WALL).fill(0, F, CW, CH - F, WALL);
  for (const [d, x] of [['w', 0], ['e', CW - th]]) if (e[d]) { R.fill(x, e[d].a, th, e[d].b - e[d].a, AIR); }
  if (e.n) R.fill(e.n.a, 0, e.n.b - e.n.a, cw, AIR); if (e.s) { R.fill(e.s.a, F, e.s.b - e.s.a, CH - F, AIR); }
  const rise = (tx, ty, dir, first) => { let x = tx, n = 0; for (let y = ty; y < F; y += 4, n++) { if (n || first) { const w = r.int(5, 7), k = clamp(Math.round(x - w / 2), th + 1, CW - th - 1 - w); R.ledge(k, y, w); } x += dir * r.int(6, 7); if (x < 8 || x > CW - 9) { dir = -dir; x += dir * 13; } } };
  for (const [d, dir] of [['w', 1], ['e', -1]]) if (e[d] && e[d].b < F) { const y = e[d].b, w = r.int(6, 9); R.ledge(d === 'w' ? 0 : CW - w, y, w, WALL, 'sill'); let x = d === 'w' ? w + 3 : CW - w - 4; for (let q = y + 4; q < F; q += 4) { R.ledge(clamp(x - 3, 3, CW - 9), q, 6); x += dir * 5; } }
  if (e.n) rise((e.n.a + e.n.b) / 2, 3, (e.n.a < 20 ? 1 : e.n.a > 28 ? -1 : r() < .5 ? 1 : -1), 1);
  const N = o.extra ?? r.int(2, 4), free = (x, y, w) => !R.ledges.some(l => Math.abs(l.y - y) < 4 && x < l.x + l.w + 3 && l.x < x + w + 3); for (let i = 0, t = 0; i < N && t < 60; t++) { const y = F - 4 * r.int(1, 4), w = r.int(4, 9), x = r.int(4, CW - 5 - w); if (!free(x, y, w)) continue; if (e.s && y === F - 4 && x < e.s.b && x + w > e.s.a && r() < .5) continue; R.ledge(x, y, w); i++; }
  if (e.s) for (let x = e.s.a; x < e.s.b; x++) R.set(x, F, ONE);
  return R;
}
// after a level has moved the furniture about: every door must still be reachable, or another step goes in
export function mend(R, o = {}) {
  const out = [], e = R.ex, F = R.floor ?? 23, ds = Object.keys(e), put = (x, y, w) => { const l = R.ledge(x, y, w, ONE, o.k || 'up'); out.push(l); o.make?.(l); return l; }, goal = d => { if (d !== 'n') { const l = R.ledges.find(l => l.k === 'sill' && l.y === e[d].b && (d === 'w' ? l.x < 3 : l.x + l.w > CW - 3)); return l ? [d === 'w' ? l.x + l.w - 1 : l.x, e[d].b - 1, d === 'w' ? 1 : -1] : R.door(d); } for (let y = 1; y < 6; y++) for (const i of [3, 2, 4, 1, 5, 0]) if (R.stand(e.n.a + i, y)) return [e.n.a + i, y]; const l = put(e.n.a, 3, 6); return [l.x + 3, 2]; };
  const from = o.start ? '' : ds.includes('s') ? 's' : ds.filter(d => d !== 'n').sort((a, b) => e[b].b - e[a].b)[0]; if (!from && !o.start) return out; const st = o.start || R.door(from);
  for (const d of o.doors || ds) { if (d === from) continue; let cur = goal(d), dir = cur[0] > 24 ? -1 : 1; for (let n = 0; n < 6; n++) { const [D] = R.flood(st[0], st[1]); let ok = 0; for (const i of [0, 1, -1, 2, -2]) if (D[cur[1] * CW + cur[0] + i] >= 0 && R.stand(cur[0] + i, cur[1])) ok = 1; if (ok || cur[1] + 5 > F) break; const y = Math.min(F - 1, cur[1] + 5); let best = null; for (const s of [dir, -dir]) { for (const k of [4, 5, 3, 6, 2, 1, 0]) { const x = cur[0] + s * k - 2; if (x < 1 || x + 5 > CW - 1 || o.avoid?.(x, 5, y) || cur[2] > 0 && x + 4 < cur[0] + 2 || cur[2] < 0 && x > cur[0] - 2) continue; let free = 1; for (let i = 0; i < 5; i++) for (let j = -2; j <= 0; j++) { const v = R.at(x + i, y + j); if (v === WALL || j && v !== AIR) free = 0; } if (free) { best = [x, y, s]; break; } } if (best) break; } if (!best) break; const l = put(best[0], best[1], 5); dir = -best[2]; cur = [l.x + 2, best[1] - 1]; } }
  return out;
}
// ---- from above: a ragged border, things in the way, and a path cut through them --------------------------------
export function topBase(R, o = {}) {
  const r = R.r, e = R.ex, T = o.thick ?? 2, S = R.seed; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const m = Math.min(x, y, CW - 1 - x, CH - 1 - y), n = hash(x >> 1, y >> 1, S) < .35 ? 1 : 0; if (m < T + (o.rag === false ? 0 : n)) R.set(x, y, WALL); }
  const cx = 24 + r.int(-5, 5), cy = 13 + r.int(-3, 3); R.hub = [cx, cy];
  const N = o.blobs ?? r.int(4, 7); R.blobs = []; for (let i = 0, t = 0; i < N && t < 80; t++) { const w = r.int(...(o.bw || [3, 7])), h = r.int(...(o.bh || [2, 5])), x = r.int(T + 2, CW - T - 2 - w), y = r.int(T + 2, CH - T - 2 - h); if (R.blobs.some(b => x < b.x + b.w + 2 && b.x < x + w + 2 && y < b.y + b.h + 2 && b.y < y + h + 2)) continue; R.blobs.push({ x, y, w, h, k: r() }); i++; }
  for (const b of R.blobs) for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const c = (i === 0 || i === b.w - 1) && (j === 0 || j === b.h - 1); if (o.square || !c || hash(b.x + i, b.y + j, S) < .4) R.set(b.x + i, b.y + j, WALL); }
  R.roads = []; const cut = (x, y, w = 1) => { for (let b = -w; b <= w; b++) for (let a = -w; a <= w; a++) { const X = x + a, Y = y + b; if (X < 1 || Y < 1 || X > CW - 2 || Y > CH - 2) { if (!(X >= 0 && Y >= 0 && X < CW && Y < CH && R.ex && R.at(X < 1 ? -1 : X > CW - 2 ? CW : X, Y < 1 ? -1 : Y > CH - 2 ? CH : Y) === AIR)) continue; } R.set(X, Y, AIR); } };
  for (const d in e) { const m = (e[d].a + e[d].b) >> 1; let x = d === 'w' ? 0 : d === 'e' ? CW - 1 : m, y = d === 'n' ? 0 : d === 's' ? CH - 1 : m; const p = [[x, y]]; const bend = r() < .5; let g = 0; while ((x !== cx || y !== cy) && g++ < 90) { const hz = d === 'e' || d === 'w', near = hz ? Math.abs(x - cx) : Math.abs(y - cy), first = hz ? Math.abs(x - (d === 'w' ? 0 : CW - 1)) < 7 : Math.abs(y - (d === 'n' ? 0 : CH - 1)) < 5; if (hz ? (first || (bend ? x !== cx : y === cy)) && x !== cx : !((first || (bend ? y !== cy : x === cx)) && y !== cy) && x !== cx) x += Math.sign(cx - x); else if (y !== cy) y += Math.sign(cy - y); else x += Math.sign(cx - x); p.push([x, y]); } for (const [a, b] of p) cut(a, b, 1); R.roads.push(p); for (let i = e[d].a; i < e[d].b; i++) for (let q = 0; q < T + 2; q++) R.set(d === 'w' ? q : d === 'e' ? CW - 1 - q : i, d === 'n' ? q : d === 's' ? CH - 1 - q : i, AIR); }
  cut(cx, cy, 2); return R;
}
