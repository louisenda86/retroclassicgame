// Every controller there is, seen as the same pair of hands.
//   standard   the browser already knows it (PS5, PS4, Xbox, Switch Pro, most things sold since 2015)
//   known      it does not, but the community list does: a thousand older and stranger ones
//   guess      nobody has heard of it. the usual wiring is tried, and the game offers to be taught
//   taught     you showed it which button is which. that always wins
import { LIST } from './padlist.js';
// where a button sits, whatever is printed on it: s e w n are the four on the right, by compass
const STD = { s: 0, e: 1, w: 2, n: 3, lb: 4, rb: 5, lt: 6, rt: 7, sel: 8, sta: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15, home: 16, pad: 17 };
const ROW = ['s', 'e', 'w', 'n', 'lb', 'rb', 'lt', 'rt', 'sel', 'sta', 'lx', 'ly', 'rx', 'ry', 'up', 'down', 'left', 'right'];
// both thumbs on the sticks? then the triggers jump and hit
export const PLAY = { z: ['s', 'lt'], x: ['w', 'rt'], c: ['n', 'rb'], v: ['e', 'lb'], m: ['sel', 'pad'], esc: ['sta'] }, MENU = { z: ['s'], x: ['e'], c: ['w'], m: ['n', 'sel', 'pad'], ok: ['sta'], h: ['lb'] };
const TPLAY = { z: ['t.z'], x: ['t.x'], c: ['t.c'], v: ['t.v'], m: ['t.m'], esc: ['t.esc'] }, TMENU = { z: ['t.z'], x: ['t.x'], c: ['t.c'], h: ['t.v'], m: ['t.m'], ok: ['t.esc'] };
const PRINT = {
  sony: { s: '✕', e: '○', w: '□', n: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', sel: 'CREATE', sta: 'OPTIONS', pad: 'THE TOUCH PAD', l3: 'L3', r3: 'R3', home: 'PS' },
  xbox: { s: 'A', e: 'B', w: 'X', n: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', sel: 'VIEW', sta: 'MENU', l3: 'LEFT STICK', r3: 'RIGHT STICK', home: 'XBOX' },
  nintendo: { s: 'B', e: 'A', w: 'Y', n: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', sel: 'MINUS', sta: 'PLUS', l3: 'LEFT STICK', r3: 'RIGHT STICK', home: 'HOME' },
  other: { s: 'A', e: 'B', w: 'X', n: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', sel: 'SELECT', sta: 'START', l3: 'LEFT STICK', r3: 'RIGHT STICK', home: 'HOME' } };

export const system = () => { const n = typeof navigator === 'undefined' ? {} : navigator, t = ((n.userAgentData && n.userAgentData.platform) || n.platform || '') + ' ' + (n.userAgent || ''); return /win/i.test(t) && !/darwin/i.test(t) ? 'w' : /mac|iphone|ipad/i.test(t) ? 'm' : 'l'; };
// "Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)" and "054c-0ce6-Wireless Controller" are the same thing
export function ident(id = '') { const q = /vendor:\s*([0-9a-f]{4}).*?product:\s*([0-9a-f]{4})/i.exec(id) || /^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i.exec(id); return q ? [q[1].toLowerCase().padStart(4, '0'), q[2].toLowerCase().padStart(4, '0')] : ['', '']; }
export function kindOf(id = '') { const [v] = ident(id), t = id.toLowerCase(); if (v === '045e' || /xbox|x-box|xinput|microsoft/.test(t)) return 'xbox'; if (v === '054c' || /dualsense|dualshock|playstation|\bps[2-5]\b|sony/.test(t)) return 'sony'; if (v === '057e' || /nintendo|joy-?con|switch|^pro controller/.test(t)) return 'nintendo'; return /^wireless controller/.test(t) ? 'sony' : 'other'; }
export function called(id = '') { const [, p] = ident(id), t = id.toLowerCase(), k = kindOf(id); if (k === 'sony') return p === '0ce6' || p === '0df2' || /dualsense|ps5/.test(t) ? 'PS5 CONTROLLER' : /05c4|09cc|0ba0/.test(p) || /dualshock 4|ps4/.test(t) || !p && /^wireless controller/.test(t) ? 'PS4 CONTROLLER' : p === '0268' ? 'PS3 CONTROLLER' : 'PLAYSTATION CONTROLLER'; return k === 'xbox' ? 'XBOX CONTROLLER' : k === 'nintendo' ? 'SWITCH CONTROLLER' : 'CONTROLLER'; }

// is it on the list? the same maker and model on this system first, on the others after that
export function look(v, p, sys = 'w') { if (!v) return null; const at = ['w', 'm', 'l'], order = [sys, ...at.filter(q => q !== sys)], hit = {}; for (const line of LIST.split('\n')) { const c = line.split('|'); for (let i = 0; i < 3; i++) { if (hit[at[i]] || !c[i + 1]) continue; for (const g of c[i + 1].split(' ')) if (g.startsWith(v)) { for (let j = 4; j < g.length; j += 4) if (g.substr(j, 4) === p) hit[at[i]] = c[0]; } } if (hit[sys]) break; } for (const s of order) if (hit[s]) { const r = hit[s].split(','), o = {}; ROW.forEach((k, i) => { if (r[i]) o[k] = r[i]; }); return o; } return null; }
// nobody knows it. these are the three ways most of them are wired
const usual = (nb, sys) => { const r = (nb >= 15 ? '0,1,3,4,6,7,8,9,10,11' : nb >= 12 ? '1,2,0,3,4,5,6,7,8,9' : sys === 'l' || nb < 10 ? '0,1,2,3,4,5,,,6,7' : '1,2,0,3,4,5,,,8,9').split(','), o = {}; r.forEach((v, i) => { if (v) o[ROW[i]] = v; }); return o; };

export class Pad {
  constructor(g, sys, taught) { this.i = g.index; this.id = g.id || ''; this.sys = sys; this.kind = kindOf(this.id); this.name = called(this.id); [this.v, this.p] = ident(this.id); this.std = g.mapping === 'standard'; this.nb = g.buttons.length; this.na = g.axes.length; this.live = new Set([0, 1]); this.hat = -1; this.calm = {}; this.mute = new Set(); this.was = new Set(); this.free = new Set(); this.pos = new Set(); this.d = {}; this.p1 = {}; this.sx = this.sy = this.ax = this.ay = this.lx = this.ly = this.rx = this.ry = 0; this.taught = null; const l = this.std ? null : look(this.v, this.p, sys); this.how = this.std ? 'standard' : l ? 'known' : 'guess'; this.src = this.std ? null : l || usual(this.nb, sys); if (taught) this.learn(taught); }
  learn(t) { this.taught = t; if (t) this.how = 'taught'; }
  // ---- raw things
  watch(g) { for (let i = 0; i < g.axes.length; i++) { const v = g.axes[i]; if (v) this.live.add(i); if (Math.abs(v) < .4) this.calm[i] = 1; if (this.hat < 0 && i > 1 && Math.abs(v) > 1.02) this.hat = i; } if (this.hat < 0 && !this.std && this.sys !== 'l' && g.axes.length === 10) this.hat = 9; }
  // windows and macs number a stick by what it is called, the list numbers it by how many came before it
  axis(n) { if (this.sys === 'l') return n; let k = 0; for (let i = 0; i < 24; i++) { if (i === this.hat || !this.live.has(i)) continue; if (k++ === n) return i; } return n; }
  val(g, s) { if (s == null || s === '') return 0; if (/^\d/.test(s)) { const b = g.buttons[+s]; return b && (b.pressed || b.value > .5) ? 1 : 0; } if (s[0] === 'h') { return this.hatOn(g, +s.slice(2), s[1]) ? 1 : 0; } if (s[0] === 'q') { const v = g.axes[+s.slice(2)] || 0; return (s[1] === '+' ? v : -v) > .5 ? 1 : 0; } const q = /^([+-]?)([A-Z])(~?)$/.exec(s); if (!q) return 0; let v = g.axes[this.axis(q[2].charCodeAt(0) - 65)] || 0; if (q[3]) v = -v; return q[1] === '-' ? v < -.4 ? 1 : 0 : v > (q[1] ? .4 : .2) ? 1 : 0; }
  num(g, s) { const q = /^([+-]?)([A-Z])(~?)$/.exec(s || ''); if (!q) return 0; const i = this.axis(q[2].charCodeAt(0) - 65); return this.calm[i] ? (g.axes[i] || 0) * (q[3] ? -1 : 1) : 0; }
  hatOn(g, i, d) { const v = g.axes[i]; if (v == null || v === 0 || Math.abs(v) > 1.01) return false; return d === 'u' ? v < -.7 || v > .95 : d === 'r' ? v >= -.75 && v < -.1 : d === 'd' ? v >= -.2 && v < .45 : v >= .4; }
  // is the thing at this place on the pad down?
  down(g, k) { if (this.std) { const b = g.buttons[STD[k]]; return !!b && (b.pressed || b.value > .5); } return !!this.val(g, this.src[k]); }
  cross(g) { if (this.std) return { up: this.down(g, 'up'), down: this.down(g, 'down'), left: this.down(g, 'left'), right: this.down(g, 'right') }; const o = {}, s = this.src; for (const d of ['up', 'down', 'left', 'right']) o[d] = !!this.val(g, s[d]); if (this.hat >= 0) for (const [d, c] of [['up', 'u'], ['down', 'd'], ['left', 'l'], ['right', 'r']]) o[d] = o[d] || this.hatOn(g, this.hat, c); else if (this.sys === 'l' && g.axes.length >= 6 && this.how !== 'standard') { const n = g.axes.length, x = g.axes[n - 2], y = g.axes[n - 1]; if (Math.abs(x) % 1 === 0 && Math.abs(y) % 1 === 0) { o.left = o.left || x < 0; o.right = o.right || x > 0; o.up = o.up || y < 0; o.down = o.down || y > 0; } } else if (g.buttons.length >= 16 && !Object.values(s).some(v => +v > 11 && +v < 16)) for (const [d, i] of [['up', 12], ['down', 13], ['left', 14], ['right', 15]]) o[d] = o[d] || !!(g.buttons[i] && g.buttons[i].pressed); return o; }
  // ---- once a step: which places are down, and where the sticks are
  read(g, side) {
    this.watch(g); const K = new Set(), T = this.taught, S = this.pos = new Set();
    // a trigger that says it is down before anybody touched it is not to be believed until it has been up once
    const put = (k, v, sure) => { if (!v) this.free.add(k); else if (sure || this.free.has(k)) K.add(k); };
    for (const k of ['s', 'e', 'w', 'n', 'lb', 'rb', 'lt', 'rt', 'sel', 'sta', 'pad', 'l3', 'r3', 'home']) { const v = this.down(g, k); if (v) S.add(k); put(k, v, this.std ? k !== 'lt' && k !== 'rt' : /^\d/.test(this.src[k] || '')); }
    if (T) for (const a of ['z', 'x', 'c', 'v', 'm', 'esc']) put('t.' + a, this.val(g, T[a]), /^\d/.test(T[a] || ''));
    let x = this.std ? g.axes[0] || 0 : this.num(g, this.src.lx || 'A'), y = this.std ? g.axes[1] || 0 : this.num(g, this.src.ly || 'B'); this.lx = clip(x); this.ly = clip(y); const c = this.cross(g); for (const d in c) if (c[d]) S.add(d);
    if (T && T.left) { const l = this.val(g, T.left), r = this.val(g, T.right), u = this.val(g, T.up), d = this.val(g, T.down); if (l || r || u || d) { x = r - l; y = d - u; } }
    if (Math.abs(x) < .34) x = 0; if (Math.abs(y) < .4) y = 0; if (side) { if (Math.abs(y) < Math.abs(x) * .75) y = 0; else if (Math.abs(x) < Math.abs(y) * .45) x = 0; } if (c.left) x = -1; if (c.right) x = 1; if (c.up) y = -1; if (c.down) y = 1; this.sx = clip(x); this.sy = clip(y); if (x < -.5) K.add('left'); if (x > .5) K.add('right'); if (y < -.5) K.add('up'); if (y > .5) K.add('down');
    const ax = this.std ? g.axes[2] || 0 : this.num(g, this.src.rx), ay = this.std ? g.axes[3] || 0 : this.num(g, this.src.ry), l = Math.hypot(ax, ay); this.rx = clip(ax); this.ry = clip(ay); this.ax = l > .38 ? ax / l : 0; this.ay = l > .38 ? ay / l : 0; return K;
  }
  // in the game's own words: d is what is held, p is what has just gone down
  step(g, menu, swap, side) {
    this.g = g; const K = this.read(g, side), M = this.mute, d = this.d = {}, p = this.p1 = {}; if (swap) { M.clear(); for (const k of K) M.add(k); } for (const k of M) if (!K.has(k)) M.delete(k); else K.delete(k);
    const map = this.taught ? menu ? TMENU : TPLAY : menu ? MENU : PLAY; for (const a in map) for (const k of map[a]) if (K.has(k)) { d[a] = true; if (!this.was.has(k)) p[a] = 1; } for (const a of ['left', 'right', 'up', 'down']) if (K.has(a)) { d[a] = true; if (!this.was.has(a)) p[a] = 1; } let any = false; for (const k of K) if (!this.was.has(k)) any = true; this.was = K; return any;
  }
  // ---- what is printed on it
  label(k) { if (!this.std && this.how !== 'standard' && this.kind === 'other' && this.v !== '046d') { const s = this.src[k]; if (/^\d+$/.test(s || '')) return 'BUTTON ' + (+s + 1); return s ? 'THE TRIGGER' : PRINT.other[k]; } if (k === 'sel' && this.kind === 'sony') { if (/05c4|09cc|0ba0/.test(this.p)) return 'SHARE'; if (this.p === '0268') return 'SELECT'; } return PRINT[this.kind][k] || k.toUpperCase(); }
  word(s) { if (!s) return ''; if (/^\d+$/.test(s)) { if (this.std) for (const k in STD) if (STD[k] === +s) return this.label(k); return 'BUTTON ' + (+s + 1); } return s[0] === 'h' ? 'THE CROSS' : 'THE TRIGGER'; }
  names() { const T = this.taught; if (T) return { z: this.word(T.z), x: this.word(T.x), c: this.word(T.c), v: this.word(T.v), m: this.word(T.m), esc: this.word(T.esc) }; const n = k => this.label(k); return { z: n('s'), x: n('w'), c: n('n'), v: n('e'), m: this.kind === 'sony' && this.std && this.nb > 17 ? n('pad') : n('sel'), esc: n('sta') }; }
  menu() { const T = this.taught; if (T) return { Z: this.word(T.z), X: this.word(T.x), C: this.word(T.c), M: this.word(T.m), H: this.word(T.v) }; const n = k => this.label(k); return { Z: n('s'), X: n('e'), C: n('w'), M: n('n'), H: n('lb') }; }
  // ---- being taught: anything that has just gone down, or been pushed
  first(g, old) { for (let i = 0; i < g.buttons.length; i++) { const b = g.buttons[i], p = b && (b.pressed || b.value > .6); if (p && !old.b[i]) return String(i); } for (let i = 0; i < g.axes.length; i++) { const v = g.axes[i], r = old.a[i] || 0; if (i === this.hat) { for (const d of 'udlr') if (this.hatOn(g, i, d) && !(r && Math.abs(r) <= 1.01)) return 'h' + d + i; continue; } if (Math.abs(v) <= 1.01 && Math.abs(v - r) > .7 && Math.abs(v) > .7) return 'q' + (v > 0 ? '+' : '-') + i; } return null; }
  still(g) { return { b: g.buttons.map(b => !!(b && (b.pressed || b.value > .6))), a: [...g.axes] }; }
}
const clip = v => v < -1 ? -1 : v > 1 ? 1 : v;
// the other half of a direction
export const other = s => s ? s[0] === 'h' ? 'h' + { u: 'd', d: 'u', l: 'r', r: 'l' }[s[1]] + s.slice(2) : s[0] === 'q' ? 'q' + (s[1] === '+' ? '-' : '+') + s.slice(2) : null : null;

// all of them at once. whoever pressed something last is the one that plays
export class Pads {
  constructor(set) { this.set = set; this.sys = system(); this.all = new Map(); this.cur = null; this.g = null; this.lost = null; this.found = null; this.end = 0; this.str = 0; }
  key(id) { return id.slice(0, 90); }
  raw() { try { return navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected !== false) : []; } catch (e) { return []; } }
  // returns the active one, or null when there is none
  poll(menu, swap) {
    const list = this.raw(), here = new Set(); let next = null;
    for (const g of list) { here.add(g.index); let p = this.all.get(g.index); if (!p || p.id !== (g.id || '')) { p = new Pad(g, this.sys, (this.set.pads || {})[this.key(g.id || '')]); this.all.set(g.index, p); } if (p.step(g, menu, swap, this.side)) next = p; }
    for (const [i, p] of this.all) if (!here.has(i)) { this.all.delete(i); if (this.cur === p) { this.cur = null; this.lost = p; } }
    if (next) { this.cur = next; if (!next.met) { next.met = 1; this.found = next; } } this.g = this.cur ? this.cur.g : null; return this.cur;
  }
  teach(p, t) { const s = this.set; s.pads = s.pads || {}; s.pads[this.key(p.id)] = t; p.learn(t); }
  forget(p) { if (this.set.pads) delete this.set.pads[this.key(p.id)]; p.taught = null; p.how = p.std ? 'standard' : look(p.v, p.p, p.sys) ? 'known' : 'guess'; }
  canBuzz() { const g = this.g; return !!(g && (g.vibrationActuator && g.vibrationActuator.playEffect || g.hapticActuators && g.hapticActuators[0])); }
  // a knock in the hands. a small one never cuts a big one short
  buzz(strong, weak, ms) { const g = this.g; if (!g || this.set.buzz === 0) return; const t = performance.now(), s = Math.max(strong, weak * .6); if (t < this.end && s < this.str) return; this.end = t + ms; this.str = s; try { const a = g.vibrationActuator; if (a && a.playEffect) { const r = a.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }); r && r.catch && r.catch(() => { }); } else if (g.hapticActuators && g.hapticActuators[0]) { const r = g.hapticActuators[0].pulse(Math.min(1, s), ms); r && r.catch && r.catch(() => { }); } } catch (e) { } }
}
