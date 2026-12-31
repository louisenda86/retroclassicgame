// Two shelves of five. People, things, televisions and maps are all stock here.
import { W, H, hash, clamp } from '../px.js'; import { tiny, tinyW } from '../fonts.js'; import { wall, voice, voiceW, vine, plant, reels, NIGHT, BONE, LIME } from './room.js';
export const COL = i => 48 + i * 72, BASE = [52, 131];
export function shelves(p, items, o = {}) {
  const inn = (x, y) => (y > 51 && y < 59) || (y > 130 && y < 138); wall(p, inn, { seed: o.seed || 40, y0: 52, y1: 59, ragged: .02, gap: .03 }); wall(p, inn, { seed: (o.seed || 40) + 1, y0: 131, y1: 138, ragged: .02, gap: .03 });
  items.forEach((it, i) => { const x = COL(i % 5), y = BASE[i / 5 | 0], sel = o.sel === i, w = voiceW(it.n, 1); if (sel) voice(p, '>', x - (w >> 1) - 8, y + 10, LIME, { s: 1, hop: 0, g: 1 }); voice(p, it.n, x - (w >> 1), y + 10, sel ? LIME : BONE, { s: 1, hop: 0, g: sel ? 1 : .5 }); if (!o.big) it.t.forEach((t, k) => tiny(p, t, x - (tinyW(t) >> 1), y + 19 + k * 6, sel ? 0xb8d08c : 0x8f9cc8, { g: .16 })); });
  if (o.big && o.sel != null) { const i = o.sel, it = items[i], y = BASE[i / 5 | 0]; const t = it.t.join(' ').trim(); if (t) { const w = voiceW(t, 1), x = clamp(COL(i % 5) - (w >> 1), 8, W - 8 - w); voice(p, t, x, y + 20, 0xd0e8a0, { s: 1, hop: 0, g: .5 }); } }
}
// something you have not found: a blank label and the outline of a thing
export const NOBODY = { n: '- - -', t: [] };
export function unseen(p, fn, c = 0x141a2a) { const a = p.c.slice(), g = p.g.slice(); fn(); for (let i = 0; i < a.length; i++) if (p.c[i] !== a[i] || p.g[i] !== g[i]) { p.c[i] = p.c[i] === NIGHT || p.c[i] < 0x0a0a0a ? a[i] : c; p.g[i] = 0; } }
