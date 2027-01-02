// Снимки экранов и проход по сайту: node tools/shots.cjs [папка]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = process.argv[2] || '/tmp/shots'; fs.mkdirSync(out, { recursive: true });
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(b); }); }).listen(8123);
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (hash = '', size = { width: 390, height: 844 }) => { const c = await b.newContext({ viewport: size, deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: 'ru-RU' }), p = await c.newPage(); p.on('pageerror', e => errs.push(hash + ' ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(hash + ' ' + m.text())); await p.goto('http://localhost:8123/' + hash); await p.waitForTimeout(700); return p; };
  const shot = async (p, n) => { await p.waitForTimeout(1300); await p.screenshot({ path: `${out}/${n}.png` }); const w = await p.evaluate(() => [...document.querySelectorAll('#app *')].filter(e => !e.closest('svg') && e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'absolute').length); if (w) errs.push(n + ': шире экрана ' + w); };
  let p = await open(); await shot(p, '01-welcome');
  for (const [k, v] of [['fh', 180], ['fw', 82], ['fa', 30], ['fp', 4], ['fd', 10]]) await p.fill('#' + k, String(v));
  await p.click('#wf .btn'); await shot(p, '02-day1');
  await p.click('[data-a=open][data-h=strength]'); await shot(p, '03-strength'); await p.fill('[data-i="1"] input', '5'); await p.click('[data-f="ex1+"]'); await p.waitForTimeout(500); await p.click('[data-f="ex0+"]'); if (await p.inputValue('[data-i="1"] input') !== '6') errs.push('повторы не записались'); await shot(p, '03b-partial'); await p.click('.tm:visible'); await p.waitForTimeout(3600); await shot(p, '04-timer'); await p.click('[data-a=pain]'); await p.click('.x');
  await p.click('[data-a=open][data-h=water]'); await p.fill('[data-f=amt]', '0,5'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await shot(p, '04b-water'); await p.click('.x'); await shot(p, '04c-today');
  for (const h of ['sleep', 'strength', 'food', 'review']) await p.click(`[data-a=tick][data-h=${h}]`);
  for (let i = 0; i < 2; i++) await p.click('[data-a=tick][data-h=water]'); await shot(p, '05-closed');
  await p.click('[data-a=fin]'); await shot(p, '06-path1'); await p.reload(); await shot(p, '07-reload');
  for (const n of [40, 400]) { p = await open('#demo-' + n); await shot(p, n + '-today'); await p.click('nav [data-v=path]'); await shot(p, n + '-path'); await p.click('nav [data-v=me]'); await shot(p, n + '-me'); await p.evaluate(() => { document.getElementById('me').scrollTop = 620; }); await shot(p, n + '-me2'); await p.click('[data-a=week]'); await shot(p, n + '-week'); await p.click('[data-a=saveweek]'); await p.click('[data-a=settings]'); await shot(p, n + '-settings'); }
  p = await open('#demo-83', { width: 320, height: 568 }); await shot(p, 'se-today'); await p.click('nav [data-v=me]'); await shot(p, 'se-me'); p = await open('', { width: 320, height: 568 }); await shot(p, 'se-welcome');
  console.log(errs.length ? errs.join('\n') : 'ошибок нет'); await b.close(); srv.close();
})();
