import { Px } from '../src/px.js'; import { who, NAMES, size } from '../src/cast.js'; import { voice } from '../src/voice.js'; import { save } from './png.mjs';
const p = new Px(384, 150, 0x07080c); NAMES.forEach((n, i) => { const [w, h] = size(n), s = 3, cx = 38 + (i % 5) * 76, by = 66 + Math.floor(i / 5) * 74; who(p, n, cx - w * s / 2, by - h * s, { scale: s }); voice(p, n, cx - 14, by + 2, 0x888878, { s: 1, hop: 0 }); });
who(p, 'SPOOL', 2, 2, {}); who(p, 'SPOOL', 2, 16, { pose: 'run' }); who(p, 'SPOOL', 2, 30, { pose: 'jump' });
save(p, './cast.png', 5);
