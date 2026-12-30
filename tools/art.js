// Makes the story pictures without a window: node tools/art.js <out folder> <scale 0.5..1.5> [names]
// Needs playwright-core (NODE_PATH) and a Chromium headless shell (CHROME).
const { chromium } = require('playwright-core'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const [, , out = 'art-raw', k = '0.5', ...names] = process.argv, mime = { '.html': 'text/html', '.js': 'text/javascript' };
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(q.url)] || 'application/octet-stream' }); r.end(d); })); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ headless: true, executablePath: process.env.CHROME, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await br.newPage({ viewport: { width: 960, height: 1200 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 600)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/art.html`); fs.mkdirSync(out, { recursive: true });
  for (const n of names.length ? names : await p.evaluate(() => window.ART)) { try { const d = await p.evaluate(([n, k]) => window.draw(n, k), [n, +k]); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(d.split(',')[1], 'base64')); } catch (e) { console.log(n, e.message.slice(0, 300)); } }
  await br.close(); srv.close();
})();
