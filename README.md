# Payli – webbplats

Statisk, SEO-optimerad webbplats för Payli (varuautomater med inbyggd kortterminal).

## Struktur

```
src/pages/      Sidornas innehåll (ett meta-block + HTML per sida)
src/partials/   Gemensam header och footer
public/         Färdigbyggd sajt – detta är det som publiceras
  assets/css    Stilmall
  assets/js     Meny, animationer, kontaktformulär
  assets/img    Logotyp, illustrationer, OG-bild
build.js        Bygger public/ från src/ + sitemap.xml och robots.txt
```

## Bygga

```bash
node build.js
```

Inga beroenden behövs, bara Node.js. Ladda upp innehållet i `public/` till valfritt webbhotell
(Netlify, Vercel, Cloudflare Pages, Loopia, One.com …). Sidorna har snygga URL:er
(`/automater/`, `/kortbetalning/` osv.) och en `404.html`.

## Sidor

| URL | Innehåll |
|---|---|
| `/` | Startsida |
| `/automater/` | Snack-, dryckes-, kombi-, kaffe-, matautomat och smart kyl samt jämförelse och guide |
| `/kortbetalning/` | Kortterminalen: kontaktlöst, chip & PIN, SCA/PSD2, säkerhet, specifikation och FAQ |
| `/losningar/` | Köp, hyra och gratis placering |
| `/branscher/` | Arbetsplatser, gym, skolor, hotell, vård, BRF, föreningar och publika miljöer |
| `/om-oss/` | Om Payli |
| `/vanliga-fragor/` | FAQ (genererar FAQPage-schema automatiskt) |
| `/kontakt/` | Offertformulär |
| `/integritetspolicy/` | GDPR och cookies |

## Att fylla i / byta ut innan lansering

- **Telefon och e-post:** i `build.js` (`SITE.phone`, `SITE.phoneHref`, `SITE.email`) – nu platshållare.
- **Domän:** `SITE.url` i `build.js` (används i canonical, sitemap och schema).
- **Kontaktformulär:** sätt `data-endpoint` i `src/pages/kontakt.html` till en formulärtjänst
  (t.ex. Formspree) eller ett eget API. Utan endpoint öppnas besökarens e-postprogram (mailto).
- **Om oss:** komplettera med företagets egen historia, org.nr och adress.
- **Kortterminal:** sajten nämner medvetet inte något varumärke på terminalen.
  Kontrollera att beskrivna funktioner (betalsätt, certifieringar, 4G, MDB) stämmer med den valda leverantören.
- **Bilder:** illustrationerna är SVG-platshållare; byt gärna mot riktiga produktfoton.
