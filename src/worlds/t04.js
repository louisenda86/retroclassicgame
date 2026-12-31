// 04 NIGHT SHIFT — from above. A line that makes copies of you, minus the faces.
// Rule: while you ride the belt with the blanks, nobody looks twice. Step off and the whole shift turns round.
import { Px, C, CW, CH, W, H, hash, noise, clamp, mix, mul, bayer, catmull, rng, lerp } from '../px.js';
import { M, pickOf } from '../glyphs.js'; import { who, CAST } from '../cast.js';
import { line, label, tape, motes } from '../kit.js';
const BG = 0x02020d, N0 = 0x0b1220, N1 = 0x1c2a3c, N2 = 0x35495a, N3 = 0x5c7c86, N4 = 0x9ab6b6, RD = 0xf02418, RD2 = 0x7c0c10, OR = 0xf47a34, OR2 = 0xa84420, OR3 = 0x4a1c14, LM = 0x9cec54, LM2 = 0x46a832, LM3 = 0x164a24, PU = 0x54306e, PU2 = 0x241a48, BN = 0xf6f3e8;
const BLANK = ['.WWWWWWWWWWW.', 'WWWWWWWWWWWWW', 'WWwwwWWWwwwWW', 'WwWWWwWwWWWwW', 'WwWWWwWwWWWwW', 'WwWWWwWwWWWwW', 'WWwwwWWWwwwWW', 'WWWWWWWWWWWWW', '.sssssssssss.', '...ss...ss...'];
const FACED = ['.WWWWWWWWWWW.', 'WWWWWWWWWWWWW', 'WWKKKWWWKKKWW', 'WKKKKKWKKKKKW', 'WKKHKKWKKHKKW', 'WKKKKKWKKKKKW', 'WWKKKWWWKKKWW', 'WWWWWWWWWWWWW', '.sssssssssss.', '...ss...ss...'];
const bl = (p, x, y, o = {}) => p.spr(o.face ? FACED : BLANK, x, y, { W: o.dim ? 0x9c9c98 : 0xdcdad0, w: o.dim ? 0x6e6e70 : 0xa8a69c, s: 0x6c6e74, K: 0x0b0d14, H: 0xffffff }, { glow: o.dim ? .05 : .12 });
function belt(p, pts, o = {}) { // axis-aligned path, 18px wide, seen from above
  const w = 9, segs = []; for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]);
  const rect = ([a, b], k) => [Math.min(a[0], b[0]) - k, Math.min(a[1], b[1]) - k, Math.abs(a[0] - b[0]) + k * 2, Math.abs(a[1] - b[1]) + k * 2];
  for (const s of segs) p.rect(...rect(s, w + 2), 0x05070f); for (const s of segs) p.rect(...rect(s, w + 1), N1); for (const s of segs) p.rect(...rect(s, w), N3); for (const s of segs) p.rect(...rect(s, w - 2), 0x0a1420);
  for (const [a, b] of segs) { const hz = a[1] === b[1], l = Math.abs(hz ? a[0] - b[0] : a[1] - b[1]), d = Math.sign(hz ? b[0] - a[0] : b[1] - a[1]); for (let k = -2; k < l + 2; k += 4) { const q = (hz ? a[0] : a[1]) + d * k; hz ? p.rect(q, a[1] - 6, 2, 12, (k & 15) < 4 ? N2 : N1) : p.rect(a[0] - 6, q, 12, 2, (k & 15) < 4 ? N2 : N1); }
    for (let k = 18; k < l - 6; k += 44) { const q = (hz ? a[0] : a[1]) + d * k; for (let i = 0; i < 4; i++) { hz ? (p.set(q - d * i, a[1] - i, OR2), p.set(q - d * i, a[1] + i, OR2)) : (p.set(a[0] - i, q - d * i, OR2), p.set(a[0] + i, q - d * i, OR2)); } } }
}
export function foreman(p, X, Y) { // the press: 104 wide, wears a hard hat, watches the clock
  p.at(X, Y, q => {
    q.rbox(-54, -6, 108, 74, 6, 0x03040b); q.rbox(-52, -4, 104, 70, 5, N1); q.shade(-50, -2, 100, 66, (x, y, i, j) => (x * 1.1 + y > 50 - bayer(x, y) * 22) ? 0x142032 : null); q.rect(-48, -3, 96, 2, N3); for (let i = -46; i <= 46; i += 12) for (const j of [3, 61]) q.rect(i, j, 2, 2, N3);
    // hard hat
    q.poly([[-40, -4], [-34, -22], [-18, -33], [18, -33], [34, -22], [40, -4]], 0x03040b); q.poly([[-38, -5], [-32, -21], [-17, -31], [17, -31], [32, -21], [38, -5]], OR); q.shade(4, -31, 36, 27, (x, y) => q.get(x + q.ox, y + q.oy) === OR && x > 10 + bayer(x, y) * 16 ? OR2 : null); q.rect(-4, -34, 8, 30, 0xffb060); q.rect(-4, -34, 2, 30, 0xffe0a8); q.rbox(-52, -7, 104, 6, 2, OR); q.rect(-50, -7, 100, 1, 0xffc890); q.rect(-50, -2, 100, 1, OR3); q.rect(-24, -20, 14, 9, BN); q.rect(-22, -18, 10, 1, N1); q.rect(-22, -16, 7, 1, N1); q.rect(-22, -14, 9, 1, N1);
    // gauge eyes
    for (const [s, a] of [[-1, .5], [1, 2.64]]) { const cx = s * 24, cy = 18; q.disc(cx, cy, 15, 0x03040b); q.disc(cx, cy, 14, N3); q.disc(cx, cy, 12, BN, .5); for (let k = 0; k < 9; k++) { const t = 2.4 + k * .56; q.rect(Math.round(cx + Math.cos(t) * 9.6), Math.round(cy + Math.sin(t) * 9.6), 1, 1, k > 6 ? RD : N1); } q.shade(cx - 12, cy - 12, 24, 24, (x, y) => { const d = Math.hypot(x - cx, y - cy), t = Math.atan2(y - cy, x - cx); return d < 11.8 && d > 8 && t > .2 && t < 1.1 ? [RD, .6] : null; }); q.brush([[cx, cy], [cx + Math.cos(a) * 9, cy + Math.sin(a) * 9]], .9, 0x10141e); q.disc(cx, cy, 3, 0x10141e); q.set(cx, cy, BN); q.poly([[cx - 16, cy - 15 + (s < 0 ? -3 : 5)], [cx + 16, cy - 15 + (s < 0 ? 5 : -3)], [cx + 16, cy - 9 + (s < 0 ? 5 : -3)], [cx - 16, cy - 9 + (s < 0 ? -3 : 5)]], N2); }
    q.rect(-5, 6, 10, 26, N2); q.rect(-3, 8, 2, 22, N3); // nose = the piston housing
    // mouth: the stamp
    q.rbox(-34, 37, 68, 26, 3, 0x03040b); q.rect(-32, 39, 64, 22, 0x0a0408); for (let i = 0; i < 8; i++) { q.poly([[-32 + i * 8, 39], [-24 + i * 8, 39], [-28 + i * 8, 44]], N4); } q.rect(-14, 39, 28, 8, N3); q.rect(-12, 47, 24, 3, RD, 1); q.rect(-14, 39, 28, 1, BN);
    // arms, pipes, siren
    for (const s of [-1, 1]) { q.rect(s < 0 ? -62 : 54, 10, 8, 40, N1); q.rect(s < 0 ? -62 : 54, 10, 2, 40, N3); for (let k = 14; k < 50; k += 8) q.rect(s < 0 ? -64 : 52, k, 12, 3, N2); }
    q.rect(44, -20, 8, 12, N2); q.rbox(43, -30, 10, 11, 3, RD, 1); q.rect(45, -28, 2, 5, 0xffc0a0, 1);
  });
}
export function build(o = {}) {
  const p = new Px(W, H, BG), r = rng(44);
  // factory floor: scuffs, hatched rubble at the edges
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const e = Math.max(Math.abs(x - 23.5) / 24, Math.abs(y - 11) / 13), n = noise(x * .28, y * .3, 6); if (e * .75 + n * .55 > .92) p.mot(M[hash(x, y) < .5 ? 'hr' : 'hr2'], x, y, n > .62 ? 0x3a1624 : 0x1a1434); else if (hash(x, y, 3) < .10) p.mot(M[hash(x, y, 4) < .5 ? 'step' : 'dash'], x, y, PU2); else if (hash(x, y, 9) < .05) p.mot(M.slash, x, y, 0x2c1a40); }
  // hazard walkway
  for (let x = 0; x < 14; x++) p.mot(M.latt, x, 18, x % 2 ? OR2 : OR, OR3); for (let x = 0; x < 14; x++) { p.rect(x * 8, 142, 8, 1, OR); p.rect(x * 8, 153, 8, 1, OR); }
  // belts
  belt(p, [[-12, 86], [250, 86]]); belt(p, [[300, 86], [360, 86], [360, 170], [250, 170], [250, 230]]); belt(p, [[152, 230], [152, 130], [70, 130], [70, 86]]);
  // the product, waiting for a face
  for (const x of [0, 24, 48, 72, 120, 144, 168, 192]) bl(p, x - 6, 79); for (const [x, y] of [[145, 172], [145, 148], [116, 123], [92, 123]]) bl(p, x, y, { dim: 1 });
  for (const [x, y] of [[312, 79], [336, 79], [353, 104], [353, 128], [330, 163], [304, 163], [278, 163]]) bl(p, x, y, { face: 1 });
  foreman(p, 254, 42); bl(p, 247, 90); p.rect(242, 88, 24, 1, 0xffd0a0, 1); for (let i = 0; i < 26; i++) p.set(254 + r.int(-22, 22), 92 + r.int(-3, 12), r.pick([RD, OR, 0xffe0a8]), 1);
  // camera on a rail, sweeping
  p.rect(0, 26, 190, 2, N2); p.rect(0, 28, 190, 1, N0); for (let x = 4; x < 190; x += 12) p.rect(x, 24, 2, 6, N3); p.at(146, 30, q => { q.rect(-3, -2, 6, 5, N3); q.rbox(-8, 2, 16, 10, 2, N4); q.rect(-7, 2, 14, 1, BN); q.rect(-6, 9, 12, 2, N1); q.disc(0, 11, 3, RD, 1); q.set(0, 10, 0xffe0d0, 1); q.rect(6, -4, 1, 6, RD); });
  // SPOOL, holding very still
  tape(p, [[96, 91], [86, 94], [79, 90], [70, 94], [58, 92], [44, 95], [30, 91], [8, 94]], { c: 0x8f8d84, edge: 0x05070f }); who(p, 'SPOOL', 96, 76, { pose: 'a', g: .8, line: 0x05070f });
  // temps
  const temp = (x, y, f) => { p.ell(x + 7, y + 20, 7, 2, 0x000005); who(p, 'TEMP', x, y, { flip: f, g: .2, line: 0x02020d }); }; temp(184, 116, 0); temp(204, 144, 1); temp(26, 100, 0);
  p.at(188, 108, q => { q.rect(-1, 0, 16, 8, 0xb0a890); q.rect(-1, 0, 16, 1, BN); q.rect(1, 3, 10, 1, 0x6c6858); });
  // vats of unset character
  for (const [x, y, f] of [[12, 158, 1], [40, 164, .7]]) p.at(x, y, q => { q.rbox(-1, -1, 22, 34, 3, 0x03040b); q.rbox(0, 0, 20, 32, 3, N3); q.rect(2, 3, 16, 24, LM3); q.shade(2, 4, 16, 23, (a, b, i, j) => noise(a * .3 + x, b * .3, 5) > .42 ? [LM2, .8] : noise(a * .4, b * .3 + x, 8) > .6 ? [LM, 1] : null); q.disc(9, 14, 4, 0xe8f8d8, .6); q.disc(7.5, 14, 1, LM3); q.disc(11, 14, 1, LM3); q.rect(3, 4, 1, 20, 0xd8ffc0, .6); q.rect(-1, 27, 22, 6, N1); q.rect(1, 29, 3, 2, LM, 1); q.rect(6, 29, 3, 2, RD, .8); });
  p.brush(catmull([[32, 166], [36, 158], [44, 158], [50, 164]]), 1, N2); p.brush(catmull([[60, 176], [74, 184], [92, 176], [116, 186], [136, 182]]), .8, PU); p.brush(catmull([[60, 180], [76, 190], [96, 182], [118, 192]]), .8, PU2);
  // time clock: it has been 3:07 all night
  p.at(84, 40, q => { q.disc(0, 0, 13, 0x03040b); q.disc(0, 0, 12, N3); q.disc(0, 0, 10, BN, .4); for (let k = 0; k < 12; k++) q.set(Math.round(Math.sin(k * Math.PI / 6) * 8), Math.round(-Math.cos(k * Math.PI / 6) * 8), N1); q.line(0, 0, 6, 1, 0x10141e); q.line(0, 0, 5, -6, 0x10141e); q.line(0, 0, -4, 7, RD); });
  // racks of finished tapes
  p.at(300, 186, q => 0); for (let k = 0; k < 2; k++) p.at(280, 112 + k * 18, q => { q.rect(-2, -2, 58, 17, 0x03040b); q.rect(-1, -1, 56, 15, N1); for (let i = 0; i < 13; i++) { const h = r.int(9, 12), c = r.pick([0x5a2434, 0x24466a, 0x3a6a34, 0xa84420, 0x54306e, 0x35495a, 0xb0a890]); q.rect(1 + i * 4, 13 - h, 3, h, c); q.rect(1 + i * 4, 13 - h + 2, 3, 2, 0xd8d4c4); } });
  // smoke
  for (let i = 0; i < 70; i++) { const t = r(), x = 206 + Math.sin(t * 7) * 8 + (r() - .5) * 16 * t - t * 14, y = 30 - t * 30; if (r() < .8 - t * .5) p.rect(x, y, 2, 2, t < .4 ? N2 : N1); } p.rect(200, 26, 10, 14, N2); p.rect(198, 24, 14, 3, N3);
  motes(p, 26, [RD, OR], { seed: 5, g: 1, x0: 190, x1: 330, y0: 60, y1: 160 });
  if (!o.bare) { line(p, 'LOOK UNFINISHED.', { scrim: BG }); label(p, '04', 'NIGHT SHIFT'); }
  return { px: p, post: { look: 'level', lights: [{ x: 254, y: 92, r: 90, c: 0xff4a1c, i: .30, lift: .5 }, { x: 302, y: 18, r: 70, c: 0xff1c10, i: .30, lift: .3 }, { x: 24, y: 174, r: 60, c: 0x7cf03c, i: .20, lift: .3 }, { x: 50, y: 178, r: 50, c: 0x7cf03c, i: .14 }, { x: 102, y: 82, r: 26, c: 0xffffff, i: .08, lift: .2 }], beams: [{ x: 146, y: 42, a: 1.95, w: .34, len: 88, pow: .7, hard: .7, c: 0xff2010, i: .55 }] } };
}
