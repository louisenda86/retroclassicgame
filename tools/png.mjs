import { PNG } from 'pngjs'; import fs from 'fs';
import { R, G, B } from '../src/px.js';
export function save(px, file, s = 4, glow = false) { const p = new PNG({ width: px.w * s, height: px.h * s }); const src = glow ? px.g : px.c; for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) { const c = src[((y / s) | 0) * px.w + ((x / s) | 0)], i = (y * p.width + x) * 4; p.data[i] = R(c); p.data[i + 1] = G(c); p.data[i + 2] = B(c); p.data[i + 3] = 255; } fs.writeFileSync(file, PNG.sync.write(p)); }
