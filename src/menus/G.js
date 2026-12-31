// G — SETTINGS. It asks. You answer. The answers you already gave are still hanging in the air.
import { Px, W, H, hash, noise, clamp, mix, bayer, lerp, rng, catmull } from '../px.js'; import { tiny, tinyW } from '../fonts.js'; import { motes } from '../kit.js';
import { brick, vine, dead, curl, reel, talk, says, voice, voiceW, NIGHT, SLATE, SLATE2, TEAL, BONE, LIME } from './room.js';
const LOG = [['IS IT TOO LOUD?', 'A BIT'], ['IS IT TOO CLEAN?', 'YES. MORE DIRT'], ['WILL THE SHAKING BOTHER YOU?', 'YES. HOLD STILL'], ['CAN YOU READ THIS?', 'BIGGER'], ['WHAT DO YOUR HANDS REMEMBER?', 'ARROWS, Z AND X']];
export function build(o = {}) {
  const p = new Px(W, H, NIGHT), VX = 268, VY = 74, r = rng(6);
  // the aisle: shelves of tapes going back further than the shop does
  p.shade(0, 0, W, 163, (x, y) => { const dx = x + .5 - VX, dy = y + .5 - VY, side = dx < 0 ? -1 : 1; const zx = Math.abs(dx) / (side < 0 ? 104 : 92), zy = dy > 0 ? dy / 84 : -dy / 72; const wallHit = zx > zy, z = Math.max(zx, zy); if (z < .20) return null; const depth = 1 / z; const fade = clamp((z - .16) * 1.05, 0, 1) * (x < 232 ? clamp((x - 96) / 136, 0, 1) ** 1.3 * .92 + .08 : 1);
    if (wallHit) { const v = dy / z, u = depth * 7; const row = Math.floor((v + 80) / 11), fr = ((v + 80) % 11 + 11) % 11; if (fr < 1.2 * 1) return mix(NIGHT, SLATE, fade * .75); if (fr > 9.4) return NIGHT; const cu = u * 1.0 + hash(row, side, 3) * 3, k = Math.floor(cu), fu = cu - k; if (fu < .10 + .05 / z * .2) return NIGHT; const h = hash(k, row, side + 7); if (h < .10) return NIGHT; const c = h < .55 ? SLATE : h < .78 ? SLATE2 : TEAL; if (fr < 2.4 + h * 2) return NIGHT; if (fr > 4.2 && fr < 5.4 && h > .3) return mix(NIGHT, 0x8a98d0, fade * .55); return mix(NIGHT, c, fade * .85); }
    if (dy > 0) { const u = dx / z / 13, v = depth * 5; const chk = (Math.floor(u + 40) + Math.floor(v)) & 1; return chk ? mix(NIGHT, SLATE2, fade * .38) : mix(NIGHT, SLATE2, fade * .12); } // lino
    const u = Math.abs(dx / z), v = depth * 3; if (u < 14 && (v % 1) < .55) return (Math.floor(v) === 2) ? [0xbfd0e8, .5] : mix(NIGHT, SLATE, fade * .5); return null; });
  // him. three shades above nothing.
  const Z = o.near || 1, HX = VX, HY = 143 + (Z - 1) * 26, body = (x, y) => { const a = (x - HX) / Z, b = (y - HY) / Z; if (b > 0 || b < -118) return 0; if (b < -92) { const u = Math.abs(a), v = b + 105; return u < 17 && Math.abs(v) < 12 && u + Math.abs(v) < 26 ? 1 : 0; } if (b < -88) return Math.abs(a) < 3 ? 1 : 0; if (b < -84) return Math.abs(a) < 8 + (b + 88) * 1.6 ? 1 : 0; const sh = 15 - (b + 84) * .06; if (b < -34 && Math.abs(a) < sh * .72) return 1; const arm = 14 + (b + 84) * .05 + Math.sin(b * .06) * 1; if (b < -14 && Math.abs(Math.abs(a) - arm) < 2.3) return 1; if (b >= -14 && b < -4 && Math.abs(Math.abs(a) - 17.4 + (b + 14) * .1) < 3 && (Math.abs(a) * 2 | 0) % 3) return 1; if (b >= -36 && Math.abs(Math.abs(a) - 5 - (b + 36) * .03) < 3.4) return 1; return 0; };
  p.shade(Math.floor(HX - 40 * Z), 0, Math.ceil(80 * Z), 163, (x, y) => { const v = body(x, y); if (v) { const e = !body(x - 1, y) || !body(x + 1, y) || !body(x, y - 1); return e ? 0x1b2230 : (bayer(x, y) > .55 ? 0x0f131c : 0x0b0e15); } return null; });
  for (const s of [-1, 1]) { const ex = HX + s * 8 * Z, ey = HY - 105 * Z; p.disc(ex, ey, 5.4 * Z, 0x1f2838); p.disc(ex, ey, 4.2 * Z, 0x05070b); p.disc(ex, ey, 1.6 * Z, 0x39465e); p.set(ex + (s < 0 ? 0 : -1), ey - 1, 0x9fb0d0, .5); }
  if (HY < 161) p.ell(HX, HY + 1, 20 * Z, 2.4 * Z, 0x030406);
  // what you told it before
  const air = (t, x, y) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if ((a || b) && Math.abs(a) + Math.abs(b) < 4) t(x + a, y + b, NIGHT, 0); };
  const said = o.log || LOG; said.forEach(([q, a], j) => { const i = j + 5 - said.length, y = 14 + i * 27, k = [.20, .32, .46, .64, .84][i], c = mix(NIGHT, BONE, k), l = mix(NIGHT, LIME, k), ask = (x, y, c, g) => says(p, q, x, y, { s: 1, c, g, seed: i + 2 }), ans = (x, y, c, g) => voice(p, a, x, y, c, { s: 1, g, seed: i + 5, hop: 1 });
    air(ask, 18, y); air(ans, 30, y + 11); ask(18, y, c, k * .5); ans(30, y + 11, l, k * .6); });
  curl(p, 210, 152, 0, { g: .3, c: 0x9a988c }); dead(p, 330, 148, { crack: 1, g: .15, c: 0x6a6a68 });
  motes(p, 26, [0x6a7ac0, 0x8fb8d0], { seed: 41, g: .5, x0: 170, y1: 160 });
  if (!o.bare) { p.rect(0, 162, W, 54, NIGHT); talk(p, 'CAN YOU SEE HIM?', 'YES', 'NO', { sel: 1, xa: 110, xb: 250 }); }
  return { px: p, post: { look: 'menu', noise: .05, lights: [{ x: VX, y: 40, r: 60, c: 0x8fb0e0, i: .10 }, { x: 60, y: 130, r: 60, c: 0xb8e05c, i: .04 }] } };
}
