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

const root = __dirname;
const pagesDir = path.join(root, 'src/pages');
const partialsDir = path.join(root, 'src/partials');
const outDir = path.join(root, 'public');

const read = (p) => fs.readFileSync(p, 'utf8');
const header = read(path.join(partialsDir, 'header.html'));
const footer = read(path.join(partialsDir, 'footer.html'));

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function fill(tpl, vars) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : ''));
}

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': SITE.url + '/#organization',
  name: SITE.name,
  url: SITE.url + '/',
  logo: SITE.url + '/assets/img/logo.svg',
  email: SITE.email,
  telephone: SITE.phone,
  areaServed: { '@type': 'Country', name: 'Norge' },
  description:
    'Payli leverer moderne salgsautomater med innebygd kortterminal til bedrifter, foreninger og eiendommer i hele Norge.',
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': SITE.url + '/#website',
  url: SITE.url + '/',
  name: SITE.name,
  inLanguage: 'nb-NO',
  publisher: { '@id': SITE.url + '/#organization' },
};

const pages = [];

for (const file of fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html')).sort()) {
  const raw = read(path.join(pagesDir, file));
  const m = raw.match(/^<!--meta\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`Saknar meta-block: ${file}`);
  const meta = JSON.parse(m[1]);
  const body = raw.slice(m[0].length);
  pages.push({ file, meta, body });
}

const navKeys = ['automater', 'kortbetaling', 'losninger', 'bransjer', 'om-oss', 'faq'];

for (const { meta, body } of pages) {
  const canonical = SITE.url + meta.path;
  const schemas = [orgSchema];
  if (meta.path === '/') schemas.push(websiteSchema);

  // Brödsmulor för undersidor
  if (meta.path !== '/' && meta.breadcrumb !== false) {
    const crumbs = [{ name: 'Hjem', path: '/' }, ...(meta.crumbs || []), { name: meta.h1 || meta.title, path: meta.path }];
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
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<link rel="canonical" href="${canonical}">
${meta.noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#121116">
<meta property="og:type" content="website">
<meta property="og:locale" content="${SITE.locale}">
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
<link rel="stylesheet" href="/assets/css/styles.css">
${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head>
<body>
`;

  const vars = { ...SITE, year: String(new Date().getFullYear()), ...navVars };
  const html =
    head +
    fill(header, vars) +
    `<main id="innehall">\n${fill(body, vars)}\n</main>\n` +
    fill(footer, vars) +
    `<script src="/assets/js/main.js" defer></script>\n</body>\n</html>\n`;

  const target =
    meta.output ? path.join(outDir, meta.output) : path.join(outDir, meta.path, 'index.html');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
  console.log('✓', meta.path, '→', path.relative(root, target));
}

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages
    .filter((p) => !p.meta.noindex)
    .map(
      (p) =>
        `  <url><loc>${SITE.url}${p.meta.path}</loc><lastmod>${today}</lastmod><priority>${
          p.meta.priority || (p.meta.path === '/' ? '1.0' : '0.8')
        }</priority></url>`
    )
    .join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap);
fs.writeFileSync(
  path.join(outDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`
);
console.log('✓ sitemap.xml + robots.txt');
