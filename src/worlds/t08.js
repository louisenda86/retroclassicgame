// 08 POWER CUT — from above. The whole valley is off. The only light left is a campfire, and it has started walking.
// Rule: outside its light you are not alone. Something very large also likes the light.
import { Px, Light, C, CW, CH, W, H, hash, noise, fbm, clamp, mix, mul, bayer, catmull, rng, lerp, smooth } from '../px.js';
import { M, pickOf } from '../glyphs.js'; import { who } from '../cast.js';
import { grid, each, line, label, tape, motes } from '../kit.js';
const BG = 0x050606, FX = 190, FY = 142;
const GR = [[0x050606, 0x0a0e0d], [0x060807, 0x121a18], [0x080b0a, 0x1f2d28], [0x0c1110, 0x33483f], [0x17140c, 0x6a6a3c], [0x2a180a, 0xb0702a], [0x4e240a, 0xf6a844]];
const PN = [[0x040505, 0x0b100f], [0x050706, 0x14201d], [0x060908, 0x20332c], [0x0a0f0d, 0x345247], [0x140f08, 0x7c7a42], [0x241206, 0xd08a34]];
const MAP = grid(`
                                                |
                                                |
tt                                            tt|
ttt                                          ttt|
tttt                                        tttt|
ttt                                          ttt|
tttt                                        tttt|
ttttt                                      ttttt|
tttt                                        tttt|
tttttt                                    tttttt|
ttttt                                      ttttt|
ttttttt    t                      t      ttttttt|
tttttt                                    tttttt|
tttt     t         t        t          t   ttttt|
ttttt        t                    t         tttt|
ttt    t                                t    ttt|
tttt                                      t tttt|
tttttt     t                          t     tttt|
ttttt  t        t               t         tttttt|
tttttttt    t                 t      t  tttttttt|
ttttttttt t    t   t     t  t    t  tttttttttttt|
tttttttttttttt  t    t t   t  t tttttttttttttttt|
tttttttttttttttttttttttttttttttttttttttttttttttt|
tttttttttttttttttttttttttttttttttttttttttttttttt|`);
// lit by the fire: 0..1 with stepped edges
const warm = (x, y) => Math.pow(clamp(1 - Math.hypot(x - FX, (y - FY) * 1.05) / 168, 0, 1), 1.5);
export function moth(p, X, Y, o = {}) { // X,Y = thorax. spans about 330.
  const lit = o.lit || ((x, y) => warm(x + X, y + Y));
  const RAMP = [0x0a0d0d, 0x141b1a, 0x223029, 0x3a4a3c, 0x7a6a3c, 0xc07c34, 0xf6b45a], tone = (v, x, y) => RAMP[clamp(Math.floor((v + (bayer(x, y) - .5) * .17) * 7), 0, 6)];
  p.at(X, Y, q => { for (const s of [-1, 1]) {
      const P = pts => catmull(pts.map(([a, b]) => [a * s, b]), 14, true);
      const hind = P([[10, 14], [44, 22], [88, 30], [122, 44], [128, 68], [106, 82], [92, 76], [80, 88], [58, 82], [34, 58], [14, 34]]), fore = P([[8, -6], [36, -34], [86, -56], [140, -66], [172, -62], [166, -40], [170, -20], [158, 2], [160, 22], [134, 34], [96, 32], [48, 24], [14, 16]]);
      const wing = (poly, id, base) => { q.brush([...poly, poly[0]], 1.6, 0x030404); q.poly(poly, id); q.shade(-180, -76, 361, 170, (x, y) => { if (q.get(x + X, y + Y) !== id) return null; const ax = Math.abs(x), band = Math.sin((Math.hypot(ax, y * 1.25) - 6) * .21 + noise(ax * .06, y * .08, 3) * 5), l = lit(x, y); let v = base + l * 1.0 + (band > .55 ? .09 : band < -.62 ? -.08 : 0) + ((((ax * 2 + y) & 7) < 1) ? -.05 : 0); return [tone(clamp(v, .02, .99), x, y), 0]; }); };
      wing(hind, 0x030101, .09); wing(fore, 0x030102, .11);
      // veins
      for (const [a, b] of [[150, -52], [156, -14], [140, 24], [96, 26]]) { const v = catmull([[10 * s, 0], [a * .5 * s, b * .45 - 4], [a * s, b]], 16); for (const [x, y] of v) q.set(x, y, tone(.02 + lit(x, y) * .55, x, y)); }
      // eyespots
      const spot = (cx, cy, R, k) => { cx *= s; const l = lit(cx, cy) * .75 + k; q.disc(cx, cy, R + 1.5, 0x030404); q.shade(cx - R - 1, cy - R - 1, R * 2 + 3, R * 2 + 3, (x, y) => { const d = Math.hypot(x - cx, y - cy) / R; if (d > 1) return null; const c = d > .84 ? 0xe8e0c0 : d > .56 ? 0xe87a24 : d > .46 ? 0x7a2a10 : 0x050505; const sh = clamp(l + (lit(x, y) - lit(cx, cy)) * 2.2 + (bayer(x, y) - .5) * .16, .16, 1); return [mul(c, sh), d > .46 ? sh * .42 : 0]; });
        const FL = R > 15 ? ['....#....', '...##....', '...###.#.', '.#.####..', '.#######.', '.###o###.', '####oo###', '###oooo##', '.##oooo#.', '..#####..'] : ['..#..', '..##.', '.###.', '##o##', '.###.']; q.spr(FL, Math.round(cx - FL[0].length / 2), Math.round(cy - FL.length / 2 + 1), { '#': [0xf0801c, 1], o: [0xfff2b8, 1] }); q.rect(cx - R * .34, cy - R * .36, R > 15 ? 3 : 1, R > 15 ? 2 : 1, 0xfff6e0, 1); };
      spot(98, -14, 25, .42); spot(84, 58, 10, .40);
    }
    // body fur
    const fur = (cx, cy, rx, ry, k) => q.shade(cx - rx - 2, cy - ry - 2, rx * 2 + 5, ry * 2 + 5, (x, y) => { const a = Math.atan2(y - cy, x - cx), e = 1 + (hash(Math.round(a * 14), k) - .5) * .22, d = Math.hypot((x - cx) / rx, (y - cy) / ry); return d < e ? [tone(clamp(.20 + lit(x, y) * 1.05 + (y - cy) / ry * .13 + (hash(x >> 1, y >> 2, k) - .5) * .16, 0, .99), x, y), 0] : null; });
    fur(0, -26, 11, 26, 1); for (let y = -46; y < -6; y += 7) q.line(-9, y, 9, y, 0x090b0a); fur(0, 6, 18, 17, 2); fur(0, 26, 11, 9, 3);
    for (const s of [-1, 1]) { q.disc(s * 7, 30, 4.4, 0x050303); q.disc(s * 7, 30, 3.4, 0xd02a14, .8); q.set(s * 7 - 1, 28, 0xffd0a0, 1);
      const an = catmull([[4 * s, 32], [18 * s, 34], [34 * s, 42], [44 * s, 58]], 16); for (let i = 0; i < an.length; i++) { const [x, y] = an[i]; q.set(x, y, 0xf0b060, .35); if (i % 2 === 0 && i > 3) { const t = i / an.length, l = 9 * Math.sin(t * 3) + 1, dx = an[Math.min(i + 1, an.length - 1)][0] - an[i - 1][0], dy = an[Math.min(i + 1, an.length - 1)][1] - an[i - 1][1], n = Math.hypot(dx, dy) || 1; for (const k of [-1, 1]) q.line(x, y, x - dy / n * l * k + dx / n * 3, y + dx / n * l * k + dy / n * 3, tone(clamp(.18 + lit(x, y) * .95, 0, .9), x, y)); } }
      q.path([[12 * s, 18], [28 * s, 34], [26 * s, 52], [30 * s, 60]], 0x9a6a30); q.path([[10 * s, 22], [18 * s, 44], [13 * s, 60]], 0x9a6a30); }
  });
}
export function campfire(p, X, Y, o = {}) { // walks on its own logs. feet at Y
  const K = 0x070302, LG = [0x4a240e, 0x9a5a22, 0xf0a848], r = rng(o.seed || 4);
  p.at(X, Y, q => { p.ell(X, Y + 1, 22, 4, 0x1a0c04);
    const log = (a, b, c, w) => { q.brush([a, b, c], w + 1.2, K); q.brush([a, b, c], w, LG[1]); q.brush([a, b].map(([x, y]) => [x, y - w * .5]), .6, LG[2]); q.disc(c[0], c[1], w, LG[0]); };
    log([-3, -13], [-17, -15], [-22, 0], 2.2); log([3, -13], [17, -16], [23, -1], 2.2); log([-2, -11], [-9, -9], [-11, 1], 2.4); log([3, -11], [10, -9], [9, 1], 2.4);
    q.brush([[-13, -11], [13, -14]], 4, K); q.brush([[-13, -11], [13, -14]], 3, LG[1]); q.brush([[-13, -14], [13, -11]], 4, K); q.brush([[-13, -14], [13, -11]], 3, LG[1]); q.brush([[-12, -15.5], [12, -13]], .6, LG[2]); for (const [x, y] of [[13.5, -11], [-13.5, -11]]) { q.disc(x, y, 3, LG[2]); q.disc(x, y, 1.5, LG[0]); }
    const flame = (k, c, g) => q.poly(catmull([[-12 * k, -13], [-14 * k, -22 * k - 6], [-9 * k, -30 * k - 4], [-8 * k, -21 * k - 4], [-3 * k, -44 * k - 2], [2 * k, -28 * k - 3], [6 * k, -35 * k - 3], [8 * k, -24 * k - 4], [13 * k, -26 * k - 5], [13 * k, -18 * k - 5], [10 * k, -13]], 6, true), c, g);
    flame(1.05, 0xc02c08, .8); flame(.86, 0xf0701a, 1); flame(.62, 0xffb83a, 1); flame(.38, 0xfff2b8, 1);
    q.rect(-6, -23, 3, 4, K); q.rect(4, -23, 3, 4, K); q.rect(-2, -17, 5, 1, K); q.set(-3, -18, K).set(3, -18, K);
    for (let i = 0; i < 26; i++) { const t = r(), a = (r() - .5) * 2; q.rect(a * (6 + t * 34) + Math.sin(t * 9) * 3, -40 - t * 60, t < .3 ? 2 : 1, t < .3 ? 2 : 1, r.pick([0xffb83a, 0xf0701a, 0xfff2b8]), 1); }
  });
}
export function build(o = {}) {
  const p = new Px(W, H, BG), r = rng(88);
  const solid = (x, y) => MAP.at(x, y) === 't' && Math.hypot(x * 8 + 4 - FX, y * 8 + 4 - FY) > 30;
  const L = new Light(solid); L.add(FX, FY, 176, 1.15, 0, { pow: 1.25, block: .55 }); L.add(FX, FY, 60, .5, 0, { pow: 1, through: 1 });
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const st = L.step(x, y, 7, .16), [pa, ink] = GR[st]; const v = hash(x, y, 2); if (v < .30 && st < 6) { p.rect(x * 8, y * 8, 8, 8, pa); continue; } p.mot(pickOf(st > 3 ? ['grass', 'grass2', 'tuft', 'clov', 'seed', 'twig'] : ['tuft', 'seed', 'twig', 'grass2', 'step', 'mush'], x, y, 3), x, y, ink, pa); }
  // paths: old footprints of the fire, burnt into the ground
  for (const [x, y] of [[146, 150], [128, 158], [110, 154], [92, 162], [74, 158], [56, 166]]) for (const [a, b] of [[-9, 2], [-4, -3], [4, -2], [9, 3]]) { p.disc(x + a, y + b, 1.6, 0x0a0504); p.set(x + a, y + b, x > 100 ? 0xf0701a : 0x7a2a10, x > 100 ? .9 : .5); }
  each(MAP, (ch, x, y) => { if (ch !== 't') return; const st = clamp(L.step(x, y, 6, .10), 0, 5), [pa, ink] = PN[st]; p.mot(M[hash(x, y) < .55 ? 'pine' : 'pine2'], x, y, ink, pa); if (st > 2) { const lf = x * 8 + 4 < FX; p.rect(x * 8 + (lf ? 5 : 2), y * 8 + 3, 1, 3, 0xffc060, .3); } });
  // tents with nobody in
  const tent = (x, y, c, d, f) => p.at(x, y, q => { q.poly([[-15, 8], [0, -11], [17, 8]], 0x050303); q.poly([[-13, 7], [0, -9], [3, 7]], f ? d : c); q.poly([[0, -9], [15, 7], [3, 7]], f ? c : d); q.poly([[-6, 7], [-1, -4], [0, 7]], 0x050303); q.line(0, -9, 0, -13, 0x7a6a4a); });
  tent(108, 172, 0x9a4a1c, 0x4a1e0c, 0); p.at(262, 160, q => { q.rbox(0, 0, 28, 9, 3, 0x050303); q.rbox(1, 1, 26, 7, 3, 0x6a3a5a); q.rbox(1, 1, 8, 7, 2, 0xc8b8a0); for (let i = 12; i < 26; i += 4) q.rect(i, 1, 1, 7, 0x4a2440); });
  // the pylon that started it
  p.at(330, 176, q => { const a = [[-70, 6], [36, -46]], b = [[-66, 12], [38, -42]], c1 = 0x4a5a52, c2 = 0x2a3630; q.line(...a[0], ...a[1], c1); q.line(...b[0], ...b[1], c2); for (let i = 0; i < 12; i++) { const t = i / 12, u = (i + 1) / 12, l = (A, k) => [lerp(A[0][0], A[1][0], k), lerp(A[0][1], A[1][1], k)]; q.line(...l(a, t), ...l(b, u), c2); q.line(...l(b, t), ...l(a, u), c2); } for (const t of [.55, .72, .88]) { const x = lerp(-70, 36, t), y = lerp(6, -46, t); q.line(x - 7, y - 16, x + 9, y + 20, c1); q.disc(x - 7, y - 16, 1.4, 0x8ab0a0); q.disc(x + 9, y + 20, 1.4, 0x8ab0a0); } });
  p.path(catmull([[318, 130], [296, 136], [288, 148], [300, 156], [292, 166], [280, 172]], 10).map(a => a.map(Math.round)), 0x1a2420); for (const [x, y] of [[281, 171], [277, 174], [284, 175], [279, 168]]) p.set(x, y, 0xbfe8ff, 1);
  if (!o.nomoth) { const old = p.clone(); moth(p, 192, 62); // its shadow comes first
  }
  // eyes: everything that waits at the edge
  const er = rng(5); for (const [x, y] of [[22, 118], [44, 138], [18, 152], [60, 176], [34, 172], [362, 112], [340, 140], [368, 150], [352, 170], [318, 178], [20, 88], [366, 86], [70, 184], [236, 180], [150, 182], [52, 104], [334, 104]]) { const s = er() < .35 ? 2 : 1, g = s + 2; p.rect(x - 2, y - 2, g + s + 4, s + 4, 0x040404); p.rect(x, y, s, s + (er() < .4 ? 0 : 1), 0xff2a10, 1); p.rect(x + g, y, s, s + (er() < .4 ? 0 : 1), 0xff2a10, 1); }
  p.shade(FX - 42, FY - 6, 85, 40, (x, y) => { const d = Math.hypot((x - FX) / 40, (y - FY - 13) / 15) + (hash(x >> 1, y >> 1, 6) - .5) * .12; return d < .72 ? 0x1c0c05 : d < 1 ? (bayer(x, y) > (d - .72) * 3 ? 0x1c0c05 : null) : null; });
  campfire(p, FX, FY + 17);
  tape(p, [[232, 146], [224, 152], [214, 156], [202, 162], [186, 164], [168, 160]], { c: 0xe8c890, edge: 0x120a04 }); who(p, 'SPOOL', 231, 139, { pose: 'run', g: .6, line: BG }); who(p, 'PILOT', 146, 130, { g: .7, line: BG });
  if (!o.bare) { line(p, 'KEEP UP WITH THE FIRE.', { scrim: BG }); label(p, '08', 'POWER CUT'); }
  return { px: p, post: { look: 'level', lights: [{ x: FX, y: FY - 8, r: 150, c: 0xff7a1c, i: .30, lift: .35 }, { x: FX, y: FY - 10, r: 60, c: 0xffb040, i: .30, lift: .4 }, { x: 94, y: 48, r: 50, c: 0xff7a24, i: .10 }, { x: 290, y: 48, r: 50, c: 0xff7a24, i: .10 }, { x: 281, y: 172, r: 22, c: 0x9fd8ff, i: .25 }] } };
}
