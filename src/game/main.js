// NIGHT DROP. Everything on the tube is drawn, played and remembered by the page itself.
import { W, H } from '../px.js'; import { Fr } from './frame.js'; import { View } from './view.js'; import { Screen } from './screen.js'; import { Save } from './save.js'; import { Sound } from './sound.js'; import { Play } from './play.js'; import { Menus } from './menus.js'; import { Input } from './input.js'; import { voice, voiceW, BONE } from '../voice.js'; import { Pace } from './pace.js';
const STEP = 1000 / 60, code = typeof WORKER === 'string' ? WORKER : '';
const store = (() => { try { const s = window.localStorage; s.setItem('night-drop-try', '1'); s.removeItem('night-drop-try'); return s; } catch (e) { return null; } })();
export function boot(root, o = {}) {
  const canvas = root.querySelector('canvas'), F = new Fr(), V = new View(), save = new Save(o.store === undefined ? store : o.store), A = o.sound || new Sound(save.d.set, code), scr = new Screen(canvas, F, o.scale || 3, !!o.keep); let G = null, mode = 'menu', T = 0, blip = 0, freeze = 0;
  const inp = new Input(root, canvas, { set: save.d.set, on: () => A.unlock?.() });
  const app = {
    A, V, save, F, hush: !save.d.set.shake, inp, how: () => inp.how(), buzz: (a, b, ms) => inp.buzz(a, b, ms), hello: null,
    settings() { app.hush = !save.d.set.shake; A.loud?.(save.d.set.loud); },
    play(k, o) { G = app.G = new Play(app, k, o); mode = 'play'; blip = 16; inp.special = [3, 6, 8].includes(G.hero.kind); A.song?.(k + 1); },
    pause(g) { if (g.over || g.won) return; A.sfx('pause'); A.tape?.(0); menus.open('pause', { G: g }); mode = 'menu'; }, map(g) { if (g.over || g.won) return; A.sfx('flip', .5); menus.open('map', { k: g.k, G: g }); mode = 'menu'; },
    resume() { mode = 'play'; blip = 8; A.sfx('unpause'); A.tape?.(1); if (G) { G.calm = Math.max(G.calm, 26); A.room?.(G, G.room); } }, quit() { save.put(); if (G && G.L.leave) G.L.leave(G); G = app.G = null; A.tape?.(1); },
    died(g) { save.put(); menus.open('death', { G: g }); mode = 'menu'; }, beaten(g) { save.put(); A.song?.(0); menus.open('result', { G: g }); mode = 'menu'; },
    backIn(g) { menus.cutTo(() => { g.won = 0; g.over = 0; g.boss = null; g.enter(g.ck, null); mode = 'play'; blip = 16; A.song?.(g.k + 1); }, 26, 13); },
  };
  app.state = () => ({ mode, k: G ? G.k : -1, room: G && G.room ? G.room.q.id : null, who: G ? G.hero.kind : 0, arms: G ? [...G.hero.arms] : [], fault: G ? G.hero.fault : -1 }); app.restore = d => { if (d.k >= 0 && d.room != null) { menus.cut = null; app.play(d.k, { who: d.who, arms: d.arms, fault: d.fault, room: d.room }); app.pause(G); } };
  const menus = app.menus = new Menus(app); menus.open('title'); let wake = 20;
  // three of the twenty only work while the key is held down
  const HELD = { 8: [128, 'TO FLOAT AND BLOCK.'], 13: [256, 'TO LET IT FLY.'], 14: [512, 'TO SHINE IT.'] };
  // the first night, it tells you which way is up. once each.
  const coach = g => { const h = g.hero, d = save.d, n = inp.names(), say = (b, s) => { d.hint |= b; g.say(s, 170); save.dirty = 1; }; if (inp.I.p.z) d.hint |= 1; if (inp.I.p.x) d.hint |= 2; if (g.msg || g.titleT || g.slide || g.card || g.t % 20) return; if (!(d.hint & 1) && g.t > 200) return say(1, n.z + ' JUMPS.'); const held = HELD[h.arm]; if (held && !(d.hint & held[0])) return say(held[0], 'HOLD ' + n.x + ' ' + held[1]); if (!(d.hint & 2) && g.foes.some(f => Math.hypot(f.x - h.x, f.y - h.y) < 110)) return say(2, n.x + ' HITS.'); if (!(d.hint & 4) && h.fault >= 0 && g.charge >= 1) return say(4, n.c + ' BREAKS THE PICTURE.'); if (!(d.hint & 8) && g.seen.size > 3 && g.t > 900) return say(8, n.m + ' IS THE MAP.'); if (!(d.hint & 16) && h.kind === 6 && g.t > 300) return say(16, 'HOLD ' + n.v + ' TO HIDE.'); if (!(d.hint & 32) && h.kind === 8 && g.foes.length && g.t > 300) return say(32, n.v + ' PAUSES ONE OF THEM.'); if (!(d.hint & 64) && h.arms.length > 1 && g.t > 500) return say(64, n.v + ' CHANGES HANDS.'); if (!(d.hint & 1024) && inp.dev === 'pad' && d.hint & 2 && g.t > 1500) return say(1024, 'THE RIGHT STICK AIMS.'); };
  const PEN = ['Y.......', 'YY......', 'KYY.....', '.KYY....', '..KYY...', '...KYYW.', '....KWWR', '.....RR.'], pen = () => { const p = inp.ptr; if (inp.dev !== 'mouse' || p.x < 0) return; const x = Math.round(p.x), y = Math.round(p.y); F.halo(PEN, x, y, 0x050709, { eight: 1 }); F.spr(PEN, x, y, { Y: 0xf0b030, K: 0xb87a14, W: 0xc9d0d8, R: 0xd86a7a }, { glow: .3 }); };
  // the cross you aim with, and only when there is a mouse to aim with. it turns green on something you can hit
  const AIM = ['...W...', '...W...', '.......', 'WW...WW', '.......', '...W...', '...W...'], ON = ['.WW.WW.', 'W.....W', 'W.....W', '...W...', 'W.....W', 'W.....W', '.WW.WW.'], cross = () => { if (inp.aimBy !== 'mouse' || inp.dev === 'pad' || inp.rest > 240 || G.card || G.over || G.won) return; const x = Math.round(inp.ptr.x), y = Math.round(inp.ptr.y), hit = G.foes.some(f => !f.dead && !f.friend && G.boxes(f).some(p => Math.abs(p.x - x) < p.w / 2 + 3 && Math.abs(p.y - y) < p.h / 2 + 3)), S = hit ? ON : AIM; F.halo(S, x - 3, y - 3, 0x050709, { eight: 1 }); F.spr(S, x - 3, y - 3, { W: hit ? 0xb8e05c : BONE }, { glow: .8 }); };
  // somebody plugged something in, or pulled it out
  const hands = () => {
    const P = inp.pads; if (app.hello && --app.hello.n <= 0) app.hello = null; if (P.found) { const p = P.found; P.found = null; app.hello = { s: p.name + ' READY', n: 200 }; if (mode === 'play' && G && !G.msg && !G.titleT) G.say(p.name + ' READY.', 120); }
    if (P.lost) { const p = P.lost; P.lost = null; if (inp.dev === 'pad') { inp.dev = 'keys'; app.hello = { s: 'THE ' + p.name + ' IS GONE', n: 260 }; if (mode === 'play' && G && !G.over && !G.won && !G.card) { app.pause(G); if (mode === 'menu') menus.arg.lost = 1; } } }
    // a stranger: show it which button is which, once
    const c = P.cur; if (mode === 'menu' && inp.dev === 'pad' && c && c.how === 'guess' && !c.asked && !menus.cut && menus.name !== 'teach' && menus.name !== 'off') { c.asked = 1; menus.open('teach', { p: c, back: [menus.name, menus.arg] }); return true; } return false;
  };
  // the manual. it borrows the tube while it is open, and starts where you got stuck
  const where = () => { const n = menus.name, a = menus.arg || {}, g = a.G; return n === 'death' ? '!die' : n === 'who' ? 'who' : n === 'arms' ? 'weapons' : n === 'faults' ? 'powers' : n === 'ask' || n === 'teach' ? 'hands' : g ? 'tape-' + (g.k + 1) : n === 'tapes' && menus.sel < 10 ? 'tape-' + (menus.sel + 1) : n === 'map' && a.k >= 0 ? 'tape-' + (a.k + 1) : 'top'; };
  const book = o.Book ? new o.Book({ app, inp, V, save, A, canvas, root, fit: () => fit() }) : null; if (book) app.manual = (ch, still) => { if (mode !== 'menu') return; mode = 'read'; inp.off = 1; inp.clear(); if (menus.name === 'death') menus.cut = null; book.open(ch || where(), () => { mode = 'menu'; inp.off = 0; inp.clear(); inp.swap = 1; last = -1; pace.reset(); }, still); }; app.book = book;
  const step = () => { T++; inp.side = mode === 'play' && !!G && G.view === 'side'; const I = inp.read(mode !== 'play'); if (hands()) return; if (mode === 'read') { book.step(I); return; } if (mode === 'play' && I.p.h) { I.eat(); app.pause(G); app.manual?.(); return; } if (mode === 'play') { if (blip > 0) blip--; if (menus.cut) menus.step({ p: {}, eat() { } }); coach(G); G.step(I); } else { if (wake > 0) wake--; menus.step(I); } };
  // how you said you like it
  const tune = () => { const s = save.d.set, P = V.P; if (s.clean === 1) { P.noise = P.noise * 1.7 + .02; P.jit *= 2.4; P.drop += .012; P.chroma = Math.min(1, P.chroma + .25); P.head = Math.max(P.head, 5); if (T % 700 < 150 && s.shake) V.band(1 - (T % 700) / 150, .035, 14, .55); } else if (s.clean === 2) { P.noise *= .25; P.jit = 0; P.drop = 0; P.head = 0; P.chroma *= .5; P.shift *= .4; P.scan *= .6; P.mask *= .6; P.curve *= .5; } if (s.light) { P.gain *= 1 + s.light * .11; P.black += s.light * .006; P.vig *= 1 - s.light * .12; } if (!s.shake) { V.sx = V.sy = 0; V.tear = Math.min(V.tear, .04); V.roll *= .15; V.white = Math.min(V.white, .55); P.jit *= .3; for (let i = 0; i < V.nT; i++) V.T[i * 4 + 2] *= .3; } };
  let was = ''; const draw = () => {
    if (was !== mode) { was = mode; document.body.classList.toggle('playing', mode === 'play'); }
    if (mode === 'read') { A.tick?.(.8); if (!book.draw(F)) return; tune(); scr.show(V, T / 60); return; }
    V.eyes = null; if (mode === 'play' && G) { G.draw(F); cross(); V.eyes = G.eyes ? [G.eyes[0] + .5, G.eyes[1] - 7] : null; if (blip > 0) { const u = blip / 16; V.tear = Math.max(V.tear, u * .35); V.band(u, .12, 30, u * .8); } if (inp.dev === 'touch') inp.reels(F, T, G.charge >= 1 && G.hero.fault >= 0, G.titleT > 0 || G.bossCard > 0 || G.card || G.over || G.won); if (menus.cut) menus.tear(menus.cut); A.tick?.(Math.min(1, (G.over ? .9 : G.hero.wet && G.view === 'side' ? .45 : 0) + (G.still ? .5 : 0))); }
    else { menus.draw(F); pen(); if (wake > 0) { V.pinch = Math.min(V.pinch, 1 - Math.pow(wake / 20, 2)); V.white = Math.max(V.white, wake / 40); } if (menus.wake) { V.pinch = 1 - menus.wake / 16; menus.wake--; } A.tick?.(menus.name === 'pause' || menus.name === 'map' && menus.arg.G ? .8 : menus.name === 'death' ? .7 : 0); }
    tune(); scr.show(V, T / 60);
  };
  // ---- sixty times a second, whatever the monitor does
  let last = -1, acc = 0, lost = false; const pace = new Pace(), fps = app.fps = { ms: 16.7, scale: scr.scale };
  const fit = () => { const d = Math.min(window.devicePixelRatio || 1, 3), r = canvas.getBoundingClientRect(), s = Math.max(2, Math.min(5, Math.max(r.width, r.height) * d / W)); app.want = Math.abs(s - Math.round(s)) < .04 ? Math.round(s) : s; const q = Math.min(app.want, app.cap || 5); if (Math.abs(q - scr.scale) > .02) scr.resize(q); fps.scale = scr.scale; };
  const loop = now => {
    if (app.stop) return; requestAnimationFrame(loop); if (last < 0) { last = now; return; } let dt = now - last; last = now; if (lost) return; if (pace.tick(dt, scr.scale, app.want)) { app.cap = pace.cap; fit(); } fps.ms = pace.ms; if (dt > 400) dt = STEP;
    for (const n of [1, 2, 3, 4]) if (Math.abs(dt - STEP * n) < 1.7) { dt = STEP * n; break; } acc += dt; let n = 0; while (acc >= STEP - .01 && n < 5) { acc -= STEP; step(); n++; } if (n === 5) acc = 0; if (n) draw(); const t1 = performance.now(); if (t1 - now < 7) { if (mode === 'play') G?.ahead(); else if (mode === 'menu') menus.idle(); }
  };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); canvas.addEventListener('webglcontextrestored', () => { lost = false; scr.scale = 0; fit(); });
  document.addEventListener('visibilitychange', () => { const h = document.hidden; A.hide?.(h); if (h) { save.put(); if (mode === 'play' && G && !G.over && !G.won && !G.card) app.pause(G); inp.clear(); } last = -1; pace.reset(); pace.limit = 0; }); window.addEventListener('pagehide', () => save.put()); setInterval(() => { if (save.dirty) save.put(); }, 5000);
  // clicked somewhere else in the middle of it: it waits
  window.addEventListener('blur', () => setTimeout(() => { if (inp.asleep() && mode === 'play' && G && !G.over && !G.won && !G.card) app.pause(G); }, 150));
  window.addEventListener('resize', fit); fit(); if (book) { const come = () => { const q = /^#manual(?:-([\w-]+))?$/.exec(location.hash); if (!q) return; if (mode === 'read') book.go(q[1] || 'top'); else { if (mode === 'play' && G) app.pause(G); app.manual('!' + (q[1] || 'top'), true); } }; come(); window.addEventListener('hashchange', come); }
  app.step = step; app.draw = draw; app.scr = scr; app.loop = () => requestAnimationFrame(loop); if (!o.manual) app.loop(); return app;
}
