// D — LOST PROPERTY. Twenty weapons, all of them things somebody left in a tape.
import { Px, W, H, hash, noise, clamp, rng } from '../px.js'; import { ARMS } from '../arms.js'; import { motes } from '../kit.js'; import { who } from '../cast.js';
import { wall, vine, plant, reels, talk, curl, NIGHT } from './room.js'; import { shelves, COL, BASE, NOBODY, unseen } from './shelf.js';
export function build(o = {}) {
  const h = o.half || 0, p = new Px(W, H, NIGHT), its = ARMS.slice(h * 10, h * 10 + 10), sel = o.sel ?? (h ? 3 : 5), have = o.have || (() => 1);
  wall(p, (x, y) => { const e = noise(y * .07, h + 2, 4) * 16; return y < 163 && (x < 2 + e || x > W - 2 - e) && !(y > 60 && y < 84) && y < 140; }, { seed: 50 + h, y0: -4, y1: 140, dim: () => .7 });
  shelves(p, its.map((it, i) => have(i + h * 10) ? it : NOBODY), { seed: 44 + h * 7, sel, big: o.big });
  its.forEach((it, i) => { const fn = () => p.at(COL(i % 5), BASE[i / 5 | 0], q => it.d(q)); if (!have(i + h * 10)) unseen(p, fn); else if (!(o.live && i === sel)) fn(); });
  if (h) { vine(p, [[10, 0], [15, 10], [11, 22], [17, 32]], { seed: 3 }); plant(p, 372, 47, .8); } else { vine(p, [[374, 0], [369, 12], [374, 24], [368, 36]], { seed: 6 }); plant(p, 12, 126, .8); }
  motes(p, 30, [0x6a7ac0, 0x8fb8d0], { seed: 5 + h, g: .6, y1: 160, ok: (x, y) => !(y > 58 && y < 84) && !(y > 136 && y < 164) });
  if (!o.bare) talk(p, h ? 'IS THAT EVERYTHING?' : 'WHAT WILL YOU TAKE?', h ? 'THE KITE' : 'THE LAMP', 'LEAVE IT', { sel: 0 });
  return { px: p, post: { look: 'menu', lights: its.map((it, i) => ({ x: COL(i % 5), y: BASE[i / 5 | 0] - 24, r: i === sel ? 46 : 38, c: it.c, i: !have(i + h * 10) ? 0 : i === sel ? .20 : .11, lift: have(i + h * 10) ? .2 : .04 })) } };
}
