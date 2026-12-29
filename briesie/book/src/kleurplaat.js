// Kleurplaat op het scherm. De lijnen komen uit de tekeningen zelf (scripts/kleurplaat.mjs).
// Elk dicht vlak krijgt een nummer; een tik of Enter kleurt het vlak in.
import { plofOp, rustig } from './stofje.js';
import { alles } from './zoek.js';

export const platen = {
  siem: { naam: 'Siem', src: './echt/kleur-siem.webp' },
  monster: { naam: 'Het groene monster', src: './echt/kleur-monster.webp' },
  samen: { naam: 'Samen', src: './echt/kleur-samen.webp', extra: true },
};
const POTLODEN = [
  ['rood', '#e5352b'], ['oranje', '#f5892a'], ['geel', '#ffdb33'], ['lichtgroen', '#93cb45'], ['groen', '#229a4b'], ['donkergroen', '#13603a'], ['lichtblauw', '#82c9ef'],
  ['blauw', '#1f72c4'], ['paars', '#8d5cc4'], ['roze', '#f06fb0'], ['zandkleur', '#f5cfa6'], ['bruin', '#87552f'], ['grijs', '#959ca2'],
];
const N = 1000;
const TITEL = 'Eikeltje Siem en het betoverende stofje, Helma Buijs';

function laad(src) {
  return new Promise((ok, mis) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mis; i.src = src; });
}
// Verdeelt de plaat in vlakken. Lijnen en heel kleine vlakjes horen bij het vlak ernaast,
// zodat er nooit een wit randje overblijft.
function verdeel(img) {
  const k = document.createElement('canvas'); k.width = k.height = N;
  const c = k.getContext('2d', { willReadFrequently: true });
  c.drawImage(img, 0, 0, N, N);
  const px = c.getImageData(0, 0, N, N).data, nr = new Int32Array(N * N), rij = new Int32Array(N * N), vlakken = [null];
  for (let i = 0; i < N * N; i++) if (px[i * 4] < 140) nr[i] = -1;
  for (let s = 0; s < N * N; s++) {
    if (nr[s] !== 0) continue;
    const id = vlakken.length;
    let a = 0, b = 0, x0 = N, x1 = 0, y0 = N, y1 = 0;
    rij[b++] = s; nr[s] = id;
    while (a < b) {
      const i = rij[a++], x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x && nr[i - 1] === 0) { nr[i - 1] = id; rij[b++] = i - 1; }
      if (x < N - 1 && nr[i + 1] === 0) { nr[i + 1] = id; rij[b++] = i + 1; }
      if (y && nr[i - N] === 0) { nr[i - N] = id; rij[b++] = i - N; }
      if (y < N - 1 && nr[i + N] === 0) { nr[i + N] = id; rij[b++] = i + N; }
    }
    vlakken.push({ id, n: b, x0, x1, y0, y1, rand: x0 === 0 && y0 === 0 });
  }
  const goed = vlakken.map((v) => v && v.n >= 90);
  let a = 0, b = 0;
  for (let i = 0; i < N * N; i++) { if (nr[i] < 0 || !goed[nr[i]]) nr[i] = 0; else rij[b++] = i; }
  while (a < b) {
    const i = rij[a++], x = i % N, id = nr[i];
    if (x && !nr[i - 1]) { nr[i - 1] = id; rij[b++] = i - 1; }
    if (x < N - 1 && !nr[i + 1]) { nr[i + 1] = id; rij[b++] = i + 1; }
    if (i >= N && !nr[i - N]) { nr[i - N] = id; rij[b++] = i - N; }
    if (i < N * N - N && !nr[i + N]) { nr[i + N] = id; rij[b++] = i + N; }
  }
  const lijst = vlakken.filter((v) => v && v.n >= 90);
  for (const v of lijst) { v.x0 = Math.max(0, v.x0 - 14); v.y0 = Math.max(0, v.y0 - 14); v.x1 = Math.min(N - 1, v.x1 + 14); v.y1 = Math.min(N - 1, v.y1 + 14); }
  return { nr, lijst: lijst.sort((p, q) => p.y0 - q.y0 || p.x0 - q.x0) };
}

export function maakKleurplaat(el) {
  el.innerHTML = `
    <div class="kp-keuze" role="group" aria-label="Kies een kleurplaat">${Object.entries(platen).map(([id, p]) => `<button type="button" data-plaat="${id}" aria-pressed="false">${p.naam}</button>`).join('')}</div>
    <div class="kp-vel"><canvas width="${N}" height="${N}" tabindex="0" role="application"></canvas><p class="kp-wacht">De kleurplaat wordt geladen</p></div>
    <div class="kp-potloden" role="group" aria-label="Kies een kleur">${POTLODEN.map(([n, k], i) => `<button type="button" data-kleur="${k}" style="--k:${k}" aria-label="${n}" title="${n}" aria-pressed="${i === 0}"></button>`).join('')}<button type="button" class="gum" data-kleur="" aria-label="gum" title="gum" aria-pressed="false"></button></div>
    <div class="kp-knoppen"><button class="btn" type="button" data-doe="terug">Stap terug</button><button class="btn" type="button" data-doe="leeg">Opnieuw</button><button class="btn" type="button" data-doe="bewaar">Bewaren</button><button class="btn btn-solid" type="button" data-doe="print">Printen</button></div>
    <p class="kp-tekst" role="status"></p>`;
  const doek = el.querySelector('canvas'), c = doek.getContext('2d'), tekst = el.querySelector('.kp-tekst'), wacht = el.querySelector('.kp-wacht');
  const onder = document.createElement('canvas'); onder.width = onder.height = N; const o = onder.getContext('2d');
  let kleur = POTLODEN[0], plaat = null, lijn = null, vlak = null, ingekleurd = {}, stappen = [], kies = -1, gevierd = false, beurt = 0;

  const sleutel = () => `briesie-kleur-${plaat}`;
  const bewaren = () => { try { localStorage.setItem(sleutel(), JSON.stringify({ n: vlak.lijst.length, k: ingekleurd })); } catch { /* privévenster */ } };
  const zeg = (t) => { tekst.textContent = t; };

  // Eén vlak als plaatje, met strepen van een kleurpotlood.
  function streep(v, hex) {
    const w = v.x1 - v.x0 + 1, h = v.y1 - v.y0 + 1, d = new ImageData(w, h);
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x + v.x0, Y = y + v.y0;
      if (vlak.nr[Y * N + X] !== v.id) continue;
      const korrel = ((Math.imul(X * 374761393 + Y * 668265263, 1274126177) >>> 24) & 255) / 255;
      const wit = 0.03 + 0.2 * Math.max(0, Math.sin((X + Y * 0.62) * 0.52 + Math.sin(Y * 0.045) * 1.6)) * korrel + 0.05 * korrel;
      const i = (y * w + x) * 4;
      d.data[i] = r + (255 - r) * wit; d.data[i + 1] = g + (255 - g) * wit; d.data[i + 2] = b + (255 - b) * wit; d.data[i + 3] = 255;
    }
    const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').putImageData(d, 0, 0);
    return k;
  }
  function teken() {
    if (!lijn) return;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#fff'; c.fillRect(0, 0, N, N);
    c.drawImage(onder, 0, 0);
    if (kies >= 0) { c.globalAlpha = 0.45; const v = vlak.lijst[kies]; c.drawImage(streep(v, '#d12c82'), v.x0, v.y0); c.globalAlpha = 1; }
    c.globalCompositeOperation = 'multiply';
    c.drawImage(lijn, 0, 0, N, N);
    c.globalCompositeOperation = 'source-over';
  }
  function zet(v, hex, x, y) {
    const beeld = streep(v, hex || '#ffffff');
    const neer = () => o.drawImage(beeld, v.x0, v.y0);
    if (x === undefined || rustig) { neer(); return teken(); }
    // De kleur groeit vanaf de plek waar je tikt.
    const ver = Math.hypot(Math.max(x - v.x0, v.x1 - x), Math.max(y - v.y0, v.y1 - y)), t0 = performance.now(), mijn = beurt;
    const stap = (nu) => {
      if (mijn !== beurt) return;
      const p = Math.min(1, Math.max(0, (nu - t0) / 320));
      o.save(); o.beginPath(); o.arc(x, y, ver * p + 4, 0, 7); o.clip(); neer(); o.restore();
      if (p === 1) neer();
      teken();
      if (p < 1) requestAnimationFrame(stap);
    };
    requestAnimationFrame(stap);
  }
  function opnieuwTekenen() {
    beurt++;
    o.clearRect(0, 0, N, N);
    for (const v of vlak.lijst) if (ingekleurd[v.id]) o.drawImage(streep(v, ingekleurd[v.id]), v.x0, v.y0);
    teken();
  }
  function kleurIn(v, x, y) {
    const oud = ingekleurd[v.id] || '';
    if (oud === kleur[1]) return;
    stappen.push([v.id, oud]);
    if (kleur[1]) ingekleurd[v.id] = kleur[1]; else delete ingekleurd[v.id];
    zet(v, kleur[1], x, y);
    bewaren();
    const groot = vlak.lijst.filter((w) => !w.rand && w.n > 1500);
    if (!gevierd && groot.every((w) => ingekleurd[w.id])) {
      gevierd = true;
      plofOp(doek, 70);
      zeg('Klaar! Je kunt hem printen of bewaren.');
    }
  }
  function open(id, focus) {
    const p = platen[id];
    if (p.extra && !alles()) {
      zeg('Deze krijg je als je Siem vijf keer hebt gevonden.');
      return;
    }
    zeg('');
    for (const b of el.querySelectorAll('[data-plaat]')) b.setAttribute('aria-pressed', String(b.dataset.plaat === id));
    plaat = id; lijn = null; kies = -1; stappen = []; gevierd = false; beurt++;
    wacht.hidden = false; wacht.textContent = 'De kleurplaat wordt geladen';
    doek.setAttribute('aria-label', `Kleurplaat: ${p.naam}. Tik op een vlak, of kies met de pijltjes een vlak en druk op Enter.`);
    laad(p.src).then((img) => {
      if (plaat !== id) return;
      vlak = verdeel(img); lijn = img; ingekleurd = {};
      try {
        const r = JSON.parse(localStorage.getItem(sleutel()) || 'null');
        if (r?.n === vlak.lijst.length) for (const v of vlak.lijst) if (/^#[0-9a-f]{6}$/.test(r.k?.[v.id])) ingekleurd[v.id] = r.k[v.id];
      } catch { /* privévenster */ }
      wacht.hidden = true;
      opnieuwTekenen();
      el.dataset.klaar = id;
      if (focus) doek.focus({ preventScroll: true });
    }).catch(() => { wacht.textContent = 'De kleurplaat kon niet geladen worden.'; });
  }

  // ---- Bedienen
  doek.addEventListener('click', (e) => {
    if (!lijn) return;
    const r = doek.getBoundingClientRect(), x = Math.min(N - 1, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * N))), y = Math.min(N - 1, Math.max(0, Math.round(((e.clientY - r.top) / r.height) * N)));
    kies = -1;
    kleurIn(vlak.lijst.find((v) => v.id === vlak.nr[y * N + x]), x, y);
  });
  doek.addEventListener('keydown', (e) => {
    if (!lijn) return;
    const n = vlak.lijst.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') kies = (kies + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') kies = (kies - 1 + n) % n;
    else if ((e.key === 'Enter' || e.key === ' ') && kies >= 0) { e.preventDefault(); const v = vlak.lijst[kies]; kleurIn(v); zeg(`Vlak ${kies + 1} is ${kleur[1] ? kleur[0] : 'leeg'}.`); return; }
    else return;
    e.preventDefault();
    zeg(`Vlak ${kies + 1} van ${n}`);
    teken();
  });
  doek.addEventListener('blur', () => { if (kies >= 0) { kies = -1; teken(); } });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.plaat) return open(b.dataset.plaat);
    if (b.dataset.kleur !== undefined) {
      kleur = [b.getAttribute('aria-label'), b.dataset.kleur];
      for (const k of el.querySelectorAll('[data-kleur]')) k.setAttribute('aria-pressed', String(k === b));
      return;
    }
    if (!lijn) return;
    if (b.dataset.doe === 'terug') {
      const s = stappen.pop();
      if (!s) return zeg('Er is niets om terug te halen.');
      if (s[0] === 'alles') ingekleurd = s[1]; else if (s[1]) ingekleurd[s[0]] = s[1]; else delete ingekleurd[s[0]];
      bewaren(); opnieuwTekenen();
    } else if (b.dataset.doe === 'leeg') {
      if (!Object.keys(ingekleurd).length) return;
      stappen.push(['alles', ingekleurd]); ingekleurd = {}; gevierd = false; bewaren(); opnieuwTekenen(); zeg('Leeg. Met Stap terug haal je je kleuren terug.');
    } else if (b.dataset.doe === 'print') printen();
    else if (b.dataset.doe === 'bewaar') bewaarPlaat();
  });

  function vel() {
    kies = -1; opnieuwTekenen();
    const k = document.createElement('canvas'); k.width = N; k.height = N + 70;
    const x = k.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, N, N + 70); x.drawImage(doek, 0, 0);
    x.fillStyle = '#17362b'; x.font = '700 24px "Nunito Variable", sans-serif'; x.textAlign = 'center'; x.fillText(TITEL, N / 2, N + 38);
    return k;
  }
  async function printen() {
    document.querySelector('.printvel')?.remove();
    const img = Object.assign(new Image(), { className: 'printvel', alt: '' });
    img.src = vel().toDataURL('image/png');
    document.body.append(img);
    await img.decode().catch(() => {});
    document.body.classList.add('printen');
    addEventListener('afterprint', () => { document.body.classList.remove('printen'); img.remove(); }, { once: true });
    window.print();
  }
  function bewaarPlaat() {
    vel().toBlob(async (blob) => {
      const naam = `kleurplaat-${plaat}.png`, file = new File([blob], naam, { type: 'image/png' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return; } catch (f) { if (f.name === 'AbortError') return; }
      }
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: naam });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      zeg('Bewaard als afbeelding.');
    }, 'image/png');
  }
  const slot = () => el.querySelector('[data-plaat="samen"]').classList.toggle('slot', !alles());
  document.addEventListener('siem', slot); slot();
  return { open };
}

// Laadt pas als de kleurplaat bijna in beeld is.
for (const el of document.querySelectorAll('[data-kleurplaat]')) {
  const start = () => {
    const k = maakKleurplaat(el);
    const wens = location.pathname.includes('kleuren') && location.hash.slice(1);
    k.open('siem');
    if (platen[wens]) k.open(wens);
    addEventListener('hashchange', () => { const h = location.hash.slice(1); if (platen[h]) k.open(h); });
  };
  new IntersectionObserver((e, ob) => { if (e.some((x) => x.isIntersecting)) { ob.disconnect(); start(); } }, { rootMargin: '400px' }).observe(el);
}
