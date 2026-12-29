// Schermafbeeldingen van alle pagina's en de winkelwagen, desktop en telefoon.
// Meldt ook zijwaarts scrollen en fouten in de console.
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/');
const { chromium, devices } = require('playwright');
const base = process.env.BASE || 'http://localhost:4173/';
const only = process.argv.slice(2);
const pages = ['', 'boek.html', 'cadeaupakket.html', 'wensbuisje.html', 'eikeltje.html', 'verzending.html', 'retour.html', 'herroepen.html', 'contact.html', 'voorwaarden.html', 'privacy.html', '404.html'];
fs.mkdirSync('shots', { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, prof] of Object.entries({ desktop: { viewport: { width: 1280, height: 800 } }, mobile: { ...devices['iPhone 13'], deviceScaleFactor: 1 } })) {
  const ctx = await browser.newContext(prof);
  await ctx.addInitScript(() => { window.__direct = true; }); // het 3D boek meteen laden, zoals op een toestel met grafische kaart
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/404|Failed to load resource/.test(m.text()) && errors.push(m.text()));
  for (const url of pages) {
    const tag = url.replace('.html', '') || 'home';
    if (only.length && !only.includes(tag)) continue;
    await page.goto(base + url, { waitUntil: 'load' });
    if (tag === 'home') await page.waitForFunction(() => window.__briesie?.ready, null, { timeout: 60000 });
    await page.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.complete || new Promise((r) => { i.onload = i.onerror = r; }))); });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `shots/p-${name}-${tag}.png`, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(name, tag, 'zijwaarts:', overflow, 'px | fouten:', errors.length ? errors.splice(0).slice(0, 2) : 'geen');
  }
  // De winkelwagen met twee producten
  if (!only.length || only.includes('cart')) {
    await page.goto(base + 'boek.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.click('.pp-info [data-add="boek"]');
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/p-${name}-cart1.png` });
    await page.click('.cart .x');
    await page.click('[data-products] [data-add="wensbuisje"]');
    await page.check('#ww-wrap');
    await page.fill('#ww-card', 'Fijne verjaardag');
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/p-${name}-cart2.png` });
  }
  await ctx.close();
}
await browser.close();
