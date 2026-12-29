// End-to-end test in real Chromium with no npm packages.
// Run: node --experimental-websocket test/browser.mjs [screenshot-folder]
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const shots = process.argv[2];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => {
  // Served from a sub-folder, exactly as GitHub Pages does. Anything outside it is a 404.
  const full = normalize(new URL(q.url, 'http://x').pathname);
  if (!full.startsWith('/sitawiafya/')) { r.writeHead(404).end(); return; }
  const p = full.slice('/sitawiafya'.length);
  try { const b = await readFile(join(root, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': types[extname(p)] || 'text/html' }).end(b); } catch { r.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/sitawiafya/`;
const profile = await mkdtemp(join(tmpdir(), 'afya-'));
const proc = spawn('chromium', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const ok = (c, name) => { console.log((c ? 'ok   ' : 'FAIL ') + name); if (!c) failed++; };
const watchdog = setTimeout(() => { console.log('FAIL timed out'); proc.kill(); process.exit(1); }, 50000);
try {
  const port = await new Promise((res) => { let s = ''; proc.stderr.on('data', (d) => { s += d; const m = /127\.0\.0\.1:(\d+)\/devtools/.exec(s); if (m) res(m[1]); }); });
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const wait = new Map(); const errors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { wait.get(m.id)(m); wait.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    if (m.method === 'Page.javascriptDialogOpening') cdp('Page.handleJavaScriptDialog', { accept: true });
  };
  const cdp = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (x) => { const r = (await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  const until = async (x, name) => { for (let i = 0; i < 60; i++) { if (await js(`!!(${x})`).catch(() => false)) return ok(true, name); await sleep(50); } ok(false, name); };
  const text = (s) => `document.querySelector('main').innerText.includes(${JSON.stringify(s)})`;
  const click = (s) => js(`(()=>{const b=[...document.querySelectorAll('main button,main a,#lang')].find(x=>x.textContent.trim().startsWith(${JSON.stringify(s)}));if(!b)throw Error('no button '+${JSON.stringify(s)});b.click()})()`);
  const set = (sel, v) => js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  const go = async (r) => { await js(`location.hash='#/${r}'`); await sleep(120); };
  const shot = async (n) => { if (shots) await writeFile(join(shots, n + '.png'), Buffer.from((await cdp('Page.captureScreenshot', { captureBeyondViewport: true })).result.data, 'base64')); };
  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

  for (const d of ['Page', 'Runtime', 'Log', 'Network']) await cdp(d + '.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
  await cdp('Page.navigate', { url: base });
  await until(text('Our mission') + '&&' + text('Our vision'), 'first visit lands on the welcome page'); await until(`document.querySelector('.logo').naturalWidth>0`, 'official logo loads'); await shot('welcome');
  ok(await js(`document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#banner').offsetHeight>0&&!document.querySelector('nav').offsetHeight`), 'welcome page fits, keeps the test notice and hides the menu');
  ok(await js(`!document.querySelector('#notice').hidden && document.cookie===''`), 'privacy notice shows and no cookie is set');
  await js(`[...document.querySelectorAll('#notice button')][0].click()`); ok(await js(`document.querySelector('#notice').hidden && localStorage.getItem('sitawiafya').includes('noticed')`), 'privacy notice stays closed after OK');
  for (const r of ['privacy', 'terms', 'contact', 'partners']) { await go(r); ok(await js(`document.querySelector('main h1').textContent.length>5&&document.querySelectorAll('#footer a').length===5`), 'page opens: ' + r); await shot(r); }
  await go('contact'); ok(await js(`['mailto:','tel:+254','https://wa.me/254799854584','https://www.instagram.com/'].every(p=>[...document.querySelectorAll('.reach')].some(a=>(a.getAttribute('href')||'').startsWith(p)))`), 'email, phone, WhatsApp and Instagram links are on the contact page');
  await go('welcome');
  await click('Open the app'); await until(text('What to do next'), 'home opens');
  await js(`location.hash='';location.reload()`); await sleep(500); await until(text('What to do next'), 'next visit goes straight to home');

  ok(await js(`document.title==='sitawiAfya'&&fetch('manifest.webmanifest').then(r=>r.json()).then(m=>Promise.all(m.icons.map(i=>fetch(i.src)))).then(a=>a.every(r=>r.ok))`), 'new name and all icons load');
  await js(`localStorage.clear();localStorage.setItem('afya-sita',JSON.stringify({members:[{id:'1',name:'Zamani',kind:'man'}]}));location.reload()`); await sleep(400);
  await go('family'); await until(text('Zamani'), 'data saved under the old name is kept');
  await click('Delete all my data'); await until('!'+text('Zamani')+`&&!localStorage.getItem('afya-sita')`, 'delete removes old data too');
  await click('Add to family'); await until(text('Enter a name'), 'empty name is refused');
  const add = async (n, k, f, v) => { await set('#name', n); await set('#kind', k); if (f) await set(f, v); await click('Add to family'); await until(text(n), 'added ' + n); };
  await add('Baba', 'man'); await add('<img src=x onerror=alert(1)>', 'pregnant', '#due', day(100)); await add('Juma', 'child', '#birth', day(-900));
  ok(await js(`!document.querySelector('main img[src="x"]')`), 'typed HTML stays plain text');
  await shot('family');

  await go(''); await until(text('Juma: measure'), 'home shows reminders'); await shot('home');
  await go('mother'); await until(text(', next'), 'antenatal plan shows next visit'); await shot('mother');

  ok(await js(`document.activeElement.id==='main'&&getComputedStyle(document.activeElement).outlineStyle==='none'`), 'no outline around the whole page');
  await go('check'); await click('Child 2 months');
  await click('See what to do'); await until(text('Select at least one sign'), 'empty check is refused');
  await js(`document.querySelector('#s-none').click()`); await click('See what to do'); await until(text('No danger signs were selected'), 'none selected gives green');
  await click('Start a new check'); await click('Child 2 months');
  await js(`document.querySelector('#s-convulsions').click()`); await set('#muac', '9999'); await shot('check');
  await click('See what to do'); await until(text('Go to a health facility now'), 'danger sign gives red even with a mistyped number'); await shot('result');
  ok(await js(`!!document.querySelector('main a[href="tel:922"]')`), 'Kenya emergency button calls 922');
  await click('Make a clinic note'); await until(`document.querySelector('textarea')?.value.includes('Convulsions')`, 'clinic note is filled in'); ok(await js(`!document.querySelector('textarea').value.includes('9999')`), 'impossible number is left out of the note'); await shot('care');
  await go('check'); await click('Baby under 2'); await click('Count breaths');
  await click('Tap for each breath'); await click('Tap for each breath'); await until(text('Tap for each breath: 2'), 'breath counter counts');
  await click('Stop counting');

  await go('care'); await until(`document.querySelector('#region')`, 'facility list loads');
  await set('#region', 'Kisumu'); await until(text('found') + '||' + text('Showing 30'), 'county filter works');
  await cdp('Browser.grantPermissions', { permissions: ['geolocation'] }); await cdp('Emulation.setGeolocationOverride', { latitude: -1.3, longitude: 36.807, accuracy: 20 });
  await click('Show the nearest'); await until(text('km in a straight line'), 'nearest facilities use location');
  ok(await js(`[...document.querySelectorAll('main .split>a')].every(a=>{const r=document.createRange();r.selectNodeContents(a);return new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size===1})`), 'phone numbers stay on one line'); await shot('facilities');
  await go('food'); await until(`document.querySelector('#budget')`, 'food page loads prices');
  ok(await js(`document.querySelector('#p-beans').value > 0 && document.querySelector('#p-fish').value === ''`), 'real prices filled in, unknown ones left empty');
  await click('Make a food plan'); await until(text('Enter a daily budget'), 'missing budget is explained');
  await set('#budget', '400'); await click('Make a food plan'); await until(text('One day for 3 people'), 'food plan appears'); await shot('food');
  ok(await js(`!/\\b(false|undefined|null|NaN)\\b/.test(document.querySelector('main').innerText)`), 'no stray code words in the food plan');
  ok(await js(`(()=>{const p=document.querySelector('progress');return p.offsetWidth===p.parentElement.offsetWidth})()`), 'coverage bars are full width');
  await set('#country', 'tz'); await until(text('wholesale prices, so shops'), 'Tanzania prices are marked wholesale');
  await set('#budget', '9000'); await click('Make a food plan'); await until(text('no vegetable or fruit prices'), 'missing vegetable prices are explained'); await shot('tanzania');
  await set('#country', 'ke'); await until(text('northern and coastal'), 'back to Kenya');
  await go('house'); await js(`document.querySelector('input[name=water][value=no]').click()`); await until(text('Treat drinking water'), 'home check gives a fix'); await shot('house');
  await go('learn'); await click('False'); await until(text('Correct.'), 'claim answer explained'); await shot('learn');

  for (const r of ['', 'check', 'learn', 'care', 'mother', 'food', 'house', 'family', 'risks', 'cover', 'welcome', 'privacy', 'terms', 'contact', 'partners']) { await go(r); ok(await js('document.documentElement.scrollWidth<=innerWidth'), 'no sideways scroll: ' + (r || 'home')); }
  await go('risks'); await until(text('About 75 cases a year for every 1,000 people at risk in Kenya (2025)'), 'health picture shows the WHO malaria figure');
  ok(await js(`document.querySelector('main .claims li').innerText.includes('Start here')`), 'a gap at home comes first'); await shot('risks');
  await go('cover'); await set('#sha-county', 'Nyeri'); await until(text('Mwai Kibaki Referral Hospital'), 'Nyeri hospitals listed');
  for (const n of ['Tumutumu', 'Mathari', 'muiga', 'kibaki', 'Outspan']) { await set('#sha-search', n); ok(await js(`document.querySelectorAll('.hospitals > li').length===1`), 'finds hospital: ' + n); }
  await set('#sha-search', ''); await set('#sha-county', 'Kisumu'); await set('#sha-search', 'Ahero'); await js(`document.querySelector('.hospitals details').open=true`);
  ok(await js(`['Services to expect at this level','KES 20,000','Kisumu County Finance Act'].every(x=>document.querySelector('.hospitals').innerText.includes(x))`), 'another county shows expected services and legal prices'); await shot('kisumu');
  await set('#sha-county', 'Turkana'); await set('#sha-search', ''); ok(await js(`document.querySelectorAll('.hospitals > li').length>0&&[...document.querySelectorAll('.hospitals > li')].every(l=>/Services|specialist hospital/.test(l.textContent)&&/price/.test(l.textContent))`), 'every hospital has service and price guidance');
  await set('#sha-county', 'Nyeri'); await set('#sha-search', 'Outspan');
  await js(`document.querySelector('.hospitals details').open=true`); ok(await js(text('KES 3,920 a day').replace('main', '.hospitals')), 'Level 5 SHA rate shown'); await set('#income', '20000'); ok(await js(text('KES 550 a month, or KES 6,600')), 'SHA contribution estimate');
  ok(await js(`!localStorage.getItem('sitawiafya').includes('20000')`), 'income is not saved'); await shot('cover');
  for (const r of ['', 'learn', 'care', 'mother', 'food', 'house', 'family', 'risks', 'cover']) { await go(r); await until(`[...document.querySelectorAll('main img')].length&&[...document.querySelectorAll('main img')].every(i=>i.complete&&i.naturalWidth)`, 'photos load: ' + (r || 'home')); }
  ok(await js(`document.fonts.check('16px Figtree')`), 'font loads');
  await go('check'); await click('Kiswahili'); await until(text('Nani ni mgonjwa?'), 'Swahili works'); await shot('swahili');

  // Visit every screen in both languages and list any text that did not change.
  const words = async (lang) => {
    if (await js('document.documentElement.lang') !== lang) await js(`document.querySelector('#lang').click()`);
    const seen = new Set();
    const grab = async () => { for (const x of await js(`(()=>{const o=[],w=document.createTreeWalker(document.querySelector('main'),4);while(w.nextNode()){const e=w.currentNode.parentElement;if(!e.closest('#region,#sha-county,#priceregion,#country,textarea,[translate=no]'))o.push(w.currentNode.data.trim())}document.querySelectorAll('main [placeholder]').forEach(e=>o.push(e.placeholder));const a=document.querySelector('main textarea');if(a)o.push(...a.value.split('\\n'));return o})()`)) if (/[a-z]{3}/i.test(x)) seen.add(x); };
    for (const r of ['', 'check', 'learn', 'mother', 'house', 'family', 'care', 'food', 'risks', 'cover', 'welcome', 'privacy', 'terms', 'contact', 'partners']) {
      await go(r); await sleep(80);
      if (r === 'learn') await js(`document.querySelectorAll('main .row button').forEach(b=>b.click())`);
      if (r === 'house') await js(`document.querySelectorAll('main input[value=no]').forEach(b=>b.click())`);
      if (r === 'food') { await set('#budget', '60'); await js(`document.querySelector('main .row .primary').click()`); }
      if (r === 'cover') { for (const c of ['Kisumu', 'Nairobi', 'Nakuru', 'Makueni', 'Tharaka-Nithi', 'Machakos', 'Kitui', 'Nyeri']) { await set('#sha-county', c); await js(`document.querySelectorAll('.hospitals details').forEach(d=>d.open=true)`); await grab(); } await set('#sha-county', 'Nyeri'); await set('#income', '20000'); await js(`document.querySelectorAll('.hospitals details').forEach(d=>d.open=true)`); }
      await grab();
    }
    for (let i = 0; i < 5; i++) {
      await go('home'); await go('check'); await js(`document.querySelectorAll('main .tiles button')[${i}].click()`); await grab();
      await js(`document.querySelectorAll('main .pick input:not(#s-none)').forEach(b=>b.click());document.querySelector('main button.primary').click()`); await grab();
    }
    return seen;
  };
  const banner = () => js(`(()=>{const b=document.querySelector('#banner');return b.offsetHeight>0?b.textContent:''})()`);
  const en = await words('en'); ok((await banner()).startsWith('Test version'), 'test banner shows in English');
  const sw = await words('sw'); ok((await banner()).startsWith('Toleo la majaribio'), 'test banner shows in Swahili');
  const same = [...sw].filter((x) => en.has(x) && !/^(sitawiAfya|Baba|Juma|<img.*|Malaria|Kenya, \w+ \d{4}|\d+ \w+ \d{4}|[\d.]+ k?g · .*|KES .*|Afya Yangu|CIC|Kenya.*2018 edition|WHO .*)$/.test(x));
  ok(en.size > 200 && same.length === 0, `no English left in Swahili mode (${en.size} texts checked) ` + same.join(' | '));
  for (const r of ['', 'check', 'learn', 'care', 'mother', 'food', 'house', 'family', 'risks', 'cover', 'welcome', 'privacy', 'terms', 'contact', 'partners']) { await go(r); ok(await js('document.documentElement.scrollWidth<=innerWidth'), 'no sideways scroll in Swahili: ' + (r || 'home')); await shot('sw-' + (r || 'home')); }
  await go('check');

  // Turn the server off completely, then reload. Prices must still be there.
  await js('navigator.serviceWorker.ready.then(()=>1)'); await sleep(300);
  const before = errors.length;
  server.closeAllConnections(); await new Promise((r) => server.close(r));
  await cdp('Page.reload', { ignoreCache: false });
  await until(text('Nani ni mgonjwa?'), 'opens with the server switched off, language kept');
  await go('food'); await until(`document.querySelector('#p-beans')?.value > 0`, 'Kenya prices work offline');
  await set('#country', 'tz'); await until(text('bei za jumla, hivyo'), 'Tanzania prices work offline after one visit');
  const real = errors.slice(0, before);
  ok(real.length === 0, 'no page errors ' + real.join(' | '));
} catch (e) { ok(false, e.stack); } finally {
  clearTimeout(watchdog); proc.kill(); await sleep(300); await rm(profile, { recursive: true, force: true }).catch(() => {}); server.close?.();
}
console.log(failed ? `${failed} FAILED` : 'ALL PASSED'); process.exit(failed ? 1 : 0);
