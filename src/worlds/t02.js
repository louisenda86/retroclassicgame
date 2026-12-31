// 02 BACK GARDEN — from above. It has not been mown since the recording started.
// Rule: everything grows where you have walked, and the Aerial follows the flowers.
import { Px, C, CW, CH, W, H, hash, noise, fbm, clamp, mix, bayer, catmull, rng, lerp, smooth } from '../px.js';
import { M, pickOf, crazy, pebble, cobble } from '../glyphs.js'; import { who } from '../cast.js'; import { stag, arcs, telly } from '../creatures.js';
import { grid, each, line, label, tape, motes, ramp } from '../kit.js';
const BG = 0x060700; const GR = [[0x060700, 0x0e1202], [0x060700, 0x26360c], [0x070900, 0x3f5a16], [0x16220a, 0x4b6d1c], [0x174a28, 0x3c8f38], [0x3f6e20, 0x7ab238], [0x6a9a2c, 0xa8d24a], [0x86ba36, 0xdcf283]];
const OR = [[0x0a0500, 0x6e3410], [0x0c0600, 0xa85418], [0x0c0600, 0xe0802c], [0x5a2a0a, 0xffa84c]];
const MAP = grid(`
hhhhhhhhhhhhhhhhhhhhh   hhhhhhhhhhhhhhhhhhhhhhhh|
h.................    .       GGGGGGGGG     hhhh|
h...............              GGGGGGGGG      hhh|
hRRRRRRRR   oo                GGGGGGGGG       hh|
hRRRRRRRR  oooo          .    GGGGGGGGG        h|
hRRRRRRRR   ooo               GGGGGGGGG        h|
hRRRRRRRR    o                            oo   h|
hRRRRRRRR                oo              ooo    |
h     oo     ..         ooo              oo    h|
h      ooo   ....       oo                     h|
hh       oo  ...                               h|
hh                                           ooh|
h                                           oooh|
                                             oo |
                                                |
                    ooo                 ww     h|
hh                   oo               wwwwww   h|
hhh                                 wwwwwwwwww h|
hhhh      ooo                      wwwwwwwwwww h|
hhh       oooo                     wwwwwwwwwwwhh|
hh         ooo      ooo            wwwwwwwwwwhhh|
h                    ooo             wwwwwwwhhhh|
hh    oo              oo              wwwww  hhh|
hhh  oooo                                    hhh|
hhhh  oo                                   hhhhh|
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh|
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh|`);
const TRAIL = catmull([[-10, 156], [24, 150], [52, 138], [84, 140], [116, 148], [150, 146], [184, 134], [212, 118], [240, 108], [268, 110], [288, 114]], 18);
export function build(o = {}) {
  const p = new Px(W, H, BG), r = rng(7);
  const near = (x, y) => { let b = 1e9, t = 0; for (let i = 0; i < TRAIL.length; i++) { const d = Math.hypot(TRAIL[i][0] - x, TRAIL[i][1] - y); if (d < b) { b = d; t = i / TRAIL.length; } } return [b, t]; };
  const G = []; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const [d, t] = near(x * 8 + 4, y * 8 + 4); const wat = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]].some(([a, b]) => MAP.at(x + a, y + b) === 'w') ? .28 : 0; const path = Math.max(0, 1 - d / lerp(44, 15, t * t)); G.push(clamp(fbm(x * .16, y * .19, 3) * .62 - .13 + path * lerp(.95, .62, t) + wat, 0, 1)); }
  const at = (x, y) => G[clamp(y, 0, CH - 1) * CW + clamp(x, 0, CW - 1)];
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const ch = MAP.at(x, y), g = at(x, y), j = (hash(x, y, 5) - .5) * .20; const [d, t] = near(x * 8 + 4, y * 8 + 4);
    if (ch === 'h') { const [pa, ink] = ramp(GR, Math.round(clamp(g * 3 + j * 2 + .5 - (x < 1 || x > 46 || y < 1 ? .5 : 0), 0, 3))); p.mot(M[hash(x, y) < .5 ? 'hedge' : 'hedge2'], x, y, ink, pa); continue; }
    if (ch === 'o') { const [pa, ink] = ramp(OR, 1 + Math.round(clamp(g * 1.6 + j * 2, 0, 2))); p.mot(crazy(x, y), x, y, ink, pa); continue; }
    if (ch === 'w') continue; if (ch === '.') { continue; }
    let i = clamp(Math.floor((g + j) * 9.6), 0, 7); if (d < 11 && i < 6 && t < .93) i = 6; const [pa, ink] = GR[i];
    const m = i >= 6 ? pickOf(['ivy', 'leaf', 'leaf2', 'clov', 'ivy2', 'grass'], x, y, 2) : i >= 3 ? pickOf(['ivy', 'ivy2', 'leaf', 'leaf2', 'fern', 'clov'], x, y, 4) : pickOf(['ivy', 'leaf', 'leaf2', 'fern', 'grass', 'seed', 'clov', 'tuft'], x, y, 6);
    p.mot(m, x, y, ink, pa, { g: i >= 6 ? .16 : 0, pg: i >= 6 ? .10 : 0 }); }
  // shed roof, seen from above
  p.at(8, 24, q => { q.rect(0, 0, 64, 40, 0x100700); for (let j = 0; j < 40; j += 4) for (let i = -((j / 4) % 2) * 4; i < 64; i += 8) { const lit = j < 20 ? 0xb85a1c : 0x7e3a12; q.shade(i, j, 7, 3, (x, y) => x < 0 || x > 63 ? null : hash(i, j, 3) < .08 ? 0x100700 : hash(i, j) < .2 ? mix(lit, 0xffa84c, .35) : lit); } q.rect(0, 19, 64, 2, 0xffb45c); q.rect(44, 6, 9, 9, 0x100700); q.rect(45, 7, 7, 7, 0x3a6a5a); q.rect(45, 7, 7, 1, 0x9fd8c0); });
  // greenhouse
  p.at(240, 8, q => { q.rect(0, 0, 72, 40, 0x0d2a18); q.shade(1, 1, 70, 38, (x, y, i, j) => (M.fern[y % 8][x % 8] === '#') ? [0x2f8a3a, .35] : (hash(x >> 2, y >> 2, 8) < .08 ? [0xffd070, .8] : [0x123a20, .15])); for (let i = 0; i <= 72; i += 9) q.rect(i, 0, 1, 40, 0xbfe8c8, .35); for (let j = 0; j <= 40; j += 10) q.rect(0, j, 73, 1, 0xbfe8c8, .35); q.rect(0, 19, 73, 2, 0xeafff0, .5); for (const [a, b] of [[10, 1], [46, 22], [28, 11]]) q.poly([[a + 1, b + 8], [a + 7, b + 1], [a + 8, b + 1], [a + 8, b + 3], [a + 3, b + 8]], 0xd8ffe4, .4); q.shade(55, 31, 8, 9, () => 0x060700); q.line(55, 31, 58, 36, 0xbfe8c8); });
  // pond
  p.shade(272, 116, 96, 72, (x, y) => { const c = MAP.at(x >> 3, y >> 3) === 'w', e = (a, b) => MAP.at((x + a) >> 3, (y + b) >> 3) === 'w'; if (!c) return null; const k = [e(3, 0), e(-3, 0), e(0, 3), e(0, -3)].filter(v => !v).length; if (k >= 2) return null; return 0x0d4540; });
  each(MAP, (ch, x, y) => { if (ch !== 'w') return; const v = hash(x, y, 12); if (v < .34) p.mot(M[v < .12 ? 'bub2' : v < .22 ? 'rip2' : 'rip'], x, y, v < .1 ? 0x9ff0d8 : v < .22 ? 0x4fb6a0 : 0x1f7468, null, { g: .4 }); });
  const koi = (x, y, c, f) => p.spr(['.##..#', '######', '####.#', '.##..#'], x, y, { '#': c }, { flip: f, glow: .5 }); koi(306, 146, 0xff8a3a); koi(318, 158, 0xf6ecd8, 1); koi(296, 160, 0xe0602c, 1);
  for (const [x, y] of [[334, 140], [342, 148], [286, 152]]) { p.disc(x, y, 3.2, 0x3a9a3c); p.line(x, y, x + 3, y - 2, 0x0d4540); } p.mot(M.bloom, 331, 134, 0xffd8e8, null, { px: 1, g: .6 });
  // stepping stones, hose, sprinkler
  for (const [x, y] of [[204, 162], [218, 168], [233, 170], [248, 166], [261, 160]]) { p.ell(x, y, 5.4, 3.6, 0x0a0a04); p.ell(x, y, 4.4, 2.8, 0xb8a888); p.rect(x - 2, y - 2, 4, 1, 0xf0e6cc); }
  p.brush(catmull([[72, 58], [88, 60], [110, 48], [128, 30], [152, 24], [178, 34], [190, 36]]), .9, 0x0a5a34); p.brush(catmull([[72, 57], [88, 59], [110, 47], [128, 29], [152, 23], [178, 33], [190, 35]]), .5, 0x2fc06a);
  p.rect(189, 32, 5, 5, 0xf4ecd8, .4); p.rect(190, 33, 3, 3, 0xe0602c); for (let a = 0; a < 6.28; a += .52) for (let k = 5; k < 30; k += 3) { const b = a + k * .035; if (hash(k, a * 100 | 0) < .84) p.set(191 + Math.cos(b) * k, 34 + Math.sin(b) * k * .8, k < 14 ? 0xd8fff0 : 0x6fd0b8, .6); }
  // flowers along the trail: old ones open, new ones only sprouts
  for (let i = 0; i < 190; i++) { const t = r(), q = TRAIL[Math.floor(t * (TRAIL.length - 1))], w = lerp(26, 8, t), x = q[0] + (r() - .5) * 2 * w, y = q[1] + (r() - .5) * 1.5 * w, ch = MAP.at(x >> 3, y >> 3); if (ch === 'w' || ch === 'h') continue; const c = r.pick([0xfff6e0, 0xffb0c8, 0xffd23c, 0xff7a3a, 0xfff6e0]); if (t < .55 && r() < .5) { p.set(x, y - 1, c, .8).set(x - 1, y, c, .8).set(x + 1, y, c, .8).set(x, y + 1, c, .8).set(x, y, 0x7a3a10); } else if (t < .85) { p.rect(x, y, 2, 1, c, .7); p.set(x, y + 1, 0x2a5a18); } else { p.set(x, y, 0xe8ff9a, .7); p.set(x, y + 1, 0x4b8a28); } }
  // televisions left in the grass; they wake as it comes near
  telly(p, 96, 92, .9, { eye: 1 }); telly(p, 62, 164, .7, { eye: 1 }); telly(p, 196, 74, .5); telly(p, 336, 62, 0); telly(p, 262, 78, 0);
  // gnome, fishing
  p.spr(['...R...', '..RRR..', '..RRR..', '.RRRRR.', '..FFF..', '.WWWWW.', '.WWWWW.', '..WWW..', '.BBBBB.', '.BBBBB.', '..K.K..'], 270, 124, { R: 0xf03a24, F: 0xf0b890, W: 0xfff6e4, B: 0x3a78c8, K: 0x140a04 }, { glow: .25 }); p.line(277, 132, 290, 124, 0xb89868); p.line(290, 124, 291, 143, 0x6f8f80);
  stag(p, 118, 84); arcs(p, 160, 40, 4, 0xd8ff8a, { a0: -2.3, a1: -1.1 }); arcs(p, 201, 46, 4, 0xd8ff8a, { a0: -1.4, a1: .1 });
  tape(p, [[196, 129], [212, 122], [226, 108], [240, 112], [256, 106], [276, 113]], { c: 0xe0dcc4, edge: 0x0c1204 }); who(p, 'SPOOL', 276, 106, { pose: 'run', g: .6, line: 0x060700 });
  motes(p, 40, [0xd8ff8a, 0xffe08a], { seed: 12, g: 1, y1: 180 });
  if (!o.bare) { line(p, 'IT FOLLOWS THE FLOWERS.', { scrim: BG }); label(p, '02', 'BACK GARDEN', { halo: BG }); }
  return { px: p, post: { look: 'level', lights: [{ x: 60, y: 146, r: 100, c: 0x9fd83a, i: .10, lift: .25 }, { x: 160, y: 136, r: 90, c: 0xb8e85c, i: .10, lift: .3 }, { x: 103, y: 98, r: 34, c: 0xc8ffe0, i: .22 }, { x: 276, y: 28, r: 66, c: 0x7fe08a, i: .16, lift: .3 }, { x: 282, y: 112, r: 34, c: 0xfff6d8, i: .12, lift: .3 }] } };
}
