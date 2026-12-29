// Maakt wat afgeleid is van de echte beelden: kleine versies voor kaartjes en
// winkelwagen, het pictogram van de site en het plaatje dat WhatsApp, Facebook en
// Pinterest tonen als iemand de link deelt.
import { createRequire } from 'module';
import fs from 'fs';
import sharp from 'sharp';
const require = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');

const echt = 'public/echt';
for (const f of fs.readdirSync(echt).filter((f) => /^(kaft|wensbuisje-\d)\.webp$/.test(f))) {
  await sharp(`${echt}/${f}`).resize({ width: 480 }).webp({ quality: 78 }).toFile(`${echt}/${f.replace('.webp', '-klein.webp')}`);
}

// Pictogram: het hoofd van Siem op het geel van de site.
const siem = sharp(`${echt}/siem.webp`);
const { width: w } = await siem.metadata();
const kop = await sharp(`${echt}/siem.webp`).extract({ left: Math.round(w * 0.2), top: Math.round(w * 0.2), width: Math.round(w * 0.54), height: Math.round(w * 0.54) }).png().toBuffer();
for (const s of [32, 180, 512]) {
  const rand = Math.round(s * 0.04);
  const in_ = await sharp(kop).resize(s - rand * 2, s - rand * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  await sharp({ create: { width: s, height: s, channels: 3, background: '#fff1b3' } }).composite([{ input: in_, left: rand, top: rand }]).png({ palette: s > 32 }).toFile(`public/icoon-${s}.png`);
}

const b64 = (f, t = 'webp') => `data:image/${t};base64,${fs.readFileSync(f).toString('base64')}`;
const font = fs.readFileSync('node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2').toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
@font-face{font-family:N;src:url(data:font/woff2;base64,${font});font-weight:200 1000}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#fff1b3;font-family:N;color:#17362b;position:relative;overflow:hidden}
.k{position:absolute;left:84px;top:48px;height:534px;border:3px solid #17362b;border-radius:8px;box-shadow:9px 9px 0 #17362b;transform:rotate(-3deg)}
div{position:absolute;left:560px;top:120px;width:580px}h1{margin:0;font-size:92px;line-height:1;font-weight:900;color:#d12c82;letter-spacing:-.02em}
h2{margin:10px 0 26px;font-size:42px;font-weight:700;color:#d12c82}p{margin:0;font-size:32px;font-weight:700;line-height:1.35}
.s{position:absolute;right:56px;bottom:26px;height:210px}</style>
<img class="k" src="${b64(`${echt}/kaft.webp`)}"><div><h1>Eikeltje Siem</h1><h2>en het betoverende stofje</h2><p>Kinderboek van Helma Buijs</p></div><img class="s" src="${b64(`${echt}/siem.webp`)}">`);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(200);
await sharp(await page.screenshot()).jpeg({ quality: 84, mozjpeg: true }).toFile('public/deel.jpg');
await browser.close();
for (const f of ['public/deel.jpg', 'public/icoon-32.png', 'public/icoon-180.png', `${echt}/kaft-klein.webp`]) console.log(f, Math.round(fs.statSync(f).size / 1024), 'KB');
