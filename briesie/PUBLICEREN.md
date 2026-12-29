# De site online zetten

De site is gebouwd. Dit zijn de stappen die nog nodig zijn, in volgorde.

## 1. Vul de gegevens in

Open `book/src/bedrijf.js` en vul alles in: handelsnaam, eigenaar, adres, KvK, btw, retouradres en bezorging. Alle pagina's nemen het vanzelf over. Deze repo is openbaar. Een webwinkel moet deze gegevens toch op de site zetten, maar gebruik je een woonadres, bedenk dan dat het hier ook in de geschiedenis blijft staan.

## 2. Vraag de boekprijs na

Voor Nederlandse boeken geldt een vaste prijs die de uitgever vastlegt. Op de site staat € 14,95, bij Boekengilde stond € 17,95. Vraag wat nu geldt, ook voor het cadeaupakket. De prijzen staan in `book/src/content.js` en op de productpagina's; `npm run verify` controleert of ze gelijk zijn.

## 3. Zet afrekenen aan

1. Maak de winkel in Shopify met de vier producten en dezelfde prijzen en verzendkosten.
2. Zet het adres van de winkel en de vier variantnummers in `book/src/shop.js`.
3. Zet in Shopify de functie voor herroeping aan en vul het adres van die pagina in bij `herroepUrl` in `bedrijf.js`. Een herroepingsknop is sinds 19 juni 2026 verplicht, met direct een ontvangstbevestiging. Uitleg: [Shopify over het herroepingsrecht](https://help.shopify.com/en/manual/compliance/legal/eu-right-of-withdrawal).
4. Doe een testbestelling met cadeauverpakking en een kaartje.

Zonder Shopify werkt bestellen per mail. Dat kan voor een rustige start, maar dan moet je elke bestelling en elke herroeping zelf direct bevestigen.

## 4. Maak het pakket

```
cd book
npm run publiceren
```

Dit stopt als er iets verplichts ontbreekt. Anders staat er een `briesie-website.zip` klaar.

## 5. Zet het online

1. Registreer het domein. `briesie.nl` was op 28 december 2026 nog niet geregistreerd.
2. Upload de zip bij een hosting voor gewone websites, bijvoorbeeld Netlify of Cloudflare Pages. Slepen is genoeg.
3. Koppel het domein. Is het een ander adres dan briesie.nl, pas dan `site` aan in `bedrijf.js` en maak het pakket opnieuw.
4. Meld de site aan bij Google Search Console en stuur daar `sitemap.xml` in.

Automatisch publiceren vanuit deze repo werkt niet, omdat de beelden van Helma er bewust niet in staan.

## 6. Laatste controle

* Test op een echte iPhone en een gewone Android: opent het boek vloeiend en lukt bestellen?
* Laat de voorwaarden en de privacypagina nakijken.
* Vraag toestemming aan Helma voor haar teksten en tekeningen.
