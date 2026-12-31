// I — DEATH. The question is written in what came out of you. It comes back in on the pencil.
import { Px, W, H, hash, noise, clamp, mix, mul, bayer, lerp, rng, catmull } from '../px.js'; import { motes } from '../kit.js';
import { wall, reels, vine, plant, dead, curl, answers, NIGHT, SLATE, SLATE2, TEAL, BONE, LIME, EMBER, voiceW } from './room.js';
// script letters, one stroke, x-height = 1. each starts where the last one ended.
const L = { a: [[.88, -.80], [.55, -1.02], [.16, -.72], [.12, -.22], [.42, .02], [.80, -.30], [.92, -.92], [.90, -.30], [1.06, .01], [1.34, -.22]], g: [[.88, -.80], [.55, -1.02], [.16, -.72], [.12, -.24], [.42, .0], [.80, -.30], [.92, -.92], [.93, .10], [.88, .78], [.52, 1.02], [.20, .74], [.52, .28], [1.02, -.06], [1.34, -.26]], i: [[.30, -.92], [.27, -.28], [.44, .01], [.74, -.22]], n: [[.26, -.94], [.27, -.40], [.25, .0], [.34, -.56], [.66, -.98], [.90, -.72], [.86, -.24], [1.04, .01], [1.40, -.18]] };
const ADV = { a: 1.24, g: 1.24, i: .66, n: 1.24 };
export function ribbon(p, pts, o = {}) { // flat tape: wide when it falls, thin when it turns
  const q = catmull(pts, 16), w = o.w || 2.6; const seg = q.map((a, i) => { const b = q[Math.min(q.length - 1, i + 1)], c = q[Math.max(0, i - 1)], dx = b[0] - c[0], dy = b[1] - c[1], n = Math.hypot(dx, dy) || 1; return { x: a[0], y: a[1], r: w * (.34 + .66 * Math.abs(dy / n * .82 + dx / n * .42)), up: dy < 0 }; });
  const run = (e, fn) => { for (let i = 1; i < seg.length; i++) { const a = seg[i - 1], b = seg[i], n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2) || 1; for (let k = 0; k < n; k++) { const t = k / n; fn(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.r, b.r, t) + e, a.up, i); } } };
  run(1.6, (x, y, r) => p.disc(x, y, r, NIGHT)); run(0, (x, y, r, up, i) => p.disc(x, y, r, up ? 0x8f8878 : 0xe6e0cc, up ? .10 : .30)); run(0, (x, y, r, up, i) => { if (!up && r > 1.4 && i % 9 < 5) p.set(x - r * .5, y, 0xffffff, .8); });
}
export function build(o = {}) {
  const p = new Px(W, H, NIGHT), ord = o.ord; let on = 1; const mark = (pts, w) => { if (!ord) return; for (const [x, y] of catmull(pts, 16)) { on++; for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) { const X = Math.round(x + i), Yy = Math.round(y + j); if (i * i + j * j <= w * w && X >= 0 && Yy >= 0 && X < W && Yy < H && !ord[Yy * W + X]) ord[Yy * W + X] = on; } } }; wall(p, (x, y) => { const e = noise(x * .05, y * .06, 12) * 30; return y < 163 && (x < 10 + e || x > W - 4 - e * .6 || y < 2 + e * .25 || y > 157); }, { seed: 104, y0: -3, y1: 163, dim: (x, y) => .55 });
  reels(p, [[42, 30, 5], [52, 38, 3], [366, 62, 5]]); vine(p, [[372, 0], [366, 14], [371, 26]], { seed: 3 });
  // the others, further back in the dark
  for (const [x, y, k] of [[60, 22, .16], [92, 14, .11], [300, 18, .14], [262, 12, .10], [40, 62, .2], [150, 18, .09]]) dead(p, x, y, { c: mix(NIGHT, BONE, k), g: 0, crack: k > .15, flip: x > 200 });
  // the word
  const X0 = 82, BL = 97, S = 40; let x = X0; const pts = [[60, 141], [44, 132], [40, 112], [54, 98], [78, 96]]; for (const ch of 'again') { for (const [a, b] of L[ch]) pts.push([x + a * S - b * S * .16, BL + b * S]); x += ADV[ch] * S; } pts.push([x + 14, BL - 10], [x + 22, BL + 14], [x + 8, BL + 34], [x - 24, BL + 44], [x - 70, BL + 40], [x - 116, BL + 50], [x - 150, BL + 46]);
  if (!o.noword) ribbon(p, pts, { w: 3 }); mark(pts, 6);
  // dot of the i is a chip of shell, the question mark hangs off the end, its dot is his eye
  const ix = X0 + (1.24 * 3 + .30) * S + 6; mark([[ix - 2, BL - 56], [ix, BL - 55], [ix + 2, BL - 55]], 7); if (!o.noword) p.poly([[ix - 3, BL - 58], [ix + 4, BL - 60], [ix + 5, BL - 54], [ix, BL - 51], [ix - 4, BL - 54]], BONE, .6);
  const qx = x + 26, hook = [[qx - 12, BL - 62], [qx - 4, BL - 76], [qx + 12, BL - 78], [qx + 20, BL - 64], [qx + 12, BL - 50], [qx + 2, BL - 40], [qx + 1, BL - 26]]; mark(hook, 6); mark([[qx, BL - 8], [qx + 1, BL - 8], [qx + 2, BL - 8]], 9); if (!o.noword) { ribbon(p, hook, { w: 3 }); p.disc(qx + 1, BL - 8, 7, NIGHT); p.disc(qx + 1, BL - 8, 6, BONE, .6); p.disc(qx + 1, BL - 8, 3.6, NIGHT); for (let i = 0; i < 6; i++) { const t = i * 1.047 + .2; p.set(Math.round(qx + 1 + Math.cos(t) * 3), Math.round(BL - 8 + Math.sin(t) * 3), BONE, .5); } }
  // him, on his back, one reel gone, a pencil through the other
  p.at(46, 128, q => { const R0 = ['..WWWWWWWWWWWW....', '.WWWWWWWWWWW.WWW..', 'WWWKKKKWWWW.WWWWW.', 'WWKKKKKKWW.WKKKKWW', 'WWKKKKKKWWW.KKKKKW', 'WWKKKKKKWW.KKKKKKW', 'WWWKKKKWWWW.KKKKWW', '.WWWWWWWWW.WWWWWW.', '.wwwwwwwwwww.wwww.', '...WW.......WW....']; q.halo(R0, 0, 8, NIGHT, { scale: 2, eight: 1 }); q.spr(R0, 0, 8, { W: 0xf2eee0, w: 0xb4b0a2, K: 0x0b0d14 }, { scale: 2, glow: .35 }); for (const s of [[-1, -1, 1, 1], [-1, 1, 1, -1]]) q.brush([[28 + s[0] * 3, 18 + s[1] * 3], [28 + s[2] * 3, 18 + s[3] * 3]], .8, 0xe8402c, .5);
    const a = [10, 18], b = [-22, -16]; q.brush([a, b], 3.4, NIGHT); q.brush([a, b], 2.4, 0xf0b030, .2); q.brush([[a[0] - .8, a[1] + .8], [b[0] - .8, b[1] + .8]], .6, 0xb87a14); q.brush([[a[0] + 1, a[1] - 1], [b[0] + 1, b[1] - 1]], .6, 0xffe08a); q.brush([b, [b[0] - 4, b[1] - 4.2]], 2.5, 0xd86a7a); q.brush([[b[0] + 2, b[1] + 2.2], [b[0] + .6, b[1] + .7]], 2.6, 0xc9d0d8); });
  for (const [a, b, c, d] of [[-36, -12, -30, -22], [-10, -33, 2, -34]]) 0;
  curl(p, 300, 150, 1, { g: .4 }); curl(p, 120, 151, 0, { g: .4 }); dead(p, 330, 148, { c: 0x8a887e, g: .1, crack: 1 });
  motes(p, 20, [0x6a7ac0, 0x8fb8d0], { seed: 51, g: .5, y1: 160 });
  if (!o.bare) { p.rect(0, 163, W, 53, NIGHT); answers(p, 'AGAIN', 'ENOUGH', 182, { sel: 0, xa: 96, xb: 226 }); }
  return { px: p, n: on, post: { look: 'menu', lights: [{ x: 200, y: 80, r: 150, c: 0xf0e8d0, i: .07, lift: .2 }, { x: 64, y: 146, r: 44, c: 0xfff2d8, i: .16, lift: .3 }, { x: qx, y: BL - 8, r: 30, c: 0xffffff, i: .10 }] } };
}
