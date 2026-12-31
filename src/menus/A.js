// A — TITLE. The after-hours return slot of a shop that shut in another century. Something is coming back through it.
import { Px, C, CW, CH, W, H, hash, noise, clamp, mix, mul, bayer, catmull, rng, lerp } from '../px.js';
import { who } from '../cast.js'; import { tape, motes } from '../kit.js'; import { tiny, tinyW } from '../fonts.js'; import { VOICE } from '../voice.js';
import { wall, reels, vine, plant, dead, curl, brick, talk, NIGHT, SLATE, SLATE2, TEAL, LEAF, EMBER, BONE, LIME } from './room.js'; import { bigLetter, bigW } from './big.js';
export function build(o = {}) {
  const p = new Px(W, H, NIGHT), r = rng(1), SY = 70, SX0 = 62, SX1 = 322;
  // wall, broken open round the letters
  const open = (x, y) => { const e = noise(x * .05, y * .06, 5) * 26; if (y < 63) return Math.abs(x - 192) < 118 + e * .35 && y > 6 + e * .12; return Math.abs(x - 192) < 136 + e * .9 - (y > 128 ? (y - 128) * .4 : 0) && y < 151 + (noise(x * .06, 3, 8) - .5) * 12; };
  wall(p, (x, y) => y < 162 && !open(x, y), { seed: 21, y0: -3, y1: 163, dim: (x, y) => clamp(.42 + (y > 74 ? .75 - Math.abs(x - 192) / 420 : .22) + (y > 74 ? 0 : y / 260), .3, 1) });
  reels(p, [[34, 104, 6], [46, 112, 4], [338, 96, 5], [350, 106, 7], [342, 134, 4], [58, 146, 4]]);
  vine(p, [[20, 0], [26, 14], [20, 30], [28, 46], [24, 62], [30, 78]], { seed: 2 }); vine(p, [[358, 0], [352, 16], [360, 34], [354, 52]], { seed: 5 }); vine(p, [[322, 162], [330, 150], [326, 138], [336, 126]], { seed: 9 }); plant(p, 40, 150, 1.2); plant(p, 366, 78, 1);
  // stars, a moon
  for (let i = 0; i < 26; i++) { const x = r.int(76, 308), y = r.int(4, 58); p.set(x, y, r() < .3 ? 0xffffff : 0x6a7ab8, r() < .3 ? .9 : .3); } p.disc(306, 16, 7, 0xf2eed8, .7); p.disc(302.5, 14.5, 6, NIGHT);
  // NIGHT: cut out of the sky
  const s1 = 7; let x = 192 - bigW('NIGHT', s1, 6) / 2; for (const [i, ch] of [...'NIGHT'].entries()) { const w = VOICE[ch][0].length * s1; bigLetter(p, ch, x + w / 2, 35 + (i % 2 ? 1 : 0), s1, 0, (a, b, u, v, e) => { const t = v / 42 + (bayer(a, b) - .5) * .30; if (e === 'top') return [0xb4c0f0, .35]; if (e === 'bot') return [0xe8f4ff, .7]; if (hash(a, b, 4) < .012) return [0xffffff, 1]; return t < .30 ? 0x4a5aa6 : t < .62 ? 0x35427a : t < .9 ? 0x28335f : 0x3f6f96; }, { k: i, line: NIGHT, nick: .07 }); x += w + 6; }
  // the slot
  p.rbox(SX0 - 4, SY - 8, SX1 - SX0 + 8, 17, 2, NIGHT); p.rbox(SX0 - 2, SY - 6, SX1 - SX0 + 4, 13, 2, SLATE); p.rect(SX0, SY - 6, SX1 - SX0, 1, 0x6a7ac0); p.rect(SX0, SY - 5, SX1 - SX0, 4, SLATE2); p.rect(SX0 + 2, SY - 1, SX1 - SX0 - 4, 5, NIGHT); p.rect(SX0 + 3, SY, SX1 - SX0 - 6, 3, 0xf4fbff, 1); p.rect(SX0, SY + 5, SX1 - SX0, 1, 0xbfe0f0, .6); for (const a of [SX0 + 1, SX1 - 4]) { p.rect(a, SY - 4, 2, 2, 0x8a98d0); }
  const T = 'AFTER HOURS'; tiny(p, T, SX0 + 10, SY - 5, 0x8a98d0); const T2 = 'NO REFUNDS'; tiny(p, T2, SX1 - 10 - tinyW(T2), SY - 5, 0x8a98d0);
  p.shade(SX0 - 26, SY + 6, SX1 - SX0 + 52, 78, (x, y) => { const d = (y - SY - 6) / 78, sp = 6 + d * 30, e = clamp(Math.min(x - (SX0 - sp), SX1 + sp - x) / 14, 0, 1); if (e <= 0) return null; const u = 192 + (x - 192) / (1 + d * .16), st = noise(u * .11, 2, 7) * .6 + noise(u * .43, 4, 8) * .4; const v = (st - .30) * 1.5 * (1 - d * .92) * e + (bayer(x, y) - .5) * .22; return v > .62 ? [0x2c4a66, .22] : v > .42 ? [0x1c3349, .16] : v > .24 ? [0x102032, .08] : null; });
  // DROP: falling through it
  const s2 = 9, L = [['D', 112, 110, -.05], ['R', 163, 116, .07], ['O', 211, 111, -.12], ['P', 258, 125, .24]]; for (const [i, [ch, cx, cy, a]] of L.entries()) { for (let k = 0; k < 9; k++) { const q = cx - 22 + r() * 44; p.line(q, 78 + r() * 4, q, cy - 26 - r() * 5, 0x2a4058, 0, n => n % 3 < 2); } bigLetter(p, ch, cx, cy, s2, a, (x, y, u, v, e) => { const t = (y - 80) / 82 + (bayer(x, y) - .5) * .34; if (e === 'top') return [0xffffff, .8]; if (e === 'bot') return [0x3a4a68, 0]; return t < .34 ? [BONE, .34] : t < .56 ? [0xd2d2c6, .20] : t < .76 ? [0x9ea8b4, .10] : [0x64769a, .04]; }, { k: i + 7, line: NIGHT, lw: 2 }); }
  // what else came through tonight
  dead(p, 78, 142, { crack: 1, g: .5 }); dead(p, 104, 151, { flip: 1, g: .35, c: 0xc8c6ba }); dead(p, 214, 150, { g: .4, c: 0xd8d6ca }); curl(p, 140, 152, 0, { g: .4 }); curl(p, 190, 150, 2, { g: .4 }); curl(p, 292, 146, 1, { g: .5 });
  // and you, coming down on your own insides
  if (!o.live) { tape(p, [[305, 73], [304, 80], [308, 87], [304, 94], [306, 101]], { c: 0xd8d2c0, hi: 0xffffff, edge: NIGHT }); who(p, 'SPOOL', 293, 100, { pose: 'jump', scale: 2, g: .75, line: NIGHT }); }
  if (!o.live) motes(p, 60, [0xbfe0f0, 0x6a8aa8], { seed: 4, g: .8, x0: 70, x1: 316, y0: 80, y1: 150 });
  if (!o.bare) talk(p, 'YOU CAME BACK?', 'COME IN', 'WALK AWAY', { sel: 0 });
  return { px: p, post: { look: 'menu', lights: [{ x: 192, y: 78, r: 170, c: 0x8fc4ec, i: .15, lift: .12 }, { x: 192, y: 71, r: 70, c: 0xffffff, i: .06 }, { x: 306, y: 112, r: 30, c: 0xffffff, i: .10, lift: .2 }, { x: 306, y: 16, r: 30, c: 0xf2eed8, i: .10 }], shaftOpt: { x: 192, y: 34, i: .16, len: .34, c: 0xbfe0ff } } };
}
