// Vergelijkt de teksten van Helma en van de oude site op de nieuwe site met de bron.
// Bron: de citaten in ../INHOUD.md en, als die er is, de oude site in ../bestanden-lokaal/.
// Geslaagd bij nul verschillen. Gedachtestreepjes in de bron tellen als "...",
// omdat die bewust zijn vervangen (zie INHOUD.md).
import fs from 'fs';
import { stories, products } from '../src/content.js';

const norm = (s) => s
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'")
  .replace(/\s*[—–]\s*/g, '... ').replace(/\.\.\.\s*\.\.\./g, '...').replace(/^>\s?/gm, '')
  .replace(/\s+/g, ' ').trim();

let bron = norm(fs.readFileSync('../INHOUD.md', 'utf8'));
const oud = '../bestanden-lokaal/oude-site/index-los.html';
const heeftOud = fs.existsSync(oud);
if (heeftOud) bron += ' ' + norm(fs.readFileSync(oud, 'utf8'));

// Bewuste afwijkingen van de bron, met de reden.
const afwijking = {
  'Heel voorzichtig, maar dan ineens... PLOP! Twee bruine armpjes en... PLOP! Twee kleine beentjes met rode schoentjes, die zomaar kunnen bewegen!':
    'gedachtestreepjes weggehaald; daardoor begint "Twee" na PLOP! met een hoofdletter',
};
const zinnen = [];
for (const s of stories) for (const b of s.pages.flat()) if (['p', 'tag', 'big'].includes(b.t) && b.text.length > 25 && !b.eigen) zinnen.push([s.title, b.text]);
for (const p of products) if (!p.eigen) zinnen.push([p.short, p.text]);

const mis = zinnen.filter(([, t]) => !bron.includes(norm(t)) && !afwijking[t]);
for (const [t, r] of Object.entries(afwijking)) console.log(`BEWUST  | ${t.slice(0, 50)}... | ${r}`);
for (const [w, t] of mis) console.log(`VERSCHIL | ${w} | ${t}`);
console.log(`${zinnen.length - mis.length} van ${zinnen.length} teksten komen letterlijk uit de bron${heeftOud ? '' : ' (oude site niet gevonden, alleen INHOUD.md)'}`);
process.exit(mis.length ? 1 : 0);
