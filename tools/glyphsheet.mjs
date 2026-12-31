import { Px } from '../src/px.js'; import { tiny } from '../src/fonts.js'; import { M, cobble, crazy, scales, pebble } from '../src/glyphs.js'; import { save } from './png.mjs';
const ks = Object.keys(M), cols = 18, p = new Px(cols * 24 + 6, Math.ceil(ks.length / cols) * 26 + 40, 0x101016);
for (const k of ks) if (M[k].length !== 8 || M[k].some(r => r.length !== 8)) console.log('BAD', k, M[k].length, M[k].map(r => r.length).join());
ks.forEach((k, i) => { const x = 4 + (i % cols) * 24, y = 4 + Math.floor(i / cols) * 26; for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) p.mot(M[k], x + a * 8, y + b * 8, 0xe8f0e8, 0x283038, { px: 1, hi: 0xffcc66 }); tiny(p, k.slice(0, 6), x, y + 18, 0x88a0a0); });
const y = p.h - 34; [cobble, crazy, scales, pebble].forEach((f, k) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) p.mot(f(i, j), 4 + k * 104 + i * 8, y + j * 8, 0xe8f0e8, 0x283038, { px: 1 }); });
save(p, './glyphs.png', 4); console.log(ks.length, p.w, p.h);
