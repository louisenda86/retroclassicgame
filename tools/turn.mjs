// node tools/turn.mjs: tape 09. only turning your legs round may make the hand jump: not pointing, not aiming, not a curve, not a swing
import { rig } from './rig.mjs'; let bad = 0;
const run = (name, want, script) => { const { G, I } = rig(8, { who: 0 }); G.titleT = 0; const h = G.hero; for (let i = 0; i < 90; i++) { I.x = 0; I.y = 0; I.d = {}; I.p = {}; I.aim = null; G.step(I); } const eye = []; let q0 = G.hd.q; let jumps = 0; for (let i = 0; i < 240; i++) { I.x = 0; I.y = 0; I.d = {}; I.p = {}; I.aim = null; script(i, I, h); const e = G.hd.eye; G.step(I); if (G.hd.eye === 45 || G.hd.eye === 46 && e < 46) jumps++; h.life = 5; } if (jumps !== want) bad++; console.log((jumps === want ? 'yes ' : 'NO  ') + name.padEnd(44), 'jumps', jumps); };
run('walks right, never turns', 0, (i, I) => { I.x = 1; I.d.right = 1; });
run('walks right, turns left once', 1, (i, I) => { I.x = i < 60 ? 1 : -1; });
run('walks right, hits behind with the pointer', 0, (i, I, h) => { I.x = 1; I.aim = { x: -1, y: 0 }; if (i % 40 === 10) { I.p.x = 1; I.d.x = 1; } });
run('walks a curve', 0, (i, I) => { const a = i / 240 * 6.28; I.x = Math.abs(Math.cos(a)) > .38 ? Math.sign(Math.cos(a)) : 0; I.y = Math.abs(Math.sin(a)) > .38 ? Math.sign(Math.sin(a)) : 0; });
run('turns while hitting', 0, (i, I, h) => { I.x = i < 62 ? 1 : -1; if (i === 58) { I.p.x = 1; } });
process.exitCode = bad ? 1 : 0;
