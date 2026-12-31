// The room the voice speaks in. From across the street it is a brick wall. Up close every brick is somebody's tape.
import { Px, C, CW, CH, W, H, hash, noise, fbm, clamp, mix, mul, bayer, catmull, rng, lerp } from '../px.js';
import { SLATE, SLATE2, TEAL, LEAF, EMBER, BONE, LIME, INKBLK, voice, says, answers, voiceW } from '../voice.js';
export const NIGHT = 0x050709, SL = [SLATE, SLATE, SLATE, SLATE2, SLATE2, TEAL, TEAL];
// one cassette laid flat: 6 high, w wide. cut = pixels eaten away
export function brick(p, x, y, w, c, k, o = {}) {
  const h = o.h || 6, r = rng(k * 7919 + 13), v = r(), g = o.g || 0, set = (a, b) => p.set(x + a, y + b, c, g);
  const chip = r() < .42 ? r.int(1, 4) : 0, side = r() < .5, hole = r() < .16;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
    const a = side ? i : w - 1 - i; if (chip && a + (o.chipB ? j : h - 1 - j) < chip) continue; if (hole && Math.abs(i - w * .5) < 2 && j > 1 && j < 4 && hash(i, j, k) < .6) continue;
    if (w >= 13 && v < .34) { // you can see the two reels
      if (j > 0 && j < h - 1 && ((i >= 2 && i <= 4) || (i >= w - 5 && i <= w - 3))) { const ci = i < w / 2 ? 3 : w - 4; if (!(i === ci && (j === 2 || j === 3)) || true) { if (j === 1 && i !== ci || j === h - 2 && i !== ci) { set(i, j); continue; } continue; } }
      if (j === 2 && i > 6 && i < w - 7) continue;
    } else if (v < .62) { // spine: paper label, one line of writing
      if (j === 2 && i > 2 && i < w - 3 && hash(i >> 1, k, 3) < .55) continue;
    } else if (v < .72) { if (i === 3 || i === w - 4) continue; }
    set(i, j);
  }
}
// lay courses wherever inside(x,y) says so
export function wall(p, inside, o = {}) {
  const S = o.seed || 1, H0 = o.y0 ?? 0, H1 = o.y1 ?? H, pal = o.pal || SL, dim = o.dim || (() => 1);
  for (let row = 0, y = H0; y < H1; row++, y += 7) { const r = rng(S * 101 + row * 37); let x = (o.x0 ?? 0) - r.int(0, 9); while (x < (o.x1 ?? W)) { const w = r.pick([9, 11, 12, 14, 14, 16, 17]), cx = x + w / 2, cy = y + 3, k = Math.floor(hash(x, y, S) * 1e6), a = inside(cx, cy); if (a) { const e = (inside(cx - 12, cy) ? 0 : 1) + (inside(cx + 12, cy) ? 0 : 1) + (inside(cx, cy - 8) ? 0 : 1) + (inside(cx, cy + 8) ? 0 : 1); if (hash(k, 5) > (o.gap ?? .02) + e * (o.ragged ?? .07)) { const d = dim(cx, cy), c = pal[Math.floor(hash(k, 9) * pal.length)]; brick(p, x, y, w, d >= 1 ? c : mix(NIGHT, c, d), k, { g: o.g }); } else if (e && hash(k, 6) < .5) { p.rect(x + 2, y + 2, 2, 2, SLATE2); p.set(x + 7, y + 4, SLATE2); } } x += w + 1; } }
  return p;
}
export function reel(p, x, y, r, c, a = 0, o = {}) { p.disc(x, y, r + 1, NIGHT); p.disc(x, y, r, c, o.g); p.disc(x, y, r * .42, NIGHT); for (let i = 0; i < 6; i++) { const t = a + i * Math.PI / 3; p.set(Math.round(x + Math.cos(t) * r * .42), Math.round(y + Math.sin(t) * r * .42), c); } if (r > 4) for (let i = 0; i < 3; i++) { const t = a + .5 + i * 2.094; p.disc(x + Math.cos(t) * r * .7, y + Math.sin(t) * r * .7, r * .16, NIGHT); } }
export function reels(p, list, o = {}) { let i = 0; for (const [x, y, r] of list) reel(p, x, y, r, i % 3 === 1 ? TEAL : i % 3 ? SLATE2 : SLATE, i++ * 1.1); }
// loose tape grows like ivy in here
export function vine(p, pts, o = {}) { const q = catmull(pts, 14), c = o.c ?? LEAF, hi = o.hi ?? LIME, r = rng(o.seed || 3); p.brush(q, .9, NIGHT); let n = 0, last = ''; for (const [x, y] of q) { const k = Math.round(x) + ',' + Math.round(y); if (k === last) continue; last = k; n++; p.set(Math.round(x), Math.round(y), hash(n, 3) < .10 ? hi : c, .12); if (n % 6 === 3) { const s = (n / 6 | 0) % 2 ? 1 : -1; p.spr(s > 0 ? ['..##', '.###', '##..'] : ['##..', '###.', '..##'], Math.round(x) + (s > 0 ? 1 : -4), Math.round(y) - 2, { '#': c }, { glow: .1 }); } } }
export function plant(p, x, y, s = 1, o = {}) { const c = o.c ?? LEAF; for (const [a, l] of [[-1.57, 8], [-2.5, 9], [-.64, 9], [2.7, 9], [.44, 9], [1.9, 7], [1.1, 7]]) { const e = [x + Math.cos(a) * l * s, y + Math.sin(a) * l * s * .85]; p.brush([[x + Math.cos(a) * 2, y + Math.sin(a) * 2], e], t => 2.3 * s * Math.sin(Math.min(1, t * .9 + .15) * 3.0) + .3, c, .1); p.line(x + Math.cos(a) * 3, y + Math.sin(a) * 3, e[0], e[1], NIGHT); } }
// a tape that did not make it. two empty sockets.
export const DEAD = ['.#############.', '###############', '##...#####...##', '#.....###.....#', '#.....###.....#', '##...#####...##', '###############', '####.#.#.#.####', '.###.#.#.#.###.'];
export function dead(p, x, y, o = {}) { const r = DEAD.map((s, j) => o.crack ? [...s].map((c, i) => Math.abs(i - 9 + (j % 3) - j * .4) < .6 ? '.' : c).join('') : s); p.spr(r, x, y, { '#': o.c ?? BONE }, { glow: o.g ?? .75, flip: o.flip, flop: o.flop, rot90: o.rot }); }
export function curl(p, x, y, k = 0, o = {}) { const S = [['.##..', '#..#.', '#..#.', '.#..#', '...##'], ['##...', '..#..', '.#...', '..##.', '.....'], ['#.#..', '#.#..', '.#.#.', '.#.#.', '.....']]; p.spr(S[k % 3], x, y, { '#': o.c ?? BONE }, { glow: o.g ?? .6, flip: o.flip }); }
export function lamp(p, x, y, c = 0xffd98a) { p.rect(x, y - 30, 1, 30, SLATE2); p.poly([[x - 7, y + 4], [x - 3, y - 1], [x + 4, y - 1], [x + 8, y + 4]], SLATE); p.rect(x - 4, y + 4, 9, 2, c, 1); }
export { voice, says, answers, voiceW, SLATE, SLATE2, TEAL, LEAF, EMBER, BONE, LIME };
// the talk at the bottom: one question, two answers. nothing else, ever.
export function talk(p, q, a, b, o = {}) {
  const y = o.y ?? 168, wq = voiceW(q, 2), xl = o.x ?? Math.round((W - wq) / 2), wa = voiceW(a, 2), wb = voiceW(b, 2); let xa = o.xa ?? xl + 14, xb = o.xb ?? xl + wq - wb;
  if (xb - (xa + wa) < 34) { const t = wa + wb + 34; xa = Math.round((W - t) / 2) + 6; xb = xa + wa + 34; }
  says(p, q, xl, y, { seed: o.seed || 4, c: o.qc }); answers(p, a, b, y + 23, { sel: o.sel || 0, xa, xb });
}
