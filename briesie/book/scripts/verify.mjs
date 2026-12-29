// Controle van de hele site. Draai eerst `npm run build` en `npm run preview`.
// Loopt de route uit het storyboard op desktop en telefoon en toetst het budget.
import { createRequire } from 'module';
import fs from 'fs';
import zlib from 'zlib';
const require = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/');
const { chromium, devices } = require('playwright');

const base = process.env.BASE || 'http://localhost:4173/';
const out = 'shots';
fs.mkdirSync(out, { recursive: true });
const rows = [];
const check = (where, what, ok, detail = '') => rows.push({ where, what, ok: !!ok, detail: String(detail) });

// 1. Budget van het script
{
  const dir = 'dist/assets';
  let total = 0;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) total += zlib.gzipSync(fs.readFileSync(`${dir}/${f}`)).length;
  check('build', 'script maximaal 350 KB gzip', total <= 350 * 1024, `${(total / 1024).toFixed(0)} KB`);
}

const profiles = {
  desktop: { viewport: { width: 1440, height: 900 } },
  telefoon: { ...devices['iPhone 13'] },
};
// Zonder argument alles; met desktop, telefoon of overig alleen dat deel (handig om ze tegelijk te draaien).
const deel = process.argv[2];
const mee = Object.entries(profiles).filter(([n]) => !deel || deel === n);
const overig = !deel || deel === 'overig';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const st = (page) => page.evaluate(() => window.__briesie.book.state());
const until = (page, fn, arg) => page.waitForFunction(fn, arg, { timeout: 30000 });
const ready = (page) => until(page, () => window.__briesie?.ready);
const at = (page, spread, side) =>
  until(page, ([s, d]) => { const x = window.__briesie?.book.state(); return x && x.mode === 'open' && x.spread === s && (d == null || x.side === d); }, [spread, side ?? null]);

for (const [name, prof] of mee) {
  const mobile = name === 'telefoon';
  const ctx = await browser.newContext(prof);
  await ctx.addInitScript(() => { window.__direct = true; }); // het 3D boek meteen laden, zoals op een toestel met grafische kaart
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  let bytes = 0;
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength));
  const shot = (tag) => page.screenshot({ path: `${out}/v-${name}-${tag}.png` });
  try {
    await page.goto(base, { waitUntil: 'load' });
    await ready(page);
    await page.waitForTimeout(2200); // de camera komt tot rust
    check(name, 'alles voor de eerste tik maximaal 1,5 MB', bytes <= 1.5 * 1048576, `${(bytes / 1048576).toFixed(2)} MB`);
    const html = await page.evaluate(() => ({
      text: document.getElementById('lezen').innerText.length,
      buy: !!document.querySelector('.bar a.btn-solid[href$="boek.html"]'),
      poster: document.getElementById('poster').naturalWidth,
    }));
    check(name, 'verhaaltekst staat als gewone tekst in de pagina', html.text > 300, `${html.text} tekens`);
    check(name, 'koopknop staat in het menu', html.buy);
    check(name, 'stilstaand beeld is geladen', html.poster > 0, `${html.poster} px breed`);
    await shot('1-dicht');

    // Openen door op het boek te tikken
    const box = await page.locator('#stage').boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.42);
    await at(page, 0);
    check(name, 'tik op het boek opent de inhoudsopgave', true);
    check(name, 'adres is #inhoud', (await page.evaluate(() => location.hash)) === '#inhoud');
    await page.waitForTimeout(300);
    await shot('2-inhoud');

    // Het eerste verhaal kiezen
    let p = await page.evaluate(() => window.__briesie.tocPoint(0));
    const t0 = Date.now();
    await page.mouse.click(p.x, p.y);
    await at(page, 1);
    check(name, 'tik op een verhaal bladert naar dat verhaal', true, `${Date.now() - t0} ms in deze testbrowser`);
    check(name, 'adres is #waar-het-begon', (await page.evaluate(() => location.hash)) === '#waar-het-begon');
    await page.waitForTimeout(300);
    await shot('3-verhaal');

    // Bladeren: knop, toetsenbord en slepen
    if (mobile) {
      await page.click('#next');
      await at(page, 1, 1);
      check(name, 'knop volgende: naar de rechterbladzijde', true);
      await shot('3b-rechts');
    } else {
      await page.keyboard.press('ArrowRight');
      await at(page, 2);
      check(name, 'pijltjestoets slaat een bladzijde om', true);
    }
    const cx = box.x + box.width * (mobile ? 0.8 : 0.7);
    const cy = box.y + box.height * 0.5;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - box.width * (mobile ? 0.4 : 0.2), cy, { steps: 8 });
    await page.waitForTimeout(250);
    await shot('4-halverwege-omslaan');
    await page.mouse.move(cx - box.width * (mobile ? 0.6 : 0.32), cy, { steps: 6 });
    await page.mouse.up();
    await at(page, mobile ? 2 : 3, mobile ? 0 : null);
    check(name, 'slepen aan de bladzijde slaat hem om', true);
    if (mobile) { await page.click('#next'); await at(page, 2, 1); check(name, 'knop volgende werkt', true); }
    else { await page.click('#next'); await at(page, 4); check(name, 'aan het einde van het boek kan volgende niet meer', await page.evaluate(() => document.getElementById('next').disabled)); }

    // Einde van een verhaal
    await page.waitForTimeout(200);
    const end = await page.evaluate(() => ({ shown: !document.getElementById('end').hidden, next: document.getElementById('nextStory').hidden ? '' : document.getElementById('nextStory').getAttribute('aria-label'), buy: !!document.querySelector('#end a.btn-solid[href$="boek.html"]') }));
    check(name, 'einde verhaal toont de koopknop', end.shown && end.buy, end.next || 'laatste verhaal');
    await shot('5-einde-verhaal');
    const here = await st(page);
    const hereHash = await page.evaluate(() => location.hash);

    // Kopen: één tik naar de winkel, en terug
    await page.click('.bar a.btn-solid');
    await page.waitForURL(/boek\.html/, { timeout: 15000 });
    const shop = await page.evaluate(() => ({ h1: document.querySelector('h1')?.innerText || '', price: document.querySelector('.pp-info .price')?.innerText || '' }));
    check(name, 'vanuit het verhaal in één tik op de productpagina van het boek', /Eikeltje Siem/.test(shop.h1) && /14,95/.test(shop.price), shop.price);
    await shot('5b-productpagina');
    await page.goBack();
    await ready(page);
    await page.waitForTimeout(500);
    const back = await st(page);
    check(name, 'terugknop van de browser brengt je terug in het verhaal', back.mode === 'open' && back.spread === here.spread && (await page.evaluate(() => location.hash)) === hereHash);

    // Direct binnenkomen op een verhaal
    await page.goto(base + '#de-wereld-van-briesie', { waitUntil: 'load' });
    await page.reload();
    await ready(page);
    const direct = await st(page);
    check(name, 'directe link opent het boek op dat verhaal', direct.mode === 'open' && direct.spread === 2);

    // Dichtdoen
    await page.evaluate(() => window.scrollTo(0, 0));
    if (mobile) await page.click('#close');
    else await page.keyboard.press('Escape');
    await until(page, () => window.__briesie.book.state().mode === 'closed');
    check(name, mobile ? 'knop Boek dicht sluit het boek' : 'Escape sluit het boek', (await page.evaluate(() => location.hash)) === '');

    // Alleen toetsenbord
    if (!mobile) {
      await page.focus('#open');
      await page.keyboard.press('Enter');
      await at(page, 0);
      check(name, 'Enter op de knop opent het boek', true);
      await page.focus('#keys a:nth-child(2)');
      const vis = await page.evaluate(() => getComputedStyle(document.getElementById('keys')).opacity === '1');
      await page.keyboard.press('Enter');
      await at(page, 1);
      check(name, 'verhalen zijn met Tab en Enter te kiezen', vis);
    }

    // Leesmodus
    await page.click('#mode');
    const tm = await page.evaluate(() => ({ on: document.body.classList.contains('textmode'), h: document.getElementById('lezen').getBoundingClientRect().height }));
    check(name, 'leesmodus toont de verhalen als gewone tekst', tm.on && tm.h > 400, `${Math.round(tm.h)} px hoog`);
    await shot('6-leesmodus');
    check(name, 'geen fouten in de console', errors.length === 0, errors.slice(0, 2).join(' | '));
  } catch (e) {
    check(name, 'route afgebroken', false, String(e).split('\n')[0].slice(0, 140));
    await shot('fout').catch(() => {});
  }
  await ctx.close();
}

// De koop-route: product, winkelwagen, cadeau, kaartje, naar de kassa
for (const [name, prof] of mee) {
  const ctx = await browser.newContext(prof);
  await ctx.addInitScript(() => { window.__direct = true; }); // het 3D boek meteen laden, zoals op een toestel met grafische kaart
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const w = `winkel ${name}`;
  try {
    await page.goto(base + 'index.html#winkel', { waitUntil: 'load' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    // Vanaf de homepage in één tik op een productpagina
    await page.click('[data-products] .card-link[href$="cadeaupakket.html"]');
    await page.waitForURL(/cadeaupakket\.html/);
    check(w, 'vanaf de winkel in één tik op de productpagina', (await page.textContent('h1')).includes('Cadeaupakket'));
    await page.click('.pp-info [data-add="cadeaupakket"]');
    const c1 = await page.evaluate(() => ({ open: document.getElementById('winkelwagen').open, n: document.querySelector('[data-cart-count]').textContent, free: document.querySelector('.cart-free').textContent }));
    check(w, 'In winkelwagen opent de winkelwagen met het product', c1.open && c1.n === '1', c1.free);
    check(w, 'toont hoeveel er nog bij moet voor gratis verzending', /Nog €\s7,05/.test(c1.free), c1.free);
    await page.click('.cart [data-qty="cadeaupakket"][data-d="1"]');
    const c2 = await page.evaluate(() => ({ sub: document.getElementById('ww-sub').textContent, ship: document.getElementById('ww-ship').textContent, total: document.getElementById('ww-total').textContent }));
    check(w, 'twee stuks: subtotaal klopt en verzending is gratis', c2.sub.includes('35,90') && c2.ship === 'gratis' && c2.total.includes('35,90'), `${c2.sub} / ${c2.ship}`);
    await page.click('.cart [data-qty="cadeaupakket"][data-d="-1"]');
    await page.check('#ww-wrap');
    await page.check('#ww-kaart');
    await page.fill('#ww-card', 'Voor Siem & co');
    const c3 = await page.evaluate(() => ({ pay: !document.getElementById('ww-pay').hidden, mail: document.getElementById('ww-mail').hidden ? '' : decodeURIComponent(document.getElementById('ww-mail').href) }));
    check(w, 'zonder Shopify-gegevens: geen kapotte afrekenknop, wel bestellen per mail', !c3.pay && /Inpakken als cadeau: ja/.test(c3.mail) && /Voor Siem & co/.test(c3.mail) && /Totaal: €\s20,90/.test(c3.mail));
    await page.keyboard.press('Escape');
    check(w, 'Escape sluit de winkelwagen', !(await page.evaluate(() => document.getElementById('winkelwagen').open)));
    // Blijft bewaard op een andere pagina
    await page.goto(base + 'privacy.html', { waitUntil: 'load' });
    const kept = await page.evaluate(() => ({ n: document.querySelector('[data-cart-count]').textContent, wrap: window.__cart.cart.wrap, card: window.__cart.cart.card }));
    check(w, 'winkelwagen, cadeau en kaartje blijven bewaard op een andere pagina', kept.n === '1' && kept.wrap && kept.card === 'Voor Siem & co');
    // Met het toetsenbord
    await page.focus('.cartbtn');
    await page.keyboard.press('Enter');
    check(w, 'winkelwagen opent met het toetsenbord', await page.evaluate(() => document.getElementById('winkelwagen').open && document.activeElement.classList.contains('x')));
    const small = await page.evaluate(() => [...document.querySelectorAll('#winkelwagen button, #winkelwagen .btn, .cartbtn')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).map((b) => b.textContent.trim() || b.getAttribute('aria-label')));
    check(w, 'alle knoppen in de winkelwagen minstens 44 px hoog', small.length === 0, small.join(', '));
    await page.screenshot({ path: `${out}/${name}-winkelwagen.png` });
    check(w, 'geen fouten in de console', errors.length === 0, errors.slice(0, 2).join(' | '));
  } catch (e) {
    check(w, 'route afgebroken', false, String(e).split('\n')[0].slice(0, 140));
  }
  await ctx.close();
}

// De link naar de kassa van Shopify, met voorbeeldgegevens
if (overig) {
  const { shop, canCheckout, checkoutUrl } = await import('../src/shop.js');
  const was = JSON.stringify(shop);
  check('kassa', 'zonder gegevens kan afrekenen niet', !canCheckout(['boek']));
  Object.assign(shop, { domain: 'voorbeeld.myshopify.com', variants: { boek: '1111111111', cadeaupakket: '2222222222', wensbuisje: '', eikeltje: '' } });
  const url = checkoutUrl([['boek', 2], ['cadeaupakket', 1]], { wrap: true, card: 'Fijne dag & veel plezier' });
  check('kassa', 'link naar de kassa heeft de goede vorm', url.startsWith('https://voorbeeld.myshopify.com/cart/1111111111:2,2222222222:1?') && new URL(url).searchParams.get('note') === 'Kaartje: Fijne dag & veel plezier' && new URL(url).searchParams.get('attributes[Cadeauverpakking]') === 'Ja', url);
  check('kassa', 'product zonder variantnummer blokkeert afrekenen', !canCheckout(['boek', 'wensbuisje']));
  shop.domain = 'kwaad.nl/pad?x=';
  check('kassa', 'een vreemd adres wordt geweigerd', !canCheckout(['boek']));
  Object.assign(shop, JSON.parse(was));
}

// Statische controles op de gebouwde pagina's
if (overig) {
  const { products } = await import('../src/content.js');
  const files = fs.readdirSync('dist').filter((f) => f.endsWith('.html') && !f.startsWith('artifact'));
  const html = Object.fromEntries(files.map((f) => [f, fs.readFileSync(`dist/${f}`, 'utf8')]));
  const routes = ['inhoud', 'waar-het-begon', 'de-wereld-van-briesie', 'een-eikeltje-dat-tot-leven-komt', 'eikeltje-siem', 'winkelwagen'];
  const dead = [];
  for (const [f, h] of Object.entries(html)) {
    for (const [, ref] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:|#$)/.test(ref)) continue;
      const [path, hash] = ref.replace(/^\.?\//, '').split('#');
      const target = path || f;
      if (path && !fs.existsSync(`dist/${path}`) && !fs.existsSync(`public/${path}`)) dead.push(`${f}: ${ref}`);
      else if (hash && html[target] && !routes.includes(hash) && !html[target].includes(`id="${hash}"`)) dead.push(`${f}: ${ref}`);
    }
  }
  check('pagina\'s', 'geen dode links', dead.length === 0, dead.slice(0, 4).join(', ') || `${files.length} pagina's`);
  const euro = (n) => `€ ${n.toFixed(2).replace('.', ',')}`;
  const wrong = products.filter((p) => { const h = html[p.url.replace('./', '')] || ''; return !h.includes(`<p class="price">${euro(p.price)}</p>`) || !h.includes(`"price": "${p.price.toFixed(2)}"`); });
  check('pagina\'s', 'prijs op elke productpagina gelijk aan content.js', wrong.length === 0, wrong.map((p) => p.id).join(', '));
  const noTitle = files.filter((f) => !/<title>[^<]{10,}<\/title>/.test(html[f]) || !/<meta name="description" content="[^"]{20,}"/.test(html[f]));
  check('pagina\'s', 'elke pagina heeft een titel en beschrijving', noTitle.length === 0, noTitle.join(', '));
  const noAlt = files.flatMap((f) => [...html[f].matchAll(/<img(?![^>]*\balt=)[^>]*>/g)].map(() => f));
  check('pagina\'s', 'elk beeld heeft een alt-tekst', noAlt.length === 0, noAlt.join(', '));
  const bracket = files.filter((f) => /\[[^\]]*invullen[^\]]*\]/i.test(html[f]));
  check('pagina\'s', 'geen lege plekken met [invullen]', bracket.length === 0, bracket.join(', '));
  const todo = files.map((f) => [f, (html[f].match(/class="todo(-inline)?"/g) || []).length]).filter(([, n]) => n);
  check('pagina\'s', 'nog aan te vullen (zichtbaar gemarkeerd)', true, todo.map(([f, n]) => `${f} ${n}`).join(', '));
  const dash = files.filter((f) => /[–—]/.test(html[f].replace(/<script[\s\S]*?<\/script>/g, '')));
  check('pagina\'s', 'geen gedachtestreepjes in de tekst', dash.length === 0, dash.join(', '));
}

// Beweging verminderen
if (overig) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { window.__direct = true; }); // het 3D boek meteen laden, zoals op een toestel met grafische kaart
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'load' });
  await ready(page);
  // Zonder beweging staat het boek direct open, in dezelfde stap als de tik.
  const mode = await page.evaluate(() => { window.__briesie.book.open(); return window.__briesie.book.state().mode; });
  check('beweging verminderen', 'boek staat direct open, zonder draaiende beweging', mode === 'open', mode);
  await ctx.close();
}

// Traag toestel: eerst alleen het stilstaande beeld, het 3D boek pas bij een tik
if (overig) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  for (const [hoe, doe] of [['een tik', (p) => p.click('#stage', { position: { x: 640, y: 300 } })], ['het toetsenbord', async (p) => { await p.focus('#open'); await p.keyboard.press('Enter'); }], ['de link Blader erin', (p) => p.click('a[href="#inhoud"].btn')]]) {
    const page = await ctx.newPage();
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const eerst = await page.evaluate(() => !window.__briesie && document.getElementById('poster').naturalWidth > 0);
    await doe(page);
    const open = await at(page, 0).then(() => true, () => false);
    check('traag toestel', `stilstaand beeld eerst, boek gaat open met ${hoe}`, eerst && open);
    await page.close();
  }
  await ctx.close();
}

// Herroepen: het formulier maakt een complete mail
if (overig) {
  const page = await browser.newPage();
  await page.goto(base + 'herroepen.html', { waitUntil: 'load' });
  await page.click('#herroep [type=submit]');
  const leeg = await page.evaluate(() => document.getElementById('h-klaar').textContent === '' && !document.getElementById('herroep').checkValidity());
  check('herroepen', 'leeg formulier wordt niet verstuurd', leeg);
  await page.fill('#h-naam', 'Test'); await page.fill('#h-mail', 'test@example.com'); await page.fill('#h-nr', '1001');
  await page.check('input[value=deel]'); await page.fill('#h-welk', 'het wensbuisje');
  const mail = page.waitForEvent('request', { predicate: (r) => r.url().startsWith('mailto:'), timeout: 3000 }).then((r) => r.url(), () => '');
  await page.click('#herroep [type=submit]');
  const url = decodeURIComponent(await mail);
  const klaar = await page.textContent('#h-klaar');
  check('herroepen', 'ingevuld formulier zet de mail klaar', /mail staat klaar/.test(klaar) && (!url || (/1001/.test(url) && /het wensbuisje/.test(url))), url ? 'inhoud van de mail gecontroleerd' : 'alleen de melding gecontroleerd');
  await page.close();
}

// Zonder WebGL
if (overig) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { window.__direct = true; }); // het 3D boek meteen laden, zoals op een toestel met grafische kaart
  await ctx.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : orig.call(this, t, ...a); };
  });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => ({ on: document.body.classList.contains('textmode'), h: document.getElementById('lezen').getBoundingClientRect().height }));
  check('zonder WebGL', 'verhalen staan er als gewone tekst', r.on && r.h > 400);
  await ctx.close();
}

await browser.close();
const bad = rows.filter((r) => !r.ok);
for (const r of rows) console.log(`${r.ok ? 'OK  ' : 'FOUT'} | ${r.where} | ${r.what}${r.detail ? ' | ' + r.detail : ''}`);
console.log(`\n${rows.length - bad.length} van ${rows.length} geslaagd`);
fs.writeFileSync(`${out}/verify.json`, JSON.stringify(rows, null, 1));
process.exit(bad.length ? 1 : 0);
