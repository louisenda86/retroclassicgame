// H — PAUSE. The picture freezes. He does not. He comes up to the glass to see where you went.
import { Px, W, H, hash, noise, clamp, mix, mul, bayer, lerp, R, G, B, pack, catmull } from '../px.js';
import { talk, NIGHT, BONE } from './room.js'; import { build as sea } from '../worlds/t07.js'; import { hand } from '../fonts.js';
// SPOOL at the size he is when his face is against the tube. cx,cy centre, a tilt, s scale.
export function face(p, cx, cy, a = 0, s = 1, o = {}) {
  const ca = Math.cos(a), sa = Math.sin(a), HW = 66, HH = 45, eye = (u, v, ex) => Math.hypot(u - ex, v + 5);
  p.shade(Math.floor(cx - 84 * s), Math.floor(cy - 62 * s), Math.ceil(168 * s), Math.ceil(128 * s), (x, y) => {
    const dx = (x + .5 - cx) / s, dy = (y + .5 - cy) / s, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, au = Math.abs(u), av = Math.abs(v), k = 7, corner = au > HW - k && av > HH - k ? Math.hypot(au - HW + k, av - HH + k) - k : Math.max(au - HW, av - HH);
    if (corner > 1.8) return null; if (corner > 0) return [0x03050a, 0];
    for (const [ex, side] of [[-29, -1], [29, 1]]) { const d = eye(u, v, ex); if (d < 25) {
      if (d > 23) return [v + 5 < 0 ? 0xb4b0a2 : 0xffffff, .2]; const th = Math.atan2(v + 5, u - ex) + (side < 0 ? .3 : .75);
      if (u - ex > -14 && u - ex < -6 && v + 5 > -15 && v + 5 < -8) return [0xffffff, 1]; if (u - ex > -5 && u - ex < -2 && v + 5 > -18 && v + 5 < -15) return [0xffffff, 1]; if (u - ex > 9 && u - ex < 13 && v + 5 > 10 && v + 5 < 14) return [0x8fa6d8, .5];
      if (d < 9.6) { if (d > 7) return [BONE, .7]; const t = ((th % 1.0472) + 1.0472) % 1.0472; return Math.abs(t - .52) * d < 1.15 && d > 4 ? [BONE, .7] : 0x05070c; }
      const pack2 = side < 0 ? 20.5 : 15.5; if (d < pack2) return (Math.floor(d * 1.0) % 3 === 0 && ((th * 3 + d * .3) % 6.28 + 6.28) % 6.28 < 4.2) ? 0x2a2230 : 0x17131c; return 0x0b0d14; } }
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = Math.hypot(u - sx * 58, v - sy * 37); if (q < 3.2) return q > 2.2 ? 0xb4b0a2 : Math.abs(u - sx * 58 + (v - sy * 37) * sx) < .9 ? 0x6e6a60 : 0xd8d4c4; }
    if (au < 3.4 && av < 12 && v > -16) return av > 10.6 || au > 2.4 ? 0xb4b0a2 : 0x1a1f2c; // little window between the eyes
    const jaw = 38 + (v - 27) * .28; if (v > 27 && Math.abs(au - jaw) < .8) return 0xb4b0a2; if (v > 26.4 && v < 27.6 && au < jaw) return 0xb4b0a2; if (v > 27 && au < jaw && (Math.hypot(au - 21, v - 36) < 2.6 || Math.hypot(au, v - 35) < 1.8)) return 0x14161e;
    if (v < -HH + 2.2) return [0xffffff, .4]; if (v > HH - 4) return 0x9a9688; if (u > HW - 3) return 0xb4b0a2; const sh = (v + 45) / 90 * .7 + (u + 66) / 132 * .35; return bayer(x, y) < (sh - .55) * 1.1 ? [0xd8d4c4, .10] : [0xf2eee0, .16];
  });
}
export function build(o = {}) {
  const src = o.src || sea({ bare: 1, noyou: 1 }).px, p = new Px(W, H, NIGHT);
  // still frame: cold, half a field out, with bars where the head loses it
  for (let y = 0; y < H; y++) { const a = Math.exp(-(((y - 13) / 5) ** 2)), b = Math.exp(-(((y - 146) / 6) ** 2)), sh = Math.round((a * 11 + b * -14) * (1 + (hash(y, 3) - .5) * .8) + (y > 13 && y < 146 ? 2 : 0) + (y & 1 ? .6 : 0)); for (let x = 0; x < W; x++) { const u = clamp(x + sh, 0, W - 1), c = src.c[y * W + u], l = R(c) * .3 + G(c) * .59 + B(c) * .11; let q = pack(lerp(l * .80, R(c), .22) * .70, lerp(l * .96, G(c), .22) * .72, lerp(l * 1.2 + 6, B(c), .25) * .80); const n = hash(x >> 2, y, 7), k = Math.max(a, b); if (n < k * .62) q = hash(x >> 1, y, 9) < .55 ? 0xdfe6ea : 0x4a545c; p.set(x, y, q, n < k * .62 ? .2 : 0); } }
  // breath on the inside of the tube
  const FX = 112, FY = 92, fog = (x, y) => 1 - Math.hypot((x - FX) / 104, (y - FY) / 46) - (noise(x * .06, y * .08, 8) - .5) * .5;
  p.shade(0, 36, 230, 112, (x, y) => { const t = fog(x, y); if (t < 0) return null; const c = p.get(x, y), w = hash(x, y, 4) < .02 && t > .2 ? .1 : 0; return bayer(x, y) < t * 2.6 ? mix(c, 0xa8bccc, .44 + clamp(t, 0, .5) * .5 - w) : mix(c, 0xa8bccc, .16); });
  // and what he wrote in it, with a foot
  const wiped = new Set(), rub = (x, y, r) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r) wiped.add(Math.round(x + i) + ',' + Math.round(y + j)); };
  hand({ brush: (pts, r) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.ceil(Math.hypot(c - a, d - b) * 2) || 1; for (let k = 0; k <= n; k++) rub(lerp(a, c, k / n), lerp(b, d, k / n), 2.1); } } }, 'HELLO?', 36, 72, 0, { h: 34, r: 2, seed: 3, j: .7 });
  const mine = new Set(wiped); for (const [x, y, l] of [[43, 106, 16], [66, 106, 9], [95, 106, 22], [121, 105, 12], [146, 104, 8]]) { for (let k = 0; k < l; k++) wiped.add(x + ',' + (y + k)); for (const [i, j] of [[0, 0], [-1, 0], [1, 0], [0, 1]]) wiped.add((x + i) + ',' + (y + l + j)); }
  for (const s of wiped) { const [x, y] = s.split(',').map(Number), t = fog(x, y); p.set(x, y, mix(src.get(x, y), 0x03060c, .74)); if (t > .02 && !wiped.has(x + ',' + (y + 1)) && mine.has(s)) p.set(x, y + 1, 0xe4eef4, .3); }
  // him, in front of the picture he was in
  const X = 283, Y = 99; p.shade(X - 100, Y - 64, 200, 132, (x, y) => { const d = Math.hypot((x - X) / 92, (y - Y) / 60) + (noise(x * .08, y * .1, 3) - .5) * .2; return d < 1.1 && bayer(x, y) > (d - .62) * 2 ? mix(p.get(x, y), 0x03050a, .80) : null; });
  // the foot he wrote it with, flat on the glass
  const leg = catmull([[236, 140], [218, 150], [199, 146], [193, 132]], 10); p.brush(leg, 8.6, 0x03050a); p.brush(leg, 7, 0xb4b0a2, .1); p.brush(leg.map(([x, y]) => [x - 1.5, y - 1.5]), 4.6, 0xf2eee0, .12);
  p.rbox(178, 113, 32, 25, 6, 0x03050a); p.rbox(179, 114, 30, 23, 5, 0xc8c4b4, .1); p.rbox(179, 114, 30, 20, 5, 0xf2eee0, .16); p.rbox(183, 116, 22, 14, 4, 0xffffff, .5); p.shade(183, 116, 22, 14, (x, y) => bayer(x, y) < .3 && Math.hypot((x - 194) / 9, (y - 123) / 5.4) < 1 ? [0xe0d8d0, .3] : null); // sole, flattened white where it touches
  if (!o.live) face(p, X, Y, -.085, 1.12);
  p.rect(349, 26, 5, 15, BONE, .8).rect(358, 26, 5, 15, BONE, .8);
  if (!o.bare) { p.shade(0, 156, W, 60, (x, y) => y > 163 || bayer(x, y) < (y - 155) / 8 ? NIGHT : null); talk(p, 'WHY DID YOU STOP?', 'CARRY ON', 'TURN IT OFF', { sel: 0 }); }
  return { px: p, post: { look: 'menu', noise: .05, head: 6, lights: [{ x: X, y: Y, r: 96, c: 0xfff2d8, i: .08, lift: .2 }], track: [{ y: 13 / 216, h: .035, dx: .012, n: .5 }] } };
}
