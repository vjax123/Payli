# Payli – nettsted (payli.no)

Statisk, SEO-optimalisert nettsted på norsk (bokmål) for Payli – salgsautomater med innebygd kortterminal.

## Struktur

```
src/pages/      Innholdet på hver side (meta-blokk + HTML)
src/partials/   Felles header og footer
public/         Ferdig bygget nettsted – dette publiseres
  assets/css    Stilark (Payli-profil: oransje #F75734 → blå #4E60F3, mørk #121116)
  assets/js     Meny, animasjoner, kontaktskjema
  assets/img    Logo (logo.svg, logo-hvit.svg, ikon.svg), illustrasjoner, OG-bilde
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
| `/automater/` | Snacks-, drikke-, kombi-, kaffe-, matautomat og smart kjøleskap, sammenligning og guide |
| `/kortbetaling/` | Kortterminalen: kontaktløst, chip & PIN, SCA/PSD2, sikkerhet, spesifikasjon, FAQ |
| `/losninger/` | Kjøp, leie og gratis plassering |
| `/bransjer/` | Arbeidsplasser, treningssentre, skoler, hotell, helse, eiendom, idrettslag, offentlige steder |
| `/om-oss/` | Om Payli |
| `/vanlige-sporsmal/` | FAQ (genererer FAQPage-schema automatisk) |
| `/kontakt/` | Tilbudsskjema |
| `/personvern/` | Personvern og informasjonskapsler |

## Før lansering

- **Kontaktinfo** ligger i `build.js` (`SITE`): 920 91 926, hei@payli.no.
- **Kontaktskjema:** sett `data-endpoint` i `src/pages/kontakt.html` til en skjematjeneste eller et eget API.
  Uten endpoint åpnes besøkendes e-postprogram (mailto).
- **Kortterminal:** siden nevner bevisst ikke merket på terminalen. Kontroller at beskrevne funksjoner
  (betalingsmåter, sertifiseringer, 4G, MDB) stemmer med valgt leverandør.
- **Om oss:** suppler med historikk, org.nr. og adresse.
