// node tools/aim.mjs [part 0-3]: point at something with a mouse, from the side and from above, sixteen ways round. does what you point at get hit, and does what is behind you not?
import { rig } from './rig.mjs'; import { ARMS } from '../src/arms.js'; import { spawn } from '../src/game/foes.js'; import { AIR } from '../src/game/rooms.js'; import { body } from '../src/game/hero.js';
const part = process.argv[2], FAR = { 1: 44, 3: 26, 4: 60, 5: 24, 6: 60, 7: 56, 9: 60, 11: 60, 13: 48, 14: 70, 15: 60, 16: 80, 17: 60, 18: 28, 19: 70, 2: 15, 8: 17, 12: 17 }, HOLD = new Set([13, 14]), HOME = new Set([0, 3, 6, 11, 13, 15, 17, 18, 7]), out = []; let bad = 0;
for (let a = -1; a < 20; a++) {
  if (part != null && ((a + 1) & 3) !== +part) continue; const row = [];
  for (const [view, k] of [['side', 2], ['top', 3]]) for (const by of ['mouse', 'stick']) {
    const miss = [], back = [], look = []; for (let w = 0; w < 16; w++) {
      const { G } = rig(k, { who: 0, arms: a >= 0 ? [a] : [], vm: 1 }); G.titleT = 0; G.slide = null; G.calm = 0; const R = G.room; if (R.view !== view) throw new Error('wrong camera'); R.s.fill(AIR); R.deck = null; R.ex = {}; G.foes = []; G.picks.length = 0; const h = G.hero, X = 192, Y = 108, an = w / 16 * 6.2832, d = FAR[a] ?? 18, mk = s => { const f = spawn(G, k === 2 ? 'walker' : 'temp', 0, 0, {}) || spawn(G, 'mate', 0, 0, {}); f.friend = 0; f.hp = f.hp0 = 1e6; f.guard = null; f.parts = null; f.w = f.h = 10; f.boss = 0; f.heavy = 1; f.x0 = X + Math.cos(an) * d * s; f.y0 = Y - (view === 'side' ? 6 : 5) + Math.sin(an) * d * s + 5; G.foes.push(f); return f; };
      const F = mk(1), B = HOME.has(a) ? null : mk(-1), pin = () => { h.x = X; h.y = Y; h.vx = h.vy = 0; h.gr = view !== 'side'; for (const f of [F, B]) if (f) { f.x = f.x0; f.y = f.y0; f.vx = f.vy = 0; f.hold = 2; f.friend = 0; } };
      let n = 0; for (; n < 170 && F.hp > 1e6 - .3; n++) { pin(); const on = HOLD.has(a) || n % 40 < 2; const I = { x: 0, y: 0, d: { x: HOLD.has(a) || n % 40 < 20 }, p: on && n % 40 === 0 ? { x: 1 } : {}, aim: by === 'mouse' ? { at: { x: F.x0, y: F.y0 - 5 } } : { x: Math.cos(an), y: Math.sin(an) }, eat() { } }; G.step(I); if (n === 3 && Math.abs(Math.cos(an)) > .3 && h.dir !== Math.sign(Math.cos(an)) && ![3, 12, 17, 18].includes(a)) look.push(w); }
      // the spade digs left, right, up or down from the side, and an eraser rubs out everything round you
      const four = a === 12 && view === 'side' && w % 4; if (F.hp > 1e6 - .3 && !four) miss.push(w); if (B && B.hp < 1e6 && a !== 18) back.push(w);
    } if (miss.length || look.length || back.length && a !== 12) bad++; row.push(`${view} ${by}: ` + (miss.length ? 'MISSED ' + miss.join() : 'hits') + (back.length ? ' (also behind: ' + back.length + ')' : '') + (look.length ? ' LOOKS AWAY ' + look.join() : '')); }
  out.push((a < 0 ? 'NOTHING' : ARMS[a].n).padEnd(16) + row.join(' | '));
}
console.log(out.join('\n')); if (bad) console.log(bad, 'to look at'); process.exitCode = bad ? 1 : 0;
