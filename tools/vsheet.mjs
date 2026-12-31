import { Px } from '../src/px.js'; import { voice, says, answers, BONE, LIME } from '../src/voice.js'; import { save } from './png.mjs';
const p = new Px(384, 216, 0x050709);
voice(p, 'ABCDEFGHIJKLM', 20, 14); voice(p, 'NOPQRSTUVWXYZ', 20, 32); voice(p, '0123456789 !?.,:', 20, 50);
says(p, 'WHAT WILL YOU TAKE?', 40, 84); answers(p, 'THE KITE', 'LEAVE IT', 108);
says(p, 'ONLY THE LIT STONE HOLDS.', 40, 140); voice(p, 'THE RAIN RUBS THINGS OUT.  01 FISH TANK', 40, 170, BONE, { s: 1, hop: 0 });
voice(p, 'EVERY FLOOR YOU LEAVE, LEAVES.', 12, 190, LIME, { s: 2 });
save(p, './voice.png', 4);
