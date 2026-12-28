// De gegevens van de onderneming. Vul ze hier één keer in; ze komen dan vanzelf op
// alle pagina's te staan. Wat leeg is, staat op de site als roze vak "nog aan te
// vullen", en `npm run publiceren` weigert dan om een versie voor het publiek te maken.
export const bedrijf = {
  handelsnaam: '', // zoals bij de KvK
  eigenaar: '',
  adres: '', // straat, nummer, postcode en plaats, geen postbus
  kvk: '',
  btw: '', // btw-nummer, of: Vrijgesteld van btw (kleineondernemersregeling)
  retouradres: '', // mag hetzelfde zijn als adres
  bezorging: '', // één of twee zinnen: vervoerder, hoeveel dagen, wel of niet naar België
  bezorgdienst: '', // alleen de naam, voor de privacyverklaring

  email: 'nico@masero.nl',
  // Het adres van de website, zonder schuine streep aan het einde.
  site: 'https://briesie.nl',
  // De pagina in Shopify waar klanten een aankoop kunnen herroepen. Verplicht sinds
  // 19 juni 2026. Leeg: het formulier op herroepen.html maakt een mail klaar.
  herroepUrl: '',
};
