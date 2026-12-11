const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const site = new URL(process.env.URL || 'https://eliteepoxysolutions.netlify.app').origin;
const preview = ['deploy-preview', 'branch-deploy'].includes(process.env.CONTEXT);
const name = 'Elite Epoxy Solutions, LLC';
const maps = 'https://maps.app.goo.gl/okUwBAF6K7VJpCM6A';
const image = site + '/assets/social-cover.jpg';
const logo = site + '/logo-white.png';
const imageAlt = 'Concrete floor coating project by Elite Epoxy Solutions';
const businessId = site + '/#business';
const websiteId = site + '/#website';
const quote = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const decode = (html) => html.replace(/&(amp|quot|apos|lt|gt|nbsp|#39|#8217|#38);/g, (_, entity) => ({
  amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', '#39': "'", '#8217': '’', '#38': '&'
})[entity]);
const plain = (html) => decode(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, content) => {
  const destination = path.join(root, file);
  if (!fs.existsSync(destination) || read(file) !== content) fs.writeFileSync(destination, content);
};
const pages = new Map(fs.readdirSync(root).filter((file) => file.endsWith('.html')).map((file) => {
  const html = read(file);
  const slug = file.slice(0, -5);
  const route = slug === 'index' ? '/' : '/' + slug;
  const heading = plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
  const title = plain(html.match(/<title>(.*?)<\/title>/i)?.[1] || '');
  const description = plain(html.match(/<meta name="description" content="([^"]*)"/i)?.[1] || '');
  if (!heading || !title || !description) throw new Error('Missing title, heading or description: ' + file);
  return [slug, { slug, route, heading, title, description, html, file }];
}));
const articles = new Set(['concrete-coating-questions', 'flake-vs-solid', 'garage-floor-guide']);
const service = (slug) => slug.startsWith('service-') && slug !== 'service-areas' || slug === 'commercial-flooring';
const secondary = { about: 'About', blog: 'Flooring Guides', calculator: 'Pricing Calculator', colors: 'Flake Colors', contact: 'Request an Estimate', faq: 'FAQs', gallery: 'Project Gallery', privacy: 'Privacy Policy', 'service-areas': 'Service Areas', services: 'Flooring Services', terms: 'Website Terms', 'builders-contractors': 'Builders and Contractors', 'commercial-flooring': 'Commercial Flooring', 'service-quartz': 'Quartz Flooring' };

function sectionFor(slug) {
  if (slug.startsWith('area-')) return 'service-areas';
  if (slug.startsWith('type-') || service(slug) || slug === 'builders-contractors') return 'services';
  if (articles.has(slug)) return 'blog';
}

function trail(page) {
  const parent = sectionFor(page.slug);
  const label = page.slug.startsWith('area-') ? page.heading.replace(/^.* in (.*), VA$/i, '$1') : secondary[page.slug] || page.heading;
  const items = [{ name: 'Home', url: '/' }];
  if (parent) items.push({ name: secondary[parent], url: pages.get(parent).route });
  items.push({ name: label, url: page.route });
  return items;
}

function addBreadcrumbs(html, items) {
  const list = items.map(({ name, url }, index) => index === items.length - 1
    ? '<li><span aria-current="page">' + quote(name) + '</span></li>'
    : '<li><a href="' + url + '">' + quote(name) + '</a></li>').join('');
  const markup = '<nav class="breadcrumb" aria-label="Breadcrumb"><ol>' + list + '</ol></nav>';
  const existing = /<(div|nav) class="breadcrumb"[^>]*>[\s\S]*?<\/\1>/i;
  if (existing.test(html)) return html.replace(existing, markup);
  return html.replace(/<main\b[^>]*>/i, '$&<div class="container breadcrumb-outside">' + markup + '</div>');
}

function buildPage(page) {
  const { slug, route, heading, title, description } = page;
  const url = site + route;
  const indexable = slug !== '404';
  const items = slug === 'index' ? [] : trail(page);
  let html = page.html
    .replace(/\r?\n?<!-- site-seo:start -->[\s\S]*?<!-- site-seo:end -->\r?\n?/g, '')
    .replace(/<meta name="robots"[^>]*>|<link rel="(?:canonical|icon|apple-touch-icon)"[^>]*>|<meta property="og:[^"]*"[^>]*>|<meta name="twitter:[^"]*"[^>]*>/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/\bhref="\/([a-z0-9-]+)\.html(?=[?#"])/g, (match, target) => (
      pages.has(target) && target !== '404' ? 'href="' + pages.get(target).route : match
    ));

  if (items.length) html = addBreadcrumbs(html, items);

  const tags = [
    '<meta name="robots" content="' + (indexable && !preview ? 'index,follow,max-image-preview:large' : 'noindex,follow') + '">',
    '<link rel="icon" type="image/png" sizes="48x48" href="/favicon.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">'
  ];
  if (!indexable) return withHead(html, tags);
  const article = articles.has(slug);
  tags.push('<link rel="canonical" href="' + quote(url) + '">', '<link rel="describedby" href="/llms.txt" type="text/plain">');
  for (const [key, value] of Object.entries({
    'og:type': article ? 'article' : 'website', 'og:site_name': 'Elite Epoxy Solutions', 'og:locale': 'en_US',
    'og:url': url, 'og:title': title, 'og:description': description, 'og:image': image,
    'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': imageAlt
  })) tags.push('<meta property="' + key + '" content="' + quote(value) + '">');
  for (const [key, value] of Object.entries({
    card: 'summary_large_image', title, description, image, 'image:alt': imageAlt
  })) tags.push('<meta name="twitter:' + key + '" content="' + quote(value) + '">');

  const business = {
    '@type': 'HomeAndConstructionBusiness', '@id': businessId, name, url: site + '/', logo,
    image, telephone: '+1-804-878-7723', sameAs: [maps],
    address: { '@type': 'PostalAddress', addressLocality: 'Dinwiddie', addressRegion: 'VA', addressCountry: 'US' },
    areaServed: ['Central Virginia', 'Greater Richmond', 'Virginia Tri-Cities']
  };
  const website = { '@type': 'WebSite', '@id': websiteId, url: site + '/', name: 'Elite Epoxy Solutions', inLanguage: 'en-US', publisher: { '@id': businessId } };
  const types = { about: 'AboutPage', contact: 'ContactPage', faq: 'FAQPage', gallery: 'CollectionPage', services: 'CollectionPage', 'service-areas': 'CollectionPage', blog: 'CollectionPage' };
  const webPage = {
    '@type': types[slug] || 'WebPage', '@id': url + '#webpage', url, name: heading, description,
    inLanguage: 'en-US', isPartOf: { '@id': websiteId }, about: { '@id': businessId }
  };
  const graph = [business, website, webPage];

  if (items.length) {
    webPage.breadcrumb = { '@id': url + '#breadcrumb' };
    graph.push({
      '@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
      itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: site + item.url }))
    });
  }
  if (service(slug)) {
    webPage.mainEntity = { '@id': url + '#service' };
    graph.push({ '@type': 'Service', '@id': url + '#service', url, name: heading, description,
      serviceType: heading, provider: { '@id': businessId }, areaServed: business.areaServed });
  }
  if (article) {
    graph.push({ '@type': 'BlogPosting', '@id': url + '#article', headline: heading, description,
      inLanguage: 'en-US', mainEntityOfPage: { '@id': webPage['@id'] }, publisher: { '@id': businessId } });
  }
  if (slug === 'faq') {
    webPage.mainEntity = [...html.matchAll(/<details\b[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
      .map(([, question, answer]) => ({ '@type': 'Question', name: plain(question), acceptedAnswer: { '@type': 'Answer', text: plain(answer) } }));
    if (!webPage.mainEntity.length) throw new Error('No visible FAQ entries found');
  }
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
  tags.push('<script type="application/ld+json">' + schema + '</script>');
  return withHead(html, tags);
}

function withHead(html, tags) {
  return html.replace('</head>', '\n<!-- site-seo:start -->\n' + tags.join('\n') + '\n<!-- site-seo:end -->\n</head>');
}

for (const page of pages.values()) {
  const html = buildPage(page);
  // Preserve the existing file’s line endings while keeping generated blocks deterministic.
  write(page.file, page.html.includes('\r\n') ? html.replace(/\r?\n/g, '\r\n') : html);
}

const indexed = [...pages.values()].filter(({ slug }) => !['404', 'privacy', 'terms'].includes(slug));
const sitemap = indexed.map(({ route }) => '<url><loc>' + quote(site + route) + '</loc></url>').join('\n');
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemap + '\n</urlset>\n');
write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + site + '/sitemap.xml\n');
const redirects = read('_redirects').split('# Canonical page redirects')[0].trimEnd();
write('_redirects', redirects + '\n\n# Canonical page redirects\n' + [...pages.values()].filter(({ slug }) => slug !== '404')
  .map(({ file, route }) => '/' + file + ' ' + route + ' 301!').join('\n') + '\n');

const llms = [
  '# Elite Epoxy Solutions',
  '',
  '> A locally owned concrete coatings company in Dinwiddie County, Virginia, serving Greater Richmond, the Tri-Cities and surrounding Central Virginia communities.',
  '',
  'Base URL: ' + site + '/',
  '',
  'Elite Epoxy Solutions, LLC installs full-broadcast flake, solid color epoxy, metallic epoxy and quartz flooring. It also offers concrete grinding, grind and seal, polished concrete and Stone Wrap coatings. Call +1-804-878-7723 to discuss a project.',
  '',
  '## Services and estimates',
  '',
  '- [Flooring services](/services): Compare residential and commercial concrete flooring options.',
  '- [Full-broadcast flake](/service-flake): Two-day installation process, cure times and warranty terms.',
  '- [Commercial flooring](/commercial-flooring): Flooring options for businesses and working facilities.',
  '- [Builders and contractors](/builders-contractors): Coating services for new construction and remodels.',
  '- [Pricing calculator](/calculator): Planning estimates for six services, with a $1,500 project minimum.',
  '- [Request a free estimate](/contact): Contact information and project inquiry form.',
  '',
  '## Company and project information',
  '',
  '- [Service areas](/service-areas): Communities served in Central Virginia.',
  '- [Project gallery](/gallery): Photos from the company’s completed projects.',
  '- [Frequently asked questions](/faq): Pricing, installation, warranty, and floor care.',
  '- [About](/about): The company and its owner.',
  ''
];
write('llms.txt', llms.join('\n'));
console.log('Generated metadata for ' + pages.size + ' pages and ' + indexed.length + ' sitemap URLs on ' + site + '.');
