// You. Two cameras, ten bodies, one ribbon. The ribbon is how much of you is left.
import { W, H, CW, CH, clamp, hash, mix } from '../px.js'; import { CAST, NAMES } from '../cast.js'; import { art, bake, trim, NO, rnd } from './frame.js'; import { WALL, ONE, HURT, WATER, PIT, LOW, AIR } from './rooms.js';
export const KIND = [
  { n: 'SPOOL', spd: 1.65, j: 4.15, hp: 5 }, { n: 'YAGI', spd: 1.82, j: 4.3, hp: 4 }, { n: 'DAMP', spd: 1.45, j: 4.0, hp: 5 }, { n: 'TEMP', spd: 1.55, j: 4.0, hp: 5 }, { n: 'SOUVENIR', spd: 1.7, j: 4.05, hp: 5 },
  { n: 'LOST', spd: 1.58, j: 4.1, hp: 6 }, { n: 'BUCKET', spd: 1.36, j: 3.95, hp: 6 }, { n: 'PILOT', spd: 1.7, j: 4.15, hp: 6 }, { n: 'VIEWER', spd: 1.5, j: 4.05, hp: 5 }, { n: 'SNOW', spd: 1.66, j: 4.1, hp: 4 }];
const LEGS = { YAGI: 17, DAMP: 13, TEMP: 17, SOUVENIR: 14, LOST: 14, BUCKET: 15, PILOT: 18, VIEWER: 18, SNOW: 14 }, FACE = { SOUVENIR: 1 }; // drawn facing left
const cache = {};
export function body(name) { // idle, walk a, walk b, jump, look away (from above, going up)
  if (cache[name]) return cache[name]; const c = CAST[name], pal = c.pal || ((ch) => ch === 'K' ? 0x050506 : 0x9a9da0), mk = (rows, extra) => art(rows, pal, { g: .5, line: 0x050608, ...extra });
  if (name === 'SPOOL') { const back = ['.WWWWWWWWWWW.', 'WWWWWWWWWWWWW', 'WWwwwwwwwwwWW', 'WwwwwwwwwwwwW', 'WwwWWwwwWWwwW', 'WwwwwwwwwwwwW', 'WWwwwwwwwwwWW', 'WWWWWWWWWWWWW', '.wwwwwwwwwww.', '...WW...WW...', '...WW...WW...'], runB = c.run.map((s, i) => i < 9 ? s : ['...WW...WW...', '....WW.WW....'][i - 9]); return cache[name] = [mk(c.a), mk(c.run), mk(runB), mk(c.jump), mk(back)]; }
  const a = c.a, w = Math.max(...a.map(r => r.length)), k = LEGS[name], P = s => s.padEnd(w, '.'), sh = (s, d) => d > 0 ? ('.' + P(s)).slice(0, w) : (P(s) + '.').slice(1), legs = d => a.map((s, i) => { if (i < k) return P(s); const m = w >> 1, q = P(s); return i % 2 === 0 || i === a.length - 1 ? sh(q.slice(0, m), d).slice(0, m) .padEnd(m, '.') + sh(q.slice(m), -d).padEnd(w - m, '.').slice(0, w - m) : q; });
  const up = legs(1), dn = legs(-1), jump = a.map(P); jump.splice(k, 1); jump.unshift('.'.repeat(w)); const back = a.map((s, i) => i < k ? P(s).replace(/[K]/g, () => ({ YAGI: 't', DAMP: 'p', TEMP: 'b', SOUVENIR: 'Y', LOST: 'h', BUCKET: 'r', PILOT: 'r', VIEWER: 't', SNOW: 'N' }[name])) : P(s));
  return cache[name] = [mk(a.map(P)), mk(up), mk(dn), mk(jump), mk(back)];
}
// the candle burns down
export function stub(n) { const key = 'PILOT' + n; if (cache[key]) return cache[key]; const a = CAST.PILOT.a, cut = clamp(n, 0, 5), rows = [...a.slice(0, 14), ...a.slice(14 + cut)]; const w = 13, mk = r => art(r, CAST.PILOT.pal, { g: .8, line: 0x050608 }); const b = rows.map((s, i) => i >= rows.length - 2 ? (s.padEnd(w, '.') + '.').slice(1) : s), d = rows.map((s, i) => i >= rows.length - 2 ? ('.' + s.padEnd(w, '.')).slice(0, w) : s); return cache[key] = [mk(rows), mk(b), mk(d), mk(rows), mk(rows)]; }

export class Hero {
  constructor(G, kind, arms, fault) { this.G = G; this.kind = kind; const K = this.K = KIND[kind]; this.max = K.hp + G.reels; this.life = this.max; this.arms = arms.slice(0, kind === 3 ? 3 : 1); this.ai = 0; this.fault = fault; this.ch = 1; this.x = 60; this.y = 100; this.w = 8; this.h = 11; this.side = G.L.view === 'side'; this.rb = new Float32Array(4 * 80); this.nr = 0; this.undo = kind === 0 ? 1 : 0; this.reset(); this.log = new Float32Array(240 * 4); this.lp = 0; this.ln = 0; }
  reset() { this.vx = this.vy = 0; this.z = this.vz = 0; this.dir = 1; this.fx = 1; this.fy = 0; this.gr = false; this.coy = 0; this.buf = 0; this.jumps = 0; this.inv = 0; this.hurtT = 0; this.act = null; this.cd = 0; this.t = 0; this.step2 = 0; this.stick = ''; this.on = null; this.dropT = 0; this.lock = 0; this.hid = false; this.sx = this.x; this.sy = this.y; this.wet = false; this.air = 0; this.sq = 0; this.back = 0; this.face = 0; this.gone = 0; }
  get arm() { return this.arms[this.ai] ?? -1; }
  get mx() { return this.x; } get my() { return this.y - (this.side ? 6 : 5) - this.z; }
  setSide(s) { if (this.side === s) return; this.side = s; this.h = s ? 11 : 7; this.z = 0; this.vz = 0; this.vy = s ? 0 : this.vy; }
  // ---- one tick ---------------------------------------------------------------------------------------------------
  step(I) {
    const G = this.G; this.t++; if (this.inv > 0) this.inv--; if (this.cd > 0) this.cd--; if (this.hurtT > 0) this.hurtT--; if (this.lock > 0) this.lock--; if (this.dropT > 0) this.dropT--; if (this.sq > 0) this.sq--; this.h = this.side ? 11 : 7;
    let ix = this.lock || this.hurtT > 8 ? 0 : I.x, iy = this.lock || this.hurtT > 8 ? 0 : I.y; if (I.p.z && !this.lock) this.buf = 8; else if (this.buf > 0) this.buf--;
    this.ix = ix; this.iy = iy; this.side ? this.sideStep(I, ix, iy) : this.topStep(I, ix, iy);
    // BUCKET: sit still and hold down
    this.hid = false; if (this.kind === 6 && !this.act && (this.side ? this.gr && iy > 0 && !ix : I.d.v)) { this.hid = true; this.vx *= .5; if (!this.side) this.vy *= .5; }
    // TEMP: next box
    if (I.p.v && this.arms.length > 1) { this.ai = (this.ai + 1) % this.arms.length; G.A.sfx('swap'); G.hud = 120; }
    const q = this.lp * 4; this.log[q] = this.x; this.log[q + 1] = this.y; this.log[q + 2] = this.life; this.log[q + 3] = this.dir; this.lp = (this.lp + 1) % 240; if (this.ln < 240) this.ln++;
    this.ribbon();
  }
  sideStep(I, ix, iy) {
    const G = this.G, R = G.room, K = this.K, mid = R.at(this.x >> 3, (this.y - 6) >> 3), wet = this.wet = mid === WATER, swim = this.kind === 6; const spd = K.spd * (wet ? swim ? 1.35 : .72 : 1);
    if (ix && !(this.act && (this.act.hold || this.act.aimed)) && !(I.aim && (this.open || this.beam))) { this.dir = ix > 0 ? 1 : -1; this.fx = this.dir; this.fy = 0; }
    const acc = this.gr ? .30 : .22, tx = ix * spd; this.vx += clamp(tx - this.vx, -acc * (ix ? 1 : 1.3), acc * (ix ? 1 : 1.3)); if (this.slip) { this.vx += this.slip; this.slip = 0; }
    // DAMP on the walls
    let st = ''; if (this.kind === 2 && !wet) { const L = this.touch(-1), Rr = this.touch(1), C = this.under(); if (ix < 0 && L) st = 'l'; else if (ix > 0 && Rr) st = 'r'; else if (C && (iy < 0 || this.stick === 'c' && iy <= 0 && I.d.up)) st = 'c'; else if (this.stick && !ix && (L && this.stick === 'l' || Rr && this.stick === 'r') && iy <= 0) st = this.stick; }
    this.stick = st;
    if (st && this.buf <= 0) { this.vy = st === 'c' ? -.2 : iy > 0 ? 1.3 : iy < 0 || (st === 'l' ? ix < 0 : ix > 0) ? -1.15 : 0; this.coy = 6; this.jumps = 0; }
    else if (wet) { this.vy += swim ? (iy * 1.35 - this.vy) * .2 : .055; if (!swim) this.vy = Math.min(this.vy, 1.15); this.coy = 5; if (this.buf > 0) { const top = R.at(this.x >> 3, (this.y - 14) >> 3) !== WATER; this.vy = top ? -K.j * 1.09 : -2.1; this.buf = 0; G.A.sfx('swim'); G.puff(this.x, this.y - 4, 4, 0x9fd8ff, 1); } }
    else { const up = I.d.z && this.vy < 0; this.vy += this.vy < 0 ? (up ? .20 : .44) : .27; let m = 4.7; if (this.glide) m = .75; if (this.vy > m) this.vy = m; }
    if (this.buf > 0 && !wet) { const wall = st === 'l' ? 1 : st === 'r' ? -1 : 0; if (this.on || this.coy > 0) { if (iy > 0 && this.onOne()) { this.dropT = 9; this.gr = false; this.coy = 0; this.y += 1; } else { this.vy = st === 'c' ? 1 : -K.j; if (wall) this.vx = wall * 2.1; this.coy = 0; this.gr = false; this.on = null; this.stick = ''; G.A.sfx('jump'); G.puff(this.x, this.y, 5, 0xc8c2b0, .8); } this.buf = 0; } else if (this.kind === 4 && this.jumps < 1) { this.jumps++; this.vy = -K.j * .92; this.buf = 0; G.A.sfx('jump2'); G.puff(this.x, this.y, 8, 0xf8d832, 1.2); } }
    if (I.p.down && this.gr && this.onOne() && (this.kind !== 6 || this.hatch())) { this.dropT = 9; this.gr = false; this.coy = 0; this.y += 1; this.vy = .6; }
    if (this.on) { this.x += this.on.vx || 0; if (G.solidBox(this.x, this.y - 1, this.w, this.h - 2)) this.x -= this.on.vx || 0; }
    if (G.moveX(this, this.vx)) this.vx = 0; const was = this.gr, vy = this.vy; this.gr = false; this.on = null; const h = G.moveY(this, this.vy); if (h > 0) { this.gr = true; this.coy = 7; this.jumps = 0; if (!was && vy > 2) { this.sq = 6; G.A.sfx('land'); G.puff(this.x, this.y, 4, 0xa09a88, .7); } this.vy = 0; } else if (h < 0) { let ok = 0; if (vy < -1) for (const d of [2, -2, 4, -4, 6, -6]) if (!G.solidBox(this.x + d, this.y + vy, this.w, this.h, this)) { this.x += d; this.y += vy; ok = 1; break; } if (!ok) this.vy = 0; } else if (this.coy > 0) this.coy--;
    this.air = this.gr ? 0 : this.air + 1; if (this.gr && Math.abs(this.vx) > .3) { this.step2 += Math.abs(this.vx); if ((this.step2 / 13 | 0) !== ((this.step2 - Math.abs(this.vx)) / 13 | 0)) G.A.sfx('step', .4); }
    if (this.gr && !this.on && this.air === 0 && R.at(this.x >> 3, (this.y + 2) >> 3) === WALL && !R.shaky) { this.sx = this.x; this.sy = this.y; }
    if (R.at(this.x >> 3, (this.y - 3) >> 3) === HURT) G.harm(1, -this.dir * 1.6, -3.2, 'spike');
  }
  hatch() { const R = this.G.room, e = R.ex.s; return !!e && this.y > (R.floor ?? 23) * 8 - 4 && this.x > e.a * 8 - 2 && this.x < e.b * 8 + 2; }
  onOne() { const R = this.G.room, y = (this.y + 1) >> 3; const a = R.at((this.x - 3) >> 3, y), b = R.at((this.x + 3) >> 3, y); return (a === ONE || b === ONE) && a !== WALL && b !== WALL; }
  touch(d) { const R = this.G.room, x = (this.x + d * (this.w / 2 + 1)) >> 3; return R.at(x, (this.y - 3) >> 3) === WALL || R.at(x, (this.y - 9) >> 3) === WALL; }
  under() { const R = this.G.room, y = (this.y - this.h - 1.5) >> 3; return R.at((this.x - 2) >> 3, y) === WALL || R.at((this.x + 2) >> 3, y) === WALL; }
  topStep(I, ix, iy) {
    const G = this.G, R = G.room, K = this.K, t = this.z > 0 ? AIR : R.at(this.x >> 3, (this.y - 2) >> 3); const wet = this.wet = t === WATER, slow = wet && this.kind !== 6 && this.kind !== 2 ? .55 : 1, n = ix && iy ? .7071 : 1, spd = K.spd * .92 * slow;
    // turning round is something your feet do. pointing behind you while you walk on is not turning round
    if (ix || iy) { const l = Math.hypot(ix, iy), x = ix / l, y = iy / l; if (!this.act && (this.wx || 0) * x + (this.wy || 0) * y < -.2) this.turned = 2; this.wx = x; this.wy = y; }
    if ((ix || iy) && !(this.act && (this.act.hold || this.act.aimed)) && !(I.aim && (this.open || this.beam))) { this.fx = ix; this.fy = iy; const l = Math.hypot(ix, iy); this.fx /= l; this.fy /= l; if (ix) this.dir = ix > 0 ? 1 : -1; this.back = iy < 0 && !ix ? 1 : iy > 0 || ix ? 0 : this.back; }
    this.vx += clamp(ix * spd * n - this.vx, -.30, .30); this.vy += clamp(iy * spd * n - this.vy, -.30, .30); if (this.slip) { this.vx += this.slip; this.slip = 0; }
    if (this.buf > 0 && this.z <= 0) { this.vz = 2.65; this.z = .1; this.buf = 0; G.A.sfx('jump'); G.puff(this.x, this.y, 5, 0xc8c2b0, .8); } else if (this.buf > 0 && this.kind === 4 && this.jumps < 1 && this.z > 2) { this.jumps++; this.vz = 2.3; this.buf = 0; G.A.sfx('jump2'); }
    if (this.z > 0 || this.vz > 0) { this.z += this.vz; this.vz -= this.glide ? .09 : .2; if (this.z <= 0) { this.z = 0; this.vz = 0; this.jumps = 0; this.sq = 5; G.A.sfx('land', .6); } }
    const bx = G.moveX(this, this.vx), by = G.moveY(this, this.vy); // slip round corners instead of catching on them
    if (bx) { if (!iy) for (const s of [-1, 1]) if (!G.solidBox(this.x + Math.sign(this.vx) * 3, this.y + s * 6, this.w, this.h)) { G.moveY(this, s * .8); break; } this.vx = 0; } if (by) { if (!ix) for (const s of [-1, 1]) if (!G.solidBox(this.x + s * 6, this.y + Math.sign(this.vy) * 3, this.w, this.h)) { G.moveX(this, s * .8); break; } this.vy = 0; }
    this.gr = this.z <= 0; if (this.gr && (ix || iy)) { this.step2 += Math.hypot(this.vx, this.vy); if ((this.step2 / 13 | 0) !== ((this.step2 - Math.hypot(this.vx, this.vy)) / 13 | 0)) G.A.sfx('step', .4); }
    if (this.gr) { if (t === PIT && this.kind !== 2) { G.A.sfx('fall'); G.harm(1, 0, 0, 'pit'); this.x = this.sx; this.y = this.sy; this.vx = this.vy = 0; } else if (t === HURT) G.harm(1, -this.fx * 2, -this.fy * 2, 'spike'); else if (t === AIR && !R.shaky) { this.sx = this.x; this.sy = this.y; } }
  }
  // ---- the ribbon: loose tape, simulated --------------------------------------------------------------------------------
  ribbon() {
    const G = this.G, a = this.rb, n = this.nr = clamp(this.life * 6 + 2, 0, 78), hx = this.x - this.dir * 4, hy = this.y - (this.side ? 3 : 4) - this.z; if (!this.rbInit) { for (let i = 0; i < 80; i++) { a[i * 4] = a[i * 4 + 2] = hx - i * this.dir * .5; a[i * 4 + 1] = a[i * 4 + 3] = hy; } this.rbInit = 1; }
    const g = this.side ? (this.wet ? .01 : .10) : 0, dr = this.side ? .93 : .80, R = G.room; for (let i = 1; i < n; i++) { const k = i * 4, x = a[k], y = a[k + 1]; let vx = (x - a[k + 2]) * dr, vy = (y - a[k + 3]) * dr + g; if (vx > 6) vx = 6; if (vx < -6) vx = -6; if (vy > 6) vy = 6; if (vy < -6) vy = -6; a[k + 2] = x; a[k + 3] = y; a[k] = x + vx + (this.side ? Math.sin(this.t * .06 + i * .5) * .02 : 0); a[k + 1] = y + vy; }
    a[0] = hx; a[1] = hy; for (let it = 0; it < 3; it++) for (let i = 1; i < n; i++) { const k = i * 4, j = k - 4, dx = a[k] - a[j], dy = a[k + 1] - a[j + 1], d = Math.sqrt(dx * dx + dy * dy) || .001, L = 2.1; if (d > L) { const q = (d - L) / d * (i === 1 ? 1 : .5); a[k] -= dx * q; a[k + 1] -= dy * q; if (i > 1) { a[j] += dx * q; a[j + 1] += dy * q; } } }
    if (this.side) for (let i = 1; i < n; i++) { const k = i * 4, cx = a[k] >> 3, cy = a[k + 1] >> 3; if (cx < 0 || cx >= CW || cy < 0 || cy >= CH) continue; const v = R.s[cy * CW + cx]; if ((v === WALL || v === ONE) && a[k + 3] <= cy * 8 + 3) { a[k + 1] = cy * 8 - .4; a[k + 2] = a[k] - (a[k] - a[k + 2]) * .4; } }
  }
  drag(dx, dy) { const a = this.rb; for (let i = 0; i < 80; i++) { a[i * 4] += dx; a[i * 4 + 2] += dx; a[i * 4 + 1] += dy; a[i * 4 + 3] += dy; } }
  // ---- picture -------------------------------------------------------------------------------------------------------------
  look() { const n = this.K.n, B = n === 'PILOT' ? stub(this.K.hp - this.life) : body(n); if (this.side) { if (!this.gr && !this.stick) return B[3]; return Math.abs(this.vx) > .35 || this.stick && Math.abs(this.vy) > .2 ? B[1 + ((this.step2 / 7 | 0) & 1)] : B[0]; } if (this.z > 0) return B[this.back ? 4 : 3]; if (this.back) return B[4]; return Math.hypot(this.vx, this.vy) > .35 ? B[1 + ((this.step2 / 7 | 0) & 1)] : B[0]; }
  draw(F) {
    const G = this.G, n = this.nr, a = this.rb; const c0 = this.G.L.ribbon || 0xa9a698, hi = 0xf6f3e8, rf = G.L.ribAt; let q = 0;
    if (!G.hideHero) for (let i = 1; i < n; i++) { const k = i * 4, x0 = a[k - 4], y0 = a[k - 3], x1 = a[k], y1 = a[k + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let s = 0; s < m; s++) { const t = s / m; q++; const gl = ((q + (this.t >> 2)) % 23) < 4; if (rf) { const X = x0 + (x1 - x0) * t + .5, Y = y0 + (y1 - y0) * t + .5, c = rf(G, X, Y); F.dot(X, Y, gl && c ? hi : c, c ? c >> 1 & 0x7f7f7f : 0); continue; } F.dot(x0 + (x1 - x0) * t + .5, y0 + (y1 - y0) * t + .5, gl ? hi : c0, gl ? 0xb0aca0 : 0x2a2924); } }
    if (this.gone) return; const S = this.look(), flip = FACE[this.K.n] ? this.dir > 0 : this.dir < 0; let x = Math.round(this.x), y = Math.round(this.y - this.z); const mode = this.inv > 0 && (this.t >> 2) & 1 ? 2 : this.kind === 9 ? 5 : 0;
    if (!this.side) { F.ell(x, this.y, this.z > 0 ? 4 : 5, 1.6, G.L.shade ?? 0x020304); }
    if (this.stick === 'c') y += 0; if (G.pose && G.pose(F, S, x, y, flip)) return;
    const sq = this.sq > 2 && this.gr ? 1 : 0; F.put(S, x, y + sq, flip, G.heroMode ? G.heroMode : mode, G.heroMode ? G.t : 0);
    if (this.hid) { F.bar(x - 9, y - 1, 18, 1, 0xf6f3e8, 0x505050); }
  }
}
