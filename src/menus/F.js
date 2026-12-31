// F — THE FAMILY. Ten maps in ten frames.
import { Px, W, H, hash, noise, clamp, mix } from '../px.js'; import { MAPS, plan, rooms } from '../portraits.js'; import { motes, tape } from '../kit.js'; import { tiny, tinyW } from '../fonts.js'; import { who } from '../cast.js';
import { wall, vine, plant, talk, voice, voiceW, NIGHT, BONE, LIME } from './room.js'; import { COL } from './shelf.js';
const FR = [[0xc08a1c, 0xffe08a, 0x5e3e08], [0x9a5a2c, 0xd08a4a, 0x4a2410], [0x8a94a4, 0xe4e8ea, 0x3a4252], [0x0c6f86, 0x4fb6c0, 0x04323e]];
export function build(o = {}) {
  const p = new Px(W, H, NIGHT), sel = o.sel ?? 6, seen = o.seen; wall(p, (x, y) => y < 163, { seed: 72, y0: -3, y1: 163, gap: .05, dim: (x, y) => .40 + noise(x * .02, y * .03, 4) * .22 });
  MAPS.forEach((m, i) => { const x = COL(i % 5) - 34, y = i < 5 ? 4 : 83, t = (hash(i, 5) - .5) * .075, cx = x + 34, sk = q => Math.round((q - cx) * t), [a, b, c] = FR[Math.floor(hash(i, 8) * 4)];
    for (let q = -1; q < 70; q++) { const d = sk(x + q); p.rect(x + q, y + d - 1, 1, 50, 0x020304); if (q < 0 || q > 67) continue; const e = Math.min(q, 67 - q); p.rect(x + q, y + d, 1, 47, a); if (e > 0) p.rect(x + q, y + d, 1, 1, b); if (e < 1) p.rect(x + q, y + d, 1, 47, q < 1 ? b : c); p.rect(x + q, y + d + 46, 1, 1, c); if (e >= 3) p.rect(x + q, y + d + 3, 1, 41, 0x030508); if (e === 2) p.rect(x + q, y + d + 2, 1, 43, c); if (e > 2) { p.set(x + q, y + d + 2, c); p.set(x + q, y + d + 44, b); } if (q % 6 === 2 && e > 3) { p.set(x + q, y + d + 1, b); p.set(x + q, y + d + 45, c); } }
    p.line(cx - 12, y + sk(cx - 12) - 1, cx, y - 5, 0x8a94a4); p.line(cx + 12, y + sk(cx + 12) - 1, cx, y - 5, 0x8a94a4); const been = seen && seen(i); plan(p, i, x + 4, y + 4, { s: 3, sk, lit: been && ((a, b) => been.has(b * 32 + a)) });
    // plate
    const s = i === sel, w = voiceW(m.boss, 1), ly = y + 51, T = m.tape || '(NO LABEL)'; p.rbox(cx - 36, ly - 2, 72, 24, 2, NIGHT); if (s) voice(p, '>', cx - (w >> 1) - 7, ly, LIME, { s: 1, hop: 0, g: 1 }); voice(p, m.boss, cx - (w >> 1), ly, s ? LIME : BONE, { s: 1, hop: 0, g: s ? 1 : .5 }); tiny(p, T, cx - (tinyW(T) >> 1), ly + 9, s ? 0xb8d08c : 0x8f9cc8, { g: .16 }); const n = been ? been.size + ' OF ' + rooms(m) : rooms(m) + ' ROOMS'; tiny(p, n, cx - (tinyW(n) >> 1), ly + 15, s ? 0x7f9a5a : 0x5f6c9c, { g: .1 }); });
  motes(p, 22, [0x6a7ac0, 0x8fb8d0], { seed: 25, g: .6, y1: 160, ok: (x, y) => !(y > 48 && y < 76) && !(y > 128 && y < 158) });
  if (!o.bare) { p.rect(0, 162, W, 54, NIGHT); talk(p, 'DO YOU KNOW WHERE YOU ARE?', 'YES', 'NO', { sel: 1 }); }
  return { px: p, post: { look: 'menu', lights: MAPS.map((m, i) => ({ x: COL(i % 5), y: i < 5 ? 27 : 106, r: i === sel ? 58 : 44, c: parseInt(m.c[2].slice(1), 16), i: i === sel ? .16 : seen && !seen(i).size ? .02 : .08, lift: .15 })) } };
}
