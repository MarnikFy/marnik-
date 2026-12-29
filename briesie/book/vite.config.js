import { defineConfig } from 'vite';
import fs from 'fs';
import { bedrijf } from './src/bedrijf.js';
import { productById, products, shipping } from './src/content.js';
import { kaarten, verhalen } from './src/bouwstenen.js';

const PUBLIEK = !!process.env.PUBLIEK; // gezet door `npm run publiceren`
const ARTIFACT = !!process.env.ARTIFACT; // de deelbare testpagina
const paginas = fs.readdirSync('.').filter((f) => f.endsWith('.html'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const geld = (n) => `€ ${n.toFixed(2).replace('.', ',')}`;
// Prijzen staan alleen in src/content.js.
const prijzen = { verzendkosten: geld(shipping.cost), los_samen: geld(productById.boek.price + productById.eikeltje.price) };
for (const p of products) { prijzen[`prijs_${p.id}`] = geld(p.price); prijzen[`getal_${p.id}`] = p.price.toFixed(2); }
const paden = (h) => h.replaceAll('"./echt/', '"/echt/');
const adres = (f) => `${bedrijf.site}/${f === 'index.html' ? '' : f}`;

// Kop en voet staan één keer in src/partials/ en komen in elke pagina.
// {{naam|tekst}} wordt een gegeven uit src/bedrijf.js, of een roze vak met die tekst.
// <!--@ontbreekt a,b-->...<!--@einde--> blijft alleen staan zolang a of b leeg is.
const paginaDelen = () => ({
  name: 'pagina-delen',
  transformIndexHtml: {
    order: 'pre',
    handler(html, ctx) {
      const f = ctx.path.replace(/^\//, '') || 'index.html';
      let h = html
        .replace(/<!--@ontbreekt ([\w,]+)-->([\s\S]*?)<!--@einde-->/g, (m, ks, t) => (ks.split(',').some((k) => !bedrijf[k]) ? t : ''))
        .replace(/<!--@kaarten ?([\w,]*)-->/g, (m, ids) => paden(kaarten(ids)))
        .replace('<!--@verhalen-->', () => paden(verhalen()))
        .replace(/<!--@(\w+)-->/g, (m, n) => fs.readFileSync(`src/partials/${n}.html`, 'utf8'))
        .replace(/\{\{(\w+)(?:\|([^}]*))?\}\}/g, (m, k, t) => {
          if (k === 'jaar') return String(new Date().getFullYear());
          if (prijzen[k]) return prijzen[k];
          return bedrijf[k] ? esc(bedrijf[k]) : `<span class="todo-inline">${t || 'nog aan te vullen'}</span>`;
        });
      const kop = [
        '<link rel="icon" href="/icoon-32.png" sizes="32x32" type="image/png" />',
        '<link rel="apple-touch-icon" href="/icoon-180.png" />',
        // Zonder scripts: verhalen als tekst, en geen knoppen die niets doen.
        '<noscript><style>.reader{position:static;width:auto;height:auto;clip-path:none;max-width:34rem;margin:0 auto;padding:32px 16px}.hint,.mode,.keys,.cartbtn,[data-add],#herroep{display:none!important}</style></noscript>',
      ];
      if (f !== '404.html') kop.push(
        `<link rel="canonical" href="${adres(f)}" />`,
        `<meta property="og:url" content="${adres(f)}" />`,
        `<meta property="og:image" content="${bedrijf.site}/deel.jpg" />`,
        '<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />',
        '<meta property="og:image:alt" content="Het boek Eikeltje Siem en het betoverende stofje" />',
        '<meta name="twitter:card" content="summary_large_image" />',
      );
      // Een testversie hoort niet in Google.
      if (!PUBLIEK || f === '404.html') kop.push('<meta name="robots" content="noindex" />');
      // De 404-pagina verschijnt op elk adres, dus daar gaan paden vanaf de hoofdmap.
      if (PUBLIEK && f === '404.html') h = h.replace('<meta charset="utf-8" />', '<meta charset="utf-8" />\n    <base href="/" />');
      return h.replace('</head>', `  ${kop.join('\n    ')}\n  </head>`);
    },
  },
  generateBundle() {
    const lijst = paginas.filter((f) => f !== '404.html');
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lijst.map((f) => `  <url><loc>${adres(f)}</loc></url>`).join('\n')}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${bedrijf.site}/sitemap.xml\n` });
  },
});

export default defineConfig({
  base: './',
  plugins: [paginaDelen()],
  build: {
    target: 'es2020',
    assetsInlineLimit: ARTIFACT ? 120000 : 0,
    rollupOptions: { input: Object.fromEntries(paginas.map((f) => [f.replace('.html', ''), f])) },
  },
});
