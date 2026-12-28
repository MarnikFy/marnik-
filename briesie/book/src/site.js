// Wat op elke pagina hetzelfde werkt: de productkaartjes en de winkelwagen.
// De winkelwagen bewaart alleen wat erin zit, in de browser van de bezoeker.
import { book, products, productById, shipping } from './content.js';
import { canCheckout, checkoutUrl } from './shop.js';

export const euro = (n) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n);
const euroKort = (n) => euro(n).replace(',00', '');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const MAX = 10;
const KEY = 'briesie-winkelwagen';

// ---- Productkaartjes ------------------------------------------------------
const noImg = (img) => img.replaceWith(Object.assign(document.createElement('div'), { className: 'ph', innerHTML: '<span>foto volgt</span>' }));

function cardHtml(p, groot) {
  const pic = p.duo
    ? `<div class="duo"><img src="${p.duo[0]}" alt="" loading="lazy" /><img src="${p.duo[1]}" alt="" loading="lazy" /></div>`
    : p.tekening
      ? `<div class="draw"><img src="${p.img}" alt="${esc(p.alt)}" loading="lazy" width="553" height="560" /><span>tekening, foto volgt</span></div>`
    : p.img
      ? `<img src="${p.img}" alt="${esc(p.alt || p.name)}" loading="lazy" />`
      : '<div class="ph"><span>foto volgt</span></div>';
  return `<li><div class="card${groot && p.big ? ' big' : ''}">
    <a class="card-link" href="${p.url}">${pic}<span class="txt"><small class="kind">${p.tag}</small><strong>${esc(p.name)}</strong><small>${esc(p.text)}</small><span class="price">${euro(p.price)}</span></span></a>
    <button class="btn add" type="button" data-add="${p.id}" aria-label="${esc(p.short)} in winkelwagen">In winkelwagen</button>
  </div></li>`;
}

export function renderCards(list, ids) {
  const items = ids ? ids.map((id) => productById[id]).filter(Boolean) : products;
  list.innerHTML = items.map((p) => cardHtml(p, !ids)).join('');
  list.querySelectorAll('img').forEach((img) => (img.complete && !img.naturalWidth && img.src ? noImg(img) : img.addEventListener('error', () => noImg(img))));
}

document.querySelectorAll('[data-products]').forEach((ul) => renderCards(ul, ul.dataset.products ? ul.dataset.products.split(',') : null));
document.querySelectorAll('[data-shipping]').forEach((el) => {
  el.textContent = `Verzending binnen Nederland ${euro(shipping.cost)}, gratis vanaf ${euroKort(shipping.freeFrom)}.`;
});

// ---- De winkelwagen ---------------------------------------------------------
function load() {
  const empty = { items: [], wrap: false, card: '' };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw || !Array.isArray(raw.items)) return empty;
    const items = raw.items
      .filter(([id, q]) => productById[id] && Number.isInteger(q) && q > 0)
      .map(([id, q]) => [id, Math.min(q, MAX)]);
    return { items, wrap: raw.wrap === true, card: typeof raw.card === 'string' ? raw.card.slice(0, 200) : '' };
  } catch {
    return empty;
  }
}
const cart = load();
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* privévenster: dan alleen voor deze pagina */ }
};

const count = () => cart.items.reduce((n, [, q]) => n + q, 0);
const subtotal = () => cart.items.reduce((s, [id, q]) => s + productById[id].price * q, 0);
const shipCost = (sub) => (sub >= shipping.freeFrom ? 0 : shipping.cost);

export function add(id, qty = 1) {
  if (!productById[id]) return;
  const line = cart.items.find(([i]) => i === id);
  if (line) line[1] = Math.min(line[1] + qty, MAX);
  else cart.items.push([id, Math.min(qty, MAX)]);
  save();
  update();
}
function setQty(id, qty) {
  cart.items = qty > 0 ? cart.items.map(([i, q]) => [i, i === id ? Math.min(qty, MAX) : q]) : cart.items.filter(([i]) => i !== id);
  save();
  update();
}

const dlg = document.createElement('dialog');
dlg.className = 'cart';
dlg.id = 'winkelwagen';
dlg.setAttribute('aria-labelledby', 'ww-kop');
dlg.innerHTML = `
  <div class="cart-head">
    <h2 id="ww-kop">Winkelwagen</h2>
    <button class="x" type="button" data-close aria-label="Winkelwagen sluiten">&times;</button>
  </div>
  <div class="cart-body">
    <p class="cart-free" role="status" aria-live="polite"></p>
    <div class="cart-bar" aria-hidden="true"><span></span></div>
    <ul class="cart-lines"></ul>
    <div class="cart-empty">
      <p>Je winkelwagen is nog leeg.</p>
      <a class="btn" href="./index.html#winkel">Naar de winkel</a>
    </div>
    <div class="cart-extra">
      <label class="check"><input type="checkbox" id="ww-wrap" /> <span>Inpakken als cadeau <small>(gratis)</small></span></label>
      <label class="lbl" for="ww-card">Persoonlijk kaartje <small>(mag leeg blijven)</small></label>
      <textarea id="ww-card" rows="3" maxlength="200" placeholder="Bijvoorbeeld een naam of een felicitatie"></textarea>
    </div>
  </div>
  <div class="cart-foot">
    <dl class="cart-sum">
      <div><dt>Subtotaal</dt><dd id="ww-sub"></dd></div>
      <div><dt>Verzending</dt><dd id="ww-ship"></dd></div>
      <div class="total"><dt>Totaal</dt><dd id="ww-total"></dd></div>
    </dl>
    <a class="btn btn-solid btn-big" id="ww-pay" href="#" rel="nofollow">Afrekenen</a>
    <p class="cart-soon" id="ww-soon">Online afrekenen kan binnenkort. Tot die tijd kun je je bestelling mailen.</p>
    <a class="btn btn-solid btn-big" id="ww-mail" href="#">Bestelling mailen</a>
  </div>`;
document.body.append(dlg);

const q = (sel) => dlg.querySelector(sel);
const wrapBox = q('#ww-wrap');
const cardBox = q('#ww-card');
wrapBox.checked = cart.wrap;
cardBox.value = cart.card;
wrapBox.addEventListener('change', () => { cart.wrap = wrapBox.checked; save(); update(); });
cardBox.addEventListener('input', () => { cart.card = cardBox.value.slice(0, 200); save(); update(); });

function mailHref(sub, ship) {
  const lines = cart.items.map(([id, n]) => `${n} x ${productById[id].name} (${euro(productById[id].price * n)})`);
  const body = [
    'Hallo Helma,', '', 'Ik wil graag bestellen:', ...lines, '',
    `Verzending: ${ship ? euro(ship) : 'gratis'}`, `Totaal: ${euro(sub + ship)}`,
    `Inpakken als cadeau: ${cart.wrap ? 'ja' : 'nee'}`,
    ...(cart.card ? [`Tekst op het kaartje: ${cart.card}`] : []),
    '', 'Mijn naam:', 'Mijn adres:', '',
  ].join('\n');
  return `mailto:${book.email}?subject=${encodeURIComponent('Bestelling via de website')}&body=${encodeURIComponent(body)}`;
}

function update() {
  const n = count();
  const sub = subtotal();
  const ship = n ? shipCost(sub) : 0;
  document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
  document.querySelectorAll('[data-open-cart]').forEach((b) => b.setAttribute('aria-label', `Winkelwagen, ${n} ${n === 1 ? 'artikel' : 'artikelen'}`));

  dlg.classList.toggle('is-empty', n === 0);
  q('.cart-lines').innerHTML = cart.items
    .map(([id, k]) => {
      const p = productById[id];
      const pic = p.img ? `<img src="${p.img}" alt="" />` : p.duo ? `<img src="${p.duo[0]}" alt="" />` : '<span class="ph"></span>';
      return `<li>
        <a class="cl-pic" href="${p.url}" tabindex="-1" aria-hidden="true">${pic}</a>
        <div class="cl-txt"><a href="${p.url}">${esc(p.name)}</a><span>${euro(p.price)}</span></div>
        <div class="qty" role="group" aria-label="Aantal ${esc(p.short)}">
          <button type="button" data-qty="${id}" data-d="-1" aria-label="Eén minder">&minus;</button>
          <output aria-live="polite">${k}</output>
          <button type="button" data-qty="${id}" data-d="1" aria-label="Eén meer"${k >= MAX ? ' disabled' : ''}>+</button>
        </div>
        <strong class="cl-sum">${euro(p.price * k)}</strong>
      </li>`;
    })
    .join('');
  q('.cart-lines').querySelectorAll('img').forEach((img) => img.addEventListener('error', () => img.remove()));

  const left = shipping.freeFrom - sub;
  q('.cart-free').textContent = !n ? '' : left > 0 ? `Nog ${euro(left)} tot gratis verzending.` : 'Je bestelling wordt gratis verzonden.';
  q('.cart-bar span').style.width = `${Math.min(100, (sub / shipping.freeFrom) * 100)}%`;
  q('#ww-sub').textContent = euro(sub);
  q('#ww-ship').textContent = n ? (ship ? euro(ship) : 'gratis') : euro(0);
  q('#ww-total').textContent = euro(sub + ship);

  const ready = canCheckout(cart.items.map(([id]) => id));
  const pay = q('#ww-pay');
  pay.hidden = !ready || !n;
  if (ready && n) pay.href = checkoutUrl(cart.items, cart);
  q('#ww-soon').hidden = ready || !n;
  const mail = q('#ww-mail');
  mail.hidden = ready || !n;
  mail.href = mailHref(sub, ship);
}

export function openCart() {
  if (!dlg.open) dlg.showModal();
  q('.x').focus();
}
dlg.addEventListener('click', (e) => {
  if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
  const b = e.target.closest('[data-qty]');
  if (b) {
    const line = cart.items.find(([i]) => i === b.dataset.qty);
    if (line) setQty(line[0], line[1] + Number(b.dataset.d));
    // Na verwijderen de focus niet kwijtraken
    const again = dlg.querySelector(`[data-qty="${b.dataset.qty}"][data-d="${b.dataset.d}"]`);
    (again && !again.disabled ? again : q('.x')).focus();
  }
});

document.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    e.preventDefault();
    add(addBtn.dataset.add);
    openCart();
  }
  if (e.target.closest('[data-open-cart]')) {
    e.preventDefault();
    openCart();
  }
});
// Met een link naar #winkelwagen gaat de winkelwagen direct open.
if (location.hash === '#winkelwagen') openCart();

update();
window.__cart = { cart, add, openCart };
