// 09 DO NOT WATCH — from above. A cinema at the bottom of a dungeon. The film is this frame. The audience has turned round to look at you.
// Rule: the screen shows what is behind you. Turning round is how it gets closer.
import { Px, C, CW, CH, W, H, hash, noise, fbm, clamp, mix, mul, bayer, catmull, rng, lerp, R, G, B, pack } from '../px.js';
import { who } from '../cast.js'; import { label, tape, motes, LIME, BONE } from '../kit.js'; import { wall, reels, vine, plant, dead, curl, NIGHT, SLATE, SLATE2, TEAL, LEAF, EMBER, talk } from '../menus/room.js';
export const SCR = { x: 144, y: 12, w: 96, h: 54 };
const DL = 0x5f9a2a, DD = 0x2c5a1c, HL = 0xe6ffa0;
export function hand9(p, pts, o = {}) { // an arm with far too many elbows
  const q = catmull(pts, 16), w = o.w || 6.4; p.brush(q, w + 1.6, NIGHT); p.brush(q, w, LIME, .55); p.brush(q.map(([x, y]) => [x + 1, y + w * .52]), w * .42, DL, .3);
  for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; for (let k = -1; k <= 1; k++) p.brush([[x - 3 + k * 2.4, y - 3], [x - 2 + k * 2.4, y + 1]], .5, DD); }
  const [hx, hy] = pts[pts.length - 1], F = o.fingers || [[[-6, -9], [-20, -16], [-31, -8]], [[-9, -4], [-27, -6], [-38, 3]], [[-9, 2], [-26, 5], [-35, 14]], [[-6, 7], [-18, 15], [-24, 25]]], T = o.thumb || [[2, -9], [-3, -21], [-13, -27]];
  const all = [T, ...F].map(f => catmull([[0, 0], ...f].map(([a, b]) => [hx + a, hy + b]), 12)); for (const f of all) p.brush(f, t => lerp(4.8, 3.1, t), NIGHT); p.disc(hx, hy, 11.6, NIGHT); for (const f of all) p.brush(f, t => lerp(3.4, 1.8, t), LIME, .55); p.disc(hx, hy, 10, LIME, .55); p.shade(hx - 11, hy - 11, 23, 23, (x, y) => { const d = Math.hypot(x - hx, y - hy); return d < 10 && (y - hy) * .9 + (x - hx) * .3 > 3 + bayer(x, y) * 5 ? [DL, .3] : null; });
  for (const f of all) { const m = f[Math.floor(f.length * .62)], e = f[f.length - 1], b = f[f.length - 4]; p.rect(m[0] - 1, m[1] - 1, 3, 1, DD); const a = Math.atan2(e[1] - b[1], e[0] - b[0]); p.poly([[e[0] + Math.cos(a + 1.57) * 1.8, e[1] + Math.sin(a + 1.57) * 1.8], [e[0] + Math.cos(a - 1.57) * 1.8, e[1] + Math.sin(a - 1.57) * 1.8], [e[0] + Math.cos(a) * 6, e[1] + Math.sin(a) * 6]], 0x1c1012); }
  p.disc(hx + 1, hy, 5, NIGHT); p.disc(hx + 1, hy, 4, BONE, .8); p.disc(hx - .5, hy + 1, 1.8, NIGHT); // it has an eye in the palm, so it can see you
}
const SK = ['.#########.', '###########', '##..###..##', '##..###..##', '#####.#####', '.#########.', '..#.#.#.#..', '...........'];
export function scene(o = {}) {
  const p = new Px(W, H, NIGHT), r = rng(99);
  const room = (x, y) => { if (y < 70) return Math.abs(x - 192) < 66 + (y < 12 ? -99 : 0) && y > 5 ? 0 : 1; return 1; };
  // walls: a proscenium, two side aisles, one door that should be shut
  const inWall = (x, y) => { if (y > 160 || (!o.bare && x < 112 && y < 21)) return false; if (y < 9) return true; const e = 22 + noise(y * .06, 1, 3) * 26 + (y > 118 ? (y - 118) * .3 : 0), f = 26 + noise(y * .055, 5, 3) * 22; if (x < e && y < 158) return !(y > 96 && y < 0); if (x > W - f) return !(y > 78 && y < 122); if (y < 70 && (x < 124 || x > 260)) return y < 34 + noise(x * .06, 2, 8) * 16 && !(x < 0); if (y >= 146 && (x < 92 || x > 300)) return true; return false; };
  wall(p, inWall, { seed: 12, y0: -2, y1: 162 });
  reels(p, [[40, 56, 5], [52, 62, 4], [46, 70, 3], [331, 60, 6], [343, 70, 4], [62, 146, 5], [73, 152, 3], [312, 148, 5]]); vine(p, [[8, 0], [14, 14], [10, 28], [18, 44], [15, 58]], { seed: 3 }); vine(p, [[322, 2], [330, 14], [326, 26], [334, 36]], { seed: 8 }); vine(p, [[18, 160], [24, 148], [20, 134], [28, 124]], { seed: 5 }); plant(p, 98, 34, 1); plant(p, 366, 150, 1.1);
  // doorway, warm behind
  p.poly([[384, 78], [360, 82], [360, 120], [384, 124]], 0x0a0504); p.rect(358, 78, 2, 44, SLATE); p.rect(358, 76, 26, 2, SLATE); p.rect(358, 122, 26, 2, SLATE); p.shade(360, 78, 24, 44, (x, y) => { const v = (x - 360) / 24 + (bayer(x, y) - .5) * .4; return v > .78 ? [0xc85a18, .5] : v > .45 ? [0x5a2408, .3] : 0x140804; });
  // seats: rows curving round the screen. nobody is watching it.
  const rows = [[84, 9, 0], [103, 11, .5], [123, 13, 0], [144, 12, .5]]; let n = 0; for (const [y, c, sh] of rows) for (let i = 0; i < c; i++) { const k = i - (c - 1) / 2, x = Math.round(192 + k * 21), yy = Math.round(y - Math.abs(k) ** 1.7 * .55); n++; if (Math.abs(x - 192) < 17 && y > 100) continue; if (x < 34 || x > 350) continue; const far = (y - 84) / 60, lit = clamp(1.05 - Math.hypot(x - 192, (yy - 60) * 1.1) / 190, .22, 1), empty = hash(n, 3) < .10;
    p.rbox(x - 8, yy + 2, 17, 13, 2, NIGHT); p.rbox(x - 7, yy + 3, 15, 11, 2, mix(NIGHT, i % 3 ? 0x6a2230 : 0x7c2a34, lit)); p.rect(x - 7, yy + 10, 15, 1, NIGHT); p.rect(x - 8, yy + 6, 2, 8, mix(NIGHT, SLATE, lit)); p.rect(x + 7, yy + 6, 2, 8, mix(NIGHT, SLATE, lit)); if (empty) { curl(p, x - 2, yy + 5, n, { g: .3 }); continue; }
    const s = hash(n, 8), sway = Math.round((hash(n, 1) - .5) * 2), bc = mix(NIGHT, BONE, .35 + lit * .65); p.spr(SK, x - 6 + sway, yy - 6, () => NIGHT, {}); p.halo(SK, x - 5 + sway, yy - 5, NIGHT, { eight: 1 }); p.spr(SK, x - 5 + sway, yy - 5, { '#': bc }, { glow: lit * .55 });
    if (s < .12) { p.poly([[x - 4 + sway, yy - 5], [x + 5 + sway, yy - 5], [x + sway, yy - 13]], TEAL); p.set(x + sway, yy - 14, EMBER, 1); } else if (s < .22) { p.rect(x - 5 + sway, yy - 6, 12, 2, SLATE); p.rect(x - 3 + sway, yy - 10, 8, 4, SLATE); } else if (s < .32) { p.rect(x + 7, yy + 1, 5, 6, 0xd8402c); p.rect(x + 7, yy + 1, 1, 6, BONE).rect(x + 9, yy + 1, 1, 6, BONE).rect(x + 11, yy + 1, 1, 6, BONE); for (const [a, b] of [[7, -1], [9, -2], [10, 0]]) p.rect(x + a, yy + b, 2, 2, 0xffe8a0, .3); } else if (s < .38) p.rect(x - 4 + sway, yy - 3, 4, 2, 0xd8402c, .8).rect(x + 1 + sway, yy - 3, 4, 2, 0x20b8c8, .8); }
  // the screen
  const { x: X, y: Y, w, h } = SCR; p.rect(X - 5, Y - 4, w + 10, h + 8, NIGHT); p.box(X - 4, Y - 3, w + 8, h + 6, SLATE); p.box(X - 2, Y - 1, w + 4, h + 2, TEAL); p.rect(X, Y, w, h, 0x0a1012, .2);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s < 0 ? X - 10 - i * 5 : X + w + 6 + i * 5; for (let y = 8; y < 74 - i * 3; y++) p.rect(x, y, 4, 1, mix(NIGHT, i % 2 ? 0x7c2a34 : 0x5a1c28, clamp(1 - i * .14 - (y > 66 ? .2 : 0), 0, 1))); p.rect(x, 74 - i * 3, 4, 2, EMBER); }
  for (let x = X - 24; x < X + w + 24; x += 8) { p.disc(x + 4, 7, 4, 0x7c2a34); p.rect(x, 3, 8, 4, 0x7c2a34); p.set(x + 4, 11, EMBER); }
  // bits on the floor
  for (const [x, y, k] of [[58, 92, 0], [328, 100, 1], [172, 116, 2], [214, 150, 0], [170, 146, 1]]) curl(p, x, y, k, { g: .5 }); dead(p, 38, 118, { crack: 1, g: .55 }); dead(p, 322, 152 - 4, { flip: 1, g: .4 });
  // the arm
  hand9(p, [[384, 100], [352, 92], [330, 112], [304, 134], [270, 128], [246, 138]], { w: 6 });
  return p;
}
export function build(o = {}) {
  const p = scene(o); tape(p, [[186, 132], [182, 140], [190, 146], [184, 152], [192, 158], [186, 163]], { c: 0xb8b4a4, edge: NIGHT }); who(p, 'SPOOL', 185, 122, { pose: 'up', g: .9, line: NIGHT });
  // the film: every fourth pixel of the frame you are looking at, and then again inside that
  const { x: X, y: Y, w, h } = SCR; for (let pass = 0; pass < 2; pass++) { const src = p.clone(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let a = 0, b = 0, c = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) { const q = src.c[(j * 4 + v) * W + i * 4 + u]; a += R(q); b += G(q); c += B(q); } const k = 1.45 / 16, col = pack(a * k + 14, b * k + 20, c * k + 24); p.set(X + i, Y + j, col, .55); } }
  p.rect(X + w - 8, Y + 4, 3, 3, 0xf6f0d8, 1); // cue mark
  if (!o.bare) { p.shade(0, 160, W, 56, (x, y) => y > 163 || bayer(x, y) < (y - 159) / 5 ? NIGHT : null); talk(p, "DON'T TURN ROUND.", 'TURN ROUND', 'KEEP WATCHING', { sel: 1 }); label(p, '09', 'DO NOT WATCH', { halo: NIGHT }); }
  return { px: p, post: { look: 'level', lights: [{ x: X + 48, y: Y + 30, r: 120, c: 0x9fd0d8, i: .20, lift: .3 }, { x: X + 48, y: Y + 27, r: 54, c: 0xd8f4ff, i: .16, lift: .2 }, { x: 248, y: 136, r: 50, c: 0xb8e05c, i: .20, lift: .3 }, { x: 374, y: 100, r: 44, c: 0xff7a24, i: .34 }, { x: 191, y: 128, r: 26, c: 0xffffff, i: .14, lift: .3 }], shaftOpt: { x: 192, y: 40, i: .08, len: .30, c: 0xbfe4ec } } };
}
