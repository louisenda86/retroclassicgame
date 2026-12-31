// What the picture tube should do this frame: lights, beams, signal damage. Plain numbers, so the game also runs without a screen.
import { LOOK } from './look.js';
const p22 = new Float32Array(256); for (let i = 0; i < 256; i++) p22[i] = Math.pow(i / 255, 2.2);
export class View {
  constructor() { this.L = new Float32Array(14 * 4); this.LC = new Float32Array(14 * 4); this.B = new Float32Array(6 * 4); this.BD = new Float32Array(6 * 4); this.BC = new Float32Array(6 * 3); this.T = new Float32Array(3 * 4); this.S = new Float32Array(4); this.SC = new Float32Array(3); this.FC = new Float32Array(3); this.P = {}; this.reset('level'); }
  reset(look, more) { Object.assign(this.P, LOOK[look]); if (more) Object.assign(this.P, more); this.nL = this.nB = this.nT = 0; this.shaft = 0; this.fog = 0; this.fogY = .5; this.roll = 0; this.sx = this.sy = 0; this.key = 0; this.zoom = 1; this.white = 0; this.pinch = 1; this.tear = 0; this.fade = 1; return this; }
  light(x, y, r, c, i = .2, lift = 0) { if (this.nL >= 14 || i <= 0 && lift <= 0) return; const k = this.nL++ * 4; this.L[k] = x; this.L[k + 1] = y; this.L[k + 2] = r; this.L[k + 3] = lift; this.LC[k] = p22[(c >> 16) & 255]; this.LC[k + 1] = p22[(c >> 8) & 255]; this.LC[k + 2] = p22[c & 255]; this.LC[k + 3] = i; }
  beam(x, y, a, w, len, pow, hard, i, c) { if (this.nB >= 6) return; const n = this.nB++, k = n * 4; this.B[k] = x; this.B[k + 1] = y; this.B[k + 2] = a; this.B[k + 3] = w; this.BD[k] = len; this.BD[k + 1] = pow; this.BD[k + 2] = hard; this.BD[k + 3] = i; this.BC[n * 3] = p22[(c >> 16) & 255]; this.BC[n * 3 + 1] = p22[(c >> 8) & 255]; this.BC[n * 3 + 2] = p22[c & 255]; }
  band(y, h, dx, n) { if (this.nT >= 3) return; const k = this.nT++ * 4; this.T[k] = y; this.T[k + 1] = h; this.T[k + 2] = dx; this.T[k + 3] = n; }
  rays(x, y, i, len, c) { this.shaft = i; this.S[0] = x; this.S[1] = y; this.S[2] = len; this.SC[0] = p22[(c >> 16) & 255]; this.SC[1] = p22[(c >> 8) & 255]; this.SC[2] = p22[c & 255]; }
  mist(c, i, y = .5) { this.fog = i; this.fogY = y; this.FC[0] = p22[(c >> 16) & 255]; this.FC[1] = p22[(c >> 8) & 255]; this.FC[2] = p22[c & 255]; }
}
