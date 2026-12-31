// The band plays in a back room, so the picture never waits for the music.
import { SFX, render } from './synth.js'; import { SONGS, bossOf } from './songs.js'; import { all } from './band.js';
export const songOf = key => key[0] === 'b' ? bossOf(+key.slice(1)) : SONGS[+key];
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = e => { const m = e.data; if (m.t === 'sfx') { for (const n of Object.keys(SFX)) { const a = render(SFX[n]); self.postMessage({ t: 'sfx', n, a }, [a.buffer]); } self.postMessage({ t: 'ready' }); } else { const r = all(songOf(m.key)); self.postMessage({ t: 'song', key: m.key, L: r.L, R: r.R, N: r.N }, [r.L.buffer, r.R.buffer]); } };
}
