// THE MAPS. Zoom out far enough and every map is a picture of whatever lives in it.
import { hash, mix, mul, Px } from './px.js';
export const MAPS = [
  { boss: 'THE DIVER', tape: 'FISH TANK', c: ['#064236', '#0a8a69', '#33f5bd', '#eafff6'], m: `
......bbbbbbbb......
....bbccccccccbb....
...bccaaaaaaaaccb...
..bccaaaaaaaaaaccb..
..bcaa.dd..dd.aacb..
.bbcaa.dd..dd.aacbb.
.bbcaa........aacbb.
..bcaaaa....aaaacb..
..bbcaaaaaaaaaacbb..
...bbccccccccccbb...
.bbbbbbbbbbbbbbbbbb.
bbbbaabbbbbbbbaabbbb
bbb...bbbb!bbb...bbb` },
  { boss: 'THE AERIAL', tape: 'BACK GARDEN', c: ['#2a5a24', '#c06a30', '#f0e4c4', '#ffffff'], m: `
c..c..c......c..c..c
.cc.c.c......c.c.cc.
c..cc.c......c.cc..c
.cc..ccc....ccc..cc.
...ccc.cc..cc.ccc...
a.....ccb..bcc.....a
abb....bbbbbb....bba
a.bbb.bbbbbbbb.bbb.a
aa..bbbd.bb.dbbb..aa
aaa...bbbbbbbb...aaa
aaaaa..bbbbbb..aaaaa
aaaaaa..b!!b..aaaaaa
aaaaaaa.bbbb.aaaaaaa` },
  { boss: 'THE TENANT', tape: 'MOVING DAY', c: ['#4a2a6a', '#a85c12', '#f09a2c', '#fff6dc'], m: `
...cccccccccccccc...
...bbbbbbbbbbbbbb...
cccb............bccc
cbbb.aa......aa.bbbc
cbbb.aa.dd.dd.a.bbbc
cbbb.aa.d..d..a.bbbc
cbbb.aa.dd.dd.a.bbbc
cbbb.aa.......a.bbbc
cbbb..d.d.d.d.d.bbbc
cccb............bccc
...bbbbbbb!bbbbbb...
....d..d....d..d....
...dd..dd..dd..dd...` },
  { boss: 'THE FOREMAN', tape: 'NIGHT SHIFT', c: ['#1c2a3c', '#3f5870', '#f47a34', '#f6f3e8'], m: `
.......cccccc.......
.....cccccccccc.....
....ccccccccccccc...
...cccccccccccccc...
.cccccccccccccccccc.
..bbbbbbbbbbbbbbbb..
b.bddddbbbbbbddddb.b
bbbdd.dbbaabbd.ddbbb
bbbddddbbaabbddddbbb
b.bbbbbbbaabbbbbbb.b
..bb!d!d!d!d!d!dbb..
..bb............bb..
..bbbbbbbbbbbbbbbb..` },
  { boss: 'THE COUPLE', tape: 'HOLIDAY', c: ['#1030ff', '#ffff10', '#ffffff', '#ff1808'], m: `
....ccccc..ccccc....
..ccccccccccccccccc.
.ccc..c.cccc.c..ccc.
.cc.....cccc.....cc.
.cc......dd......cc.
.ccc.....dd.....ccc.
..ccc...bbbb...ccc..
...ccc.bbbbbb.ccc...
....cc.b.bb.b.cc....
c..ccc.bb!bbb.ccc..c
cccccccbbbbbbccccccc
.ccccccccaaccccccccc
aaaaaaaaaaaaaaaaaaaa` },
  { boss: 'THE PIN', tape: 'DIRECTIONS TO YOURS', c: ['#5a4a78', '#e8281c', '#f6f0e4', '#2f9a9a'], m: `
.......bbbbbb.......
.....bbbbbbbbbb.....
....bbbccccccbbb....
....bbccccccccbb....
....bbcccddddcbb....
....bbcccd..dcbb....
....bbbccddddbbb....
.....bbbccccbbb.....
......bbbbbbbb......
a..a...bbbbbb...a..a
aaaaaa..bbbb..aaaaaa
a..a..a..bb..a..a..a
aaaaaaaaa!!aaaaaaaaa` },
  { boss: 'THE HEADLAND', tape: 'DAY AT THE SEA', c: ['#1e6a72', '#5a52b0', '#d8fbff', '#ffe08a'], m: `
.....d..............
.....c...........c.c
.....c..........cccc
..aaaaaaa.......c..c
.aaabbbbbbb.....c..c
aabbbbbbbbbbb...c..c
abbbbbbb.ccbbbb.c..c
bbbbbbbb.ccbbbbbc..c
bbbbbbbbbbbbbb..c..c
bbbbbbc.c.c.c...c..c
bbbbb....@......c..c
bbbbbbbbbc.c.!..c..b
.bbbbbbbbbbbbbbbbbb.` },
  { boss: 'THE MOTH', tape: 'POWER CUT', c: ['#24342c', '#4a6a54', '#e87a24', '#ffe0a0'], m: `
bbbbbbb......bbbbbbb
bbbbbbbbb..bbbbbbbbb
bbccccbbbaabbbccccbb
bbc..cbbbaabbbc..cbb
bbccccbbbaabbbccccbb
.bbbbbbbbaabbbbbbbb.
..bbbbbbbaabbbbbbb..
....bbbbdaadbbbb....
..bbbccb.aa.bccbbb..
.bbbbccb....bccbbbb.
.bbbbbb..d...bbbbbb.
..bbbb..dcd...bbbb..
........d!d.........` },
  { boss: 'THE USHER', tape: 'DO NOT WATCH', c: ['#35427a', '#5f9a2a', '#b8e05c', '#f6f3e8'], m: `
a....c...c.........a
aa...c...c...c....aa
a.c..cc..c...c.....a
..c..cc..cc..c......
..cc.cc..cc.cc......
...c.ccc.cc.cc...c..
...ccccccccccc..cc..
....cccccccccccccc..
....cccdddddcccc....
....ccdd..!ddcc.....
a...cccdddddcc.....a
aa...ccccccc......aa
aaa...bbbbb......aaa` },
  { boss: 'YOU', tape: '', c: ['#3e464c', '#8a9296', '#f6f3e8', '#8a9296'], m: `
.cccccccccccccccccc.
cccccccccccccccccccc
cccddddccccccddddccc
ccd....dccccd....dcc
cd..bb..dccd..bb..dc
cd..bb..dccd..bb..dc
ccd....dccccd....dcc
cccddddccccccddddccc
cccccccccccccccccccc
ccccaaaaaaaaaaaacccc
.cccaaaaa!aaaaaaccc.
....cc........cc....
....cc........cc....` }];
const hx = s => parseInt(s.slice(1), 16);
export const rooms = m => [...m.m].filter(c => c !== '.' && c !== '\n').length;
// S px per room. walls stay black, doors are where two rooms of a kind run together.
export function plan(p, k, X, Y, o = {}) {
  const S = o.s || 3, g = MAPS[k].m.trim().split('\n'), C = MAPS[k].c.map(hx), at = (x, y) => (g[y] && g[y][x]) || '.', col = (ch, x, y) => ch === '!' ? 0xff3a20 : ch === '@' ? 0xb8e05c : mix(C['abcd'.indexOf(ch)], 0x000000, hash(x, y, k) < .25 ? .26 : hash(x, y, k + 9) * .14), sk = o.sk || (() => 0), lit = o.lit;
  g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; const on = !lit || lit(x, y), c = on ? col(ch, x, y) : mix(col(ch, x, y), 0x060810, .74), gl = !on ? 0 : ch === '!' || ch === '@' ? 1 : ch === 'd' ? .5 : ch === 'c' ? .24 : .1, px = X + x * S, py = Y + y * S, d = sk(px); p.rect(px, py + d, S - 1, S - 1, c, gl); if (at(x + 1, y) === ch && hash(x, y, 3 + k) < .62) p.rect(px + S - 1, py + d, 1, S - 1, c, gl); if (at(x, y + 1) === ch && hash(x, y, 4 + k) < .55) p.rect(px, py + S - 1 + d, S - 1, 1, c, gl); }));
  return [g[0].length * S, g.length * S];
}
