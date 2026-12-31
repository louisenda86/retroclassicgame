// Every tape's map is a portrait of the thing that lives in it. One square = one room.
import { MAPS } from '../portraits.js'; import { hash } from '../px.js'; import { MAZES } from './mazes.js';
export const DIR = { e: [1, 0], w: [-1, 0], s: [0, 1], n: [0, -1] }, OPP = { e: 'w', w: 'e', n: 's', s: 'n' };
const K = (x, y) => y * 32 + x;
// main route length wanted, per tape
const WANT = [11, 12, 12, 12, 12, 11, 12, 12, 12, 13];
export function makeMap(k) {
  const g = MAPS[k].m.trim().split('\n'), R = new Map(); let boss = null;
  g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; const q = { x, y, ch, id: K(x, y), l: {}, item: null, d: -1, main: -1 }; R.set(q.id, q); if (ch === '!') { if (boss) boss.ch = '#'; boss = q; } }));
  const at = (x, y) => x < 0 || y < 0 || x > 31 ? null : R.get(K(x, y)) || null;
  // parts of the picture that only touch across a gap are joined by the shortest long corridor
  const nb = (a, d) => at(a.x + DIR[d][0], a.y + DIR[d][1]), far = (a, d) => { for (let n = 1; n < 9; n++) { const b = at(a.x + DIR[d][0] * n, a.y + DIR[d][1] * n); if (b) return [b, n]; } return null; };
  const comp = new Map(); let nc = 0; for (const a of R.values()) { if (comp.has(a.id) || a === boss) continue; const q = [a]; comp.set(a.id, nc); while (q.length) { const c = q.pop(); for (const d in DIR) { const b = nb(c, d); if (b && b !== boss && !comp.has(b.id)) { comp.set(b.id, nc); q.push(b); } } } nc++; } // you cannot walk through the last room
  const gaps = []; for (const a of R.values()) for (const d of ['e', 's']) { const f = far(a, d); if (f && f[1] > 1 && comp.get(a.id) !== comp.get(f[0].id) && a !== boss && f[0] !== boss) gaps.push([f[1] + hash(a.id, 5, k) * .9, a, d, f[0]]); } gaps.sort((a, b) => a[0] - b[0]);
  const G = new Map(), root = [...Array(nc).keys()], find = i => root[i] === i ? i : (root[i] = find(root[i])); for (const [, a, d, b] of gaps) { const i = find(comp.get(a.id)), j = find(comp.get(b.id)); if (i === j) continue; root[i] = j; G.set(a.id + d, b); G.set(b.id + OPP[d], a); }
  const to = (a, d) => nb(a, d) || G.get(a.id + d) || null;
  const reach = new Set([boss.id]), qu = [boss]; while (qu.length) { const a = qu.shift(); for (const d in DIR) { const b = to(a, d); if (b && !reach.has(b.id)) { reach.add(b.id); qu.push(b); } } }
  // the boss room has one door. everything else is a maze with loops in it, dug once and written down in mazes.js
  const link = (a, d) => { const b = to(a, d); if (!b) return; a.l[d] = b.id; b.l[OPP[d]] = a.id; }, all = [...R.values()], M = MAZES[k];
  for (let i = 0; i < M.length; i += 2) { const v = parseInt(M.slice(i, i + 2), 32); link(all[v >> 2], 'nesw'[v & 3]); }
  const bfs = from => { const D = new Map([[from.id, 0]]), P = new Map(), q = [from]; while (q.length) { const a = q.shift(); for (const d in a.l) { const b = R.get(a.l[d]); if (!D.has(b.id)) { D.set(b.id, D.get(a.id) + 1); P.set(b.id, [a.id, d]); q.push(b); } } } return [D, P]; };
  const [D] = bfs(boss); for (const [id, d] of D) R.get(id).d = d;
  // start: the right distance away, as far from the middle of the picture as possible
  const want = WANT[k], c = [...R.values()].filter(q => q.d === want && q.ch !== '!'); let start = c.sort((a, b) => (Math.abs(b.x - 9.5) + Math.abs(b.y - 6) * 1.3 + hash(b.x, b.y, k) * 2) - (Math.abs(a.x - 9.5) + Math.abs(a.y - 6) * 1.3 + hash(a.x, a.y, k) * 2))[0]; if (!start) start = [...R.values()].filter(q => q.d > 0).sort((a, b) => Math.abs(a.d - want) - Math.abs(b.d - want))[0];
  if (k === 5) { const y = [...R.values()].find(q => q.ch === '@'); if (y && y.d >= 8) start = y; }
  const path = [start]; let a = start; while (a !== boss) { let nx = null, nd = null; for (const d in a.l) { const b = R.get(a.l[d]); if (b.d === a.d - 1) { nx = b; nd = d; break; } } a.go = nd; path.push(nx); a = nx; } path.forEach((q, i) => q.main = i);
  // what is where. two weapons and two effects sit just off the route, somebody waits further in.
  const off = [...R.values()].filter(q => q.main < 0 && q.d > 0), [DS] = bfs(start), near = q => Math.min(...path.map(p => Math.abs(p.x - q.x) + Math.abs(p.y - q.y)));
  const n = path.length - 1; for (const q of R.values()) q.deep = q.main >= 0 ? q.main / n : Math.min(.95, (DS.get(q.id) ?? 0) / (n + 2)); // how strange things have got by here
  const put = (i, item) => { for (const j of [i, i + 1, i - 1, i + 2, i - 2]) if (path[j] && j > 0 && j < n && !path[j].item) { path[j].item = item; return; } };
  put(1, { t: 'arm', i: k * 2 }); put(Math.round(n * .36), { t: 'fault', i: k * 2 }); put(Math.round(n * .58), { t: 'arm', i: k * 2 + 1 }); put(Math.round(n * .78), { t: 'fault', i: k * 2 + 1 });
  const ends = off.filter(q => Object.keys(q.l).length === 1), dist = off.filter(q => DS.get(q.id) > 2 && DS.get(q.id) < 9 && near(q) <= 3).sort((a, b) => (Object.keys(a.l).length - Object.keys(b.l).length) || hash(a.id, k) - hash(b.id, k)); if (k > 0 && dist[0]) dist[0].item = { t: 'who', i: k };
  let h = 0, nn = 0; for (const q of ends.sort((a, b) => hash(a.id, 7) - hash(b.id, 7))) { if (q.item) continue; const t = h < 3 ? 'reel' : nn < 10 && (h % 5 < 3) ? 'note' : 'splice'; q.item = { t, i: t === 'note' ? nn++ : h }; h++; }
  for (let i = 3; i < n; i += 3) path[i].save = true; path[n - 1].save = true; path[0].save = true;
  return { k, R, at, start, boss, path, notes: nn, size: R.size, reach, far: R.size - reach.size };
}
