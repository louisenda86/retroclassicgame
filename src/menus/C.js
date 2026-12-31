// C — WHO GOES IN. One from each tape. They have been waiting a while.
import { Px, W, H, hash, noise, clamp, mix, catmull, rng } from '../px.js'; import { who, size } from '../cast.js'; import { motes, tape } from '../kit.js'; import { arcs } from '../creatures.js'; import { snow } from '../worlds/t10.js';
import { wall, vine, plant, reels, dead, talk, NIGHT, LIME } from './room.js'; import { shelves, COL, BASE, NOBODY, unseen } from './shelf.js';
export const WHO = [
  { n: 'SPOOL', t: ['UNDOES ONE DEATH', 'PER TAPE'], c: 0xffffff }, { n: 'YAGI', t: ['HEARS THEM BEFORE', 'THEY ARE THERE'], c: 0xa8d24a }, { n: 'DAMP', t: ['WALKS ON WALLS', 'AND CEILINGS'], c: 0x8f5cf0 }, { n: 'TEMP', t: ['CARRIES THREE', 'WEAPONS. HATES IT'], c: 0xf47a34 }, { n: 'SOUVENIR', t: ['KICKS BACKWARDS.', 'JUMPS TWICE'], c: 0xffff10 },
  { n: 'LOST', t: ['KNOWS THE MAP.', 'NOT THE WAY'], c: 0xb9aec4 }, { n: 'BUCKET', t: ['HIDES. SWIMS.', 'PINCHES'], c: 0x6aa8ff }, { n: 'PILOT', t: ['BRINGS OWN LIGHT.', 'GETS SHORTER'], c: 0xffa030 }, { n: 'VIEWER', t: ['PAUSES ONE THING', 'AT A TIME'], c: 0x35c0d0 }, { n: 'SNOW', t: ['WALKS THROUGH', 'WHAT IT CANNOT SEE'], c: 0xe4e8ea }];
export function build(o = {}) {
  const S = o.sel ?? 0, have = o.have || (() => 1), p = new Px(W, H, NIGHT), r = rng(3); wall(p, (x, y) => { const e = noise(y * .07, 9, 4) * 16; return (x < 2 + e || x > W - 2 - e) && !(y > 60 && y < 84) && y < 132; }, { seed: 90, y0: -4, y1: 132, dim: () => .7 }); shelves(p, WHO.map((w, i) => have(i) ? w : NOBODY), { seed: 95, sel: S, big: o.big });
  const X = COL, B1 = BASE[0], B2 = BASE[1], put = (n, i, dx = 0, dy = 0, q = {}) => { if (o.live && i === S && have(i)) return; const [w, h] = size(n), b = i < 5 ? B1 : B2; shade(p, i, () => who(p, n, X(i % 5) - w + dx, b - h * 2 + dy, { scale: 2, g: i === S ? .7 : .28, line: NIGHT, ...q })); }, shade = (p, i, fn) => have(i) ? fn() : unseen(p, fn);
  // SPOOL first in the queue, already lit
  if (!o.live) tape(p, [[34, 40], [26, 46], [18, 42], [10, 48], [2, 45]], { c: 0xc8c2b0 }); put('SPOOL', 0);
  if (have(1)) arcs(p, X(1) - 14, 12, 3, 0xd8ff8a, { a0: -3.5, a1: -2.4, r0: 2, dr: 5 }); if (have(1)) arcs(p, X(1) + 16, 12, 3, 0xd8ff8a, { a0: -.7, a1: .4, r0: 2, dr: 5 }); put('YAGI', 1);
  if (have(2)) for (const [a, b] of [[-10, 38], [4, 44], [12, 36]]) p.rect(X(2) + a, b, 1, 3, 0x8f5cf0, .5); if (have(2)) p.shade(X(2) - 24, 0, 48, 7, (x, y) => noise(x * .16, y * .3, 4) + (6 - y) * .05 > .55 ? 0x2c1c4a : null); if (!(o.live && S === 2 && have(2))) shade(p, 2, () => who(p, 'DAMP', X(2) - 16, 0, { scale: 2, g: .28, line: NIGHT, flop: 1 }));
  put('TEMP', 3, -4); if (have(3)) for (const [x, y, w, h] of [[17, -12, 14, 12], [19, -22, 11, 10]]) p.at(X(3), B1, q => { q.rect(x - 1, y - 1, w + 2, h + 1, NIGHT); q.rect(x, y, w, h, 0xa86c34); q.rect(x, y, w, 1, 0xd89a58); q.rect(x + (w >> 1), y, 1, h, 0x6e4218); });
  put('SOUVENIR', 4); if (have(4)) for (let i = 0; i < 9; i++) { const x = X(4) - 32 + i * 8, y = 6 + Math.round(Math.sin(i / 8 * 3.14) * 5); p.poly([[x, y], [x + 6, y], [x + 3, y + 6]], [0xff1808, 0xffff10, 0x00ff10, 0x10ffff, 0xff18ff][i % 5], .3); }
  put('LOST', 5); if (have(5)) { p.path(catmull([[X(0) + 24, B2 - 4], [X(0) + 30, B2 - 18], [X(0) + 22, B2 - 30], [X(0) + 30, B2 - 40]]).map(a => a.map(Math.round)), 0xe8402c, .6, n => n % 4 < 2); p.line(X(0) + 28, B2 - 43, X(0) + 32, B2 - 39, 0xe8402c, .8); p.line(X(0) + 32, B2 - 43, X(0) + 28, B2 - 39, 0xe8402c, .8); }
  put('BUCKET', 6); if (have(6)) for (let i = 0; i < 9; i++) p.rect(X(1) - 26 + i * 6 + (i % 2), B2 - 1 - (i % 3 === 0 ? 1 : 0), 4, 1, 0x6aa8ff, .5); if (have(6)) for (const [a, b] of [[-22, -20], [22, -26], [18, -14]]) p.ring(X(1) + a, B2 + b, 1.6, 0x9fd8ff, .6);
  put('PILOT', 7); if (have(7)) for (let i = 0; i < 12; i++) p.set(X(2) + (hash(i, 1) - .5) * 30, B2 - 34 - hash(i, 2) * 14, [0xffb83a, 0xf0701a][i % 2], 1);
  put('VIEWER', 8); if (have(8)) p.shade(X(3) - 36, B2 - 40, 14, 40, (x, y) => { const t = (x - X(3) + 36) / 14; return hash(x >> 1, y, 5) < .10 * t ? [0x35c0d0, .4] : null; });
  if (have(9)) p.shade(X(4) - 32, B2 - 46, 64, 46, (x, y) => { const d = Math.hypot((x - X(4)) / 30, (y - B2 + 22) / 24) + (hash(x >> 1, y >> 1, 3) - .5) * .7; if (d > .82) return null; const c = snow(x, y, 5); return [c, c === 0xe4e8ea ? .2 : 0]; }); put('SNOW', 9);
  vine(p, [[372, 84], [368, 96], [374, 108], [368, 120]], { seed: 4 });
  motes(p, 24, [0x6a7ac0, 0x8fb8d0], { seed: 35, g: .6, y1: 160, ok: (x, y) => !(y > 58 && y < 84) && !(y > 136 && y < 164) });
  if (!o.bare) talk(p, 'WHO GOES IN?', 'SPOOL', 'SOMEONE ELSE', { sel: 0, xa: 90, xb: 176 });
  return { px: p, post: { look: 'menu', lights: WHO.map((w, i) => ({ x: X(i % 5), y: BASE[i / 5 | 0] - 22, r: i === S ? 46 : 40, c: w.c, i: i === S ? .16 : have(i) ? .10 : 0, lift: have(i) ? .2 : .04 })), beams: [{ x: X(S % 5), y: S < 5 ? -14 : 66, a: 1.57, w: .34, len: 76, pow: .5, hard: .6, c: 0xffffff, i: .22 }] } };
}
