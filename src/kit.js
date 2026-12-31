// Shared scene furniture: attribute terrain, the voice line, the tape label, weather, ribbon paths.
import { C, CW, CH, W, H, Px, Light, hash, noise, clamp, mix, mul, catmull, rng, lerp } from './px.js';
import { M } from './glyphs.js'; import { voice, says, answers, voiceW, BONE, LIME } from './voice.js'; import { tiny, hand } from './fonts.js';

// ascii map -> char grid (48x27)
export const grid = (txt) => { const r = txt.replace(/^\n/, '').split('\n').map(l => l.replace(/\|.*$/, '').padEnd(CW, ' ').slice(0, CW)); while (r.length < CH) r.push(' '.repeat(CW)); return { at: (x, y) => x < 0 || y < 0 || x >= CW || y >= CH ? ' ' : r[y][x], rows: r }; };
export const each = (g, fn) => { for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const ch = g.at(x, y); if (ch !== ' ') fn(ch, x, y); } };

// the voice line, set low and left like speech; tape name top-left, small.
export function line(p, text, o = {}) { const w = voiceW(text, 2); const x = o.x ?? Math.round((W - w) / 2), y = o.y ?? 194; if (o.back !== false) scrim(p, y - 9, o.scrim ?? 0); says(p, text, x, y, { seed: o.seed || 5, g: o.g ?? .5, c: o.c }); return [x, w]; }
export function scrim(p, y0, c) { for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) { const t = clamp((y - y0) / 7, 0, 1); const i = y * W + x; if (t > 0) { p.c[i] = mix(p.c[i], c, t * .92); p.g[i] = mul(p.g[i], 1 - t); } } }
export function label(p, n, name, o = {}) { const x = o.x ?? 12, y = o.y ?? 9, c = o.c ?? BONE, x2 = x + voiceW(n, 1) + 6; if (o.halo != null) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a || b) { voice(p, n, x + a, y + b, o.halo, { s: 1, hop: 0, g: 0 }); voice(p, name, x2 + a, y + b, o.halo, { s: 1, hop: 0, g: 0 }); } voice(p, n, x, y, o.nc ?? LIME, { s: 1, hop: 0, g: .8 }); voice(p, name, x2, y, c, { s: 1, hop: 0, g: .55 }); }
// carried weapon + power, bottom right: just the two things, glowing. no frames.
export function carry(p, draw) { draw(p); }

export function rain(p, n, c, o = {}) { const r = rng(o.seed || 3); for (let i = 0; i < n; i++) { const x = r.int(-10, W + 10), y = r.int(-6, o.h || H), l = o.len || 6; if (o.ok && !o.ok(x, y)) continue; for (let k = 0; k < l; k++) p.set(x - k * (o.sl ?? 1), y + k, c, o.g || 0); } }
export function motes(p, n, c, o = {}) { const r = rng(o.seed || 9); for (let i = 0; i < n; i++) { const x = r.int(o.x0 ?? 0, o.x1 ?? W - 1), y = r.int(o.y0 ?? 0, o.y1 ?? H - 1); if (o.ok && !o.ok(x, y)) continue; p.set(x, y, r.pick(Array.isArray(c) ? c : [c]), o.g ?? .5); } }
// tape ribbon: a slack curve that glints
export function tape(p, pts, o = {}) { const q = catmull(pts, 14); if (o.edge != null) p.brush(q, 1.1, o.edge); const c = o.c ?? 0x8d8a80, hi = o.hi ?? 0xf6f3e8; let last = null, acc = 0; for (let i = 1; i < q.length; i++) { const [x0, y0] = q[i - 1], [x1, y1] = q[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let k = 0; k < n; k++) { const x = Math.round(lerp(x0, x1, k / n)), y = Math.round(lerp(y0, y1, k / n)), key = x + ',' + y; if (key === last) continue; last = key; acc++; const gl = (acc % (o.period || 23)) < (o.gl || 4); p.set(x, y, gl ? hi : c, gl ? .8 : .12); if (o.thick && !gl) p.set(x, y + 1, mul(c, .55), 0); } } }
// jittered attribute ramp: list of [paper, ink]
export const ramp = (R, i) => R[clamp(i, 0, R.length - 1)];
export { voice, says, answers, voiceW, BONE, LIME, tiny, hand };
