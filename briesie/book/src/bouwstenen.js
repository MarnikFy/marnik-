// HTML voor de productkaartjes en de verhalen. Wordt bij het bouwen al in de pagina
// gezet, zodat winkel en verhalen er ook staan zonder scripts en Google ze meteen leest.
import { images, alts, sizes, stories, products, productById, book } from './content.js';

export const euro = (n) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function kaart(p, groot) {
  const pic = p.duo
    ? `<div class="duo"><img src="${p.duo[0]}" alt="" loading="lazy" width="480" height="690" /><img src="${p.duo[1]}" alt="" loading="lazy" width="553" height="560" /></div>`
    : p.tekening
      ? `<div class="draw"><img src="${p.img}" alt="${esc(p.alt)}" loading="lazy" width="553" height="560" /><span>tekening, foto volgt</span></div>`
      : `<img src="${p.img}" alt="${esc(p.alt || p.name)}" loading="lazy" width="480" height="600" />`;
  return `<li><div class="card${groot && p.big ? ' big' : ''}">
    <a class="card-link" href="${p.url}">${pic}<span class="txt"><small class="kind">${p.tag}</small><strong>${esc(p.name)}</strong><small>${esc(p.text)}</small><span class="price">${euro(p.price)}</span></span></a>
    <button class="btn add" type="button" data-add="${p.id}" aria-label="${esc(p.short)} in winkelwagen">In winkelwagen</button>
  </div></li>`;
}
export const kaarten = (ids) => (ids ? ids.split(',').map((id) => productById[id]).filter(Boolean) : products).map((p) => kaart(p, !ids)).join('');

const blok = (b) =>
  b.t === 'img'
    ? `<img src="${images[b.img]}" alt="${alts[b.img]}" loading="lazy" width="${sizes[b.img][0]}" height="${sizes[b.img][1]}" />`
    : `<p class="${b.t}">${b.text}${b.heart ? ' <span aria-hidden="true">&#9825;</span>' : ''}</p>`;
export const verhalen = () =>
  stories.map((s) => `<article id="tekst-${s.slug}"><h2>${s.title}</h2>${s.pages.flat().map(blok).join('')}</article>`).join('') +
  `<p class="more">Het hele verhaal staat in het boek ${book.fullTitle} van ${book.author}. <a href="${book.buyUrl}">Bestel het boek</a></p>`;
