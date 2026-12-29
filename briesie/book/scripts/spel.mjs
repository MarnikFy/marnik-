// Controleert het stofje, het zoeken en de kleurplaten, en maakt er beelden van.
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
  await ctx.addInitScript(() => { window.__direct = true; window.print = () => { window.__print = document.querySelector('.printvel')?.naturalWidth; dispatchEvent(new Event('afterprint')); }; });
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
  // Kleuren
  await p.locator('#kinderen').scrollIntoViewIfNeeded();
  await p.waitForFunction(() => document.querySelector('[data-kleurplaat]').dataset.klaar === 'siem', null, { timeout: 15000 });
  const doek = p.locator('.kp-vel canvas'); await doek.scrollIntoViewIfNeeded();
  const bx = await doek.boundingBox();
  const px = (x, y) => p.evaluate(([x, y]) => [...document.querySelector('.kp-vel canvas').getContext('2d').getImageData(x, y, 1, 1).data.slice(0, 3)], [x, y]);
  const tik = async (kleur, x, y) => { await p.click(`.kp-potloden [aria-label="${kleur}"]`); await doek.click({ position: { x: (x / 1000) * bx.width, y: (y / 1000) * bx.height } }); await p.waitForTimeout(700); };
  await tik('lichtgroen', 400, 590); await tik('bruin', 420, 340); await tik('rood', 130, 830); await tik('rood', 640, 880); await tik('groen', 790, 300); await tik('lichtblauw', 850, 80);
  const g = await px(400, 590), r = await px(130, 830);
  check(naam, 'tikken kleurt het vlak', g[1] > g[0] && g[1] > g[2] + 40 && r[0] > r[1] + 80, `${g} ${r}`);
  check(naam, 'kleur lekt niet naar buiten', (await px(850, 80))[2] > (await px(850, 80))[0] && (await px(400, 590))[2] < 150);
  await doek.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await p.locator('#kinderen').screenshot({ path: `shots/spel-${naam}-kleur.png` });
  await p.click('[data-doe="terug"]'); await p.waitForTimeout(200);
  const w = await px(850, 80); check(naam, 'stap terug werkt', w[0] > 250 && w[1] > 250, `${w}`);
  await p.click('[data-doe="print"]'); await p.waitForFunction(() => window.__print, null, { timeout: 8000 }); check(naam, 'printen krijgt een beeld', (await p.evaluate(() => window.__print)) === 1000);
  if (!opt.hasTouch) { const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-doe="bewaar"]')]); check(naam, 'bewaren geeft een bestand', d.suggestedFilename() === 'kleurplaat-siem.png'); await d.saveAs('shots/spel-bewaard.png'); }
  await doek.focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); check(naam, 'kleuren met het toetsenbord', /Vlak 2 is/.test(await p.textContent('.kp-tekst')), await p.textContent('.kp-tekst'));
  await p.click('[data-plaat="samen"]'); check(naam, 'extra plaat zit nog op slot', /vijf keer/.test(await p.textContent('.kp-tekst')));
  await p.reload(); await p.locator('#kinderen').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('[data-kleurplaat]').dataset.klaar === 'siem'); check(naam, 'kleuren blijven bewaard', (await px(130, 830))[0] > (await px(130, 830))[1] + 80);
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
  await p.click('.melding a'); await p.waitForURL(/kleuren/); await p.waitForFunction(() => document.querySelector('[data-kleurplaat]')?.dataset.klaar === 'samen', null, { timeout: 15000 });
  check(naam, 'extra kleurplaat gaat open', true);
  check(naam, 'niets schuift opzij', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.screenshot({ path: `shots/spel-${naam}-samen.png`, fullPage: true });
  await p.click('[data-opnieuw]'); check(naam, 'opnieuw zoeken', /0 van 5/.test(await p.textContent('[data-zoek]')));
  check(naam, 'geen fouten in de console', !fout.length, fout.join(' / '));
  await ctx.close();
}
const alles = { desktop: { viewport: { width: 1440, height: 850 } }, telefoon: { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }, rustig: { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' } };
const wens = process.argv[2];
await Promise.all(Object.entries(alles).filter(([k]) => !wens || k === wens).map(([k, o]) => ronde(k, o).catch((e) => check(k, 'ronde afgemaakt', false, e.message.split('\n').slice(0, 3).join(' ')))));
await b.close();
console.log(`${ok} van ${ok + mis} geslaagd`);
