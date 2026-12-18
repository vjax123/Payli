#!/usr/bin/env node
/**
 * Payli – enkel statisk sidebygger.
 *
 * Varje fil i src/pages börjar med ett meta-block:
 *   <!--meta
 *   { "title": "...", "description": "...", "path": "/automater/", "nav": "automater" }
 *   -->
 * Resten av filen är sidans <main>-innehåll. Header, footer och <head>
 * läggs på automatiskt. Resultatet hamnar i public/ med snygga URL:er
 * (t.ex. public/automater/index.html), plus sitemap.xml.
 *
 * Kör: node build.js
 */
const fs = require('fs');
const path = require('path');

const SITE = {
  url: 'https://payli.no',
  name: 'Payli',
  locale: 'nb_NO',
  phone: '920 91 926',
  phoneHref: '+4792091926',
  email: 'hei@payli.no',
};

// «Kommer snart»-landingsside på payli.no/ (src/pages/kommer-snart.html).
// true  = landingssiden vises på /, den vanlige forsiden bygges til /forside/ (noindex) for forhåndsvisning.
// false = vanlig forside på / igjen. Resten av nettstedet er uendret i begge tilfeller.
const COMING_SOON = true;

const root = __dirname;
const pagesDir = path.join(root, 'src/pages');
const partialsDir = path.join(root, 'src/partials');
const outDir = path.join(root, 'public');

const read = (p) => fs.readFileSync(p, 'utf8');
// Språk: norsk (standard) og engelsk under /en/
const LANGS = {
  nb: {
    dir: pagesDir, htmlLang: 'nb', locale: 'nb_NO', inLanguage: 'nb-NO', home: 'Hjem', homePath: '/',
    header: read(path.join(partialsDir, 'header.html')),
    footer: read(path.join(partialsDir, 'footer.html')),
    orgDescription: 'Payli leverer moderne salgsautomater og smarte kjøleskap med innebygd kortterminal til bedrifter, foreninger og eiendommer i hele Norge.',
    country: 'Norge',
  },
  en: {
    dir: path.join(pagesDir, 'en'), htmlLang: 'en', locale: 'en_GB', inLanguage: 'en', home: 'Home', homePath: '/en/',
    header: read(path.join(partialsDir, 'header.en.html')),
    footer: read(path.join(partialsDir, 'footer.en.html')),
    orgDescription: 'Payli supplies modern vending machines and smart fridges with built-in card terminals to businesses, clubs and properties throughout Norway.',
    country: 'Norway',
  },
};

// Norsk sti → engelsk sti (brukes til hreflang og språkvelger)
const ALT = {
  '/': '/en/',
  '/automater/': '/en/vending-machines/',
  '/kortbetaling/': '/en/card-payment/',
  '/losninger/': '/en/solutions/',
  '/smart-kjoleskap/': '/en/smart-fridges/',
  '/bransjer/': '/en/industries/',
  '/om-oss/': '/en/about/',
  '/kontakt/': '/en/contact/',
  '/personvern/': '/en/privacy/',
  '/vanlige-sporsmal/': '/en/faq/',
};
// Cache-busting: filens innholdshash legges til som ?v=… så nettleseren alltid henter ny CSS/JS
const crypto = require('crypto');
const ver = (rel) => crypto.createHash('md5').update(fs.readFileSync(path.join(outDir, rel))).digest('hex').slice(0, 8);
const CSS_V = ver('assets/css/styles.css');
const JS_V = ver('assets/js/main.js');

const ALT_REV = Object.fromEntries(Object.entries(ALT).map(([a, b]) => [b, a]));

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function fill(tpl, vars) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : ''));
}

const makeOrg = (L) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': SITE.url + '/#organization',
  name: SITE.name,
  url: SITE.url + '/',
  logo: SITE.url + '/assets/img/logo.svg',
  email: SITE.email,
  telephone: SITE.phone,
  areaServed: { '@type': 'Country', name: L.country },
  description: L.orgDescription,
});

const makeWebsite = (L) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': SITE.url + '/#website',
  url: SITE.url + '/',
  name: SITE.name,
  inLanguage: L.inLanguage,
  publisher: { '@id': SITE.url + '/#organization' },
});

const pages = [];

for (const [lang, L] of Object.entries(LANGS)) {
  if (!fs.existsSync(L.dir)) continue;
  for (const file of fs.readdirSync(L.dir).filter((f) => f.endsWith('.html')).sort()) {
    const raw = read(path.join(L.dir, file));
    const m = raw.match(/^<!--meta\s*([\s\S]*?)-->\s*/);
    if (!m) throw new Error(`Saknar meta-block: ${lang}/${file}`);
    const meta = JSON.parse(m[1]);
    const body = raw.slice(m[0].length);
    pages.push({ file, lang, meta, body });
  }
}
if (COMING_SOON) {
  for (const p of pages) {
    if (p.lang === 'nb' && p.meta.path === '/' && !p.meta.comingSoon) {
      p.meta = { ...p.meta, path: '/forside/', noindex: true };
    }
  }
} else {
  for (let i = pages.length - 1; i >= 0; i--) if (pages[i].meta.comingSoon) pages.splice(i, 1);
}
const builtPaths = new Set(pages.map((p) => p.meta.path));
const altOf = (lang, p) => {
  const a = lang === 'nb' ? ALT[p] : ALT_REV[p];
  return a && builtPaths.has(a) ? a : null;
};

const navKeys = ['automater', 'kortbetaling', 'losninger', 'smart-kjoleskap', 'bransjer', 'om-oss', 'faq'];

for (const { lang, meta, body } of pages) {
  const L = LANGS[lang];
  const canonical = SITE.url + meta.path;
  const schemas = [makeOrg(L)];
  if (meta.path === L.homePath) schemas.push(makeWebsite(L));
  const alt = meta.comingSoon || meta.noindex ? null : altOf(lang, meta.path);
  const nbPath = lang === 'nb' ? meta.path : alt;
  const enPath = lang === 'en' ? meta.path : alt;
  const hreflang = alt
    ? `<link rel="alternate" hreflang="nb" href="${SITE.url}${nbPath}">\n<link rel="alternate" hreflang="en" href="${SITE.url}${enPath}">\n<link rel="alternate" hreflang="x-default" href="${SITE.url}${nbPath}">\n`
    : '';

  // Brödsmulor för undersidor
  if (meta.path !== L.homePath && meta.breadcrumb !== false) {
    const crumbs = [{ name: L.home, path: L.homePath }, ...(meta.crumbs || []), { name: meta.h1 || meta.title, path: meta.path }];
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: SITE.url + c.path,
      })),
    });
  }
  if (meta.schema) schemas.push(...[].concat(meta.schema));

  // FAQPage-schema genereras automatiskt från <details><summary> om faqSchema: true
  if (meta.faqSchema) {
    const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/&amp;/g, '&').trim();
    const qa = [...body.matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*<div>([\s\S]*?)<\/div>\s*<\/details>/g)];
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: qa.map(([, q, a]) => ({
        '@type': 'Question',
        name: strip(q),
        acceptedAnswer: { '@type': 'Answer', text: strip(a) },
      })),
    });
  }

  const navVars = {};
  for (const k of navKeys) navVars['nav_' + k.replace('-', '_')] = meta.nav === k ? ' aria-current="page"' : '';

  const head = `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<link rel="canonical" href="${canonical}">
${meta.noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#121116">
<meta property="og:type" content="website">
<meta property="og:locale" content="${L.locale}">
${alt ? `<meta property="og:locale:alternate" content="${lang === 'nb' ? 'en_GB' : 'nb_NO'}">\n` : ''}${hreflang}
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(meta.ogTitle || meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.url}/assets/img/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/styles.css?v=${CSS_V}">
${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head>
<body>
`;

  const altUrl = alt || (lang === 'nb' ? '/en/' : '/');
  const vars = { ...SITE, year: String(new Date().getFullYear()), ...navVars, alt_url: altUrl };
  const html = meta.bare
    ? head + fill(body, vars) + '\n</body>\n</html>\n'
    : head +
    fill(L.header, vars) +
    `<main id="innehall">\n${fill(body, vars)}\n</main>\n` +
    fill(L.footer, vars) +
    `<script src="/assets/js/main.js?v=${JS_V}" defer></script>\n</body>\n</html>\n`;

  const target =
    meta.output ? path.join(outDir, meta.output) : path.join(outDir, meta.path, 'index.html');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
  console.log('✓', meta.path, '→', path.relative(root, target));
}

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  pages
    .filter((p) => !p.meta.noindex)
    .map((p) => {
      const alt = altOf(p.lang, p.meta.path);
      const links = alt
        ? `\n    <xhtml:link rel="alternate" hreflang="${p.lang}" href="${SITE.url}${p.meta.path}"/>\n    <xhtml:link rel="alternate" hreflang="${p.lang === 'nb' ? 'en' : 'nb'}" href="${SITE.url}${alt}"/>\n  `
        : '';
      return `  <url><loc>${SITE.url}${p.meta.path}</loc><lastmod>${today}</lastmod><priority>${
        p.meta.priority || (p.meta.path === '/' ? '1.0' : p.lang === 'en' ? '0.6' : '0.8')
      }</priority>${links}</url>`;
    })
    .join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap);
fs.writeFileSync(
  path.join(outDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`
);
console.log('✓ sitemap.xml + robots.txt');
