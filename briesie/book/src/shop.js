// De koppeling met de kassa van Shopify. Dit is het enige bestand dat je
// hoeft aan te passen zodra de winkel in Shopify staat.
//
// domain:   het adres van de winkel, bijvoorbeeld 'briesie.myshopify.com'
// variants: per product het variantnummer uit Shopify (alleen cijfers).
//           Te vinden in Shopify bij het product, in de adresbalk van de variant.
//
// Zolang hier iets leeg is, toont de winkelwagen "Bestellen kan binnenkort"
// en kun je de bestelling per mail versturen.
export const shop = {
  domain: '',
  variants: {
    cadeaupakket: '',
    boek: '',
    wensbuisje: '',
    eikeltje: '',
  },
};

const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const VARIANT = /^\d{6,20}$/;

export const canCheckout = (ids) => DOMAIN.test(shop.domain) && ids.length > 0 && ids.every((id) => VARIANT.test(shop.variants[id] || ''));

// Een cart permalink van Shopify: /cart/variant:aantal,variant:aantal.
// note en attributes komen bij de bestelling in Shopify te staan.
export function checkoutUrl(lines, { wrap, card }) {
  const path = lines.map(([id, qty]) => `${shop.variants[id]}:${qty}`).join(',');
  const url = new URL(`https://${shop.domain}/cart/${path}`);
  if (wrap) url.searchParams.set('attributes[Cadeauverpakking]', 'Ja');
  if (card) url.searchParams.set('note', `Kaartje: ${card}`);
  return url.href;
}
