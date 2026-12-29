// Alle tekst hier is ECHT, tenzij er "placeholder" bij staat. Korte zinnen
// die wij zelf schreven op basis van de feiten hebben eigen: true. De gegevens van
// het boek komen uit de bibliotheekcatalogus en van de kaft. De teksten van
// Helma komen letterlijk uit haar aantekeningen. Zie ../../INHOUD.md.

import { bedrijf } from './bedrijf.js';

export const book = {
  brand: 'Briesie',
  brandLine: 'Van naaldfiguurtjes tot mijn eigen kinderboek',
  title: 'Eikeltje Siem',
  subtitle: 'en het betoverende stofje',
  fullTitle: 'Eikeltje Siem en het betoverende stofje',
  tagline: 'Zo klein, maar toch zo groot',
  author: 'Helma Buijs',
  ages: '6 tot 9 jaar',
  pages: 91,
  isbn: '9789464915594',
  publisher: 'Boekengilde',
  year: 2024,
  // Verhouding van één bladzijde (breedte : hoogte), afgeleid van de kaft.
  pageRatio: 1.42,
  buyUrl: './boek.html',
  email: bedrijf.email,
};

// De beelden staan in public/echt/ en niet in git. Ontbreken ze, dan tekent
// de site een placeholder.
export const images = {
  cover: './echt/kaft.webp',
  green: './echt/figuur-groen.webp',
  siem: './echt/siem.webp',
  dust: './echt/stofje.webp',
};
// Breedte en hoogte, zodat de pagina niet verspringt tijdens het laden.
export const sizes = { cover: [1024, 1472], green: [536, 640], siem: [553, 560], dust: [320, 269] };
export const alts = {
  cover: 'De kaft van Eikeltje Siem en het betoverende stofje',
  green: 'Het groene monster uit het boek',
  siem: 'Eikeltje Siem',
  dust: 'Het betoverende stofje',
};

// Elk verhaal is één spread: een linker- en een rechterbladzijde.
// Soorten blokken: p (alinea), tag (regel in handschrift-stijl), big (grote
// regel), img (beeld).
export const stories = [
  {
    slug: 'waar-het-begon',
    title: 'Waar het begon',
    pages: [
      [
        { t: 'p', text: 'Soms begint iets kleins waar je zo enthousiast van wordt.' },
        { t: 'p', text: 'De naam Briesie is ontstaan door iets tot stand te laten komen. Briesie is Zuid-Afrikaans, daar heb ik in mijn kinderjaren gewoond en het betekent een klein briesje.' },
      ],
      [
        { t: 'img', img: 'dust', h: 300 },
        { t: 'p', text: 'Dit is het betoverende stofje uit het kinderboek wat met een zacht briesje een wereld tot leven komt.' },
        { t: 'p', text: 'Mijn naam is Helma Buijs. Ik ben het gezicht achter Briesie. Een plek waar creativiteit, kleur en klein handgemaakte details samenkomen.' },
      ],
    ],
  },
  {
    slug: 'de-wereld-van-briesie',
    title: 'De wereld van Briesie',
    pages: [
      [
        { t: 'p', text: 'Wat begon met liefde voor verhalen en illustraties, groeide uit tot iets tastbaars.' },
        { t: 'p', text: 'Ik ontdekte naaldvilten, zachte wol die langzaam verandert in kleine figuurtjes.' },
        { t: 'tag', text: 'Van naaldfiguurtjes tot mijn eigen kinderboek' },
      ],
      [
        { t: 'img', img: 'green', h: 560 },
        { t: 'big', text: 'Welkom in mijn wereld', heart: true },
      ],
    ],
  },
  {
    // Tekst van de oude site. De gedachtestreepjes zijn vervangen door puntjes.
    slug: 'een-eikeltje-dat-tot-leven-komt',
    title: 'Een eikeltje dat tot leven komt',
    pages: [
      [
        { t: 'p', text: 'Gekleurde stofjes dwarrelen door de lucht en raken een eikeltje hoog in de boom. Pats!' },
        { t: 'p', text: 'Heel voorzichtig, maar dan ineens... PLOP! Twee bruine armpjes en... PLOP! Twee kleine beentjes met rode schoentjes, die zomaar kunnen bewegen!' },
      ],
      [
        { t: 'img', img: 'siem', h: 330 },
        { t: 'p', text: 'En daar is ook een vrolijk klein hoofdje. Eikeltje doet zijn oogjes open en ziet allemaal bewegende blaadjes om zich heen.' },
        { t: 'big', text: 'Hij leeft!' },
      ],
    ],
  },
  {
    slug: 'eikeltje-siem',
    title: 'Eikeltje Siem',
    pages: [
      [
        { t: 'tag', text: 'Zo klein, maar toch zo groot' },
        { t: 'p', text: 'Eikeltje is niet zo dapper; hij is bang om opgegeten te worden. Hij ontmoet Kiki de kraai en Pippa het roodborstje.' },
        { t: 'p', text: 'Samen beleven ze grootse avonturen, en Eikeltje ontdekt dat hij veel dapperder is dan hij altijd dacht.' },
      ],
      [
        { t: 'img', img: 'cover', h: 640 },
        { t: 'big', text: 'Laat je meenemen...' },
        { t: 'p', text: 'Het hele verhaal staat in het boek.', center: true, eigen: true },
      ],
    ],
  },
];

export const SHEETS = stories.length; // de laatste rechterbladzijde ligt op het boekblok

// Spread s = aantal omgeslagen vellen. Spread 0 is de inhoudsopgave.
export const storyStartSpread = (i) => i + 1;
export const storyOfSpread = (s) => (s >= 1 && s <= stories.length ? s - 1 : -1);

// De producten en prijzen van de oude site. Het cadeaupakket en het losse
// eikeltje hebben nog geen eigen foto. De prijzen staan ook in de HTML van de
// productpagina's; scripts/verify.mjs controleert dat ze gelijk zijn.
export const products = [
  { id: 'cadeaupakket', name: 'Cadeaupakket: boek en gevilt eikeltje', short: 'Cadeaupakket', tag: 'Samen', price: 17.95, duo: ['./echt/kaft-klein.webp', './echt/siem.webp'], big: true, url: './cadeaupakket.html', text: 'Het boek samen met een handgemaakt gevilt eikeltje.' },
  { id: 'boek', name: 'Eikeltje Siem en het betoverende stofje', short: 'Het boek', tag: 'Het boek', price: 14.95, img: './echt/kaft-klein.webp', alt: 'De kaft van het boek', url: './boek.html', text: 'Over een bang eikeltje dat veel dapperder blijkt dan hij dacht.', eigen: true },
  { id: 'wensbuisje', name: 'Wensbuisje met gevilt figuurtje', short: 'Wensbuisje', tag: 'Handgemaakt', price: 6.95, img: './echt/wensbuisje-1-klein.webp', alt: 'Drie wensbuisjes met gevilte figuurtjes', url: './wensbuisje.html', text: 'Glazen buisje met houten voet, lampjes en een met de hand gevilt figuurtje.' },
  { id: 'eikeltje', name: 'Gevilt eikeltje', short: 'Gevilt eikeltje', tag: 'Handgemaakt', price: 3.95, img: './echt/siem.webp', alt: 'Tekening van Eikeltje Siem', tekening: true, url: './eikeltje.html', text: 'Met de hand gevilt. Geen twee zijn precies hetzelfde.', eigen: true },
];
export const productById = Object.fromEntries(products.map((p) => [p.id, p]));
export const shipping = { cost: 2.95, freeFrom: 25 };
