import { Px } from '../src/px.js'; import { osd, tiny, hand, cc } from '../src/fonts.js'; import { save } from './png.mjs';
const p = new Px(384, 216, 0x0b0b12);
osd(p, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 6, 6, 0xffffff); osd(p, "0123456789 .,:!?'\"-+/()[]#%=*", 6, 16, 0xffffff); osd(p, '> PLAY  | STILL  >> CUE  << REW  _ ^ @', 6, 28, 0x9cffd0);
tiny(p, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789 .,:!?\'-+/()%=', 6, 42, 0xffdd88); tiny(p, 'THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG. EVERY FLOOR YOU LEAVE, LEAVES.', 6, 50, 0xffdd88);
const L = ['FISH TANK', 'BACK GARDEN', 'MOVING DAY', 'NIGHT SHIFT', 'HOLIDAY', 'DIRECTIONS TO YOURS', 'DAY AT THE SEA', 'POWER CUT', 'DO NOT WATCH', 'BLANK'];
L.forEach((t, i) => { const x = 8 + (i % 2) * 190, y = 62 + (i >> 1) * 22; p.rect(x - 4, y - 3, 180, 18, 0xe8e4d4); hand(p, t, x, y, [0x20243a, 0x1c3f8a, 0xa02424][i % 3], { h: 11, seed: i + 3, r: .75 }); });
cc(p, ['STONE IS ONLY SOLID', 'WHERE THE LIGHT FALLS.'], 192, 184);
save(p, './font.png', 4);
