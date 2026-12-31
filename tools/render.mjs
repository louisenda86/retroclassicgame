// node tools/render.mjs title 01 02 ...   -> boards/<id>.png  (real WebGL, 1920x1080)
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire('/opt/'); let pw; try { pw = require('playwright'); } catch { pw = createRequire(import.meta.url)('playwright'); }
const root = path.resolve(new URL('..', import.meta.url).pathname), mime = { '.js': 'text/javascript', '.html': 'text/html', '.mjs': 'text/javascript' };
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(s); }).listen(0);
const port = srv.address().port, args = process.argv.slice(2), out = args.find(a => a.startsWith('--out='))?.slice(6) || path.join(root, 'boards'), ids = args.filter(a => !a.startsWith('--'));
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
pg.on('console', m => { if (m.type() !== 'log' || args.includes('--v')) console.log('[page]', m.text().slice(0, 900)); }); pg.on('pageerror', e => console.log('[err]', e.stack || e.message));
await pg.goto(`http://localhost:${port}/boards.html`); await pg.waitForFunction('window.ready', null, { timeout: 60000 });
for (const id of ids) { const t = Date.now(); try { const d = await pg.evaluate(i => window.shoot(i), id); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, id + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(id, 'ok', ((Date.now() - t) / 1000).toFixed(1) + 's'); } catch (e) { console.log(id, 'FAILED', e.message.slice(0, 1500)); } }
await b.close(); srv.close();
