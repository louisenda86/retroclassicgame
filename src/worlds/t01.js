// 01 FISH TANK — side view. The tank is the only lamp in the cavern, and it swings on its chains.
// Rule: stone is only solid where the light falls.
import { Px, Light, C, CW, CH, W, H, hash, noise, clamp, mix, mul, bayer, catmull, rng } from '../px.js';
import { M, pickOf, BRICKS, KEYS, crazy, pebble } from '../glyphs.js'; import { who } from '../cast.js';
import { grid, each, line, label, tape, motes, ramp } from '../kit.js';
const BG = 0x060b0d, m0 = 0x021a14, m1 = 0x06493a, m2 = 0x0a8a69, m3 = 0x12c795, m4 = 0x33f5bd, m5 = 0xd2ffec;
const STONE = [[0x0a1113, 0x131d1f], [0x11191b, 0x263234], [0x1c2527, 0x485455], [0x394344, 0x7f8b89], [0x77827e, 0xd3dbd4], [0xa9b4ac, 0xf4faf2]];
const MAP = grid(`
                                                |
                                                |
                                                |
#####                                           |
##                                     #########|
                                          ##    |
     ######                                     |
       ##                                       |
                                                |
                                            ####|
                                          ######|
                                         #######|
######                                #######  #|
##########                           ########   |
###########                          ####k###   |
#########                              ######   |
##k######                               ########|
########         ##############       ##########|
######            #kk##kk##kk#       ###########|
#######            ##########        ##k#  #####|
#########            ######           ###    ###|
##########     ##              ###     ###    ##|
########      ####            ####      ########|
######                                 #########|
########                               #########|
##########                            ##########|
###########                          ###########|`);

export function diver(p, X, Y) { // the ornament: 64x72, sits facing us
  const at = (f) => p.at(X, Y, f), s2 = 0x07684f, s3 = 0x0b9a76;
  at(q => { // sofa
    q.rbox(-44, -36, 88, 28, 5, m1); q.shade(-41, -33, 82, 22, (x, y, i, j) => M.wpA[j % 8][i % 8] === '#' ? 0x0a6a53 : null); q.rect(-40, -36, 80, 1, m2);
    q.rbox(-42, -14, 84, 14, 3, s2); q.rect(-40, -14, 80, 1, s3); q.rect(0, -13, 1, 11, m1);
    for (const s of [-1, 1]) { q.rbox(s < 0 ? -52 : 40, -24, 12, 26, 4, s2); q.rbox(s < 0 ? -53 : 39, -26, 14, 8, 3, s3); q.rect(s < 0 ? -50 : 42, -26, 8, 1, m3); q.disc(s < 0 ? -46.5 : 45.5, -22, 2, m1); }
    q.rect(-48, 2, 5, 4, m1); q.rect(43, 2, 5, 4, m1); q.rect(-44, 0, 88, 2, m0);
    // torso
    q.rbox(-15, -40, 30, 30, 6, m3); q.shade(4, -40, 11, 30, (x, y, i) => (i > 4 || bayer(x, y) < i / 6) && x < 14 - Math.max(0, -34 - y) ? m2 : null); q.rect(-14, -18, 28, 4, m1); q.rect(-3, -19, 6, 6, m4); q.rect(-1, -17, 2, 2, m1);
    // arms
    q.brush(catmull([[-14, -34], [-24, -27], [-33, -25], [-43, -27]]), 4, m3); q.brush([[-26, -23], [-36, -22]], 1, m2); q.disc(-45, -28, 4.4, m4); q.rect(-40, -31, 2, 8, m5);
    q.brush(catmull([[14, -34], [25, -29], [31, -33], [35, -40]]), 4, m2); q.brush(catmull([[15, -36], [25, -32], [31, -37]]), 1.4, m3); q.disc(36, -43, 4.4, m4); q.rect(32, -39, 8, 2, m5); q.rect(35, -54, 5, 11, m0); q.rect(36, -53, 3, 1, m5, 1); for (let i = 0; i < 3; i++) { q.set(36, -50 + i * 2, m3); q.set(38, -50 + i * 2, m3); }
    // legs
    for (const s of [0, 1]) { const x = s ? 3 : -15; q.rbox(x, -14, 12, 11, 4, s ? m3 : m4); q.rect(x + 2, -14, 7, 1, m5); q.rect(x + 1, -3, 10, 10, s ? m2 : m3); q.rect(x + 1, -3, 10, 1, m1); q.rbox(x - 2, 5, 16, 8, 2, m4); q.rect(x - 1, 5, 9, 1, m5); q.rect(x - 2, 11, 16, 2, m1); }
    // collar + helmet
    q.ell(0, -40, 17, 5, m4); q.ell(0, -41, 13, 3, m2); for (const x of [-13, -7, 0, 7, 13]) q.rect(x, -39 + (Math.abs(x) < 8 ? 2 : 0), 2, 1, m0);
    q.disc(0, -58, 18, m3); q.shade(-18, -76, 37, 37, (x, y) => { const d = Math.hypot(x, y + 58); if (d > 18.05) return null; const l = (x * .62 + (y + 58) * .78) / 18; return l > .30 + bayer(x, y) * .42 ? m2 : l < -.62 + bayer(x, y) * .25 ? m5 : l < -.25 + bayer(x, y) * .3 ? m4 : null; });
    q.disc(0, -57, 12, m1); q.disc(0, -57, 11, m5); q.disc(0, -57, 9, 0x01110d); q.shade(-9, -66, 19, 19, (x, y) => Math.hypot(x, y + 57) < 8.6 && x + y < -62 && x + y > -65 ? m1 : null);
    q.rect(-5, -58, 3, 3, m5, 1); q.rect(3, -58, 3, 3, m5, 1); // someone in there
    for (const a of [.5, 1.57, 2.64, 3.67, 4.71, 5.76]) q.rect(Math.round(Math.cos(a) * 11), Math.round(-57 + Math.sin(a) * 11), 2, 2, m1);
    q.disc(-17, -56, 4, m4); q.disc(-17, -56, 2.4, m0); q.disc(17, -56, 4, m2); q.disc(17, -56, 2.4, m0); q.rect(-3, -79, 6, 4, m4); q.rect(-2, -81, 4, 2, m2);
  });
}
export function build(o = {}) {
  const p = new Px(W, H, BG); const solid = (x, y) => MAP.at(x, y) !== ' ';
  const L = new Light((x, y) => solid(x, y)); for (let i = 0; i < 6; i++) L.add(124 + i * 27, 121, 165, .46, 0); for (let i = 0; i < 4; i++) { L.add(110, 36 + i * 24, 132, .34); L.add(274, 36 + i * 24, 140, .36); } L.add(302, 130, 74, .7);
  // cavern back wall, barely there
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (!solid(x, y)) { const v = L.at(x, y) + noise(x * .3, y * .3, 4) * .35; if (v > .42 && hash(x, y, 8) < .5) p.mot(pickOf(['hr', 'd12', 'crum', 'dash'], x, y, 3), x, y, v > .75 ? 0x14292a : 0x0d181a); }
  each(MAP, (ch, x, y) => { const lit = L.at(x, y), i = L.step(x, y, 7, .3) - 0, top = !solid(x, y - 1), edge = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    if (lit < .13) { p.rect(x * 8, y * 8, 8, 8, 0x070d0f); for (const [dx, dy] of edge) if (!solid(x + dx, y + dy)) for (let k = 0; k < 8; k += 3) p.set(x * 8 + (dx ? (dx > 0 ? 7 : 0) : k), y * 8 + (dy ? (dy > 0 ? 7 : 0) : k), 0x1f4a42, .2); return; }
    const [pa, ink] = ramp(STONE, i); const m = ch === 'k' ? pickOf(KEYS, x, y, 6) : top ? pickOf(['slab', 'slab', 'slab2'], x, y) : hash(x, y, 2) < .16 ? pickOf(['shard', 'shard2', 'stone3'], x, y, 9) : pickOf(BRICKS, x, y, 1);
    p.mot(m, x, y, ink, pa, { g: i >= 5 ? .10 : 0 }); });
  // chains
  for (const cx of [116, 260]) for (let y = 0; y < 3; y++) p.mot(M.chain, cx, y * 8 - 2, 0x6f8580, null, { px: 1 });
  // the tank
  const X0 = 112, Y0 = 24, TW = 160, TH = 96;
  p.shade(X0, Y0, TW, TH, (x, y, i, j) => { const v = j / TH + (bayer(x, y) - .5) * .22 + Math.sin(i * .05 + j * .02) * .05; const ray = Math.sin((i + j * .55) * .075) > .72 && bayer(x, y) > .55 && j < 78; return [ray ? 0x07553f : v < .2 ? 0x064434 : v < .5 ? 0x053628 : 0x042a20, .55]; });
  for (let x = 0; x < 20; x++) p.mot(M.wtop, X0 + x * 8, Y0 + 1, m4, null, { px: 1, g: 1 });
  // furniture of a drowned room
  p.mot(M.fram, 134, 44, m2, m1, { px: 1 }); p.mot(M.fram, 144, 48, 0x0a6a53, 0x05382c, { px: 1 }); p.box(230, 40, 14, 11, m2); p.rect(232, 42, 10, 7, m1); p.line(233, 48, 236, 44, m3); p.line(236, 44, 240, 48, m3);
  for (let i = 0; i < 20; i++) p.mot(pebble(i, 0), X0 + i * 8, Y0 + TH - 8, m2, m1, { px: 1 });
  p.rect(X0, Y0 + TH - 8, TW, 1, m3);
  // standard lamp
  p.rect(128, 66, 1, 44, m3); p.rect(124, 109, 9, 2, m3); p.poly([[122, 66], [135, 66], [132, 56], [125, 56]], m5, 1); p.rect(122, 66, 13, 1, m4, 1);
  diver(p, 186, 106);
  // hose to the surface
  p.brush(catmull([[186, 26], [190, 22], [198, 24], [204, 30], [212, 28], [215, 20], [216, 6], [215, -2]]), .6, m4);
  // television, left on
  p.at(238, 80, q => { q.rbox(0, 0, 26, 22, 2, m1); q.box(0, 0, 26, 22, m2); q.rect(2, 3, 17, 15, m0); q.shade(3, 4, 15, 13, (x, y, i, j) => [hash(i, j, 5) > .45 ? m5 : m4, 1]); q.rect(21, 5, 3, 3, m3); q.rect(21, 11, 3, 1, m3); q.rect(21, 13, 3, 1, m3); q.line(10, 0, 3, -11, m3); q.line(11, 0, 19, -9, m3); q.rect(3, 22, 2, 6, m2); q.rect(21, 22, 2, 6, m2); });
  // castle, weeds, fish, bubbles
  p.at(142, 92, q => { q.rect(2, 8, 13, 10, m2); for (const x of [0, 12]) { q.rect(x, 3, 5, 15, m2); q.rect(x, 3, 1, 15, m3); for (const k of [0, 2, 4]) q.rect(x + k, 1, 1, 2, m3); q.rect(x + 2, 7, 1, 3, m0); } for (const k of [6, 8, 10]) q.rect(k, 6, 1, 2, m3); q.rect(7, 12, 3, 6, m0); q.set(8, 11, m0); q.line(8, 6, 8, -3, m3); q.rect(9, -3, 4, 3, m5); });
  for (const [x, n, c] of [[114, 5, m2], [120, 3, m1], [255, 4, m1], [262, 6, m2], [225, 2, m2]]) for (let i = 0; i < n; i++) p.mot(i % 2 ? M.weed : M.weed2, x, Y0 + TH - 14 - i * 8, c, null, { px: 1 });
  const F = ['..##...#', '.####.##', '##.#####', '.####.##', '..##...#']; const fish = (x, y, c, fl) => p.spr(F, x, y, { '#': [c, .8] }, { flip: fl }); fish(152, 60, m4); fish(163, 67, m3); fish(148, 72, m3); fish(236, 62, m4, 1); fish(248, 68, m2, 1);
  for (const [x, y, k] of [[196, 44, 'bubL'], [207, 36, 'bub'], [190, 34, 'bub2'], [214, 48, 'bub2'], [246, 34, 'bub2']]) p.mot(M[k], x, y, m4, null, { px: 1, g: .7 });
  // glass + rim
  p.rect(X0 - 2, Y0 - 1, 2, TH + 2, 0x9fe9d2, .5); p.rect(X0 + TW, Y0 - 1, 2, TH + 2, 0x9fe9d2, .5); p.rect(X0 - 4, Y0 - 5, TW + 8, 4, 0xcfd8d2); p.rect(X0 - 4, Y0 - 2, TW + 8, 1, 0x6f7a76); p.rect(X0 - 4, Y0 + TH, TW + 8, 5, 0xe6eee8, .2); for (let x = X0 - 2; x < X0 + TW + 4; x += 6) p.rect(x, Y0 + TH + 2, 3, 1, 0x7f8a86); p.line(X0 + 5, Y0 + 14, X0 + 5, Y0 + 40, m4, .3); p.line(X0 + 8, Y0 + 12, X0 + 8, Y0 + 20, m4, .3);
  // the leak
  for (const [dx, dy] of [[-9, -7], [-11, 2], [-7, 9], [-3, -12], [-14, -3]]) p.line(X0 + TW - 1, 100, X0 + TW + dx, 100 + dy, m5, .6);
  const jet = catmull([[274, 100], [286, 101], [297, 110], [304, 124], [306, 135]], 16); p.brush(jet, .8, m4, 1); p.brush(jet.map(([x, y]) => [x + 1, y - 1]), .5, m5, 1); const r = rng(5); for (let i = 0; i < 34; i++) p.set(300 + r.int(-9, 13), 134 - Math.floor(r() * r() * 22), r.pick([m4, m5, m3]), .8);
  // SPOOL, mid-leap toward lit stone
  tape(p, [[2, 92], [20, 88], [38, 93], [56, 84], [66, 86], [78, 98], [87, 108]], { c: 0x9da39d }); who(p, 'SPOOL', 86, 102, { pose: 'jump', g: .6 });
  // the two who clean the glass
  p.spr(['.####.', '######', '#.##.#', '######', '.#..#.'], 318, 91, { '#': 0xe6eee8 }, { glow: .3 }); p.set(319, 93, 0x060b0d); p.set(322, 93, 0x060b0d);
  p.spr(['.####.', '######', '#.##.#', '######', '.#..#.'], 206, 130, { '#': 0xf4faf2 }, { glow: .3 });
  motes(p, 60, [0x2c5a50, 0x184038], { seed: 4, g: .4, ok: (x, y) => !solid(x >> 3, y >> 3) && !(x > 108 && x < 276 && y > 18 && y < 126) });
  if (!o.bare) { line(p, 'ONLY THE LIT STONE HOLDS.', { scrim: BG }); label(p, '01', 'FISH TANK'); }
  return { px: p, post: { look: 'level', lights: [{ x: 192, y: 76, r: 170, c: 0x0fd6a0, i: .16, lift: .25 }, { x: 192, y: 150, r: 110, c: 0x9fffe0, i: .10, lift: .35 }, { x: 247, y: 90, r: 40, c: 0xc8fff0, i: .20 }, { x: 306, y: 138, r: 40, c: 0x20f0b4, i: .25 }], fogc: { c: 0x0a5a48, i: .05, y: .55 } } };
}
