// Zet het groene monster in dezelfde houding als op de kaft: beide voeten op
// vlakke grond. Bron: de vrijstaande tekening in ../bestanden-lokaal/.
import sharp from 'sharp';

const src = '../bestanden-lokaal/figuur-groen-bron.png';
const angle = Number(process.argv[2] ?? 86); // graden met de klok mee
const leeg = { r: 0, g: 0, b: 0, alpha: 0 };
const gedraaid = await sharp(src).ensureAlpha().rotate(angle, { background: leeg }).png().toBuffer();
const los = await sharp(gedraaid).trim({ background: leeg, threshold: 8 }).png().toBuffer();
const info = await sharp(los).resize({ height: 640 }).webp({ quality: 86, alphaQuality: 90 }).toFile('public/echt/figuur-groen.webp');
console.log('figuur-groen.webp', info.width, 'x', info.height, Math.round(info.size / 1024), 'KB');
