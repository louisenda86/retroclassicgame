// quick look at the native frame without the tube: node tools/raw.mjs 01 [scale]
import { save } from './png.mjs'; const id = process.argv[2], s = +(process.argv[3] || 5); const { BOARDS } = await import('../src/boards.js'); const b = await BOARDS[id](); save(b.px, `./raw_${id}.png`, s); console.log('raw', id, b.px.w, b.px.h);
