// Tudo o que o gerador escreve: caminho do arquivo e conteúdo.
import { inicio } from './inicio.mjs';
import { projetos } from './projetos.mjs';
import { experiencias } from './experiencias.mjs';
import { curriculo } from './curriculo.mjs';
import { erro } from './erro.mjs';
import { PERSON, SITE } from '../../js/data/pessoa.js';
import { VCARD_FILE, vcard } from '../../js/data/resumo.js';

export const PAGES = ['index.html', 'projetos.html', 'experiencias.html', 'curriculo.html'];
const day = (version) => version.replace(/^(\d{4})(\d{2})(\d{2}).*$/, '$1-$2-$3');

const sitemap = (version) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url><loc>${SITE}${p === 'index.html' ? '' : p}</loc><lastmod>${day(version)}</lastmod></url>`).join('\n')}
</urlset>
`;
const robots = `User-agent: *
Allow: /

Sitemap: ${SITE}sitemap.xml
`;
const manifest = `${JSON.stringify({
  name: `${PERSON.name}, desenvolvedor full stack`, short_name: PERSON.name, description: 'Portfólio de Arthur Barbosa, apresentado pelo Arthx.',
  lang: 'pt-BR', start_url: './', scope: './', display: 'browser', background_color: '#000000', theme_color: '#000000',
  icons: [
    { src: 'assets/brand/ah.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: 'assets/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'assets/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'assets/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'Todos os projetos', url: './projetos.html' },
    { name: 'Currículo', url: './curriculo.html' },
  ],
}, null, 2)}\n`;

export const files = (version) => ({
  'index.html': inicio(version),
  'projetos.html': projetos(version),
  'experiencias.html': experiencias(version),
  'curriculo.html': curriculo(version),
  '404.html': erro(version),
  'sitemap.xml': sitemap(version),
  'robots.txt': robots,
  'site.webmanifest': manifest,
  [VCARD_FILE]: vcard(),
});
