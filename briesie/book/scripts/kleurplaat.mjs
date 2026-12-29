// Maakt de kleurplaten: alleen de zwarte lijnen uit de tekeningen, dus niets bijgetekend.
// Bron: ../bestanden-lokaal (niet in git). Uitvoer: public/echt/kleur-*.webp
import sharp from 'sharp';

const N = 1000;
const leeg = { r: 0, g: 0, b: 0, alpha: 0 };
async function lijnen(bron, { draai = 0, grens = 60, klein = 60, wit = 40, breed = 900, hoog = 900, aarde = false }) {
  const { data, info } = await sharp(await sharp(bron).ensureAlpha().rotate(draai, { background: leeg }).png().toBuffer()).trim({ background: leeg, threshold: 8 })
    .resize({ width: breed, height: hoog, fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  if (process.env.KIJK) console.log(bron, w, h, info.channels);
  const grijs = new Float32Array(w * h), dicht = new Uint8Array(w * h), rood = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], v = Math.max(r, g, b), y = i / w / h;
    let a = data[i * 4 + 3] / 255;
    // Opspattende aarde bij de voeten: bruin, niet groen of blauw. Die laten we weg.
    if (aarde && y > 0.74 && v > 30 && g < r + 6 && b < 120) a = 0;
    dicht[i] = a > 0.5 ? 1 : 0;
    rood[i] = dicht[i] && r > g + 45 && r > b + 45 ? 1 : dicht[i] && g > r + 25 ? 2 : 0;
    grijs[i] = a < 0.5 ? 255 : Math.max(0, Math.min(255, ((v - grens + 22) / 44) * 255));
  }
  // Haar, armen, benen en blad hebben niet overal een zwarte rand. De rand van de tekening
  // zelf en de grens tussen rood haar en groene huid worden een lijntje, zodat elk vlak dicht is.
  const m = 3;
  for (let y = m; y < h - m; y++) for (let x = m; x < w - m; x++) {
    const i = y * w + x;
    const buren = [i - m, i + m, i - m * w, i + m * w, i - 2 - 2 * w, i + 2 - 2 * w, i - 2 + 2 * w, i + 2 + 2 * w];
    if (dicht[i] && (!aarde || y < h * 0.74) && buren.some((j) => !dicht[j])) grijs[i] = 0;
    if (aarde && rood[i] === 1 && buren.some((j) => rood[j] === 2)) grijs[i] = 0;
  }
  const lijn = Uint8Array.from(grijs, (v) => (v < 128 ? 1 : 0));
  // Losse stipjes in de lijn (wit) en in de vlakken (zwart) weghalen.
  const veeg = (soort, max, naar) => {
    const gezien = new Uint8Array(w * h);
    for (let s = 0; s < w * h; s++) {
      if (gezien[s] || lijn[s] !== soort) continue;
      const rij = [s]; gezien[s] = 1;
      for (let k = 0; k < rij.length; k++) {
        const i = rij[k], x = i % w;
        for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !gezien[j] && lijn[j] === soort) { gezien[j] = 1; rij.push(j); }
      }
      if (rij.length < max) for (const i of rij) { lijn[i] = 1 - soort; grijs[i] = naar; }
    }
  };
  veeg(1, klein, 255);
  veeg(0, wit, 0);
  const uit = Buffer.alloc(w * h);
  // Strak zwart, met een zachte rand van één pixel.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0, s = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; s++; n += lijn[Y * w + X]; }
    const i = y * w + x;
    uit[i] = Math.round(255 * (1 - Math.min(1, (n / s) * 1.5)));
    if (lijn[i] && n > 5) uit[i] = 0;
  }
  return { w, h, png: await sharp(uit, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer() };
}
const vel = (delen) => sharp({ create: { width: N, height: N, channels: 3, background: '#fff' } })
  .composite(delen.map((d) => ({ input: d.f.png, left: d.x, top: d.y, blend: 'multiply' }))).greyscale();

const siemBron = '../bestanden-lokaal/siem.png', groenBron = '../bestanden-lokaal/figuur-groen-bron.png';
const siemO = { grens: 34, klein: 260, wit: 70 }, groenO = { grens: 48, klein: 160, wit: 60, draai: 86, aarde: true };
const midden = (f) => ({ f, x: Math.round((N - f.w) / 2), y: Math.round((N - f.h) / 2) });
await vel([midden(await lijnen(siemBron, siemO))]).webp({ lossless: true }).toFile('public/echt/kleur-siem.webp');
await vel([midden(await lijnen(groenBron, groenO))]).webp({ lossless: true }).toFile('public/echt/kleur-monster.webp');
const a = await lijnen(groenBron, { ...groenO, breed: 600, hoog: 640, klein: 90, wit: 30 });
const b = await lijnen(siemBron, { ...siemO, breed: 490, hoog: 490, klein: 90, wit: 40 });
await vel([{ f: a, x: 20, y: 90 }, { f: b, x: 500, y: 480 }]).webp({ lossless: true }).toFile('public/echt/kleur-samen.webp');
console.log('kleurplaten klaar');
