// 06 DIRECTIONS TO YOURS — from very high up. The city is one word long. You only see it if you stop running.
// Rule: the road is a letter. Finish the word to get out. The Pin always lands where you have just been.
import { Px, C, CW, CH, W, H, hash, noise, fbm, clamp, mix, mul, bayer, catmull, rng, lerp } from '../px.js';
import { M, pickOf } from '../glyphs.js'; import { who } from '../cast.js'; import { tiny, tinyW, hand } from '../fonts.js';
import { line, label, tape, motes } from '../kit.js';
const BG = 0x09040f, L0 = 0x1b1426, L1 = 0x332b45, L2 = 0x544a66, L3 = 0x857a96, L4 = 0xb9aec4, RO = 0x9a8fae, RO2 = 0x7b7092, KB = 0xe4daf0, SG = 0x46563a, SG2 = 0x6d8052, OC = 0xb08a3c, OC2 = 0xe8bc58, WA = 0x0b2234, WA2 = 0x24526a, RD = 0xe8281c, RD2 = 0x9c1018, RD3 = 0x5a0a14, HI = 0xff7a5c;
const S = (...p) => p.slice(1).map((b, i) => [p[i], b]);
export const HOME = [
  ...S([26, 50], [26, 168]), ...S([78, 50], [78, 168]), ...S([26, 108], [78, 108]),
  ...S([118, 54], [152, 54], [164, 66], [164, 152], [152, 164], [118, 164], [106, 152], [106, 66], [118, 54]),
  ...S([192, 168], [192, 50], [230, 118], [268, 50], [268, 168]),
  ...S([354, 50], [300, 50], [300, 166], [354, 166]), ...S([300, 108], [344, 108])];
const LANES = [...S([-5, 34], [390, 34]), ...S([-5, 180], [390, 180]), ...S([26, 34], [26, 50]), ...S([26, 168], [26, 190]), ...S([78, 0], [78, 50]), ...S([78, 168], [78, 220]), ...S([78, 134], [106, 134]), ...S([-5, 78], [26, 78]), ...S([164, 90], [192, 90]), ...S([135, 164], [135, 180]), ...S([135, 34], [135, 54]), ...S([268, 140], [300, 140]), ...S([268, 168], [268, 220]), ...S([192, 168], [192, 180]), ...S([354, 50], [354, 20]), ...S([354, 166], [390, 166]), ...S([344, 108], [390, 108]), ...S([300, 80], [390, 80]), ...S([268, 50], [268, 34]), ...S([192, 34], [192, 50]), ...S([52, 108], [52, 180]), ...S([-5, 140], [26, 140])];
export const dist = (segs, x, y) => { let b = 1e9, k = 0, u = 0; for (let i = 0; i < segs.length; i++) { const [[ax, ay], [bx, by]] = segs[i], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = clamp(((x - ax) * dx + (y - ay) * dy) / l, 0, 1), d = Math.hypot(ax + dx * t - x, ay + dy * t - y); if (d < b) { b = d; k = i; u = t * Math.sqrt(l); } } return [b, k, u]; };
export function pin(p, X, Y, o = {}) { // tip at X,Y ; 52 wide 101 tall
  const R0 = 25, hy = -76, a = Math.asin(R0 / 76), tx = Math.cos(a) * R0, ty = hy + Math.sin(a) * R0;
  p.at(X, Y, q => {
    const inside = (x, y) => { const d = Math.hypot(x, y - hy); if (d <= R0) return 1; if (y > ty && y <= 0) { const w = tx * (y / ty); return Math.abs(x) <= w + .4 ? 1 : 0; } return 0; };
    q.shade(-28, -104, 57, 106, (x, y) => { if (inside(x, y)) return null; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (inside(x + i, y + j)) return 0x0a0208; return null; });
    q.shade(-28, -104, 57, 106, (x, y) => { if (!inside(x, y)) return null; const l = (x * .8 + (y - hy) * .55) / 25 + (bayer(x, y) - .5) * .35; return l > .62 ? RD3 : l > .18 ? RD2 : l < -.72 ? HI : RD; });
    q.brush([[-14, hy - 13], [-8, hy - 18]], 1.6, 0xffd8c8, .6); q.set(-17, hy - 8, 0xffd8c8, .6);
    // the eye
    const ex = o.ex ?? 4, ey = o.ey ?? 5; q.disc(0, hy + 2, 15.4, 0x0a0208); q.disc(0, hy + 2, 14.2, 0xf6f0e4, .5); q.shade(-15, hy - 13, 31, 32, (x, y) => { const d = Math.hypot(x, y - hy - 2); return d < 14 && d > 11.5 && hash(Math.round(Math.atan2(y - hy - 2, x) * 7), 3) < .45 ? 0xe88a78 : null; });
    q.disc(ex, hy + 2 + ey, 8.4, 0x0a0208); q.disc(ex, hy + 2 + ey, 7.4, (x, y) => Math.hypot(x - ex, y - hy - 2 - ey) > 5.4 ? 0x1c5a6a : 0x2f9a9a, .5); q.disc(ex, hy + 2 + ey, 4, 0x05020a); q.rect(ex - 5, hy - 2 + ey, 3, 3, 0xffffff, 1);
    q.shade(-16, hy - 14, 33, 14, (x, y) => { const d = Math.hypot(x, y - hy - 2); return d < 15 && y < hy - 7 + Math.abs(x) * .18 ? RD2 : null; }); q.brush([[-14, hy - 5], [-7, hy - 7.5], [0, hy - 8.2], [7, hy - 7.5], [14, hy - 5]], .6, 0x0a0208);
  });
}
export const smallPin = (p, x, y) => { p.ell(x + 3, y + 1, 4, 1.4, 0x1a1024); p.spr(['.kkkkk.', 'kRRRRrk', 'kRWWRrk', 'kRWWRrk', 'kRRRRrk', '.kRRrk.', '.kRRrk.', '..kRk..', '..kRk..', '...k...'], x - 3, y - 9, { k: 0x0a0208, R: RD, r: RD2, W: 0xf6f0e4 }, { glow: .25 }); };
export function build(o = {}) {
  const p = new Px(W, H, BG), r = rng(66);
  const water = (x, y) => (x - 352) * .8 + (30 - y) * 1.5 + noise(x * .05, y * .06, 4) * 34 > 24 && y < 72 && x > 280;
  // the town
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const px = x * 8 + 4, py = y * 8 + 4, [d] = dist(HOME, px, py), [e] = dist(LANES, px, py); if (d < 10 || e < 4.5 || (x < 19 && y < 3)) continue;
    if (water(px, py)) { p.rect(x * 8, y * 8, 8, 8, WA); if (hash(x, y) < .35) p.mot(pickOf(['rip', 'rip2'], x, y), x, y, WA2, WA); continue; }
    const inO = px > 112 && px < 158 && py > 60 && py < 158, dens = fbm(x * .17, y * .19, 8), v = hash(x, y, 2), near = clamp(1 - (d - 10) / 26, 0, 1);
    if (inO) { if (v < .8) p.mot(pickOf(['cTree', 'cTree', 'cPark', 'clov', 'cTree', 'grass'], x, y, 3), x, y, v < .4 ? SG2 : SG, 0x0d120a); continue; }
    if (v > .55 + dens * .55) continue; const ink = [L1, L2, L3, L4][clamp(Math.floor(near * 2.2 + dens * 1.6 + (v - .3) * 1.1), 0, 3)];
    if (hash(x, y, 9) < .13) { p.mot(pickOf(['cTree', 'cPark'], x, y), x, y, SG2, null); continue; }
    if (hash(x, y, 11) < .10) { p.mot(pickOf(['cHous', 'cBlok', 'cTent', 'cPost'], x, y), x, y, OC, 0x1a1006); continue; }
    p.mot(pickOf(['cRoofA', 'cRoofB', 'cRoofC', 'cTowr', 'cBlok', 'cBlk2', 'cHous', 'cHous', 'cGrid', 'cAntn', 'cStep', 'cStad'], x, y, 5), x, y, ink, hash(x, y, 7) < .35 ? L0 : null); }
  // lanes, then the word
  p.shade(0, 0, W, H, (x, y) => { const [e, , u] = dist(LANES, x + .5, y + .5); return e < 1.6 ? (e < .6 && u % 8 < 3 ? L2 : L1) : e < 2.5 ? 0x0c0616 : null; });
  p.shade(0, 0, W, H, (x, y) => { const [d, k, u] = dist(HOME, x + .5, y + .5); if (d > 9.6) return null; if (d > 8.5) return 0x09040f; if (d > 7.2) return [KB, .34]; if (d < .8 && u % 10 < 5) return [0xf2e6b0, .3]; return hash(x, y, 5) < .035 ? RO2 : d > 5.8 ? RO2 : RO; });
  for (const [x, y, v] of [[78, 100, 0], [26, 100, 0], [106, 128, 1], [164, 84, 1], [268, 134, 1], [300, 134, 1], [300, 100, 1], [78, 128, 1]]) for (let i = -5; i <= 5; i += 3) p.rect(x + i, y, 2, 4, KB, .2);
  // streetlights: the word is what the lamps are for
  for (const [[a, b], [c, d]] of HOME) { const l = Math.hypot(c - a, d - b); for (let t = 14; t < l - 6; t += 27) { const u = t / l, x = lerp(a, c, u), y = lerp(b, d, u), nx = -(d - b) / l, ny = (c - a) / l, s = (t / 27 | 0) % 2 ? 1 : -1; p.set(x + nx * 9 * s, y + ny * 9 * s, 0xfff0b8, 1); p.set(x + nx * 9 * s, y + ny * 9 * s + 1, 0xfff0b8, 1); } }
  // church in the middle of the O, stadium, the pond
  p.at(127, 96, q => { q.rect(0, 6, 17, 17, 0x09040f); q.rect(1, 7, 15, 15, L3); q.poly([[1, 7], [8.5, 1], [16, 7]], L4); q.rect(6, -8, 5, 14, L4); q.poly([[5, -8], [8.5, -16], [12, -8]], OC); q.rect(8, -21, 1, 5, OC2, .6); q.rect(6, -19, 5, 1, OC2, .6); q.rect(7, 14, 3, 8, 0x09040f); q.rect(3, 11, 2, 4, OC2, .9); q.rect(12, 11, 2, 4, OC2, .9); q.disc(8, -2, 1.5, 0xfff0b8, .8); });
  for (const [x, y] of [[116, 72], [126, 70], [146, 74], [152, 88], [116, 140], [128, 146], [146, 144], [152, 130], [114, 122], [118, 92]]) { p.disc(x, y, 3.6, 0x0d120a); p.disc(x, y - 1, 2.8, SG2); p.set(x - 1, y - 2, 0xa6bc7a); }
  p.at(40, 62, q => { q.ell(12, 14, 13, 17, 0x09040f); q.ell(12, 14, 12, 16, L2); q.ell(12, 14, 8, 11, SG2); q.rect(5, 14, 15, 1, 0xe8f0d0); q.ring(12, 14, 3, 0xe8f0d0); });
  // cars: small, and all leaving
  const car = (x, y, v, c, dir) => { if (v) { p.rect(x, y, 4, 7, 0x09040f); p.rect(x, y + 1, 4, 5, c); p.rect(x, y + (dir > 0 ? 4 : 2), 4, 1, 0x141020); p.set(x, dir > 0 ? y + 6 : y, 0xfff0b8, 1).set(x + 3, dir > 0 ? y + 6 : y, 0xfff0b8, 1); } else { p.rect(x, y, 7, 4, 0x09040f); p.rect(x + 1, y, 5, 4, c); p.rect(x + (dir > 0 ? 4 : 2), y, 1, 4, 0x141020); p.set(dir > 0 ? x + 6 : x, y, 0xfff0b8, 1).set(dir > 0 ? x + 6 : x, y + 3, 0xfff0b8, 1); } };
  car(21, 146, 1, 0x3a7a8a, 1); car(79, 72, 1, OC, 1); car(296, 72, 1, 0xd8d0e0, -1); car(320, 161, 0, 0x8a3a5a, 1); car(322, 45, 0, 0x4a7a5a, 1); car(100, 78, 1, 0xc8c0d0, 1); car(136, 159, 0, 0x3a7a8a, 1); 
  // where it has already landed
  smallPin(p, 26, 72); smallPin(p, 52, 108); smallPin(p, 164, 118); smallPin(p, 192, 78);
  // the Pin: shadow, broken road, body
  p.shade(196, 118, 68, 60, (x, y) => { const t = (y - 118) / 44, w = t < .55 ? 2 + t * 16 : 0, d = Math.hypot((x - 226) / 21, (y - 156) / 15); return (Math.abs(x - 229) < w && y < 150) || d < 1 ? mul(p.get(x, y), .28) : null; });
  for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28 + .2, l = 9 + hash(i, 2) * 12; let x = 230, y = 119; for (let k = 0; k < 4; k++) { const nx = x + Math.cos(a + (hash(i, k, 4) - .5) * 1.2) * l / 4, ny = y + Math.sin(a + (hash(i, k, 4) - .5) * 1.2) * l / 4 * .8; p.line(x, y, nx, ny, 0x09040f); x = nx; y = ny; } } p.ell(230, 119, 6, 3.4, 0x09040f);
  for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = 6 + r() * 17; p.rect(230 + Math.cos(a) * d, 117 + Math.sin(a) * d * .7 - r() * 8, r() < .4 ? 2 : 1, r() < .4 ? 2 : 1, r.pick([RO, KB, L3])); }
  pin(p, 230, 119, { ex: 5, ey: 6 });
  p.at(230, 119, q => { const w = tinyW('YOU ARE HERE'); q.rect(-(w >> 1) - 4, -47, w + 8, 11, 0x0a0208); q.rect(-(w >> 1) - 3, -46, w + 6, 9, 0xf6f0e4, .35); tiny(q, 'YOU ARE HERE', -(w >> 1), -44, 0x9c1018); });
  // somebody's directions, in biro
  const note = (t, x, y, pts, c = OC2) => { hand(p, t, x, y, c, { h: 7, r: .5, seed: 4, g: .55 }); if (pts) { const q = catmull(pts, 12); p.path(q.map(a => a.map(Math.round)), c, .5); const e = q[q.length - 1], f = q[q.length - 4], a = Math.atan2(e[1] - f[1], e[0] - f[0]); for (const s of [2.5, -2.5]) p.line(e[0], e[1], e[0] + Math.cos(a + s) * 5, e[1] + Math.sin(a + s) * 5, c, .5); } };
  p.rect(312, 121, 62, 27, BG); note('not this one', 313, 122); note('ask for me', 316, 134); 
  p.rect(32, 118, 40, 23, BG); note('left at', 34, 119, null); note('church', 34, 130, [[70, 134], [86, 122], [100, 116], [122, 112]]);
  // SPOOL is writing it as he runs
  tape(p, [[262, 128], [270, 116], [264, 102], [271, 88], [265, 74], [269, 58]], { c: 0xd8d0c0, edge: 0x1a1024 }); who(p, 'SPOOL', 262, 128, { pose: 'run', g: .8, line: BG });
  who(p, 'LOST', 330, 91, { g: .3, line: BG });
  if (!o.bare) { line(p, 'READ THE STREETS.', { scrim: BG }); label(p, '06', 'DIRECTIONS TO YOURS', { halo: BG }); }
  return { px: p, post: { look: 'level', lights: [{ x: 230, y: 46, r: 84, c: 0xff3018, i: .24, lift: .4 }, { x: 230, y: 120, r: 40, c: 0xffc0a0, i: .12, lift: .4 }, { x: 135, y: 108, r: 60, c: 0xffd070, i: .12, lift: .4 }, { x: 268, y: 134, r: 34, c: 0xffffff, i: .12, lift: .3 }, { x: 330, y: 110, r: 70, c: 0xffc870, i: .08, lift: .3 }, { x: 52, y: 110, r: 80, c: 0xffc870, i: .07, lift: .3 }] } };
}
