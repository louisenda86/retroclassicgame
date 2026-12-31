// Plug it in.
import { boot } from './main.js'; import { Book } from './manual.js'; import { mayFocus } from './input.js';
const room = document.getElementById('room'); let app = null;
try { app = window.nightdrop = boot(room, { Book }); if (mayFocus()) room.focus({ preventScroll: true }); } catch (e) { console.error(e); document.getElementById('sorry').style.display = 'grid'; }
if (app) {
  const d = document, isFull = () => !!(d.fullscreenElement || d.webkitFullscreenElement), full = on => { try { if (on === isFull()) return; const e = d.documentElement, p = isFull() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (e.requestFullscreen || e.webkitRequestFullscreen).call(e); p && p.catch && p.catch(() => { }); } catch (e) { } }; app.canFull = () => !!(d.fullscreenEnabled || d.webkitFullscreenEnabled); app.isFull = isFull; window.addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey) full(); }); app.full = full;
  // if the page is changed while somebody is inside a tape, put them back in the same room
  const hot = window.claude && window.claude.hot; if (hot) { try { hot.snapshot(() => app.state()); const go = d => app.restore(d || {}); hot.ready ? hot.ready(go) : go(hot.data); } catch (e) { } }
}
