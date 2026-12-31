// node tools/padlist.mjs list.txt > src/game/padlist.js
// Packs the community's list of controllers (SDL_GameControllerDB, zlib licence) into something small enough to carry.
// Only what a browser cannot work out by itself: which numbered button is which. One layout, then everybody who has it.
import fs from 'fs';
const SYS = { Windows: 'w', 'Mac OS X': 'm', Linux: 'l' }, KEYS = ['a', 'b', 'x', 'y', 'leftshoulder', 'rightshoulder', 'lefttrigger', 'righttrigger', 'back', 'start', 'leftx', 'lefty', 'rightx', 'righty'], CROSS = ['dpup', 'dpdown', 'dpleft', 'dpright'];
const seen = { w: new Map(), m: new Map(), l: new Map() }; let skipped = 0;
for (const line of fs.readFileSync(process.argv[2], 'utf8').split('\n')) {
  if (!line || line[0] === '#') continue; const [g, , ...r] = line.trim().split(','), m = {}; for (const q of r) { const i = q.indexOf(':'); if (i > 0) m[q.slice(0, i)] = q.slice(i + 1); }
  const s = SYS[m.platform]; if (!s || g.length !== 32 || g.slice(12, 16) !== '0000' || g.slice(20, 24) !== '0000') { if (s) skipped++; continue; }
  const id = (g.slice(10, 12) + g.slice(8, 10) + g.slice(18, 20) + g.slice(16, 18)).toLowerCase(); if (!/^[0-9a-f]{8}$/.test(id) || id.startsWith('0000')) { skipped++; continue; }
  // a button is a plain number, a stick is a letter: a0 -> A, a1 -> B. a sign in front means half of it, ~ means upside down
  const short = v => { if (!v) return ''; const q = /^([+-]?)([ab])(\d+)(~?)$/.exec(v); return !q || q[2] === 'a' && +q[3] > 25 ? '' : q[2] === 'b' ? q[3] : q[1] + String.fromCharCode(65 + +q[3]) + q[4]; };
  let L = KEYS.map(k => short(m[k])); if (!L[0] || !L[1]) { skipped++; continue; } if (L[10] === 'A' && L[11] === 'B') L[10] = L[11] = ''; const hat = /^h/.test(m.dpup || 'h'); if (!hat) L.push(...CROSS.map(k => short(m[k]))); const lay = L.join(',').replace(/,+$/, ''); if (!seen[s].has(id)) seen[s].set(id, lay);
}
const lay = new Map(); for (const s in seen) for (const [id, l] of seen[s]) { if (!lay.has(l)) lay.set(l, { w: [], m: [], l: [] }); lay.get(l)[s].push(id); }
// everybody of one maker together: 054c 0ce6 0df2 ...
const pack = ids => { const by = {}; for (const id of ids.sort()) (by[id.slice(0, 4)] ||= []).push(id.slice(4)); return Object.entries(by).map(([v, p]) => v + p.join('')).join(' '); };
const rows = [...lay].sort((a, b) => b[1].w.length + b[1].m.length + b[1].l.length - a[1].w.length - a[1].m.length - a[1].l.length).map(([l, o]) => l + '|' + pack(o.w) + '|' + pack(o.m) + '|' + pack(o.l));
const all = new Set(Object.values(seen).flatMap(m => [...m.keys()]));
process.stdout.write(`// Made by tools/padlist.mjs. ${all.size} controllers and the order their buttons are wired in, taken from the community list
// SDL_GameControllerDB (Copyright (C) 1997-2025 Sam Lantinga and contributors, zlib licence) and packed much smaller.
// This is an altered version of that list, not the original. The original: https://github.com/mdqinc/SDL_GameControllerDB
//   a,b,x,y,left bumper,right bumper,left trigger,right trigger,select,start,left x,left y,right x,right y,up,down,left,right | windows | mac | linux
export const LIST = \`${rows.join('\n')}\`;
`);
console.error(all.size, 'controllers,', lay.size, 'layouts, left out', skipped);
