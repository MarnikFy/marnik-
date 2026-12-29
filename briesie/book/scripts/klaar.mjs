// Kijkt of de site voor het publiek online mag. Draait vóór `npm run publiceren` en
// stopt als er iets ontbreekt dat een webwinkel volgens de wet moet laten zien.
import fs from 'fs';
import { bedrijf } from '../src/bedrijf.js';
import { shop, canCheckout } from '../src/shop.js';
import { products } from '../src/content.js';

const moet = [];
const beter = [];
const namen = { handelsnaam: 'handelsnaam', eigenaar: 'naam van de eigenaar', adres: 'vestigingsadres', kvk: 'KvK-nummer', btw: 'btw-nummer of vrijstelling', retouradres: 'retouradres', bezorging: 'bezorging (vervoerder, dagen, België)', bezorgdienst: 'naam van de bezorgdienst' };
for (const [k, n] of Object.entries(namen)) if (!bedrijf[k].trim()) moet.push(`${n} (src/bedrijf.js, ${k})`);
if (bedrijf.kvk && !/^\d{8}$/.test(bedrijf.kvk)) moet.push('KvK-nummer moet uit 8 cijfers bestaan');
if (bedrijf.btw && !/^(NL\d{9}B\d{2}|Vrijgesteld.*)$/i.test(bedrijf.btw)) moet.push('btw-nummer heeft niet de vorm NL123456789B01');
if (!/^https:\/\/[a-z0-9.-]+$/.test(bedrijf.site)) moet.push('adres van de website klopt niet (src/bedrijf.js, site)');
for (const f of ['echt/kaft.webp', 'echt/siem.webp', 'echt/figuur-groen.webp', 'echt/stofje.webp', 'echt/wensbuisje-1.webp', 'poster-wide.webp', 'poster-tall.webp', 'deel.jpg', 'icoon-32.png', 'icoon-180.png']) if (!fs.existsSync(`public/${f}`)) moet.push(`beeld ontbreekt: public/${f}`);
if (!canCheckout(products.map((p) => p.id))) beter.push(`online afrekenen staat uit${shop.domain ? ': niet elk product heeft een variantnummer' : ''} (src/shop.js); bestellen gaat per mail`);
if (!bedrijf.herroepUrl) beter.push('herroepen gaat via een mail van de klant; stuur zelf direct een ontvangstbevestiging, of vul herroepUrl in');
for (const p of products) if (p.tekening) beter.push(`${p.short}: nog geen foto, er staat een tekening`);

for (const t of beter) console.log(`LET OP     ${t}`);
for (const t of moet) console.log(`ONTBREEKT  ${t}`);
console.log(moet.length ? `\nNog niet klaar voor het publiek: ${moet.length} punten ontbreken.` : '\nAlles wat verplicht is, is ingevuld.');
process.exit(moet.length ? 1 : 0);
