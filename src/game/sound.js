// Every sound is made here, on this machine, the first time it is needed. There are no sound files.
import { SR, SFX, VARY, render } from '../sound/synth.js'; import { play } from '../sound/band.js'; import { songOf } from '../sound/worker.js';
const LOUD = [0, .42, 1], KEEP = 4, now = () => performance.now();
export class Sound {
  constructor(set, code) { this.set = set || { loud: 2 }; this.ac = null; this.raw = new Map(); this.buf = new Map(); this.songs = new Map(); this.last = new Map(); this.live = []; this.key = null; this.cur = null; this.jobs = []; this.job = null; this.wk = null; this.rate = 1; this.mufT = 0; this.names = Object.keys(SFX); this.ni = 0; this.count = 0; this.code = code; this.dead = 0; }
  // browsers only allow sound after a key or a click
  // a browser lets nobody make a sound before a key, a click or a finger. the buttons of a controller do not count everywhere
  asleep() { return !!(this.set.loud && this.ac && this.ac.state !== 'running' && !this.hid); }
  unlock() {
    if (this.ac) { if (this.ac.state !== 'running' && !this.hid) this.ac.resume?.().catch(() => { }); return; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC || this.dead) return; let ac; try { ac = new AC({ latencyHint: 'interactive' }); } catch { this.dead = 1; return; } this.ac = ac; ac.resume?.().catch(() => { });
    this.out = ac.createGain(); this.out.gain.value = LOUD[this.set.loud ?? 2]; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 8; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .16; this.out.connect(lim); lim.connect(ac.destination);
    this.fxBus = ac.createGain(); this.fxBus.gain.value = .85; this.fxBus.connect(this.out); this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 11000; this.lp.Q.value = .5; this.mus = ac.createGain(); this.mus.gain.value = .8; this.lp.connect(this.mus); this.mus.connect(this.out);
    if (this.code) try { const u = URL.createObjectURL(new Blob([this.code], { type: 'text/javascript' })), w = new Worker(u); w.onmessage = e => { const m = e.data; if (m.t === 'sfx') { if (!this.raw.has(m.n)) this.raw.set(m.n, m.a); } else if (m.t === 'song') { this.asked?.delete(m.key); this.keep(m.key, m); } }; w.onerror = e => { e.preventDefault?.(); this.wk = null; for (const k of this.asked || []) this.jobs.push(k); this.asked = null; }; this.wk = w; this.asked = new Set(); w.postMessage({ t: 'sfx' }); } catch { this.wk = null; }
    if (this.key != null) this.need(this.key);
  }
  loud(n) { this.set.loud = n; if (this.ac) this.out.gain.setTargetAtTime(LOUD[n], this.ac.currentTime, .05); }
  hide(on) { this.hid = on; if (!this.ac) return; if (on) this.ac.suspend?.().catch(() => { }); else this.ac.resume?.().catch(() => { }); }
  // ---- effects
  bufOf(n) { let b = this.buf.get(n); if (b) return b; let a = this.raw.get(n); if (!a) { if (!SFX[n]) return null; a = render(SFX[n]); this.raw.set(n, a); } b = this.ac.createBuffer(1, a.length, SR); b.copyToChannel(a, 0); this.buf.set(n, b); return b; }
  sfx(n, v = 1, r = 1) {
    this.count++; const ac = this.ac; if (!ac || ac.state !== 'running' || !this.set.loud) return; const t = now(), l = this.last.get(n) || 0; if (t - l < 34) return; this.last.set(n, t); const b = this.bufOf(n); if (!b) return;
    if (this.live.length >= 18) { const o = this.live.shift(); try { o.stop(); } catch { } } const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = r * (VARY.has(n) ? .955 + Math.random() * .09 : 1) * (this.slow || 1); const g = ac.createGain(); g.gain.value = Math.min(1.2, v); s.connect(g); g.connect(this.fxBus); s.onended = () => { const i = this.live.indexOf(s); if (i >= 0) this.live.splice(i, 1); g.disconnect(); }; this.live.push(s); s.start();
  }
  // ---- music
  keep(key, r) { if (!this.ac) return; const b = this.ac.createBuffer(2, r.N, SR); b.copyToChannel(r.L.subarray(0, r.N), 0); b.copyToChannel(r.R.subarray(0, r.N), 1); this.songs.set(key, b); for (const k of [...this.songs.keys()]) { if (this.songs.size <= KEEP) break; if (k !== this.key && k !== '0' && k !== key) this.songs.delete(k); } if (this.key === key && !this.cur) this.begin(key); }
  need(key) { if (!this.ac) return; if (this.songs.has(key)) { if (this.key === key && !this.cur) this.begin(key); return; } if (this.wk) { if (!this.asked.has(key)) { this.asked.add(key); this.wk.postMessage({ t: 'song', key }); } } else if (!this.jobs.includes(key) && this.job?.key !== key) this.jobs.unshift(key); }
  begin(key, rev) { const ac = this.ac, t = ac.currentTime, b = rev || this.songs.get(key), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.connect(g); g.connect(this.lp); const R = Math.max(.0001, this.rate); s.playbackRate.setValueAtTime(.35 * R, t); s.playbackRate.linearRampToValueAtTime(R, t + .55); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .5); s.start(t); this.cur = { key, s, g }; }
  end(d = .6) { const c = this.cur; if (!c) return; this.cur = null; const t = this.ac.currentTime; for (const p of [c.s.playbackRate, c.g.gain]) { const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); } c.s.playbackRate.linearRampToValueAtTime(.02, t + d); c.g.gain.setValueAtTime(c.g.gain.value, t + d * .6); c.g.gain.linearRampToValueAtTime(0, t + d); c.s.stop(t + d + .05); }
  tune(key) { if (key === this.key && (this.cur || !this.ac)) return; this.key = key; this.rate = 1; if (!this.ac) return; this.end(.5); this.need(key); }
  song(n) { this.tune(String(n)); }
  ahead(n) { this.need(String(n)); }
  room(G, R) { const k = G.k + 1; if (R.boss && !G.won) this.tune('b' + k); else { this.tune(String(k)); if (this.near !== k && Object.values(R.q.l).some(id => G.map.R.get(id).ch === '!')) { this.near = k; this.need('b' + k); } } }
  tape(r) { this.slow = r > 0 && r < 1 ? .72 : 1; this.rate = r > 0 ? r : 0; const c = this.cur; if (!c) return; const t = this.ac.currentTime, p = c.s.playbackRate; const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(Math.max(0, this.rate), t + .22); const g = c.g.gain, w = g.value; g.cancelScheduledValues(t); g.setValueAtTime(w, t); g.linearRampToValueAtTime(r > 0 ? 1 : 0, t + .24); }
  stopTape() { this.end(.7); this.key = null; }
  // the menu song, played backwards
  backwards() { if (!this.ac) return; const f = this.songs.get('0'); if (!f) { this.need('0'); return; } this.end(.5); const b = this.ac.createBuffer(2, f.length, SR); for (let c = 0; c < 2; c++) { const a = f.getChannelData(c), o = b.getChannelData(c); for (let i = 0, n = f.length; i < n; i++) o[i] = a[n - 1 - i]; } this.key = 'rev'; this.begin('rev', b); }
  // once a picture. m: how much blanket is over the speaker
  tick(m = 0) {
    const ac = this.ac; if (!ac) return; if (Math.abs(m - this.mufT) > .02) { this.mufT = m; this.lp.frequency.setTargetAtTime(11000 * Math.pow(.05, m), ac.currentTime, .09); this.mus.gain.setTargetAtTime(.8 * (1 - m * .3), ac.currentTime, .1); }
    if (this.wk) return; // no back room: a few milliseconds of band practice between pictures
    const t0 = now(); if (this.ni < this.names.length && !this.jobs.length && !this.job) { const n = this.names[this.ni++]; if (!this.raw.has(n)) this.raw.set(n, render(SFX[n])); return; } if (!this.job && this.jobs.length) { const key = this.jobs.shift(); this.job = { key, it: play(songOf(key)) }; } while (this.job && now() - t0 < 4) { const r = this.job.it.next(); if (r.done) { const k = this.job.key; this.job = null; this.keep(k, r.value); } }
  }
}
