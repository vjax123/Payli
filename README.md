# Payli – nettsted (payli.no)

Statisk, SEO-optimalisert nettsted på norsk (bokmål) og engelsk for Payli – salgsautomater og smarte kjøleskap med innebygd kortterminal.

## Struktur

```
src/pages/      Innholdet på hver side (meta-blokk + HTML), norsk
src/pages/en/   Engelske sider (publiseres under /en/)
src/partials/   Header og footer (header.html / header.en.html osv.)
public/         Ferdig bygget nettsted – dette publiseres
  assets/css    Stilark (Payli-profil: oransje #F75734, mørk #121116)
  assets/js     Meny, animasjoner, kontaktskjema, kalkulatorer
  assets/img    Logo, maskinbilder (maskiner/), illustrasjoner, OG-bilde
build.js        Bygger public/ fra src/ + sitemap.xml og robots.txt
```

## Bygge

```bash
node build.js
```

Ingen avhengigheter, bare Node.js. Last opp innholdet i `public/` til et hvilket som helst webhotell.

## Sider

| URL | Innhold |
|---|---|
| `/` | Forside |
| `/automater/` | Hele maskinkatalogen (Cashback øverst), sammenligning og guide |
| `/smart-kjoleskap/` | Smarte kjøleskap: svinn, sikkerhet, sporbarhet, kampanjer, konsepter, kalkulator, selvbetjeningskasse |
| `/kortbetaling/` | Kortterminalen: kontaktløst, chip & PIN, SCA/PSD2, sikkerhet, spesifikasjon, FAQ |
| `/losninger/` | Kjøp, leie og partnerdrift, hvem gjør hva, kalkulator |
| `/bransjer/` | Arbeidsplasser, treningssentre, skoler, hotell, helse, eiendom, idrettslag, offentlige steder |
| `/om-oss/` | Om Payli |
| `/vanlige-sporsmal/` | FAQ (genererer FAQPage-schema automatisk) |
| `/kontakt/` | Tilbudsskjema |
| `/personvern/` | Personvern og informasjonskapsler |

## «Kommer snart»-side

`COMING_SOON = true` øverst i `build.js` viser landingssiden `src/pages/kommer-snart.html` på payli.no/.
Den vanlige forsiden bygges da til `/forside/` (noindex) for forhåndsvisning; alle andre sider er uendret.
Sett `COMING_SOON = false` og kjør `node build.js` for å få tilbake den vanlige forsiden.

## Språk

Engelske sider ligger i `src/pages/en/` og publiseres under `/en/`. Koblingen mellom norsk og engelsk side
(språkvelger og hreflang) styres av `ALT` i `build.js`. Ny side = legg den inn i `ALT`.

## Før lansering

- **Kontaktinfo** ligger i `build.js` (`SITE`): 920 91 926, hei@payli.no.
- **Kontaktskjema:** sett `data-endpoint` i `src/pages/kontakt.html` til en skjematjeneste eller et eget API.
  Uten endpoint åpnes besøkendes e-postprogram (mailto).
- **Kortterminal:** siden nevner bevisst ikke merket på terminalen. Kontroller at beskrevne funksjoner
  (betalingsmåter, sertifiseringer, 4G, MDB) stemmer med valgt leverandør.
- **Om oss:** suppler med historikk, org.nr. og adresse.
