# De website van Briesie

De hele site, met het 3D boek uit `../STORYBOARD.md` als hero. De kaft, de figuurtjes, het stofje en de gegevens van het boek zijn echt. De verhalen en producten komen uit de bronnen in `../INHOUD.md`. Online zetten: `../PUBLICEREN.md`.

## Draaien

```
npm install
npm run monster    # zet het groene monster rechtop, zoals op de kaft
npm run afgeleid   # kleine beelden, pictogram en deelplaatje
npm run assets     # zet de echte beelden uit ../bestanden-lokaal/ om naar public/echt/
npm run dev        # ontwikkelen, op http://localhost:5173
npm run build      # bouwt naar dist/
npm run preview    # toont dist/ op http://localhost:4173
npm run poster     # maakt het stilstaande beeld opnieuw (preview moet draaien)
npm run verify     # loopt de hele route en toetst het budget (preview moet draaien)
npm run kleurplaat # maakt de kleurplaten uit de lijnen van de tekeningen
npm run spel       # controleert stofje, zoeken en kleurplaten (preview moet draaien)
npm run bezoekers  # honderd nagespeelde bezoekers lopen door de site (preview moet draaien)
npm run klaar      # noemt wat er nog ontbreekt voor publicatie
npm run publiceren # controleert, bouwt en maakt briesie-website.zip
```

## Wat waar staat

| Bestand | Wat |
|---|---|
| `src/content.js` | De gegevens van het boek en de tekst van de verhalen |
| `src/pages.js` | Zet de kaftfoto op de kaft en tekent de placeholder-bladzijden. Vervalt grotendeels zodra de bladzijden uit het drukbestand komen. |
| `scripts/assets.mjs` | Maakt lichte webversies van de echte beelden |
| `src/book3d.js` | Het boek: kaft met twee scharnieren, buigende bladzijden, camera en bewegingen |
| `*.html` | De homepage, vier productpagina's, zes vaste pagina's en een 404 |
| `src/site.js` | Productkaartjes en de winkelwagen, op elke pagina |
| `src/stofje.js` | Het stofje dat meewaait als je over het boek veegt |
| `src/zoek.js` | Siem zoeken op vijf plekken; bewaard in de browser |
| `src/kleurplaat.js` | Kleurplaten op het scherm, printen en bewaren |
| `src/bouwstenen.js` | Productkaartjes en verhalen als HTML; bij het bouwen al in de pagina gezet |
| `src/bedrijf.js` | Handelsnaam, adres, KvK, btw en meer; komt op alle pagina's |
| `src/herroepen.js` | Het formulier om een aankoop te herroepen |
| `src/shop.js` | Het enige bestand voor de kassa: Shopify-adres en variantnummers |
| `src/partials/` | De kop en de voet, die in elke pagina terugkomen |
| `src/site.css` | De vormgeving van alles onder het boek, de productpagina en de voet |
| `src/main.js` | Besturing: tikken, slepen, toetsenbord, adresbalk, leesmodus |
| `scripts/verify.mjs` | De automatische controle: boek, koop-route, kassa-link, dode links, prijzen |
| `scripts/teksten.mjs` | Vergelijkt de teksten op de site met de bron (`npm run teksten`) |
| `scripts/pages-shots.mjs` | Schermafbeeldingen van alle pagina's (`npm run shots`) |

## Besturing

* Tik op het boek, of Enter op de knop: openen
* Tik op een figuurtje: het springt op
* Tik op een verhaal in de inhoudsopgave: erheen bladeren
* Slepen, swipen, de pijlen op het scherm of de pijltjestoetsen: bladeren
* Escape of "Boek dicht": sluiten
* "Leesmodus": de verhalen als gewone tekst

## Bekende beperkingen

* Getest in een cloudbrowser zonder grafische kaart. Vloeiendheid op een echte telefoon is nog niet gemeten.
* Het stilstaande beeld is gemaakt op twee schermformaten. Op andere formaten sluit het niet exact aan op het 3D beeld. De overvloeier vangt dat op.
* Heeft een toestel geen grafische kaart, dan staat eerst het stilstaande beeld er en laadt het 3D boek pas bij een tik.
* Meekantelen met de telefoon zit er nog niet in.
* Het boek heeft nu 4 vellen. Bij een dikker boek moeten de vellen buiten beeld samengevoegd worden tot een blok.

## Deelbare testpagina

```
ARTIFACT=1 npm run build && node scripts/artifact.mjs
```

Dit maakt `dist/artifact.html` met het lettertype in de CSS.

## De echte beelden

De beelden van Helma staan in `../bestanden-lokaal/` en de webversies in `public/echt/`. Beide mappen staan niet in git. Na een verse kloon ontbreken ze, en dan toont het boek placeholders. De originelen staan in de uploads bij Higgsfield.
