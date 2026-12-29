// Wat op elke pagina hetzelfde werkt: de winkelwagen en de verzendregel.
// De winkelwagen bewaart alleen wat erin zit, in de browser van de bezoeker.
import './zoek.js';
import { book, productById, shipping } from './content.js';
import { euro, esc } from './bouwstenen.js';
import { canCheckout, checkoutUrl } from './shop.js';

const euroKort = (n) => euro(n).replace(',00', '');
const MAX = 10;
const KEY = 'briesie-winkelwagen';

const menu = () => document.body.classList.toggle('gescrold', scrollY > 24);
addEventListener('scroll', menu, { passive: true });
menu();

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
    <h2 id="ww-kop">Winkelwagen <small></small></h2>
    <button class="x" type="button" data-close aria-label="Winkelwagen sluiten">&times;</button>
  </div>
  <div class="cart-body">
    <p class="cart-free" role="status" aria-live="polite"></p>
    <div class="cart-bar" aria-hidden="true"><span></span></div>
    <ul class="cart-lines"></ul>
    <div class="cart-tip" hidden></div>
    <div class="cart-empty">
      <p>Je winkelwagen is nog leeg.</p>
      <a class="btn" href="./index.html#winkel">Naar de winkel</a>
    </div>
    <div class="cart-extra">
      <label class="check"><input type="checkbox" id="ww-wrap" /> <span>Inpakken als cadeau <small>(gratis)</small></span></label>
      <label class="check"><input type="checkbox" id="ww-kaart" aria-controls="ww-kaartvak" /> <span>Kaartje erbij <small>(gratis)</small></span></label>
      <div class="cart-kaart" id="ww-kaartvak" hidden>
        <label class="lbl" for="ww-card">Wat zullen we op het kaartje schrijven?</label>
        <textarea id="ww-card" rows="3" maxlength="200" placeholder="Bijvoorbeeld een naam of een felicitatie"></textarea>
        <small id="ww-tel"></small>
      </div>
    </div>
    <dl class="cart-sum">
      <div><dt>Subtotaal</dt><dd id="ww-sub"></dd></div>
      <div><dt>Verzending</dt><dd id="ww-ship"></dd></div>
    </dl>
  </div>
  <div class="cart-foot">
    <div class="total"><span>Totaal <small id="ww-incl"></small></span><span id="ww-total"></span></div>
    <a class="btn btn-solid btn-big" id="ww-pay" href="#" rel="nofollow">Afrekenen</a>
    <a class="btn btn-solid btn-big" id="ww-mail" href="#">Bestelling mailen</a>
    <p class="cart-bedenk">Je hebt 14 dagen bedenktijd.</p>
    <p class="cart-soon" id="ww-soon">Online afrekenen kan binnenkort. Tot die tijd bestel je per mail; je bestelling staat er al in. <button class="cart-kopie" type="button" id="ww-kopie">Opent er geen mail? Kopieer je bestelling</button></p>
  </div>`;
document.body.append(dlg);

const q = (sel) => dlg.querySelector(sel);
const wrapBox = q('#ww-wrap');
const cardBox = q('#ww-card');
wrapBox.checked = cart.wrap;
cardBox.value = cart.card;
const kaartBox = q('#ww-kaart');
const kaartVak = q('#ww-kaartvak');
kaartBox.checked = !!cart.card;
kaartBox.addEventListener('change', () => {
  // Vinkje uit: geen kaartje bij de bestelling. De tekst blijft staan voor als je je bedenkt.
  cart.card = kaartBox.checked ? cardBox.value.slice(0, 200) : '';
  save(); update();
  if (kaartBox.checked) cardBox.focus();
});
wrapBox.addEventListener('change', () => { cart.wrap = wrapBox.checked; save(); update(); });
cardBox.addEventListener('input', () => { cart.card = cardBox.value.slice(0, 200); save(); update(); });

function bestelling(sub, ship) {
  const lines = cart.items.map(([id, n]) => `${n} x ${productById[id].name} (${euro(productById[id].price * n)})`);
  return [
    'Hallo Helma,', '', 'Ik wil graag bestellen:', ...lines, '',
    `Verzending: ${ship ? euro(ship) : 'gratis'}`, `Totaal: ${euro(sub + ship)}`,
    `Inpakken als cadeau: ${cart.wrap ? 'ja' : 'nee'}`,
    ...(cart.card ? [`Tekst op het kaartje: ${cart.card}`] : []),
    '', 'Mijn naam:', 'Mijn adres:', 'Bezorgadres, als dat anders is:', '',
  ].join('\n');
}
const mailHref = (sub, ship) => `mailto:${book.email}?subject=${encodeURIComponent('Bestelling via de website')}&body=${encodeURIComponent(bestelling(sub, ship))}`;
q('#ww-kopie').addEventListener('click', async (e) => {
  const sub = subtotal(), knop = e.currentTarget;
  try {
    await navigator.clipboard.writeText(bestelling(sub, shipCost(sub)));
    knop.textContent = `Gekopieerd. Plak het in een mail aan ${book.email}`;
  } catch {
    knop.textContent = `Kopiëren lukt hier niet. Mail je bestelling aan ${book.email}`;
  }
});

// Eén voorstel tegelijk, en alleen als het iets oplevert: het cadeaupakket in plaats van
// het losse boek of eikeltje, of anders iets kleins erbij.
function voorstel() {
  const heeft = (id) => cart.items.some(([i]) => i === id);
  const p = productById, pak = p.cadeaupakket;
  if (heeft('boek') && heeft('eikeltje')) return { weg: ['boek', 'eikeltje'], bij: 'cadeaupakket', img: './echt/siem.webp', kop: 'Voordeliger als cadeaupakket', tekst: `Hetzelfde boek en eikeltje, maar dan ${euro(p.boek.price + p.eikeltje.price - pak.price)} goedkoper.`, knop: 'Wissel' };
  if (heeft('boek')) return { weg: ['boek'], bij: 'cadeaupakket', img: './echt/siem.webp', kop: `Gevilt eikeltje erbij voor ${euro(pak.price - p.boek.price)}`, tekst: `Dan wordt het een cadeaupakket. Los kost het eikeltje ${euro(p.eikeltje.price)}.`, knop: 'Erbij' };
  if (heeft('eikeltje') && !heeft('cadeaupakket')) return { weg: ['eikeltje'], bij: 'cadeaupakket', img: './echt/kaft-klein.webp', kop: `Het boek erbij voor ${euro(pak.price - p.eikeltje.price)}`, tekst: `Dan wordt het een cadeaupakket. Los kost het boek ${euro(p.boek.price)}.`, knop: 'Erbij' };
  if (!heeft('wensbuisje')) return { weg: [], bij: 'wensbuisje', img: './echt/wensbuisje-1-klein.webp', kop: `Wensbuisje erbij voor ${euro(p.wensbuisje.price)}`, tekst: p.wensbuisje.text, knop: 'Erbij' };
  if (!heeft('cadeaupakket')) return { weg: [], bij: 'boek', img: './echt/kaft-klein.webp', kop: `Het boek erbij voor ${euro(p.boek.price)}`, tekst: p.boek.text, knop: 'Erbij' };
  return null;
}
function neemVoorstel() {
  const v = voorstel();
  if (!v) return;
  // Van elk los product gaat er één uit; er komt één van het voorstel voor terug.
  for (const id of v.weg) setQty(id, cart.items.find(([i]) => i === id)[1] - 1);
  add(v.bij);
  q('.x').focus();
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
        <div class="cl-txt"><a href="${p.url}">${esc(p.name)}</a>${k > 1 ? `<span>${euro(p.price)} per stuk</span>` : ''}</div>
        <div class="qty" role="group" aria-label="Aantal ${esc(p.short)}">
          <button type="button" data-qty="${id}" data-d="-1" aria-label="Eén minder">&minus;</button>
          <output aria-live="polite">${k}</output>
          <button type="button" data-qty="${id}" data-d="1" aria-label="Eén meer"${k >= MAX ? ' disabled' : ''}>+</button>
        </div>
        ${k >= MAX ? '<p class="cl-max">Heb je er meer nodig? Mail ons even.</p>' : ''}
        <button class="cl-weg" type="button" data-weg="${id}" aria-label="${esc(p.short)} verwijderen">Verwijderen</button>
        <strong class="cl-sum">${euro(p.price * k)}</strong>
      </li>`;
    })
    .join('');
  q('.cart-lines').querySelectorAll('img').forEach((img) => img.addEventListener('error', () => img.remove()));

  q('#ww-kop small').textContent = n ? `(${n})` : '';
  const v = n ? voorstel() : null, tip = q('.cart-tip');
  tip.hidden = !v;
  tip.innerHTML = v ? `<img src="${v.img}" alt="" /><p>${v.kop}<small>${esc(v.tekst)}</small></p><button class="btn" type="button" data-voorstel aria-label="${esc(v.kop)}">${v.knop}</button>` : '';
  kaartVak.hidden = !kaartBox.checked;
  q('#ww-tel').textContent = `Nog ${200 - cardBox.value.length} tekens`;
  q('#ww-kopie').textContent = 'Opent er geen mail? Kopieer je bestelling';

  const left = shipping.freeFrom - sub;
  q('.cart-free').textContent = !n ? '' : left > 0 ? `Nog ${euro(left)} tot gratis verzending.` : 'Je bestelling wordt gratis verzonden.';
  q('.cart-bar span').style.width = `${Math.min(100, (sub / shipping.freeFrom) * 100)}%`;
  q('#ww-sub').textContent = euro(sub);
  q('#ww-ship').textContent = n ? (ship ? euro(ship) : 'gratis') : euro(0);
  q('#ww-total').textContent = euro(sub + ship);
  q('#ww-incl').textContent = ship ? 'met verzending' : 'gratis verzonden';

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
  if (e.target.closest('[data-voorstel]')) return neemVoorstel();
  const weg = e.target.closest('[data-weg]');
  if (weg) { setQty(weg.dataset.weg, 0); q('.x').focus(); return; }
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

// ---- Productpagina ----------------------------------------------------------
const koop = document.querySelector('.pp-info .btn-big[data-add]');
if (koop) {
  const balk = Object.assign(document.createElement('div'), { className: 'koopbalk' });
  balk.setAttribute('role', 'region');
  balk.setAttribute('aria-label', 'Snel bestellen');
  document.body.append(balk);
  const zet = () => {
    const p = productById[document.querySelector('.keuze input:checked')?.value || koop.dataset.add];
    koop.dataset.add = p.id;
    document.querySelector('.pp-info .price').textContent = euro(p.price);
    balk.innerHTML = `<span>${esc(p.short)}<b>${euro(p.price)}</b></span><button class="btn btn-solid" type="button" data-add="${p.id}">In winkelwagen</button>`;
  };
  document.querySelectorAll('.keuze input').forEach((i) => i.addEventListener('change', zet));
  addEventListener('pageshow', zet);
  zet();
  new IntersectionObserver(([e]) => balk.classList.toggle('aan', !e.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe(koop);
}
document.querySelectorAll('[data-foto]').forEach((b, i, al) => b.addEventListener('click', () => {
  const f = document.getElementById('foto');
  f.src = b.dataset.foto; f.alt = `Wensbuisjes met gevilte figuurtjes, foto ${i + 1}`;
  al.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
}));

update();
window.__cart = { cart, add, openCart };
