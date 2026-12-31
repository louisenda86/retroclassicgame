// What is remembered between nights. Works with or without a place to keep it.
const KEY = 'night-drop-1', B = (n = 10) => Array(n).fill(0);
export class Save {
  constructor(store) { this.store = store; this.d = this.fresh(); try { const t = store && store.getItem(KEY); if (t) { const d = JSON.parse(t); if (d && d.v === 1) { const f = this.d; this.d = { ...f, ...d, set: { ...f.set, ...d.set }, stat: { ...f.stat, ...d.stat }, last: { ...f.last, ...d.last } }; } } } catch (e) { } this.dirty = 0; }
  fresh() { return { v: 1, arms: [], faults: [], who: [0], beat: B(), best: B(), got: {}, rooms: {}, ck: {}, last: { k: -1, who: 0, arms: [], fault: -1 }, set: { loud: 2, clean: 0, shake: 1, big: 0, keys: 0, all: 0, light: 0, buzz: 1, pads: {} }, stat: { deaths: 0, faults: 0, time: 0, asked: 0, nights: 0 }, log: [], ghosts: {}, seenIntro: 0, hint: 0, end: 0 }; }
  all() { return !!this.d.set.all; }
  hasArm(i) { return this.all() || this.d.arms.includes(i); } hasFault(i) { return this.all() || this.d.faults.includes(i); } hasWho(i) { return this.all() || this.d.who.includes(i); }
  addArm(i) { if (!this.d.arms.includes(i)) this.d.arms.push(i); this.put(); } addFault(i) { if (!this.d.faults.includes(i)) this.d.faults.push(i); this.put(); } addWho(i) { if (!this.d.who.includes(i)) this.d.who.push(i); this.put(); }
  got(k, t, i) { return !!this.d.got[k + t + i]; } take(k, t, i) { this.d.got[k + t + i] = 1; this.put(); }
  reels(k) { let n = 0; for (const q in this.d.got) if (q.startsWith(k + 'reel')) n++; return n; }
  seen(k) { this._s = this._s || {}; return this._s[k] || (this._s[k] = new Set(this.d.rooms[k] || [])); }
  at(k, id) { this.d.ck[k] = id; this.put(); }
  // three tapes to begin with. every one you finish opens another. the empty one wants all nine.
  open(k) { const n = this.d.beat.slice(0, 9).filter(Boolean).length; return this.all() || (k < 9 ? k < 3 + n : n === 9); }
  note(n) { this.d.stat[n] = (this.d.stat[n] || 0) + 1; this.dirty = 1; }
  answered(q, a) { const L = this.d.log; L.push([q, a]); if (L.length > 14) L.shift(); this.d.stat.asked++; this.dirty = 1; }
  beat(k, G) { this.d.beat[k] = 1; const t = G.time || 0; if (!this.d.best[k] || t < this.d.best[k]) this.d.best[k] = t; delete this.d.ck[k]; this.put(); }
  put() { for (const k in this._s || {}) this.d.rooms[k] = [...this._s[k]]; this.dirty = 0; try { this.store && this.store.setItem(KEY, JSON.stringify(this.d)); } catch (e) { } }
  wipe() { const s = this.d.set; s.all = 0; this.d = this.fresh(); this.d.set = s; this._s = {}; this.put(); }
}
