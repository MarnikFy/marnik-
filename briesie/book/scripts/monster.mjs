// Zet het groene monster in dezelfde houding als op de kaft: beide voeten op
// vlakke grond. Bron: de vrijstaande tekening in ../bestanden-lokaal/.
import sharp from 'sharp';

const src = '../bestanden-lokaal/figuur-groen-bron.png';
const angle = Number(process.argv[2] ?? 86); // graden met de klok mee
const leeg = { r: 0, g: 0, b: 0, alpha: 0 };
const gedraaid = await sharp(src).ensureAlpha().rotate(angle, { background: leeg }).png().toBuffer();
const los = await sharp(gedraaid).trim({ background: leeg, threshold: 8 }).raw().toBuffer({ resolveWithObject: true });

// De tekening had op de hak van de voorste voet twee bobbels die op tenen leken.
// Die worden vervangen door één ronde hak: het groen van de voet ernaast, gespiegeld,
// met een vloeiende lijn eromheen. Maten in pixels van de uitgesneden tekening (554 x 662).
const { data: px, info: { width: w, height: h } } = los;
if (w !== 554 || h !== 662) throw new Error(`Andere bron (${w} x ${h}): controleer de plek van de hak.`);
const Z = 4.505, X = (x) => x / Z, Y = (y) => 410 + y / Z; // van de vergrote uitsnede terug naar de tekening
const rand = `M ${X(676)} ${Y(668)} C ${X(722)} ${Y(748)} ${X(738)} ${Y(850)} ${X(700)} ${Y(922)} C ${X(672)} ${Y(974)} ${X(626)} ${Y(996)} ${X(572)} ${Y(993)}`;
const masker = async (d, stijl) => (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="${d}" ${stijl}/></svg>`)).ensureAlpha().extractChannel(3).raw().toBuffer());
const binnen = await masker(`${rand} L ${X(572)} ${Y(700)} Z`, 'fill="#000"');
const lijn = await masker(rand, `fill="none" stroke="#000" stroke-width="${26 / Z}" stroke-linecap="round"`);
const oud = Buffer.from(px);
const spiegel = Math.round(X(598));
for (let y = Math.round(Y(728)); y < Math.round(Y(1010)); y++) {
  // Gemiddeld groen van deze rij, voor plekken waar de spiegeling een zwarte lijn raakt.
  const som = [0, 0, 0]; let n = 0;
  for (let x = spiegel - 14; x < spiegel; x++) { const i = (y * w + x) * 4; if (oud[i + 1] > 70) { for (let k = 0; k < 3; k++) som[k] += oud[i + k]; n++; } }
  for (let x = spiegel; x < Math.round(X(745)); x++) {
    const i = (y * w + x) * 4, m = binnen[y * w + x] / 255;
    if (m > 0) {
      const j = (y * w + 2 * spiegel - x) * 4, goed = oud[j + 1] > 70 && oud[j + 1] > oud[j] + 30;
      const licht = 1 + 0.16 * Math.min(1, (x - spiegel) / 22); // langs de rand is de voet wat lichter
      for (let k = 0; k < 3; k++) { const v = goed ? oud[j + k] : n ? som[k] / n : [38, 140, 28][k]; px[i + k] = Math.min(255, Math.round(v * licht * m + px[i + k] * (1 - m))); }
      px[i + 3] = 255;
    } else if (y < Y(960) && (Math.max(px[i], px[i + 1], px[i + 2]) < 60 || px[i + 1] > px[i] + 20)) px[i + 3] = 0; // restje van de oude lijn
  }
}
for (let i = 0; i < w * h; i++) {
  const m = lijn[i] / 255;
  if (!m) continue;
  for (let k = 0; k < 3; k++) px[i * 4 + k] = Math.round(10 * m + px[i * 4 + k] * (px[i * 4 + 3] / 255) * (1 - m));
  px[i * 4 + 3] = Math.max(px[i * 4 + 3], lijn[i]);
}
const info = await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize({ height: 640 }).webp({ quality: 86, alphaQuality: 90 }).toFile('public/echt/figuur-groen.webp');
console.log('figuur-groen.webp', info.width, 'x', info.height, Math.round(info.size / 1024), 'KB');
