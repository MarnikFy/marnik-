// Honderd nagespeelde bezoekers. Elk heeft een toestel, een instelling, iets wat hij wil
// doen en een vraag. Ze lopen echt door de site; wat misgaat wordt gemeten, niet bedacht.
// Dit vervangt geen test met echte moeders. Gebruik: node scripts/bezoekers.mjs [deel] [van]
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const base = process.env.BASE || 'http://localhost:4173/';

const T = { // toestellen: breed, hoog, aanraken
  mini: [320, 568, 1], galaxy: [360, 740, 1], iphone: [390, 664, 1], groot: [430, 780, 1], vouw: [344, 760, 1], liggend: [750, 342, 1],
  tablet: [810, 1010, 1], tabletlig: [1080, 740, 1], klein: [1280, 640, 0], laptop: [1440, 800, 0], scherm: [1920, 970, 0], breed: [2560, 1200, 0],
};
// wie | toestel | instelling | doel | vraag
export const bezoekers = `
Moeder van een zoon van 6|iphone||boek|leeftijd
Moeder van een dochter van 7|galaxy||lezen|binnenkant
Moeder van een tweeling van 5|iphone||lezen|leeftijd
Moeder met baby op de arm, één hand vrij|iphone||boek|betalen
Moeder van drie, zoekt een sinterklaascadeau|groot||cadeau|levertijd
Moeder in de trein met slecht bereik|galaxy|traag|boek|verzendkosten
Moeder die 's avonds in bed kijkt|iphone|donker|lezen|gaatover
Moeder van een kind van 9 dat niet graag leest|galaxy||lezen|dikte
Moeder van een bang kind van 6|iphone||lezen|gaatover
Moeder die alles vergelijkt|laptop||meer|prijs
Moeder die verjaardagscadeau zoekt voor morgen|iphone||cadeau|levertijd
Moeder in Antwerpen|galaxy||boek|belgie
Moeder met oude telefoon|mini|traag|boek|betalen
Moeder die weinig online koopt|galaxy||boek|bedrijf
Moeder die graag zelf vilt|tablet||eikeltje|materiaal
Moeder met een peuter en een kind van 7|iphone||eikeltje|veilig
Moeder die een link van een vriendin krijgt|iphone||link|gaatover
Moeder op haar werk in de pauze|klein||boek|verzendkosten
Moeder met migraine|laptop|rustig|lezen|gaatover
Moeder die slecht ziet zonder bril|iphone|vergroot|boek|prijs
Moeder die een traktatie voor de klas zoekt|galaxy||meer|aantallen
Moeder die iets wil terugsturen|iphone||retour|retour
Moeder van een kind met dyslexie|tablet||lezen|binnenkant
Moeder die eerst reacties van anderen wil lezen|iphone||boek|reviews
Moeder die gisteren al iets in de winkelwagen legde|galaxy||terugkomen|betalen
Vader van een dochter van 8|laptop||boek|gaatover
Vader die snel iets wil kopen|groot||boek|betalen
Vader die op zijn telefoon liggend kijkt|liggend||lezen|gaatover
Vader die techniek leuk vindt|scherm||alles|binnenkant
Vader met een heel breed scherm|breed||lezen|gaatover
Vader die voorleest voor het slapen|tablet||alles|voorlezen
Vader die alleen met het toetsenbord werkt|laptop|toets|boek|verzendkosten
Vader met een vouwtelefoon|vouw||meer|prijs
Vader die betaalgegevens niet vertrouwt|laptop||boek|bedrijf
Oma van 68, koopt voor kleinzoon|tablet||cadeau|inpakken
Oma van 74 met grote letters|tablet|vergroot|boek|bellen
Oma die een kaartje mee wil sturen|galaxy||cadeau|kaartje
Oma die het direct naar haar kleinkind wil sturen|iphone||cadeau|anderadres
Oma die niet weet dat je op het boek kunt tikken|tablet||lezen|gaatover
Oma met trillende handen|tablet||boek|bellen
Oma die Helma kent van de markt|laptop||contact|overhelma
Oma zonder mailprogramma|klein||boek|bellen
Opa van 71 op een oude laptop|klein|geen3d|boek|leeftijd
Opa die eerst de voorwaarden leest|laptop||retour|bedrijf
Opa met staar|laptop|vergroot|lezen|prijs
Opa die een boek gesigneerd wil|tablet||boek|gesigneerd
Tante die een kraamcadeau zoekt|iphone||wensbuisje|veilig
Tante met neefjes van 6 en 8|galaxy||meer|verzendkosten
Tante die iets kleins zoekt onder tien euro|iphone||wensbuisje|prijs
Tante in Duitsland|laptop||boek|buitenland
Oom die het mooi ingepakt wil|galaxy||cadeau|inpakken
Peetmoeder die een persoonlijke wens zoekt|iphone||wensbuisje|kiezen
Buurvrouw die een bedankje zoekt|galaxy||wensbuisje|formaat
Vriendin die een kaartje te lang maakt|iphone||langkaartje|kaartje
Juf van groep 3|laptop||lezen|leeftijd
Juf van groep 4 die gaat voorlezen|scherm||alles|voorlezen
Juf die twintig eikeltjes wil|laptop||veel|aantallen
Meester van groep 5|klein||lezen|dikte
Leesconsulent van de bibliotheek|laptop||boek|gegevens
Medewerker van een kinderdagverblijf|tablet||eikeltje|veilig
Intern begeleider die faalangst bespreekt|laptop||lezen|gaatover
Schoolbibliothecaris|scherm||boek|gegevens
Logopedist met leesboekjes in de praktijk|laptop||lezen|binnenkant
Kindercoach|iphone||lezen|gaatover
Boekhandelaar die het boek wil inkopen|laptop||contact|inkoop
Eigenaar van een cadeauwinkel|laptop||contact|inkoop
Recensent van kinderboeken|scherm||alles|gegevens
Journalist van de streekkrant|klein||contact|overhelma
Marktbezoeker die een flyer kreeg|galaxy||boek|overhelma
Verzamelaar van vilten figuren|laptop||eikeltje|formaat
Vilster die techniek wil zien|tablet||wensbuisje|materiaal
Vrouw die een bruiloftscadeau zoekt|iphone||wensbuisje|kiezen
Vrouw die een wensbuisje als troost geeft|galaxy||wensbuisje|lampjes
Student die een cadeau voor zijn nichtje zoekt|galaxy|donker|cadeau|prijs
Au pair die het Nederlands nog leert|iphone||lezen|leeftijd
Kind van 8 op de tablet van thuis|tablet||alles|gaatover
Kind van 9 op een oude telefoon|mini||alles|gaatover
Kind van 7 dat overal op tikt|tablet||tikken|gaatover
Blinde moeder met schermlezer|laptop|toets|lezen|binnenkant
Slechtziende vader met hoog contrast|laptop|contrast|boek|prijs
Dove oma|tablet||contact|bellen
Man met één arm, alleen toetsenbord|laptop|toets|cadeau|inpakken
Vrouw met reuma, grote knoppen nodig|iphone||meer|bellen
Vrouw die duizelig wordt van beweging|iphone|rustig|alles|gaatover
Vrouw met autisme, wil weten wat er gebeurt|laptop|rustig|boek|levertijd
Man met kleurenblindheid|scherm||boek|prijs
Bezoeker met scripts uitgeschakeld|laptop|zonderjs|kijken|prijs
Bezoeker in een privévenster zonder opslag|iphone|geenopslag|boek|cookies
Bezoeker op een computer zonder 3D|klein|geen3d|lezen|gaatover
Bezoeker op hotelwifi|laptop|traag|lezen|gaatover
Bezoeker via Google op de boektitel|iphone||boek|prijs
Bezoeker via Google op de naam Briesie|laptop||contact|overhelma
Bezoeker met een verkeerde link|iphone||fout|contact
Bezoeker die van gedachten verandert|galaxy||leegmaken|retour
Bezoeker die steeds op terug drukt|galaxy||terug|gaatover
Bezoeker die op privacy let|laptop||privacy|cookies
Bezoeker die een klacht heeft|iphone||retour|contact
Bezoeker die de site wil delen|groot||link|gaatover
Bezoeker die zijn aankoop herroept|galaxy||herroepen|retour
Bezoeker met een gebroken buisje|iphone||contact|kapot
`.trim().split('\n').map((r, i) => { const [wie, toestel, inst, doel, vraag] = r.split('|'); return { nr: i + 1, wie, toestel, inst, doel, vraag }; });

// De vragen: staat er ergens op de site een antwoord?
const V = {
  leeftijd: ['Voor welke leeftijd is het?', /6 tot 9 jaar/], binnenkant: ['Hoe zien de bladzijden er vanbinnen uit?', /foto('s)? van de binnenkant|bladzijde uit het echte boek/i],
  betalen: ['Kan ik met iDEAL betalen?', /ideal/i], levertijd: ['Wanneer heb ik het in huis?', /\d+ (tot \d+ )?werkdag/i], verzendkosten: ['Wat kost verzenden?', /€\s2,95/],
  gaatover: ['Waar gaat het verhaal over?', /bang om opgegeten/], dikte: ['Hoe dik is het boek?', /91 bladzijden/], prijs: ['Wat kost het?', /€\s14,95/], belgie: ['Leveren jullie in België?', /(naar|in) België (kan|leveren|versturen|kost)/i],
  buitenland: ['Leveren jullie buiten Nederland?', /buiten Nederland/i], bedrijf: ['Wie zit hierachter, is het een echt bedrijf?', /KvK-nummer<\/dt><dd>\d{8}/], materiaal: ['Waar is het van gemaakt?', /zachte wol/], veilig: ['Is het veilig voor een klein kind?', /kleine onderdelen|jonger dan (3|drie)|geen speelgoed/i],
  aantallen: ['Kan ik er veel tegelijk bestellen?', /(grotere aantallen|meer dan (10|tien))/i], retour: ['Kan ik het terugsturen?', /14 dagen bedenktijd/], reviews: ['Wat vinden anderen ervan?', /reacties van lezers/i], voorlezen: ['Kun je het voorlezen?', /voorlezen kan/i],
  inpakken: ['Kan het ingepakt worden?', /inpakken als cadeau/i], bellen: ['Kan ik ook bellen?', /href="tel:/], kaartje: ['Kan er een kaartje bij?', /persoonlijk kaartje/], anderadres: ['Kan het naar een ander adres?', /ander (bezorg)?adres/i], overhelma: ['Wie is Helma?', /Mijn naam is Helma Buijs/],
  gesigneerd: ['Kan ik het gesigneerd krijgen?', /gesigneerd|handtekening van Helma/i], kiezen: ['Kan ik kiezen wat er in het buisje zit?', /(kiezen|kies) .{0,40}figuurtje/i], formaat: ['Hoe groot is het figuurtje?', /\d+([.,]\d+)? ?(cm|centimeter)/i], lampjes: ['Hoe gaan de lampjes aan?', /batterij/i],
  gegevens: ['Wat zijn ISBN en uitgever?', /9789464915594/], inkoop: ['Kan ik als winkel inkopen?', /(inkopen|wederverkoop|winkeliers)/i], cookies: ['Word ik gevolgd?', /plaatst geen cookies/], contact: ['Hoe bereik ik jullie?', /mailto:/], kapot: ['Wat als er iets kapot is?', /Iets kapot/],
};

const KNOP = { ENTER: 'Enter' };
async function loop(browser, b) {
  const [width, height, touch] = T[b.toestel];
  const z = b.inst === 'vergroot' ? (width > 700 ? 2 : 1.25) : 1; // inzoomen maakt de pagina voor de browser smaller
  const ctx = await browser.newContext({ viewport: { width: Math.round(width / z), height: Math.round(height / z) }, deviceScaleFactor: z, hasTouch: !!touch, isMobile: !!touch, javaScriptEnabled: b.inst !== 'zonderjs', colorScheme: b.inst === 'donker' ? 'dark' : 'light', reducedMotion: b.inst === 'rustig' ? 'reduce' : 'no-preference', forcedColors: b.inst === 'contrast' ? 'active' : 'none' });
  if (b.inst === 'geen3d') await ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); }; });
  if (b.inst === 'geenopslag') await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('dicht'); } }); Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('dicht'); } }); });
  const p = await ctx.newPage();
  p.setDefaultTimeout(9000);
  const fouten = [], hinder = new Set();
  p.on('pageerror', (e) => fouten.push(e.message.slice(0, 90)));
  if (b.inst === 'traag') { const c = await ctx.newCDPSession(p); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 90000, uploadThroughput: 40000 }); }
  const t0 = Date.now(); let stappen = 0;
  const toets = b.inst === 'toets';
  // Kijkt op elk scherm of er iets buiten beeld valt, over elkaar staat of te klein is
  const kijk = async () => {
    for (const h of await p.evaluate(() => {
      const uit = [], vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && +s.opacity > 0.05 && !e.closest('[hidden]') && e.checkVisibility(); };
      const pad = location.pathname.split('/').pop() || 'index.html';
      if (document.documentElement.scrollWidth > innerWidth + 1) uit.push(`${pad}: pagina schuift ${document.documentElement.scrollWidth - innerWidth}px opzij`);
      const kn = [...document.querySelectorAll('a.btn, button, .cartbtn, .check, summary, .foot a')].filter(vis);
      for (const e of kn) { const r = e.getBoundingClientRect(); if (r.height < 24) uit.push(`${pad}: knop "${(e.innerText || e.ariaLabel || '').trim().slice(0, 24)}" is ${Math.round(r.height)}px hoog`); if (r.right > innerWidth + 1 || r.left < -1) uit.push(`${pad}: "${(e.innerText || e.ariaLabel || '').trim().slice(0, 24)}" valt buiten beeld`); }
      const hero = document.querySelector('.hero');
      if (hero && scrollY < 50) { const el = [...hero.querySelectorAll('.title h1, .title p, .hint strong, .btn, .round'), ...document.querySelectorAll('.bar .btn, .bar .mark')].filter(vis); for (let i = 0; i < el.length; i++) for (let j = i + 1; j < el.length; j++) { if (el[i].contains(el[j]) || el[j].contains(el[i])) continue; const a = el[i].getBoundingClientRect(), c = el[j].getBoundingClientRect(); const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 4 && h > 4) uit.push(`${pad}: "${el[i].innerText.trim().slice(0, 18) || el[i].ariaLabel}" en "${el[j].innerText.trim().slice(0, 18) || el[j].ariaLabel}" over elkaar`); } }
      for (const e of document.querySelectorAll('.card strong, .card small, .btn, h1, h2')) if (vis(e) && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') uit.push(`${pad}: tekst "${e.innerText.slice(0, 24)}" past niet`);
      return [...new Set(uit)];
    })) hinder.add(h);
  };
  const naar = async (u) => { await p.goto(base + u, { waitUntil: 'load' }); await p.waitForTimeout(250); };
  const druk = async (sel) => { const l = p.locator(sel).filter({ visible: true }).first(); if (toets) { await l.focus(); await p.keyboard.press(KNOP.ENTER); } else await l.click(); stappen++; await p.waitForTimeout(b.inst === 'rustig' ? 400 : 120); };
  const open = async () => { const tekst = await p.evaluate(() => document.body.classList.contains('textmode')); if (tekst) return 'tekst'; if (toets) { await p.focus('#open'); await p.keyboard.press('Enter'); } else await p.click('#stage', { position: { x: Math.round(await p.evaluate(() => innerWidth / 2)), y: Math.round(await p.evaluate(() => document.getElementById('boek').clientHeight * 0.5)) } }); stappen++; await p.waitForFunction(() => window.__briesie?.book.state().mode === 'open', null, { timeout: 20000 }); return 'boek'; };
  const inwagen = async (n = 1) => { await p.waitForTimeout(350); const r = await p.evaluate(() => ({ open: document.getElementById('winkelwagen').open, n: +document.querySelector('[data-cart-count]').textContent, mail: document.getElementById('ww-mail').href || document.getElementById('ww-pay').href, knop: document.getElementById('ww-mail').getBoundingClientRect().bottom <= innerHeight + 1 })); if (!r.open || r.n < n) throw new Error('product niet in de winkelwagen'); if (!r.knop) hinder.add('winkelwagen: bestelknop buiten beeld'); await kijk(); return r; };
  const boek = async () => { await naar(''); await kijk(); await druk('.buybar [data-add="boek"]'); await inwagen(); };
  const doe = {
    boek,
    async lezen() { await naar(''); await kijk(); if (await open() === 'tekst') { if (await p.evaluate(() => document.getElementById('lezen').innerText.length) < 300) throw new Error('geen tekst te lezen'); return; } await kijk(); await druk('#next'); await p.waitForFunction(() => { const s = window.__briesie.book.state(); return s.mode === 'open' && s.spread === 1; }, null, { timeout: 15000 }); await kijk(); },
    async alles() { await doe.lezen(); for (let i = 0; i < 12 && !(await p.evaluate(() => document.getElementById('next').disabled)); i++) { await druk('#next'); await p.waitForFunction(() => window.__briesie.book.state().mode === 'open', null, { timeout: 15000 }); } if (!(await p.evaluate(() => document.getElementById('next').disabled))) throw new Error('einde niet bereikt'); await kijk(); },
    async tikken() { await naar(''); await open(); for (const [x, y] of [[0.3, 0.4], [0.7, 0.5], [0.5, 0.3], [0.8, 0.6], [0.2, 0.5], [0.6, 0.45]]) { await p.mouse.click((await p.evaluate(() => innerWidth)) * x, (await p.evaluate(() => document.getElementById('boek').clientHeight)) * y); await p.waitForTimeout(90); stappen++; } await p.waitForFunction(() => window.__briesie.book.state().mode !== 'busy', null, { timeout: 15000 }); },
    async cadeau() { await naar(''); await druk('.card-link[href$="cadeaupakket.html"]'); await p.waitForURL(/cadeaupakket/); await kijk(); await druk('.pp-info [data-add]'); await inwagen(); await p.check('#ww-wrap'); await p.check('#ww-kaart'); await p.fill('#ww-card', 'Voor Saar'); const m = decodeURIComponent((await inwagen()).mail); if (!/Voor Saar/.test(m) || !/cadeau: ja/i.test(m)) throw new Error('kaartje of verpakking niet in de bestelling'); },
    async langkaartje() { await doe.cadeau(); await p.fill('#ww-card', 'x'.repeat(260)).catch(() => {}); const n = await p.evaluate(() => document.getElementById('ww-card').value.length); const uitleg = await p.evaluate(() => /tekens/.test(document.querySelector('.cart-extra').innerText)); if (n >= 200 && !uitleg) hinder.add('kaartje: tekst stopt bij 200 tekens zonder uitleg'); },
    async meer() { await naar(''); await druk('.card [data-add="boek"]'); await druk('.cart [data-close]'); await druk('.card [data-add="wensbuisje"]'); await druk('.cart [data-close]'); await druk('.card [data-add="eikeltje"]'); await inwagen(3); if (!/gratis/.test(await p.textContent('#ww-ship'))) throw new Error('gratis verzending niet gerekend'); },
    async veel() { await naar('eikeltje.html'); await druk('[data-add="eikeltje"]'); for (let i = 0; i < 9; i++) await druk('.cart [data-d="1"]'); if (await p.evaluate(() => document.querySelector('.cart [data-d="1"]').disabled) && !/mail/i.test(await p.evaluate(() => document.querySelector('.cart-lines').innerText))) hinder.add('winkelwagen: bij 10 stuks stopt de plus zonder uitleg'); },
    async eikeltje() { await naar(''); await druk('.card-link[href$="eikeltje.html"]'); await p.waitForURL(/eikeltje/); await kijk(); await druk('.pp-info [data-add]'); await inwagen(); },
    async wensbuisje() { await naar(''); await druk('.card-link[href$="wensbuisje.html"]'); await p.waitForURL(/wensbuisje/); await kijk(); await druk('.pp-info [data-add]'); await inwagen(); },
    async link() { await naar('#een-eikeltje-dat-tot-leven-komt'); await p.waitForFunction(() => window.__briesie?.book.state().spread === 3, null, { timeout: 20000 }); await kijk(); },
    async contact() { await naar(''); await druk('.foot a[href$="contact.html"]'); await p.waitForURL(/contact/); await kijk(); if (!(await p.locator('main a[href^="mailto:"]').first().isVisible())) throw new Error('geen contactadres'); },
    async retour() { await naar(''); await druk('.foot a[href$="retour.html"]'); await p.waitForURL(/retour/); await kijk(); await druk('main a[href$="herroepen.html"]'); await p.waitForURL(/herroepen/); await kijk(); },
    async herroepen() { await naar(''); await druk('.foot a[href$="herroepen.html"]'); await p.waitForURL(/herroepen/); await p.fill('#h-naam', 'A'); await p.fill('#h-mail', 'a@example.com'); await p.fill('#h-nr', '1'); await druk('#herroep [type=submit]'); if (!/klaar/.test(await p.textContent('#h-klaar'))) throw new Error('geen bevestiging'); },
    async privacy() { await naar(''); await druk('.foot a[href$="privacy.html"]'); await p.waitForURL(/privacy/); await kijk(); },
    async terugkomen() { await boek(); await naar('verzending.html'); await naar(''); if ((await p.textContent('[data-cart-count]')) !== '1') throw new Error('winkelwagen leeg na terugkomen'); },
    async leegmaken() { await boek(); await druk('.cart [data-d="-1"]'); if (!(await p.locator('.cart-empty').isVisible())) throw new Error('lege winkelwagen niet zichtbaar'); await kijk(); },
    async terug() { await naar(''); await p.locator('#winkel').scrollIntoViewIfNeeded(); await druk('.card-link[href$="wensbuisje.html"]'); await p.waitForURL(/wensbuisje/); await p.goBack(); await p.waitForTimeout(700); const y = await p.evaluate(() => scrollY); if (y < 300) hinder.add('terugknop: je begint weer bovenaan in plaats van bij de winkel'); },
    async fout() { await naar('404.html'); await kijk(); await druk('main a[href*="index.html"]'); await p.waitForURL(/index|\/$/); },
    async kijken() { await naar(''); await kijk(); const t = await p.evaluate(() => 0).catch(() => 0); void t; const html = await p.content(); if (!/In winkelwagen[\s\S]*wensbuisje\.html/.test(html.split('id="winkel"')[1]?.split('id="vragen"')[0] || '')) throw new Error('winkel is leeg'); if (!/PLOP/.test(html.split('id="lezen"')[1]?.split('</section>')[0] || '')) throw new Error('verhalen ontbreken'); },
  };
  let ok = true, reden = '';
  try { await doe[b.doel](); } catch (e) { ok = false; reden = e.message.split('\n')[0].slice(0, 120); await p.screenshot({ path: `shots/bezoeker-${b.nr}.png` }).catch(() => {}); }
  await ctx.close();
  const geenHover = [...hinder];
  return { ...b, ok, reden, stappen, sec: +((Date.now() - t0) / 1000).toFixed(1), hinder: geenHover, fouten };
}

const [deel = 1, van = 1] = process.argv.slice(2).map(Number);
const alles = fs.readdirSync('dist').filter((f) => f.endsWith('.html')).map((f) => fs.readFileSync(`dist/${f}`, 'utf8')).join('\n').replace(/<span class="todo-inline">.*?<\/span>/g, '') + fs.readFileSync('src/content.js', 'utf8');
const mee = bezoekers.filter((b) => b.nr % van === deel % van);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const uit = []; const rij = [...mee];
await Promise.all([0, 1].map(async () => { while (rij.length) { const b = rij.shift(); const r = await loop(browser, b); const [vr, re] = V[b.vraag]; uit.push({ ...r, vraagtekst: vr, antwoord: re.test(alles) }); } }));
await browser.close();
fs.writeFileSync(`shots/bezoekers-${deel}.json`, JSON.stringify(uit, null, 1));
console.log(`deel ${deel}: ${uit.filter((u) => u.ok).length} van ${uit.length} gelukt`);
