// 03 MOVING DAY — side view. The flats are coming down while you are still in them. The wrecking ball is a piano.
// Rule: every floor you step off falls.
import { Px, Light, C, CW, CH, W, H, hash, noise, clamp, mix, mul, bayer, catmull, rng, lerp } from '../px.js';
import { M, pickOf, BRICKS, crazy } from '../glyphs.js'; import { who } from '../cast.js'; import { Mask } from '../creatures.js';
import { line, label, tape, motes } from '../kit.js';
const BG = 0x030308, HI = 0xc9c9c0, G1 = 0x86867f, G2 = 0x55555e, G3 = 0x2a2a3a, NV = 0x1b1b30, O1 = 0xe08a1c, O2 = 0xb5650e, O3 = 0x6e3a08, OL = 0x7c8a14, OL2 = 0x4a5a0c, VI = 0x8f5cf0;
// one 8x8 lump of floor slab: concrete with rust in it
function slab(p, x, y, k = 0, o = {}) { const v = hash(k, 3, 9), d = o.dim ?? 1, c = v => mix(BG, v, d); p.rect(x, y, 8, 8, c(G1)); p.rect(x, y, 8, 1, c(HI)); p.rect(x, y + 1, 1, 6, c(O2)); p.rect(x, y + 7, 8, 1, c(O3)); p.rect(x + 1, y + 6, 7, 1, c(G2)); if (v < .22) { p.rect(x + 2, y + 2, 3, 2, BG).rect(x + 4, y + 3, 3, 2, BG); p.set(x + 3, y + 4, c(O1)); } else if (v < .40) { p.line(x + 6, y + 1, x + 3, y + 6, BG); p.set(x + 4, y + 3, BG); } else if (v < .5) p.rect(x + 5, y + 5, 3, 2, BG); }
function wall(p, cx, y0, y1) { for (let y = y0; y < y1; y++) { p.mot(pickOf(BRICKS, cx, y, 5), cx, y, G2, 0x15151f); } p.rect(cx * 8, y0 * 8, 1, (y1 - y0) * 8, O3); }
const paper = (p, x0, x1, y0, y1, m, ink, pa, rag = 0) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (rag && x < x0 + rag && hash(x, y, 3) < 1 - (x - x0 + .4) / rag) { if (hash(x, y, 4) < .4) p.mot(M.crum, x, y, ink); continue; } p.mot(M[m], x, y, hash(x, y, 1) < .10 ? mix(ink, pa, .55) : ink, pa); } };
export function piano(p, X, Y, a = 0) { // 48x40 grand, seen side on, swinging
  p.at(X, Y, q => { const ca = Math.cos(a), sa = Math.sin(a), t = ([x, y]) => [x * ca - y * sa, x * sa + y * ca], P = (pts, c, g) => q.poly(pts.map(t), c, g), L = (a0, b0, c, g) => { const u = t(a0), v = t(b0); q.line(u[0], u[1], v[0], v[1], c, g); };
    P([[-27, 1], [27, -1], [27, 14], [-20, 14], [-27, 10]], 0x05050a); P([[-22, -2], [8, -30], [28, -19], [27, 0]], 0x05050a);
    P([[-19, -1], [8, -27], [25, -18], [25, -1]], 0x3a2a5c); P([[-15, -1], [8, -23], [22, -16], [22, -1]], 0x1a1230); for (let i = 0; i < 8; i++) L([-10 + i * 4, -1], [-3 + i * 3.1, -9 - i * .9], O2, .3); L([-19, -1], [8, -27], VI); L([8, -27], [25, -18], VI); L([14, 0], [10, -21], HI);
    P([[-25, 2], [25, 0], [25, 11], [-18, 12], [-25, 9]], 0x2a1f48); L([-25, 2], [25, 0], VI, .3); P([[-25, 4], [-9, 3], [-9, 8], [-25, 8]], 0xf4f1e6, .5); for (let i = 0; i < 7; i++) L([-23 + i * 2.2, 3.6], [-23 + i * 2.2, 5.6], 0x08080c);
    for (const x of [-17, 2, 21]) { P([[x - 2, 12], [x + 2, 12], [x + 1, 25], [x - 1, 25]], 0x4a3a78); const u = t([x, 26]); q.disc(u[0], u[1], 1.4, O1); }
  }); }
export function wardrobe(p, X, Y) { // the tenant that would not leave. feet at Y
  p.at(X, Y, q => { q.rbox(-18, -47, 36, 40, 2, 0x050306); for (const [x, k] of [[-12, -2], [-4, 1], [5, -1], [12, 2]]) { q.brush([[x, -8], [x + k, -4], [x - k, 0]], .9, 0xefe7d4); q.rect(x - k - 1, 0, 4, 1, 0xefe7d4); }
    q.rbox(-17, -46, 34, 38, 2, O3); q.rect(-19, -48, 38, 4, O2); q.rect(-19, -48, 38, 1, O1); q.rect(-14, -42, 28, 31, 0x07040a);
    q.poly([[-14, -42], [-25, -39], [-25, -8], [-14, -11]], O2); q.poly([[-16, -39], [-23, -37], [-23, -27], [-16, -28]], O3); q.poly([[-16, -25], [-23, -24], [-23, -12], [-16, -14]], O3); q.line(-14, -42, -25, -39, O1); q.rect(-17, -27, 1, 3, HI);
    q.poly([[14, -42], [22, -40], [22, -9], [14, -11]], O2); q.line(14, -42, 22, -40, O1); q.rect(16, -27, 1, 3, HI);
    q.rect(-14, -40, 28, 1, G2); for (const [x, c, h] of [[-12, 0x5a30b0, 20], [-7, 0x3c4a10, 23], [7, 0x7a3a10, 21], [11, 0x42425a, 17]]) { q.poly([[x - 1, -39], [x + 2, -39], [x + 3, -39 + h], [x - 3, -39 + h]], c); }
    q.rect(-4, -31, 4, 5, 0xfff8e8, 1); q.rect(3, -31, 4, 5, 0xfff8e8, 1); q.rect(-2, -29, 2, 2, 0x07040a); q.rect(5, -29, 2, 2, 0x07040a); for (let i = 0; i < 6; i++) q.rect(-5 + i * 2, -20 + (i % 2), 1, 2, 0xfff8e8, .8);
  }); }
export function build(o = {}) {
  const p = new Px(W, H, BG), r = rng(31);
  // far city, dim
  for (let i = 0; i < 26; i++) { const x = r.int(-6, 150), w = r.int(8, 20), h = r.int(18, 66); p.rect(x, H - 24 - h, w, h, 0x07070f); for (let b = 4; b < h - 3; b += 5) for (let a = 2; a < w - 2; a += 4) if (r() < .13) p.rect(x + a, H - 24 - h + b, 1, 2, r() < .3 ? 0x6e4a14 : 0x1c1c36); }
  for (let y = 0; y < 12; y++) for (let x = 0; x < 20; x++) if (noise(x * .25, y * .5, 9) > .62) p.mot(M.hr, x, y + 2, 0x0d0d1a);
  // rooms: each flat kept its own wallpaper
  const S = [[17, 47, 0, 5], [16, 47, 6, 11], [15, 47, 12, 17], [18, 47, 18, 23]]; // x0,x1,y0,y1
  paper(p, 22, 47, 0, 5, 'tileA', 0x17172c, 0x060610, 4); paper(p, 17, 32, 6, 11, 'wpA', 0x4a2050, 0x140818, 4); paper(p, 33, 48, 6, 11, 'wpB', 0x26401a, 0x0a1208, 0); paper(p, 16, 33, 12, 17, 'wpE', 0x3a2408, 0x120a04, 4); paper(p, 34, 48, 12, 17, 'wpC', 0x2f3f78, 0x0a0e20, 0); paper(p, 19, 30, 18, 23, 'wpG', 0x33280a, 0x100c04, 4); paper(p, 31, 48, 18, 23, 'wpD', 0x3a1c1c, 0x100808, 0);
  for (const [x, a, b] of [[32, 6, 11], [33, 12, 17], [30, 18, 23], [35, 0, 5]]) wall(p, x, a, b);
  // slabs
  const gone = new Set(); for (let i = 0; i < 6; i++) gone.add(18 + i + ',17'); const SL = [[5, 21], [11, 17], [17, 17], [23, 14]];
  for (const [y, x0] of SL) for (let x = x0; x < CW; x++) { if (gone.has(x + ',' + y)) continue; if (x < x0 + 2 && hash(x, y, 2) < .3) continue; slab(p, x * 8, y * 8, x * 7 + y * 31); }
  // rebar + pipes sticking out of torn ends
  for (const [y, x] of [[5, 21], [11, 17], [17, 24]]) for (const k of [2, 5]) { p.line(x * 8, y * 8 + k, x * 8 - r.int(6, 13), y * 8 + k + r.int(-1, 5), O2); }
  p.path([[168, 24], [150, 24], [150, 30], [146, 34]], G2); p.path([[168, 26], [152, 26], [152, 32]], G2);
  // top: a bath held up by its plumbing, a lavatory, the roof aerial
  p.at(186, 18, q => { q.rbox(-2, 5, 34, 13, 5, 0x040408); q.rbox(-1, 6, 32, 11, 5, HI); q.rect(-3, 5, 36, 2, 0xf2f2ea); q.rect(1, 9, 28, 1, G1); q.rect(3, 17, 3, 4, O2); q.rect(24, 17, 3, 4, O2); q.path([[28, 4], [28, -2], [24, -2], [24, 1]], O1); q.rect(5, -3, 16, 8, NV); q.disc(12, 1, 4, 0xe8b890); q.rect(10, 0, 1, 1, 0x100808); q.rect(14, 0, 1, 1, 0x100808); q.disc(12, -4, 3, 0xf2f2ea); q.rect(8, 5, 9, 1, 0x9fc8e8); });
  p.at(300, 12, q => { q.rbox(0, 0, 12, 12, 2, HI); q.rect(1, 11, 10, 2, G1); q.rbox(-3, 13, 17, 5, 2, 0xf2f2ea); q.rbox(0, 18, 9, 10, 2, HI); q.rect(9, 3, 2, 1, O1); }); p.mot(M.fram, 340, 10, O2, 0x1a1008, { px: 1 }); p.rect(256, 6, 14, 18, 0x9fb8c8); p.rect(257, 7, 12, 16, 0x24344c); p.line(259, 20, 266, 10, 0x9fb8c8);
  // living room: the wardrobe
  p.at(150, 66, q => { q.rbox(0, 2, 26, 14, 3, 0x050306); q.rbox(1, 3, 24, 12, 3, OL2); q.rbox(0, 8, 5, 12, 2, OL); q.rbox(21, 8, 5, 12, 2, OL); q.rect(5, 11, 16, 6, OL); q.rect(2, 20, 2, 2, O3); q.rect(22, 20, 2, 2, O3); });
  p.rect(236, 62, 1, 26, O2); p.rect(233, 87, 7, 1, O1); p.poly([[230, 62], [243, 62], [240, 53], [233, 53]], 0xffd98a, 1); p.mot(M.fram, 186, 52, O2, 0x241408, { px: 1 }); p.mot(M.fram, 222, 56, O2, 0x241408, { px: 1 });
  wardrobe(p, 208, 87);
  // bedroom
  p.rect(276, 50, 26, 26, 0x0a0a14); p.box(276, 50, 26, 26, G1); p.shade(278, 52, 22, 22, (x, y, i, j) => Math.hypot(i - 14, j - 8) < 5 ? [0xfff2c8, .9] : 0x141432); p.rect(288, 50, 1, 26, G1); p.rect(276, 62, 26, 1, G1); for (let i = 0; i < 4; i++) { p.mot(M.curt, 268, 48 + i * 8, 0x6e2a2a, 0x2a0e10, { px: 1 }); p.mot(M.curt, 302, 48 + i * 8, 0x6e2a2a, 0x2a0e10, { px: 1, flip: 1 }); }
  p.at(318, 66, q => { q.rect(0, -6, 3, 28, O2); q.rect(46, 4, 3, 18, O2); q.rbox(2, 6, 46, 11, 2, 0x3b4a8a); q.rbox(3, 2, 13, 7, 2, 0xf2f2ea); q.rect(16, 5, 31, 3, 0xf2f2ea); q.disc(28, 5, 5, 0x3b4a8a); q.disc(37, 6, 4, 0x3b4a8a); q.rect(2, 17, 46, 2, O3); });
  // kitchen
  p.at(238, 110, q => { q.rbox(0, 0, 15, 26, 2, HI); q.rect(1, 10, 13, 1, G2); q.rect(2, 3, 1, 5, G2); q.rect(2, 13, 1, 8, G2); q.rect(15, 11, 9, 14, 0xf2f2ea); q.shade(2, 11, 12, 14, (x, y, i, j) => [j % 5 === 4 ? 0x9ab8c8 : 0xe8fbff, .9]); q.rect(4, 13, 3, 2, 0xd03a2a); q.rect(9, 17, 2, 3, OL); });
  p.at(219, 118, q => { q.rect(0, 2, 16, 16, G1); q.rect(0, 1, 16, 2, HI); q.rect(2, 7, 12, 8, 0x101018); q.rect(3, 9, 10, 4, 0x8a3a08, .8); for (const x of [2, 6, 10]) q.set(x + 1, 5, O1); q.rect(2, -4, 7, 5, G2); q.rect(9, -3, 4, 1, G2); });
  p.brush([[196, 96], [196, 104]], .5, G2); p.disc(196, 106, 3, 0xffe6a0, 1);
  // child's room: rocking horse, blocks. DAMP is on the ceiling, listening
  p.at(292, 114, q => { q.brush(catmull([[0, 20], [9, 23], [20, 23], [29, 19]]), .8, O1); q.rect(7, 16, 2, 6, O2); q.rect(20, 16, 2, 6, O2); q.rbox(5, 9, 18, 8, 3, 0xe8d8b8); q.brush([[20, 11], [25, 3]], 3, 0xe8d8b8); q.brush([[25, 2], [30, 5]], 2.2, 0xe8d8b8); q.brush([[21, 9], [22, 0]], 1, 0xc83a2a); q.rect(10, 8, 7, 5, 0xc83a2a); q.set(27, 2, 0x100808); q.brush([[5, 11], [1, 16]], 1, 0xc83a2a); });
  for (const [x, y, c] of [[336, 128, 0xc83a2a], [345, 128, OL], [340, 120, 0x4a62c0]]) { p.rect(x, y, 8, 8, c); p.box(x, y, 8, 8, mul(c, .5)); p.rect(x + 3, y + 3, 2, 2, 0xf2f2ea); }
  who(p, 'DAMP', 356, 95, { flop: 1 });
  // hall: removal boxes, pram, front door with light under it
  const box = (x, y, w, h) => { p.rect(x, y, w, h, 0xa86c34); p.rect(x, y, w, 1, 0xd89a58); p.rect(x + (w >> 1), y, 1, h, 0x6e4218); p.box(x, y, w, h, 0x4a2a10); }; box(214, 166, 20, 18); box(200, 172, 13, 12); box(217, 153, 14, 13); 
  p.at(270, 144, q => { q.rect(0, 2, 22, 38, O3); q.rect(2, 4, 18, 36, 0x7a2a22); q.rect(4, 7, 6, 12, 0x5a1c18); q.rect(12, 7, 6, 12, 0x5a1c18); q.rect(4, 23, 14, 12, 0x5a1c18); q.rect(16, 22, 2, 2, O1); q.rect(1, 39, 20, 1, 0xfff2c0, 1); });
  p.at(310, 160, q => { for (let i = 0; i < 7; i++) q.rect(i * 9, 20 - i * 7 + 2, 66 - i * 9, 7, i % 2 ? 0x3e3e4a : G2), q.rect(i * 9, 20 - i * 7 + 2, 66 - i * 9, 1, HI); });
  // the floor leaving after you
  for (let i = 0; i < 6; i++) { const x = 18 + i, k = 5 - i, dy = Math.round(k * k * 1.9 + 3), dx = -k * 2; p.at(x * 8 + dx, 136 + dy, q => slab(q, 0, 0, i + 40)); p.set(x * 8 + dx + 3, 134 + dy - 3, G2); p.set(x * 8 + dx + 5, 132 + dy - 6, G3); }
  tape(p, [[128, 124], [146, 116], [160, 122], [176, 114], [190, 122], [200, 127]], { c: 0xb4b0a4 }); who(p, 'SPOOL', 199, 124, { pose: 'run', g: .7, line: BG });
  // crane + piano
  p.rect(0, 24, 104, 1, O1); p.rect(0, 32, 104, 1, O2); for (let x = 0; x < 104; x += 8) { p.line(x, 32, x + 4, 24, O2); p.line(x + 4, 24, x + 8, 32, O2); } p.rect(16, 32, 1, 184, O2); p.rect(26, 32, 1, 184, O1); for (let y = 34; y < 216; y += 10) { p.line(17, y, 25, y + 10, O3); p.line(25, y, 17, y + 10, O3); } p.rect(10, 36, 22, 14, O2); p.rect(12, 38, 9, 8, 0xffe6a0, .8); p.rect(64, 32, 6, 4, G1);
  p.line(67, 36, 104, 75, HI); p.line(68, 36, 105, 75, G2); piano(p, 108, 100, .34); for (let k = 0; k < 3; k++) p.path(catmull([[58 - k * 7, 128 - k * 6], [66 - k * 7, 136 - k * 6], [78 - k * 7, 141 - k * 6]]), k ? G3 : G2);
  // impact
  for (let i = 0; i < 60; i++) { const a = -1.9 + r() * 3.2, d = 6 + r() * r() * 46, x = 134 + Math.cos(a) * d, y = 96 + Math.sin(a) * d, c = r.pick([G1, HI, O2, O1, G2]); const s = r() < .35 ? 3 : r() < .6 ? 2 : 1; p.rect(x, y, s + 1, s, c, c === O1 ? .5 : 0); }
  for (const [x, y, n] of [[84, 72, 0], [138, 60, 1], [150, 48, 0], [72, 60, 1]]) { p.disc(x, y, 1.6, 0xf4f1e6, .8); p.line(x + 1, y, x + 1, y - 7, 0xf4f1e6, .8); if (n) p.line(x + 1, y - 7, x + 4, y - 5, 0xf4f1e6, .8); }
  // weeds that got in
  for (const [x, y, n] of [[31, 6, 2], [38, 12, 2], [22, 12, 2], [44, 18, 3], [41, 0, 2]]) for (let i = 0; i < n; i++) p.mot(i === n - 1 ? M.vinee : M.vine2, x, y + i, i % 2 ? OL2 : OL);
  if (!o.bare) { line(p, 'FLOORS LEAVE WHEN YOU DO.', { scrim: BG }); label(p, '03', 'MOVING DAY'); }
  return { px: p, post: { look: 'level', lights: [{ x: 236, y: 60, r: 60, c: 0xffc060, i: .22, lift: .4 }, { x: 134, y: 94, r: 70, c: 0xffa040, i: .16, lift: .3 }, { x: 246, y: 122, r: 44, c: 0xc8f0ff, i: .20, lift: .3 }, { x: 288, y: 62, r: 60, c: 0xffe8b0, i: .12, lift: .2 }, { x: 281, y: 184, r: 46, c: 0xffd880, i: .28 }, { x: 196, y: 106, r: 40, c: 0xffd080, i: .14, lift: .3 }] } };
}
