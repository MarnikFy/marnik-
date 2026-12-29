// Het betoverende stofje dat over de pagina waait. Tekent alleen zolang er iets
// beweegt en houdt nooit een tik of klik tegen. Bij "beweging verminderen" gebeurt er niets.
export const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reduced');
const KLEUREN = ['#d12c82', '#f2a71b', '#1f86cf', '#5aa63a', '#8b5fc7', '#ef7a3c'];
const MAX = 160;
let doek, c, dpr = 1, deeltjes = [], loopt = 0, vorige = 0;

function klaarzetten() {
  if (!doek) {
    doek = document.createElement('canvas');
    doek.className = 'stofje-laag';
    doek.setAttribute('aria-hidden', 'true');
    c = doek.getContext('2d');
  }
  if (!doek.isConnected) document.body.append(doek);
  dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (doek.width !== w || doek.height !== h) { doek.width = w; doek.height = h; }
}
function teken(nu) {
  const dt = Math.min(0.04, (nu - vorige) / 1000); vorige = nu;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, innerWidth, innerHeight);
  deeltjes = deeltjes.filter((d) => (d.t += dt) < d.duur);
  for (const d of deeltjes) {
    d.vx *= 1 - 1.6 * dt; d.vy = d.vy * (1 - 1.6 * dt) + 26 * dt;
    d.x += (d.vx + Math.sin(d.t * 5 + d.f) * 16) * dt; d.y += d.vy * dt;
    c.globalAlpha = Math.min(1, (d.duur - d.t) * 2.2);
    c.fillStyle = d.k;
    c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill();
  }
  if (deeltjes.length) loopt = requestAnimationFrame(teken);
  else { loopt = 0; doek.remove(); }
}
// Laat n spatjes los op (x, y) in beeld, met de wind mee.
export function waai(x, y, vx = 0, vy = 0, n = 3, spreiding = 60) {
  if (rustig || document.hidden) return;
  klaarzetten();
  for (let i = 0; i < n && deeltjes.length < MAX; i++) {
    const h = Math.random() * 6.28, s = Math.random() * spreiding;
    deeltjes.push({ x: x + Math.cos(h) * 8, y: y + Math.sin(h) * 8, vx: vx + Math.cos(h) * s, vy: vy + Math.sin(h) * s, r: 1.5 + Math.random() * 4, f: h, t: 0, duur: 0.9 + Math.random() * 1.1, k: KLEUREN[(Math.random() * KLEUREN.length) | 0] });
  }
  if (!loopt) { vorige = performance.now(); loopt = requestAnimationFrame(teken); }
}
export const plof = (x, y, n = 36) => waai(x, y, 0, -90, n, 260);
export const plofOp = (el, n) => { const r = el.getBoundingClientRect(); plof(r.left + r.width / 2, r.top + r.height / 2, n); };

// Vegen over het dichte boek: het stofje waait mee en wat het raakt, springt op.
export function briesje(hero, { mag, raak }) {
  let vorig = null, rest = 0, laatst = 0;
  hero.addEventListener('pointermove', (e) => {
    if (rustig || !mag()) { vorig = null; return; }
    const nu = performance.now();
    if (vorig && nu - vorig.t < 120) {
      const dx = e.clientX - vorig.x, dy = e.clientY - vorig.y, weg = Math.hypot(dx, dy), dt = Math.max(8, nu - vorig.t) / 1000;
      const snel = weg / dt;
      if (snel > 260) {
        rest += weg / 16;
        const n = Math.min(4, Math.floor(rest)); rest -= n; if (rest > 4) rest = 0;
        const k = Math.min(1, 420 / snel);
        if (n) waai(e.clientX, e.clientY, (dx / dt) * k, (dy / dt) * k, n);
        if (nu - laatst > 90) { laatst = nu; raak(e.clientX, e.clientY); }
      }
    }
    vorig = { x: e.clientX, y: e.clientY, t: nu };
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { vorig = null; });
}
