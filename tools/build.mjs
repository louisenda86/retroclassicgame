// node tools/build.mjs: the band's back room first (as text), then the whole game. dist/index.html + dist/night-drop.js, index.html at the top
// (the same game, for GitHub or a double click), and with --solo one file that works on its own
import { build } from 'esbuild'; import fs from 'fs'; const root = new URL('..', import.meta.url).pathname, dist = root + 'dist/', solo = process.argv.includes('--solo'); fs.mkdirSync(dist, { recursive: true });
// the manual brings its letters, its portraits and its look along inside the game
const loader = { '.otf': 'dataurl', '.woff2': 'dataurl', '.png': 'dataurl', '.css': 'text' };
const w = await build({ entryPoints: [root + 'src/sound/worker.js'], bundle: true, write: false, format: 'iife', logLevel: 'error', minifyWhitespace: true }), code = w.outputFiles[0].text;
await build({ entryPoints: [root + 'src/game/index.js'], bundle: true, outfile: dist + 'night-drop.js', format: 'iife', logLevel: 'error', target: ['chrome100', 'firefox110', 'safari15.4'], define: { WORKER: JSON.stringify(code) }, loader, legalComments: 'inline', charset: 'utf8' });
fs.copyFileSync(root + 'src/index.html', dist + 'index.html');
const page = fs.readFileSync(root + 'src/index.html', 'utf8').replace(/<div id="corner">.*?<\/div>\n/, '').replace('claude:search', 'description'), call = '<script src="night-drop.js"></script>'; fs.writeFileSync(root + 'index.html', page.replace(call, call.replace('night', 'dist/night')));
const kb = f => (fs.statSync(dist + f).size / 1024).toFixed(0) + ' KB';
if (solo) { const m = await build({ entryPoints: [root + 'src/game/index.js'], bundle: true, write: false, format: 'iife', minify: true, logLevel: 'error', target: ['chrome100', 'firefox110', 'safari15.4'], define: { WORKER: JSON.stringify(code) }, loader, legalComments: 'none', charset: 'utf8' }); fs.writeFileSync(dist + 'night-drop-one-file.html', page.replace(call, () => '<script>' + m.outputFiles[0].text.replace(/<\/script/g, '<\\/script') + '</script>\n<!--\n' + fs.readFileSync(root + 'THIRD-PARTY.txt', 'utf8') + '-->')); console.log('one file', kb('night-drop-one-file.html')); }
console.log('page', kb('index.html'), 'game', kb('night-drop.js'));
