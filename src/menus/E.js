// E — BROKEN TELEVISIONS. Twenty powers. Nobody wants them mended.
import { Px, W, H, hash, noise, clamp, rng, mix, mul } from '../px.js'; import { FAULTS, FW, FH, spool } from '../faults.js'; import { motes } from '../kit.js'; import { CAST } from '../cast.js';
import { wall, vine, plant, talk, NIGHT, SLATE, SLATE2, TEAL } from './room.js'; import { shelves, COL, BASE, NOBODY } from './shelf.js';
const CASE = [[0x35427a, 0x56649c, 0x1c2448], [0x5e3416, 0x9a5a2c, 0x341c0c], [0x0c5a6c, 0x2a8a9a, 0x06323e], [0x5a5f70, 0x8a94a4, 0x30343f], [0x6e2a30, 0xa8464a, 0x3c1418]];
export function build(o = {}) {
  const h = o.half || 0, p = new Px(W, H, NIGHT), its = FAULTS.slice(h * 10, h * 10 + 10), sel = o.sel ?? (h ? 9 : 7), have = o.have || (() => 1);
  shelves(p, its.map((it, i) => have(i + h * 10) ? it : NOBODY), { seed: 61 + h * 7, sel, big: o.big });
  its.forEach((it, i) => { const x = COL(i % 5) - 34, y = BASE[i / 5 | 0] - 46, k = h * 10 + i, [a, b, c] = CASE[Math.floor(hash(k, 4) * 5)], f = it.f();
    // set on the shelf: body, feet, two knobs, one ear bent
    p.rbox(x - 1, y - 1, 70, 47, 3, 0x020304); p.rbox(x, y, 68, 45, 3, a); p.rect(x + 3, y, 62, 1, b); p.rect(x + 2, y + 44, 64, 1, c); p.rbox(x + 1, y + 1, 61, 43, 3, c); p.rbox(x + 2, y + 2, 59, 41, 3, 0x020304); p.rect(x + 63, y + 6, 3, 3, b); p.rect(x + 63, y + 12, 3, 3, b); for (let j = 20; j < 40; j += 3) p.rect(x + 63, y + j, 3, 1, c); p.set(x + 64, y + 41, i === sel ? 0xb8e05c : 0xe8402c, 1);
    if (!have(k)) { p.rbox(x + 2, y + 2, FW, FH, 3, 0x07090e); for (let q = 0; q < 14; q++) p.set(x + 8 + q, y + 6, 0x141a28); p.set(x + 31, y + 22, 0x5a6478, .4); return; }
    for (let j = 0; j < FH; j++) for (let q = 0; q < FW; q++) { const e = Math.min(q, FW - 1 - q) + Math.min(j, FH - 1 - j); if (e < 3) continue; const v = f.c[j * FW + q]; p.set(x + 2 + q, y + 2 + j, v, [v, .30]); }
    if (it.out) { // this one has already left
      for (let q = 0; q < 13; q++) p.set(x + 5 + q, y + 38 + Math.round(Math.sin(q * .9) * 1.6), 0xc8c2b0, .3); p.halo(CAST.SPOOL.run, x - 9, y + 34, NIGHT, { eight: 1, flip: 1 }); p.spr(CAST.SPOOL.run, x - 9, y + 34, CAST.SPOOL.pal, { glow: .7, flip: 1 }); }
  });
  if (!h) plant(p, 374, 45, .7); vine(p, h ? [[4, 0], [9, 14], [5, 28], [10, 44]] : [[380, 84], [376, 98], [380, 112], [375, 124]], { seed: 6 });
  motes(p, 26, [0x6a7ac0, 0x8fb8d0], { seed: 15 + h, g: .6, y1: 160, ok: (x, y) => !(y > 58 && y < 84) && !(y > 136 && y < 164) });
  if (!o.bare) talk(p, h ? 'SHALL I FIX IT?' : 'IS IT MEANT TO DO THAT?', h ? 'LEAVE IT' : 'YES', h ? 'FIX IT' : 'I THINK SO', { sel: 0 });
  return { px: p, post: { look: 'menu', lights: its.map((it, i) => ({ x: COL(i % 5) - 3, y: BASE[i / 5 | 0] - 22, r: i === sel ? 58 : 46, c: it.c, i: !have(i + h * 10) ? 0 : i === sel ? .16 : .09, lift: have(i + h * 10) ? .15 : .03 })) } };
}
