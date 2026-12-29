// Controleert het stofje, het zoeken, de productpagina's en de winkelwagen, en maakt er beelden van.
import { createRequire } from 'module';
const { chromium } = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/')('playwright');
const base = process.env.BASE || 'http://localhost:4173/';
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ok = 0, mis = 0;
const check = (w, wat, goed, extra = '') => { goed ? ok++ : mis++; console.log(`${goed ? 'OK  ' : 'MIS '} ${w} | ${wat} ${goed ? '' : extra}`); };
async function ronde(naam, opt) {
  const ctx = await b.newContext(opt); const p = await ctx.newPage(); const fout = [];
  p.on('pageerror', (e) => fout.push(e.message)); p.on('console', (m) => m.type() === 'error' && fout.push(m.text()));
  const rust = opt.reducedMotion === 'reduce';
  await ctx.addInitScript(() => { window.__direct = true; });
  await p.goto(base); await p.waitForFunction(() => window.__briesie?.ready, null, { timeout: 25000 });
  if (!rust) {
    await p.waitForTimeout(2600);
    const { width: W } = p.viewportSize(); const y = await p.evaluate(() => document.getElementById('boek').clientHeight * 0.72);
    let gezien = 0;
    for (let i = 0; i <= 24; i++) { await p.mouse.move(W * (0.05 + i * 0.037), y); if (i % 6 === 5) gezien += await p.locator('.stofje-laag').count(); }
    if (naam !== 'rustig') await p.screenshot({ path: `shots/spel-${naam}-briesje.png` });
    check(naam, 'vegen laat het stofje waaien', gezien > 0);
    check(naam, 'het boek blijft dicht bij vegen', await p.evaluate(() => window.__briesie.book.state().mode === 'closed'));
    await p.waitForFunction(() => !document.querySelector('.stofje-laag'), null, { timeout: 15000 });
    check(naam, 'het stofje ruimt zichzelf op', true);
  } else check(naam, 'geen stofje bij beweging verminderen', (await p.locator('.stofje-laag').count()) === 0);
  // Zoeken
  let n = 0;
  for (const [pag, id] of [['', 'verhaal'], ['', 'vragen'], ['boek.html', 'boek'], ['wensbuisje.html', 'buisje'], ['cadeaupakket.html', 'pakket']]) {
    if (id !== 'vragen') await p.goto(base + pag);
    const s = p.locator(`[data-siem="${id}"]`); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(rust ? 100 : 900);
    if (n < 3) await p.screenshot({ path: `shots/spel-${naam}-siem-${id}.png` });
    await s.click(); n++;
    if (n === 1 && !rust) { await p.waitForTimeout(350); await p.screenshot({ path: `shots/spel-${naam}-gevonden.png` }); }
    await p.waitForTimeout(rust ? 100 : 1100);
    check(naam, `Siem gevonden: ${id}`, await s.isHidden() && (await p.evaluate(() => JSON.parse(localStorage.getItem('briesie-siem')).length)) === n);
  }
  await p.click('.melding a'); await p.waitForURL(/een-eikeltje-dat-tot-leven-komt/); await p.waitForFunction(() => window.__briesie?.ready, null, { timeout: 25000 }); await p.waitForTimeout(rust ? 800 : 3500);
  await p.screenshot({ path: `shots/spel-${naam}-beloning.png` });
  check(naam, 'beloning opent het verhaal', await p.evaluate(() => window.__briesie.book.state().mode !== 'closed' || !!document.querySelector('.reader:not([hidden])')));
  await p.locator('#siem-zoeken').scrollIntoViewIfNeeded(); await p.click('[data-opnieuw]'); check(naam, 'opnieuw zoeken', (await p.locator('.zoek-lijst .ja').count()) === 0);
  // Productpagina en winkelwagen
  const tel = !!opt.hasTouch, tekst = (s) => p.textContent(s), kar = () => p.evaluate(() => JSON.stringify(window.__cart.cart.items));
  await p.goto(base + 'boek.html');
  await p.check('.keuze [value="cadeaupakket"]'); check(naam, 'keuze past de prijs aan', /17,95/.test(await tekst('.pp-info .price')));
  await p.check('.keuze [value="boek"]');
  if (tel) check(naam, 'bestelknop staat meteen in beeld', await p.evaluate(() => { const r = document.querySelector('.pp-info .btn-big').getBoundingClientRect(); return r.bottom <= innerHeight; }));
  await p.locator('#bij-kop').scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  check(naam, tel ? 'koopbalk in beeld na scrollen' : 'geen koopbalk op groot scherm', (await p.locator('.koopbalk').isVisible()) === tel);
  await p.screenshot({ path: `shots/koop-${naam}-balk.png` });
  if (tel) await p.click('.koopbalk .btn'); else await p.click('.pp-info .btn-big');
  check(naam, 'boek ligt in de winkelwagen', (await kar()) === '[["boek",1]]', await kar());
  check(naam, 'voorstel: eikeltje erbij voor € 3,00', /3,00/.test(await tekst('.cart-tip')), await tekst('.cart-tip'));
  await p.waitForTimeout(400); await p.screenshot({ path: `shots/koop-${naam}-kar.png` });
  await p.click('[data-voorstel]'); check(naam, 'voorstel maakt er een cadeaupakket van', (await kar()) === '[["cadeaupakket",1]]' && /17,95/.test(await tekst('#ww-sub')), await kar());
  await p.click('[data-voorstel]'); check(naam, 'daarna een wensbuisje', /wensbuisje/.test(await kar()), await kar());
  await p.click('[data-weg="cadeaupakket"]'); check(naam, 'verwijderen werkt', (await kar()) === '[["wensbuisje",1]]', await kar());
  await p.evaluate(() => { window.__cart.add('boek'); window.__cart.add('eikeltje'); }); await p.click('[data-voorstel]');
  check(naam, 'boek en eikeltje los wordt voordeliger pakket', !/"boek"|"eikeltje"/.test(await kar()) && /cadeaupakket/.test(await kar()), await kar());
  await p.check('#ww-kaart'); await p.fill('#ww-card', 'Voor Noor'); check(naam, 'kaartje staat in de mail', /Voor%20Noor/.test(await p.getAttribute('#ww-mail', 'href')));
  await p.locator('#ww-card').scrollIntoViewIfNeeded(); await p.screenshot({ path: `shots/koop-${naam}-vol.png` });
  await p.uncheck('#ww-kaart'); check(naam, 'kaartje uit, dan ook niet in de mail', !/Voor%20Noor/.test(await p.getAttribute('#ww-mail', 'href')));
  await p.click('#ww-kopie'); await p.waitForTimeout(200); check(naam, 'kopieerknop geeft antwoord', /mail aan|Mail je/.test(await tekst('#ww-kopie')), await tekst('#ww-kopie'));
  await p.goto(base + 'wensbuisje.html'); await p.click('[data-foto*="-3"]'); await p.waitForTimeout(200); check(naam, 'andere foto kiezen', await p.evaluate(() => { const f = document.getElementById('foto'); return /-3\.webp/.test(f.src) && f.naturalWidth > 0; }));
  for (const pg of ['boek', 'wensbuisje', 'cadeaupakket', 'eikeltje', 'index']) { await p.goto(base + pg + '.html'); check(naam, `${pg}: niets schuift opzij`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); }
  check(naam, 'geen fouten in de console', !fout.length, fout.join(' / '));
  await ctx.close();
}
const alles = { desktop: { viewport: { width: 1440, height: 850 } }, telefoon: { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }, rustig: { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' } };
const wens = process.argv[2];
await Promise.all(Object.entries(alles).filter(([k]) => !wens || k === wens).map(([k, o]) => ronde(k, o).catch((e) => check(k, 'ronde afgemaakt', false, e.message.split('\n').slice(0, 3).join(' ')))));
await b.close();
console.log(`${ok} van ${ok + mis} geslaagd`);
