// Tests in a headless browser: CHROME=<chrome-headless-shell> node test/browser/run.js <uiflow|uitouch|mid2|long> <battle 0-9> <width> <height> [touch]
// Needs playwright-core (NODE_PATH). OUT = folder for the pictures, LOC = locale.
const { chromium } = require('playwright-core'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), [, , sc = 'menu', b = '0', w = '1280', h = '720', touch] = process.argv;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`;
  const br = await chromium.launch({ headless: true, executablePath: process.env.CHROME, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const ctx = await br.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, serviceWorkers: 'block', hasTouch: !!touch, isMobile: !!touch, locale: process.env.LOC || 'en-US' }), p = await ctx.newPage(), log = [];
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/deprecated|404/.test(m.text())) log.push(m.text().slice(0, 500)); }); p.on('pageerror', (e) => log.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto(url); await p.waitForTimeout(1200);
  p.setDefaultTimeout(6000); const shot = (n) => p.screenshot({ path: `${process.env.OUT || require('os').tmpdir()}/${sc}_${b}_${n}${touch ? '_t' : ''}.jpg`, type: 'jpeg', quality: 82 });
  const run = (sec, f = '') => p.evaluate(([sec, f]) => { const G = TVR.game, fn = new Function('G', 'S', 't', f); for (let t = 0; t < sec; t += 1 / 30) { fn(G, G.sim, t); G.sim.step(1 / 30); if (G.sim.ev.length > 400) G.sim.ev.splice(0, 200); } }, [sec, f]);
  await p.evaluate(() => { try { for (const k of ['pro', 'coach']) if (!window.__keep) localStorage.setItem('tvr.' + k, '1'); } catch (e) {} });
  if (sc === 'menu') await shot(0); else if (sc.startsWith('ui')) await require('./sc_' + sc + '.js')({ p, shot, run });
  else { await p.evaluate((i) => { TVR.game.toBrief(i); document.getElementById('fight').click(); }, +b); await p.waitForFunction(() => TVR.game.mode === 'play', null, { timeout: 20000 }); await p.waitForTimeout(sc === 'arrive' ? 100 : 900); await require('./sc_' + sc + '.js')({ p, shot, run }); }
  const info = await p.evaluate(() => { const g = document.getElementById('c').getContext('webgl2'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?') + ' tris=' + TVR.game.world.r.info.render.triangles + ' overflowX=' + (document.documentElement.scrollWidth > innerWidth); });
  console.log(sc, b, info, log.length ? '\n' + [...new Set(log)].slice(0, 8).join('\n') : 'no errors'); await br.close(); srv.close();
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
