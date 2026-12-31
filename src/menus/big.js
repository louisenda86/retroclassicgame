// Letters big enough to stand on. Cut from the voice face, then knocked about.
import { hash, noise } from '../px.js'; import { VOICE } from '../voice.js';
// is local pixel (u,v) inside glyph ch drawn at scale s? outer corners are chamfered, inner corners filled.
export function inGlyph(ch, u, v, s, k = 0, nick = .10) {
  const Gm = VOICE[ch], on = (a, b) => b >= 0 && b < Gm.length && a >= 0 && a < Gm[0].length && Gm[b][a] === '#';
  const a = Math.floor(u / s), b = Math.floor(v / s), fx = u / s - a, fy = v / s - b, c = .26; const sx = fx < .5 ? -1 : 1, sy = fy < .5 ? -1 : 1, dx = fx < .5 ? fx : 1 - fx, dy = fy < .5 ? fy : 1 - fy;
  if (on(a, b)) { if (!on(a + sx, b) && !on(a, b + sy) && dx + dy < c) return false; const e = Math.min(on(a - 1, b) ? 9 : fx, on(a + 1, b) ? 9 : 1 - fx, on(a, b - 1) ? 9 : fy, on(a, b + 1) ? 9 : 1 - fy); return !(e < nick * 1.6 && noise(u * .38 + k * 9, v * .38, 21 + k) > .74); }
  return on(a + sx, b) && on(a, b + sy) && on(a + sx, b + sy) && dx + dy < c;
}
// draw one letter centred at cx,cy, turned by ang. paint(x,y,u,v,edge) -> colour | [colour, glow]. edge: 'top' 'bot' 'left' 'right' or ''
export function bigLetter(p, ch, cx, cy, s, ang, paint, o = {}) {
  const Gm = VOICE[ch], w = Gm[0].length * s, h = Gm.length * s, ca = Math.cos(-ang), sa = Math.sin(-ang), R = Math.ceil(Math.hypot(w, h) / 2) + 3, k = o.k || 0;
  const inn = (x, y) => { const dx = x + .5 - cx, dy = y + .5 - cy; return inGlyph(ch, dx * ca - dy * sa + w / 2, dx * sa + dy * ca + h / 2, s, k, o.nick); };
  if (o.line != null) p.shade(cx - R, cy - R, R * 2, R * 2, (x, y) => { x = Math.floor(x); y = Math.floor(y); if (inn(x, y)) return null; const d = o.lw || 2; for (let i = -d; i <= d; i++) for (let j = -d; j <= d; j++) if (i * i + j * j <= d * d + 1 && inn(x + i, y + j)) return [o.line, 0]; return null; });
  p.shade(Math.floor(cx - R), Math.floor(cy - R), R * 2, R * 2, (x, y) => { if (!inn(x, y)) return null; const e = !inn(x, y - 1) ? 'top' : !inn(x, y + 1) ? 'bot' : !inn(x - 1, y) ? 'left' : !inn(x + 1, y) ? 'right' : ''; return paint(x, y, x - cx + w / 2, y - cy + h / 2, e); });
}
export const bigW = (str, s, gap = s) => [...str].reduce((a, c) => a + VOICE[c][0].length * s + gap, -gap);
