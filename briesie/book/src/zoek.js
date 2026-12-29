// Siem is bang om opgegeten te worden, dus hij verstopt zich. Vijf plekken op de site;
// wie ze alle vijf vindt, leest hoe Siem tot leven kwam. Alleen in de browser bewaard.
import { plofOp, rustig } from './stofje.js';

const KEY = 'briesie-siem';
const VERHAAL = './index.html#een-eikeltje-dat-tot-leven-komt';
export const plekken = [
  ['verhaal', 'Onder de redenen om het boek te kiezen', './index.html#het-boek'],
  ['vragen', 'Onder de veelgestelde vragen', './index.html#vragen'],
  ['boek', 'Bij het boek in de winkel', './boek.html'],
  ['buisje', 'Bij het wensbuisje', './wensbuisje.html'],
  ['pakket', 'Bij het cadeaupakket', './cadeaupakket.html'],
];
let gevonden = [];
const lees = () => {
  try { const r = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(r)) gevonden = plekken.map(([id]) => id).filter((id) => r.includes(id)); } catch { /* privévenster */ }
};
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(gevonden)); } catch { /* privévenster */ } };
export const alles = () => gevonden.length === plekken.length;

let melding;
function meld(html) {
  if (!melding) {
    melding = Object.assign(document.createElement('div'), { className: 'melding' });
    melding.setAttribute('role', 'status');
    document.body.append(melding);
  }
  melding.innerHTML = html;
  melding.classList.add('aan');
  clearTimeout(meld.t);
  meld.t = setTimeout(() => melding.classList.remove('aan'), alles() ? 12000 : 4500);
}

function toon() {
  for (const el of document.querySelectorAll('[data-zoek]')) {
    el.innerHTML = `<ul class="zoek-lijst">${plekken.map(([id, tip, url]) => { const ja = gevonden.includes(id); return `<li class="${ja ? 'ja' : ''}"><img src="./echt/siem.webp" alt="" width="553" height="560" loading="lazy" />${ja ? '<span>Gevonden</span>' : `<a href="${url}">${tip}</a>`}</li>`; }).join('')}</ul>
      ${alles() ? `<div class="row"><a class="btn btn-solid" href="${VERHAAL}">Lees hoe Siem tot leven kwam</a><button class="btn" type="button" data-opnieuw>Opnieuw zoeken</button></div>` : ''}`;
  }
  for (const b of document.querySelectorAll('.verstopt')) b.hidden = gevonden.includes(b.dataset.siem);
}

function vind(b) {
  if (b.dataset.weg) return;
  b.dataset.weg = '1';
  gevonden.push(b.dataset.siem);
  bewaar();
  const over = 5 - gevonden.length;
  const klaar = () => { delete b.dataset.weg; toon(); };
  meld(over ? `<p><strong>Gevonden!</strong> Nog ${over} te gaan.</p><a href="./index.html#siem-zoeken">Waar zit hij nog?</a>` : `<p><strong>Je hebt Siem vijf keer gevonden!</strong></p><a class="btn btn-solid" href="${VERHAAL}">Lees hoe hij tot leven kwam</a>`);
  if (rustig) return klaar();
  plofOp(b, 40);
  b.classList.add('eruit');
  b.firstElementChild.animate(
    [{ transform: 'translateY(6%)' }, { transform: 'translateY(-80%) rotate(-8deg)', offset: 0.45 }, { transform: 'translateY(-84%) rotate(6deg)', offset: 0.6, opacity: 1 }, { transform: 'translate(60%, -150%) rotate(20deg)', opacity: 0 }],
    { duration: 950, easing: 'ease-in-out', fill: 'forwards' },
  ).onfinish = () => { klaar(); b.classList.remove('eruit'); b.firstElementChild.getAnimations().forEach((a) => a.cancel()); };
}

lees();
for (const b of document.querySelectorAll('.verstopt')) {
  b.addEventListener('click', () => vind(b));
  // Hij piept pas omhoog als de plek in beeld komt.
  new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { b.classList.add('piep'); o.disconnect(); } }, { threshold: 0.6 }).observe(b);
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-opnieuw]')) { gevonden = []; bewaar(); toon(); } });
addEventListener('pageshow', (e) => { if (e.persisted) { lees(); toon(); } });
toon();
