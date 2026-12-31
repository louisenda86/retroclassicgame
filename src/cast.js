// The ten. One lives in each tape. All drawn at 1x native; menus show them at 2x.
import { hash, mix } from './px.js';
const s = t => t.replace(/^\n|\n\s*$/g, '').split('\n').map(r => r.replace(/^ {4}/, ''));
export const CAST = {
  // 1 — a cassette that grew legs. The reels are its eyes. Its spilled tape is its health.
  SPOOL: { pal: { W: 0xf6f3e8, w: 0xc9c5b6, K: 0x0b0d14, H: 0xffffff }, a: s(`
    .WWWWWWWWWWW.
    WWWWWWWWWWWWW
    WWKKKWWWKKKWW
    WKKKKKWKKKKKW
    WKKHKKWKKHKKW
    WKKKKKWKKKKKW
    WWKKKWWWKKKWW
    WWWWWWWWWWWWW
    .wwwwwwwwwww.
    ...WW...WW...
    ...WW...WW...`), run: s(`
    .WWWWWWWWWWW.
    WWWWWWWWWWWWW
    WWKKKWWWKKKWW
    WKKKKKWKKKKKW
    WKKKHKWKKKHKW
    WKKKKKWKKKKKW
    WWKKKWWWKKKWW
    WWWWWWWWWWWWW
    .wwwwwwwwwww.
    ..WW.....WW..
    .WW.......WW.`), jump: s(`
    .WWWWWWWWWWW.
    WWWWWWWWWWWWW
    WWKKHWWWKKHWW
    WKKKKKWKKKKKW
    WKKKKKWKKKKKW
    WKKKKKWKKKKKW
    WWKKKWWWKKKWW
    WWWWWWWWWWWWW
    .wwwwwwwwwww.
    ..WW...WW....
    .WW.....WW...`), up: s(`
    .WWWWWWWWWWW.
    WWWWWWWWWWWWW
    WWKHKWWWKHKWW
    WKKKKKWKKKKKW
    WKKKKKWKKKKKW
    WKKKKKWKKKKKW
    WWKKKWWWKKKWW
    WWWWWWWWWWWWW
    .wwwwwwwwwww.
    ...WW...WW...
    ...WW...WW...`) },
  // 2 — a fawn with a rooftop aerial for antlers
  YAGI: { pal: { A: 0xf6f3e8, T: 0xd9964f, t: 0x9a5f34, K: 0x160d08, W: 0xf6e6c4, G: 0xb8e05c }, a: s(`
    G.A.G.....G.A.G
    AAAAA.....AAAAA
    ..A.........A..
    .AAA.......AAA.
    ..A.........A..
    .AAAA.....AAAA.
    ...AA.....AA...
    ....ATTTTTA....
    .TT.TTTTTTT.TT.
    ..TTTKTTTKTTT..
    ....TTTTTTT....
    .....TWWWT.....
    .....TWKWT.....
    ......WWW......
    .....TTTTTTTTT.
    .....TWTTWTTWTW
    .....TTTTTTTTT.
    .....TT.t.t.TT.
    .....T..t.t..T.
    .....T..t.t..T.
    .....K..K.K..K.`) },
  // 3 — the patch on the ceiling. It has been listening.
  DAMP: { pal: { P: 0x8f5cf0, p: 0x5a30b0, L: 0xb794ff, W: 0xf6f3e8, K: 0x140a26 }, a: s(`
    .....PPPPPP.....
    ...PPLLPPPPPP...
    ..PPLLPPPPPPPP..
    ..PLLPPPPPPPPP..
    .PPLPWWWPPWWWPP.
    .PPPPWWKPPWWKPP.
    .PPPPWWWPPWWWPP.
    .PPPPPPPPPPPPPP.
    PPPPPPPKKPPPPPPP
    PPPPPPKKKKPPPPPP
    PPpPPPPPPPPPPpPP
    PPpPPPPPPPPPPpPP
    PP.pPPpPPPpPp.PP
    .P..PPpPPPpP..P.
    .P..PP..PP.P..P.
    ....P...P.....P.
    ....P.......p...
    ............p...`) },
  // 4 — agency worker. Nobody has asked to see under the box.
  TEMP: { pal: { B: 0xc98a4a, b: 0x8a5628, L: 0xe6b070, K: 0x120a08, W: 0xf6f3e8, O: 0xf0641e, Y: 0xfff06a, N: 0x3a4668, R: 0xd02f2f }, a: s(`
    LLLLLLbLLLLLLL
    BBBBBBbBBBBBBB
    BBBRBBbBBRBBBB
    BBBRBBbBBRBBBB
    BBRRRBbBRRRBBB
    BBBRBBbBBRBBBB
    BBKKKBbBKKKBBB
    BBKWKBbBKWKBBB
    BBKKKBbBKKKBBB
    bbbbbbbbbbbbbb
    ..OOOOOOOOOO..
    .OOYYOOOOYYOO.
    .OOOYOOOOYOOO.
    .O.YYYYYYYY.O.
    .O.OOOOOOOO.O.
    .W.YYYYYYYY.W.
    ...NNNNNNNN...
    ...NNN..NNN...
    ...NNN..NNN...
    ..KKKK..KKKK..`) },
  // 5 — brought back from somewhere hot in 1986
  SOUVENIR: { pal: { Y: 0xf8d832, y: 0xb8921c, R: 0xf02828, G: 0x18c040, W: 0xffffff, K: 0x100c04, M: 0xe828e0 }, a: s(`
    ....Y....Y..........
    ....YY..YY..........
    ....RRRRRR..........
    ....MRRRRM..........
    .RRRRRRRRRRRR.......
    ....YYYYYY..........
    ...YYYYKYYY.........
    ..YYYYYYYYY.........
    .WWYYYYYYYYRWGMRWG..
    .WKYYYYYYYYRWGMRWGY.
    .WWYYY.YYYYRWGMRWGYY
    .......YYYYRWGMRWGYY
    .......YYYYYYYYYYYY.Y
    .......YYYYYYYYYYYY.Y
    .......YYy......yYY.Y
    .......Y.y......y.Y..
    .......YYy......yYY..
    .......Y.y......y.Y..
    .......KKK......KKK..`) },
  // 6 — has been about to arrive for eleven years
  LOST: { pal: { W: 0xf3ecd6, w: 0xb9ae93, R: 0xf03434, B: 0x7f8fd0, G: 0x8fae6a, h: 0x7a6a94, H: 0xa898c0, K: 0x120e18, F: 0xe8b890, N: 0x5a4a78 }, a: s(`
    .......HHHHHH.......
    ......HHHHHHHH......
    .....hhhhhhhhhh.....
    WWW...FKFFKF...wwww.
    WWWWWwwwwWWWWWwwwwww
    WWBWWwwwwWGGWWwwwwww
    WWBWWBBwwWGGWRwwwwww
    FWBBBBwBBWWWRRRwwwwF
    FFWWWwwwBWWWWRwwwwFF
    FWWGGwwwBBBBWBBBwwwF
    WWGGGwwwwWWBBBwBwwww
    WWWWWwwwwWWWWWwBwwww
    WWWWWwwwwWWWWWwwwwww
    ..WWW.www.WWW.wwww..
    ......NNN..NNN......
    ......NNN..NNN......
    .....KKKK..KKKK.....`) },
  // 7 — rents the bucket. Will not discuss the sandcastle.
  BUCKET: { pal: { R: 0xf04848, r: 0xa82838, P: 0xff9a86, W: 0xf6f3e8, w: 0xb8c0d8, K: 0x0c0c1c, C: 0xffa060, c: 0xc86a38 }, a: s(`
    .....PPRRRRRRR....
    ....PPRRRRRRRRr...
    ....PRRRRRRRRRr...
    ....PRRRRRRRRRr...
    ...WRRRRRRRRRRRW..
    ...WRRRRRRRRRRRW..
    ...PWRRRRRRRRRWr..
    ...PRWWWWWWWWWRr..
    ..WWWWWWWWWWWWWWW.
    ..wwwwwwwwwwwwwww.
    C..KKKKKKKKKKKKK.C
    CC.KKWWKKKKKWWKK.C
    CC.KKWKKKKKKWKKKCC
    .CCCCCCCCCCCCCCCC.
    ..CCcCCCCCCCCcCC..
    ..C.CC.C..C.CC.C..
    .CC.C.......C..CC.`) },
  // 8 — the pilot light. Shorter every time you see it.
  PILOT: { pal: { Y: 0xfff2a0, O: 0xffa63a, R: 0xf04a1c, r: 0x9c2414, W: 0xf3dfb4, w: 0xc09a62, K: 0x180a06 }, a: s(`
    ......O......
    ......OO.....
    .....OOO.....
    ....OOYOO....
    ....OYYYO....
    ...OOYYYOO...
    ...OYYYYYO...
    ..OOYYYYYOO..
    ..OYYRRRYYO..
    ..OYRRRRRYO..
    ...ORKRKRO...
    ....RRRRR....
    ....RRKRR....
    .....rrr.....
    .....WWw.....
    ..WWWWWwWWW..
    ..W..WWw..W..
    ..W..WWw..W..
    .....WWw.....
    .....WWw.....
    .....W.w.....
    .....W.w.....
    ....WW.ww....`) },
  // 9 — sat down to watch one tape
  VIEWER: { pal: { T: 0x1a7f8c, t: 0x0e4a5c, L: 0x37aab0, W: 0xf3efe2, w: 0xb4b0a2, K: 0x090b12, R: 0xe8701c, G: 0xb8e05c }, a: s(`
    .....LLLLLLLLLLLL.....
    ....LTTTTTTTTTTTTT....
    ....LTTWWWWWWWWTTT....
    ....LTWWWWWWWWWWTT....
    ....LTWKKWWWKKWWTT....
    ....LTWKGWWWKGWWTT....
    ....LTTWWWKKWWWTTT....
    ....LTTWKWKWKWWTTT....
    .LL.LTTTWWWWWWTTTT.LL.
    LTTTTttttWWwwttttTTTTT
    LTTTTttWWWWWWWWttTTTTT
    LTTTTtWttWWwwttWtTTTTT
    LTTWWWWtWWWWWWtWWWWRTT
    LTTTTttttWWwwttttTTRTT
    TTTTTTTTTTTTTTTTTTTTTT
    TTTTTWWWWWWTWWWWWWTTTT
    TTTTTTTTTTTTTTTTTTTTTT
    .TTTTTTTTTTTTTTTTTTTT.
    ..WW....WW..WW....WW..
    ..W.....W....W.....W..
    .WW....WW....WW....WW.`) },
  // 10 — what is on a tape before anything is
  SNOW: { pal: null, a: s(`
    .....NNNNN.....
    ...NNNNNNNNN...
    ..NNNNNNNNNNN..
    ..NNKKNNNKKNN..
    ..NNKKNNNKKNN..
    ..NNNNNNNNNNN..
    ...NNNNNNNNN...
    .....NNNNN.....
    ..NNNNNNNNNNN..
    .NNNNNNNNNNNNN.
    NNN.NNNNNNN.NNN
    NN..NNNNNNN..NN
    NN..NNNNNNN..NN
    NN.NNNNNNNNN.NN
    ...NNNNNNNNN...
    ...NNNN.NNNN...
    ...NNN...NNN...
    ...NNN...NNN...
    ..NNNN...NNNN..`) },
};
export const NAMES = Object.keys(CAST);
const snowPal = (seed) => (ch, x, y) => ch === 'K' ? 0x050506 : [[0x101012, 0x55585c, 0x9a9da0, 0xe8eaea, 0xffffff][Math.floor(hash(x, y, seed) * 5)], .5];
export function who(p, name, x, y, o = {}) {
  const c = CAST[name], art = c[o.pose || 'a'] || c.a; const pal = name === 'SNOW' ? snowPal(o.seed || 4) : o.pal ? { ...c.pal, ...o.pal } : c.pal;
  const f = typeof pal === 'function' ? pal : (o.tint ? Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, o.tint(v, k)])) : pal);
  if (o.line != null) p.halo(art, x, y, o.line, { flip: o.flip, scale: o.scale, d: o.scale || 1 });
  p.spr(art, x, y, f, { flip: o.flip, scale: o.scale || 1, glow: o.g ?? .32 }); return [Math.max(...art.map(r => r.length)), art.length];
}
export const size = (name, pose = 'a') => { const a = CAST[name][pose] || CAST[name].a; return [Math.max(...a.map(r => r.length)), a.length]; };
// the ribbon: SPOOL's spilled tape. length = life left.
export function ribbon(p, pts, o = {}) {
  const c = o.c ?? 0xa9a698, hi = o.hi ?? 0xf6f3e8, g = o.g ?? .25; let n = 0;
  p.brush(pts, .5, () => ((n++ >> 5) % 5 === 0 ? hi : c), g);
}
