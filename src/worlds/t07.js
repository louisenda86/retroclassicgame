// 07 DAY AT THE SEA — side view. It rained every year. The island is its forehead; the lighthouse is its lure; the pier stands on its teeth.
// Rule: rain rubs out whatever it lands on, one square at a time. The beam draws it back.
import { Px, C, CW, CH, W, H, hash, noise, fbm, clamp, mix, mul, bayer, catmull, rng, lerp, smooth } from '../px.js';
import { M, pickOf, BRICKS, scales } from '../glyphs.js'; import { who } from '../cast.js'; import { Mask } from '../creatures.js';
import { line, label, tape, motes } from '../kit.js';
const BG = 0x04050f, S0 = 0x0b0c22, S1 = 0x181742, I0 = 0x241f63, I1 = 0x342c8a, LI = 0x5a52b0, L2 = 0x8b86d8, L3 = 0xc6c8f6, T0 = 0x0e2a3a, T1 = 0x1e5060, T2 = 0x4b8a92, T3 = 0x8ccabc, G3 = 0xc4ecc8, CY = 0xd8fbff, RD = 0xe8402c, SEA = 92;
export function angler(p, o = {}) { // fills the lower half. faces right.
  const top = catmull([[-30, 118], [10, 104], [40, 94], [66, 84], [96, 78], [132, 78], [168, 86], [204, 96], [240, 101], [268, 104], [284, 112]], 12), lip = catmull([[284, 112], [276, 124], [250, 128], [222, 130], [196, 134], [172, 142], [156, 154]], 12), low = catmull([[156, 154], [176, 170], [212, 178], [260, 180], [310, 176], [352, 164], [374, 146]], 12), chin = catmull([[374, 146], [386, 156], [380, 180], [340, 206], [260, 222], [160, 226], [60, 224], [-30, 214]], 12);
  const mouth = [...lip, ...low.slice(1), [374, 146], [350, 128], [316, 114], [284, 112]], body = [...top, ...lip.slice(1), ...low.slice(1), ...chin.slice(1)];
  p.poly(mouth, 0x07030c); p.shade(150, 108, 226, 76, (x, y) => { if (p.get(x + p.ox, y + p.oy) !== 0x07030c) return null; const t = (x - 156) / 90; return t + bayer(x, y) * .5 < .55 ? 0x3a0e24 : t + bayer(x, y) * .6 < 1.0 ? 0x1c0818 : null; });
  p.brush(catmull([[170, 164], [200, 158], [232, 163], [262, 172]]), t => 7 - t * 4, 0x6a2038); p.brush(catmull([[174, 161], [200, 154], [232, 159], [256, 168]]), 1.2, 0xa83a50); // tongue
  p.poly(body, 0x010105);
  p.shade(-2, 70, 390, 150, (x, y) => { if (p.get(x + p.ox, y + p.oy) !== 0x010105) return null; const cx = x >> 3, cy = y >> 3; const lit = clamp(1.02 - (y - 84) / 118 - Math.max(0, 70 - x) / 150 + (x > 250 ? .12 : 0), 0, 1) + (bayer(x, y) - .5) * .16 + (hash(cx, cy, 4) - .5) * .16, sc = scales(cx, cy)[y & 7][x & 7] !== '.'; const k = clamp(Math.floor(lit * 5), 0, 4); return sc ? [S1, I0, I1, LI, L2][k] : [S0, S0, S1, I0, I1][k]; });
  p.path(top, L2); p.brush(lip, 2.2, 0x6a2a6a); p.brush(lip.map(([x, y]) => [x, y - 1]), .7, 0xb45a9a); p.brush(low, 2.4, 0x6a2a6a); p.brush(low.map(([x, y]) => [x, y - 1]), .8, 0xb45a9a);
  // upper teeth
  for (const [t, l, w] of [[.10, 17, 5], [.22, 24, 6], [.34, 14, 5], [.45, 26, 6], [.57, 15, 5], [.68, 17, 5], [.79, 10, 4], [.89, 7, 3]]) { const [x, y] = lip[Math.floor(t * (lip.length - 1))]; p.poly([[x - w - 1, y - 1], [x + w + 1, y - 1], [x + 2, y + l + 2], [x - 1, y + l + 2]], 0x010105); p.poly([[x - w, y - 1], [x + w, y - 1], [x + 1, y + l], [x, y + l]], CY, .28); p.poly([[x + 1, y], [x + w, y], [x + 1, y + l - 2]], T3, .1); }
  // the eye
  const ex = 214, ey = 112; p.disc(ex, ey, 11.6, 0x010105); p.disc(ex, ey, 10.4, L2); p.disc(ex, ey, 9, 0xe8ffd8, .9); p.disc(ex + 2, ey - 2, 5.6, 0x2a7a6a, .5); p.disc(ex + 2, ey - 2, 3.8, 0x04050f); p.rect(ex - 1, ey - 6, 3, 2, 0xffffff, 1); p.brush([[ex - 11, ey - 5], [ex - 4, ey - 10], [ex + 5, ey - 11], [ex + 12, ey - 6]], 1.6, I0);
  // lanterns down its side, gill, fin
  for (let i = 0; i < 9; i++) { const x = 146 - i * 17, y = 128 + Math.sin(i * .7) * 5 + i * 2.4; p.disc(x, y, 2.4 - i * .13, 0xaaffee, 1 - i * .07); p.ring(x, y, 4.4 - i * .2, T2); }
  p.brush(catmull([[132, 112], [120, 132], [122, 156], [134, 176]]), 1.4, 0x05051a); p.brush(catmull([[134, 113], [122, 132], [124, 156], [136, 175]]), .6, LI);
  p.poly(catmull([[84, 152], [58, 158], [34, 176], [30, 196], [54, 190], [78, 180], [98, 170]], 8), T0); for (const [a, b] of [[40, 190], [52, 188], [64, 183], [78, 176]]) p.line(88, 158, a, b, T2);
  return { low, lip, top };
}
export function build(o = {}) {
  const p = new Px(W, H, BG), r = rng(77);
  // sky: cloud banks as torn dithers
  for (let y = 0; y < 11; y++) for (let x = 0; x < CW; x++) { const n = fbm(x * .12 + 4, y * .32, 21), k = n + (4 - y) * .035; if (k > .60) p.mot(M.d75, x, y, S1, BG); else if (k > .53) p.mot(M.d50, x, y, S1, BG); else if (k > .47) p.mot(M.d25, x, y, S1, BG); if (k > .57 && k < .63 && hash(x, y) < .5) p.mot(M.hh2, x, y, I0, S0); }
  // open water behind
  for (let y = SEA >> 3; y < CH; y++) for (let x = 0; x < CW; x++) { const d = (y - 11) / 16, n = fbm(x * .16, y * .3, 5); p.rect(x * 8, Math.max(SEA, y * 8), 8, 8, d < .18 ? 0x0a1c30 : d < .5 ? 0x07142a : 0x050b1c); if (n > .55 && y > 11) p.mot(pickOf(['rip', 'rip2', 'bub'], x, y), x, y, d < .4 ? 0x1c4660 : 0x10283f, null); }
  const { low, lip, top } = angler(p);
  // island: the bit of its head that dries out
  const isl = catmull([[36, 97], [50, 86], [66, 76], [86, 71], [112, 68], [138, 71], [158, 79], [176, 90], [186, 97]], 10); p.poly([...isl, [186, 100], [36, 100]], 0x020208); p.shade(30, 60, 164, 42, (x, y) => { if (p.get(x, y) !== 0x020208) return null; const m = M[hash(x >> 3, y >> 3) < .5 ? 'rub' : 'rub2'], on = m[y & 7][x & 7] !== '.'; const k = (x < 110 ? .6 : .85) - (y - 70) * .02 + (hash(x >> 3, y >> 3, 2) - .5) * .3; return on ? (k > .7 ? T3 : k > .4 ? T2 : T1) : k > .7 ? T1 : T0; });
  for (let x = 60; x < 166; x++) { const y = isl.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)[1] | 0; const h = hash(x, 5) * 4; p.line(x, y, x, y - h, h > 2.4 ? G3 : T3); p.set(x, y, G3); }
  // keeper's cottage + a washing line, one light on
  p.at(80, 57, q => { q.rect(0, 5, 20, 12, L3); q.rect(0, 5, 20, 1, CY); q.poly([[-2, 5], [22, 5], [17, -2], [3, -2]], LI); q.rect(15, -7, 3, 6, L2); q.rect(4, 8, 4, 4, 0xffe08a, 1); q.rect(12, 9, 4, 8, I0); });
  // the lighthouse, which is a lure
  const LX = 130; p.brush(catmull([[LX, 74], [LX - 1, 69], [LX, 64]]), 9, T1); p.at(LX, 0, q => { for (let y = 28; y < 72; y++) { const w = 6 + (y - 28) * .085, b = ((y - 28) / 9 | 0) % 2; for (let x = -Math.round(w); x <= Math.round(w); x++) { const t = x / w; q.set(x, y, Math.abs(x) === Math.round(w) ? 0x04050f : b ? (t > .35 ? 0x9a1c20 : RD) : t > .35 ? L2 : t > -.5 ? 0xeef4ff : CY, b ? .15 : .08); } }
    q.rect(-2, 64, 5, 8, I0); q.rect(-1, 48, 2, 3, 0xffe08a, .9); q.rect(-1, 32, 2, 3, 0xffe08a, .9); q.rect(-9, 25, 19, 3, L3); q.rect(-9, 25, 19, 1, CY); for (let x = -9; x < 10; x += 3) q.rect(x, 21, 1, 4, L2); q.rect(-9, 21, 19, 1, L2); q.rect(-5, 14, 11, 11, 0x16264a); q.rect(-4, 15, 9, 10, 0xfff6c8, 1); q.rect(0, 14, 1, 11, L2); q.poly([[-7, 14], [8, 14], [4, 7], [-3, 7]], RD); q.rect(0, 3, 1, 5, L3); q.disc(.5, 3, 1.4, CY, .8); });
  // surface line
  for (let x = 0; x < CW; x++) { const px = x * 8; if (px > 40 && px < 184) continue; p.mot(M[x % 2 ? 'wtop' : 'wtop2'], x, 11, 0x9adfe8, null, { g: .3 }); } for (let i = 0; i < 26; i++) { const x = r.int(0, 383); if (x > 40 && x < 184) continue; p.rect(x, SEA + r.int(4, 9), r.int(3, 9), 1, 0x2f6e88); }
  // pier: legs run down and become the lower teeth
  const lowY = x => low.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)[1]; const LEG = [250, 276, 302, 328, 354];
  for (const x of LEG) { const y1 = lowY(x) + 1; for (let y = 78; y < y1; y++) { const t = smooth(112, y1 - 6, y), w = lerp(1.6, 5.4, t * t); for (let i = -Math.round(w) - 1; i <= Math.round(w) + 1; i++) { const e = Math.abs(i) > w; p.set(x + i, y, e ? 0x04040e : t + bayer(x + i, y) * .5 > .62 ? (i > w * .3 ? T3 : CY) : i > 0 ? 0x3a3470 : LI, e ? 0 : t > .5 ? .22 : 0); } } }
  for (let i = 0; i < 4; i++) { p.line(LEG[i] + 2, 80, LEG[i + 1] - 2, 96, 0x3a3470); p.line(LEG[i] + 2, 96, LEG[i + 1] - 2, 80, 0x3a3470); } for (const x of [226, 238, 263, 289, 315, 341, 366]) { const y = lowY(x), l = 9 + hash(x, 3) * 9; p.poly([[x - 5, y + 1], [x + 5, y + 1], [x + 1, y - l], [x - 1, y - l]], 0x04040e); p.poly([[x - 4, y + 1], [x + 4, y + 1], [x, y - l + 2]], CY, .25); }
  p.rect(232, 74, 160, 5, 0x04040e); for (let x = 232; x < 384; x += 6) { p.rect(x, 74, 5, 3, x % 12 ? L2 : 0x9a92e0); p.rect(x, 74, 5, 1, L3); } p.rect(232, 78, 152, 1, I0);
  for (let x = 236; x < 384; x += 12) p.rect(x, 64, 1, 10, LI); p.rect(236, 64, 148, 1, L2);
  // beach huts
  const hut = (x, a, b, w = 19) => p.at(x, 48, q => { q.rect(0, 7, w, 19, a); for (let i = 0; i < w; i += 4) q.rect(i, 7, 2, 19, b); q.poly([[-2, 8], [w / 2, -2], [w + 2, 8]], 0x04040e); q.poly([[-1, 7], [w / 2, -1], [w + 1, 7]], b); q.rect(6, 12, 7, 14, 0x1a1840); q.rect(7, 13, 5, 13, mul(a, .6)); q.set(11, 19, CY); q.rect(0, 25, w, 1, 0x04040e); }); hut(318, 0xf0f4ff, RD); hut(340, 0xf0f4ff, 0x3f8f96); hut(362, 0xf0f4ff, 0x6a5fd0);
  p.at(252, 57, q => { q.poly([[-12, 0], [0, -9], [12, 0]], 0xf0f4ff, .1); q.poly([[-12, 0], [-5, -5.6], [-5, 0]], RD); q.poly([[-1, -8], [4, -6], [5, 0], [-1, 0]], RD); q.rect(0, -10, 1, 27, L3); q.poly([[4, 17], [8, 9], [10, 9], [7, 17]], L3); q.line(4, 16, 13, 11, RD); q.line(6, 17, 15, 12, 0xf0f4ff); });
  // rain has already been here: squares gone
  const gone = [[42, 7], [43, 7], [45, 6], [46, 7], [47, 8], [47, 6], [46, 8], [44, 8], [41, 9], [44, 9], [47, 9], [40, 6], [32, 8], [38, 9], [39, 8]]; for (const [x, y] of gone) { const e = hash(x, y, 5); p.shade(x * 8, y * 8, 8, 8, (a, b, i, j) => [(i + j) % 4 === 0 && e < .6 ? S1 : BG, 0]); } for (const [x, y] of [[16, 4], [15, 7], [10, 8], [12, 7]]) p.shade(x * 8, y * 8, 8, 8, (a, b, i, j) => (i + j) % 2 ? [BG, 0] : null);
  // kite on a string, sparking
  const str = catmull([[284, 66], [292, 50], [286, 34], [296, 20]], 12); p.path(str.map(q => q.map(Math.round)), L3, .3); p.at(298, 12, q => { q.poly([[0, -11], [9, 0], [0, 13], [-9, 0]], 0x04040e); q.poly([[0, -9], [0, 0], [-7, 0]], RD, .4); q.poly([[0, -9], [7, 0], [0, 0]], 0xffd23c, .5); q.poly([[-7, 0], [0, 0], [0, 11]], 0x3fc0b0, .5); q.poly([[0, 0], [7, 0], [0, 11]], 0xf0f4ff, .4); }); for (const [x, y] of [[293, 30], [288, 38], [289, 46]]) p.spr(['##.##', '.###.', '##.##'], x - 2, y, { '#': 0xffd23c }, { glow: .4 });
  // school of nothing-in-particular
  for (let i = 0; i < 15; i++) { const x = 40 + (i % 5) * 9 + (i * 7 % 5), y = 196 - 0 + ((i / 5) | 0) * 5; } for (const [x, y] of [[332, 122], [342, 126], [336, 131], [349, 121], [322, 128]]) p.spr(['##..#', '#####', '##..#'], x, y, { '#': T3 }, { flip: 1, glow: .4 });
  // weather
  const br = rng(9); for (let i = 0; i < 330; i++) { const x = br.int(-10, 400), y = br.int(-6, 90), l = br.int(4, 9), inb = y > 10 + (x - 130) * .02 - (x - 130) * .10 && y < 26 + (x - 130) * .22 && x > 136; for (let k = 0; k < l; k++) { const a = x - (k >> 1), b = y + k; if (b >= SEA + 1 || a < 0 || a >= W) continue; const c = p.get(a, b); if (c === 0xfff6c8) continue; p.set(a, b, inb ? CY : 0x46509a, inb ? .7 : 0); } if (y + l > 70 && y + l < 76 && x > 232) { p.set(x - 3, 73, L3).set(x, 72, L3); } } for (let i = 0; i < 40; i++) { const x = br.int(0, 383); if (x < 40 || x > 184) p.spr(['#.#', '.#.'], x, SEA - 1, { '#': 0x9adfe8 }); }
  if (!o.noyou) tape(p, [[280, 70], [272, 72], [264, 68], [256, 72], [246, 70], [238, 73]], { c: 0xb8b4c8, edge: BG }); if (!o.noyou) who(p, 'SPOOL', 279, 63, { pose: 'up', g: .7, line: BG });
  if (!o.bare) { line(p, 'THE RAIN RUBS THINGS OUT.', { scrim: BG }); label(p, '07', 'DAY AT THE SEA'); }
  return { px: p, post: { look: 'level', lights: [{ x: 130, y: 19, r: 60, c: 0xfff0b0, i: .42, lift: .3 }, { x: 214, y: 112, r: 46, c: 0xc8ffd0, i: .22, lift: .3 }, { x: 146, y: 130, r: 46, c: 0x60ffe0, i: .12 }, { x: 96, y: 134, r: 40, c: 0x60ffe0, i: .08 }, { x: 288, y: 66, r: 40, c: 0xffffff, i: .10, lift: .3 }], beams: [{ x: 134, y: 19, a: .10, w: .20, len: 280, pow: .5, hard: .6, c: 0xfff2bc, i: .50 }, { x: 126, y: 19, a: 3.24, w: .20, len: 120, pow: .6, hard: .6, c: 0xfff2bc, i: .30 }] } };
}
