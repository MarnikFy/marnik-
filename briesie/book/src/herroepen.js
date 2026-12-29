// Het herroepingsformulier. Er is geen eigen server: het formulier maakt een mail
// klaar. Staat de pagina van Shopify in bedrijf.js, dan gaat de bezoeker daarheen.
import './site.js';
import { bedrijf } from './bedrijf.js';

if (/^https:\/\//.test(bedrijf.herroepUrl)) location.replace(bedrijf.herroepUrl);

const form = document.getElementById('herroep');
const deel = document.getElementById('h-deel');
const welk = document.getElementById('h-welk');
form.addEventListener('change', () => {
  deel.hidden = form.wat.value !== 'deel';
  welk.required = !deel.hidden;
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const tekst = [
    'Hierbij herroep ik mijn aankoop bij Briesie.', '',
    `Naam: ${form.naam.value.trim()}`,
    `E-mailadres: ${form.mail.value.trim()}`,
    `Bestelnummer of besteldatum: ${form.nummer.value.trim()}`,
    form.wat.value === 'deel' ? `Het gaat om: ${welk.value.trim()}` : 'Het gaat om de hele bestelling.',
    `Datum: ${new Date().toLocaleDateString('nl-NL')}`,
  ].join('\n');
  location.href = `mailto:${bedrijf.email}?subject=${encodeURIComponent('Herroeping van mijn aankoop')}&body=${encodeURIComponent(tekst)}`;
  document.getElementById('h-klaar').textContent = 'De mail staat klaar in je mailprogramma. Verstuur hem om de herroeping door te geven.';
});
