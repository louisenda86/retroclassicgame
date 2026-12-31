// node tools/letters.mjs: the voice of the tape as a real font, so that words in the manual can be read aloud, searched and copied.
// One pixel of a letter is a tenth of the size: at 20, 30 or 40 px every edge falls on a pixel of the screen.
import opentype from 'opentype.js'; import fs from 'fs'; import { VOICE } from '../src/voice.js';
const PX = 100, G = { ...VOICE }, d = (k, s, up = 0) => { G[k] = s.trim().split(/\s+/); if (up) G[k].up = up; };
d('“', '##.## ##.## #..#.', 5); d('”', '.#..# ##.## ##.##', 5); d('‘', '## ## .#', 5); d('’', '## ## #.', 3); d('…', '........ ........ ........ ........ ##.##.## ##.##.##'); d('–', '.... .... #### #### .... ....'); d('—', '...... ...... ###### ###### ...... ......'); d('·', '.. .. ## ## .. ..');
d('&', '.##.. ##.#. .##.. ##.## ##.#. .##.#'); d(';', '.. ## .. ## ## #.'); d('→', '....#.. ....##. ####### ####### ....##. ....#..'); d('←', '..#.... .##.... ####### ####### .##.... ..#....'); d('↑', '..##.. .####. ###### ..##.. ..##.. ..##..'); d('↓', '..##.. ..##.. ..##.. ###### .####. ..##..');
G['▸'] = G['>']; G['◂'] = G['<']; G['×'] = G.x; delete G.x; for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') G[c.toLowerCase()] = G[c]; G[' '] = G[' '].map(() => '..'); G['\u00a0'] = G[' '];
// walk round the edge of the filled squares, so that a letter is one clean outline and never a stack of bricks
function outline(rows) {
  const h = rows.length, up = rows.up || 0, on = (x, y) => rows[y] && rows[y][x] === '#', next = new Map(), add = (a, b) => { const k = a.join(); (next.get(k) || next.set(k, []).get(k)).push(b); };
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '#') return; if (!on(x, y - 1)) add([x, y], [x + 1, y]); if (!on(x + 1, y)) add([x + 1, y], [x + 1, y + 1]); if (!on(x, y + 1)) add([x + 1, y + 1], [x, y + 1]); if (!on(x - 1, y)) add([x, y + 1], [x, y]); }));
  const p = new opentype.Path(), at = ([x, y]) => [x * PX, (h - y) * PX + up * PX];
  while (next.size) { const k0 = next.keys().next().value; let k = k0, pts = [], dir = null; do { const out = next.get(k), here = k.split(',').map(Number); let i = 0; if (out.length > 1 && dir) { i = out.findIndex(b => { const q = [b[0] - here[0], b[1] - here[1]]; return dir[0] * q[1] - dir[1] * q[0] > 0; }); if (i < 0) i = 0; } const b = out.splice(i, 1)[0]; if (!out.length) next.delete(k); const q = [b[0] - here[0], b[1] - here[1]]; if (!dir || q[0] !== dir[0] || q[1] !== dir[1]) pts.push(here); dir = q; k = b.join(); } while (k !== k0); pts.forEach((v, i) => i ? p.lineTo(...at(v)) : p.moveTo(...at(v))); p.close(); }
  return p;
}
const glyphs = [new opentype.Glyph({ name: '.notdef', unicode: 0, advanceWidth: 600, path: outline(VOICE['?']) })], names = { '“': 'quotedblleft', '”': 'quotedblright' };
for (const c of Object.keys(G).sort()) glyphs.push(new opentype.Glyph({ name: names[c] || 'u' + c.codePointAt(0).toString(16).padStart(4, '0'), unicode: c.codePointAt(0), advanceWidth: (G[c][0].length + 1) * PX, path: outline(G[c]) }));
const font = new opentype.Font({ familyName: 'Night Drop', styleName: 'Regular', unitsPerEm: 1000, ascender: 800, descender: -200, glyphs }), out = new URL('../src/type/night-drop.otf', import.meta.url).pathname; fs.writeFileSync(out, Buffer.from(font.toArrayBuffer())); console.log(glyphs.length, 'letters,', (fs.statSync(out).size / 1024).toFixed(1), 'KB');
