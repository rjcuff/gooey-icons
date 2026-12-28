import { icons } from '../src/icons/index.js';
import { GITHUB_URL, NAME, SITE_URL, TAGLINE } from './project.js';

const TITLE = `${NAME}: ${TAGLINE}`;
const DESCRIPTION = `${TAGLINE}. ${icons.length} bold, animated goo icons for React and plain JavaScript. Drag the wall, play with one, change its color and copy the code.`;
const IMAGE = { width: 1200, height: 630, alt: `${TITLE}, on a wall of colorful goo icons` };

// A Vite plugin. It fills in the %WORDS% in index.html, adds what search engines and link
// previews read, and writes robots.txt and the sitemap when the site is built.
export function seo() {
  return {
    name: 'seo',
    transformIndexHtml: (html) => ({ html: fillIn(html), tags: getTags() }),
    generateBundle() {
      const sitemap = SITE_URL ? `\nSitemap: ${SITE_URL}/sitemap.xml\n` : '';
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${sitemap}` });
      if (SITE_URL) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: getSitemap() });
    },
  };
}

function fillIn(html) {
  return html
    .replaceAll('%NAME%', NAME)
    .replaceAll('%TAGLINE%', TAGLINE)
    .replaceAll('%GITHUB_URL%', GITHUB_URL)
    .replaceAll('%ICON_COUNT%', icons.length)
    .replaceAll('%ICON_NAMES%', icons.map((icon) => icon.name).join(', '));
}

function getTags() {
  const tags = [
    meta('name', 'description', DESCRIPTION),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', NAME),
    meta('property', 'og:title', TITLE),
    meta('property', 'og:description', DESCRIPTION),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', TITLE),
    meta('name', 'twitter:description', DESCRIPTION),
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(getStructuredData()) },
  ];
  if (!SITE_URL) return tags;
  const image = `${SITE_URL}/share.png`;
  return [
    ...tags,
    { tag: 'link', attrs: { rel: 'canonical', href: `${SITE_URL}/` } },
    meta('property', 'og:url', `${SITE_URL}/`),
    meta('property', 'og:image', image),
    meta('property', 'og:image:width', IMAGE.width),
    meta('property', 'og:image:height', IMAGE.height),
    meta('property', 'og:image:alt', IMAGE.alt),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', IMAGE.alt),
  ];
}

function meta(kind, name, content) {
  return { tag: 'meta', attrs: { [kind]: name, content: String(content) } };
}

function getStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: NAME,
    description: DESCRIPTION,
    codeRepository: GITHUB_URL,
    programmingLanguage: 'JavaScript',
    license: 'https://opensource.org/license/mit',
    author: { '@type': 'Person', name: 'Ryan Cuff', url: 'https://github.com/rjcuff' },
  };
}

function getSitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc></url>
</urlset>
`;
}
