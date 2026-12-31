// Peças comuns a todas as páginas: topo do HTML, cápsula, rodapé e os pequenos ajudantes de marcação.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { CHANNELS, PERSON, SITE } from '../../js/data/pessoa.js';
import { destination, hrefFor } from '../../js/data/destinos.js';

const ROOT = new URL('../../', import.meta.url);
export const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hash = (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

/** Só entram na tela quando alguém pede: ficam no mapa de módulos, sem pré-carga. */
const LAZY = /^js\/(arthx\/actor-3d|demos\/)/;

/** Todo arquivo de js/ a que se chega seguindo as importações a partir de um deles. Arquivo que ninguém importa fica de fora. */
export function reach(start) {
  const seen = new Set(), queue = [start];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file) || !file.startsWith('js/')) continue;
    seen.add(file);
    for (const [, to] of readFileSync(new URL(file, ROOT), 'utf8').matchAll(/(?:from |import |import\()'(\.[^']+)'/g)) queue.push(posix.join(posix.dirname(file), to));
  }
  return [...seen].filter((f) => f !== start).sort();
}
export const MODULES = reach('js/main.js');
const WARDROBE = ['arthx-wardrobe/runtime/arthx-wardrobe.js', 'arthx-wardrobe/runtime/studio.js'];

/** Roda antes da primeira pintura: cor, movimento e caminho escolhidos em outra visita ou página. */
const BOOT = `(function (d) {
      d.classList.add('js');
      try {
        var s = JSON.parse(localStorage.getItem('arthx-ajustes') || '{}');
        if (['vermelho', 'coral', 'amarelo', 'branco'].indexOf(s.accent) > -1) d.dataset.accent = s.accent;
        if (s.background === 'branco') {
          d.dataset.fundo = 'branco';
          d.ownerDocument.querySelector('meta[name="theme-color"]').content = '#ffffff';
          d.ownerDocument.querySelector('meta[name="color-scheme"]').content = 'light';
        }
        if (s.motion === 'calmo' || s.motion === 'ligado') d.dataset.motion = s.motion;
        var p = sessionStorage.getItem('arthx-caminho');
        if (p === 'recrutador' || p === 'projeto') d.dataset.path = p;
      } catch (e) {}
      if (d.dataset.motion !== 'ligado' && matchMedia('(prefers-reduced-motion: reduce)').matches) d.dataset.motion = 'calmo';
    })(document.documentElement);`;
const TRANSITION = '@view-transition { navigation: auto; }';

const importmap = (v) => {
  const three = './vendor/three/three-arthx.min.js';
  const map = { three, 'three/addons/loaders/GLTFLoader.js': three, 'three/addons/libs/meshopt_decoder.module.js': three };
  for (const f of [...MODULES, ...WARDROBE]) map[`./${f}`] = `./${f}?v=${v}`;
  return `{\n      "imports": {\n${Object.entries(map).map(([k, to]) => `        "${k}": "${to}"`).join(',\n')}\n      }\n    }`;
};

const policy = (scripts) =>
  [
    "default-src 'none'", `script-src 'self' 'wasm-unsafe-eval' ${scripts.map(hash).join(' ')}`, `style-src 'self' ${hash(TRANSITION)}`,
    "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self' blob:", "manifest-src 'self'", "base-uri 'none'", "form-action 'none'", "object-src 'none'",
  ].join('; ');

/** Os ajudantes, já sabendo a versão dos arquivos e a página em que estão. */
export function kit(version, file, root = '') {
  const v = `?v=${version}`;
  const ic = (name, cls = 'ic') => `<svg class="${cls}" aria-hidden="true"><use href="${root}assets/icons/sprite.svg${v}#i-${name}" /></svg>`;
  const at = (d) => (d.page === file ? `#${d.hash ?? 'conteudo'}` : `${root}${hrefFor(d)}`);
  const outside = (url) => /^https?:/.test(url) && !url.startsWith(SITE);
  const link = (url, label, { cls = '', icon = null, attrs = '' } = {}) =>
    `<a${cls ? ` class="${cls}"` : ''} href="${esc(url)}"${outside(url) ? ' target="_blank" rel="noopener noreferrer"' : ''}${attrs ? ` ${attrs}` : ''}>${icon ? `${ic(icon)}` : ''}${label}${outside(url) && cls.includes('btn') ? ` ${ic('out')}` : ''}</a>`;
  /** Link para um destino do site: o endereço funciona sem JavaScript e o data-go liga a navegação animada. */
  const go = (id, label, { cls = '', icon = null, attrs = '' } = {}) => {
    const d = destination(id);
    return link(at(d), label ?? esc(d.label), { cls, icon, attrs: `data-go="${id}"${attrs ? ` ${attrs}` : ''}` });
  };
  const act = (a) => (a.go ? go(a.go, esc(a.label), { cls: 'quiet-link' }) : link(a.url, esc(a.label), { cls: 'quiet-link' }));
  const perch = (name, inner = '') => `<div class="perch perch--${name}" data-perch aria-hidden="true">${inner}</div>`;
  const chips = (list) => `<p class="stack"><span class="sr">Tecnologias: </span>${esc(list.join(', '))}</p>`;
  return { version, v, file, root, ic, link, go, act, perch, chips, esc };
}

const island = (k) => `<header class="island" id="ilha" data-state="normal">
      <div class="island__bar">
        <div class="island__id">
          ${k.go('inicio', PERSON.name, { cls: 'island__name' })}
          <span class="island__where" id="ilhaOnde"></span>
        </div>
        <nav class="island__links" aria-label="Principal">
          ${k.go('projetos')}
          ${k.go('sobre')}
          ${k.go('github')}
        </nav>
        <button class="island__btn" id="ilhaBusca" type="button" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" aria-label="Buscar no site" hidden>${k.ic('busca')}</button>
        <button class="island__btn" id="ilhaMenu" type="button" aria-expanded="false" aria-controls="ilhaPainel" aria-label="Abrir ajustes e atalhos" hidden>${k.ic('menu')}</button>
        <button class="island__arthx" id="ilhaArthx" type="button" aria-haspopup="dialog" aria-label="Arthx Assistente, abrir o mapa do site" hidden><span class="mini" data-mood="carente" aria-hidden="true"></span></button>
      </div>
      <div class="island__panel" id="ilhaPainel" hidden></div>
      <p class="sr" id="ilhaAviso" role="status"></p>
    </header>`;

const footer = (k) => `<footer class="foot">
      <p>© 2026 ${esc(PERSON.fullName)}. ${esc(PERSON.city)}.</p>
      <nav aria-label="Rodapé">
        ${[k.go('todos-projetos'), k.go('todas-experiencias'), k.go('curriculo'),
    // Na página inicial os canais já estão logo acima, no contato.
    ...(k.file === 'index.html' ? [] : [k.link(CHANNELS.github.url, 'GitHub'), k.link(CHANNELS.linkedin.url, 'LinkedIn'), k.link(CHANNELS.instagram.url, 'Instagram')]),
    '<button type="button" data-share="site" hidden>Compartilhar</button>', k.go('topo')].join('\n        ')}
      </nav>
    </footer>`;

const meta = ({ title, description, social = description, path = '', type = 'website' }) => `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="${esc(PERSON.name)}" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(social)}" />
    <meta property="og:url" content="${SITE}${path}" />
    <meta property="og:image" content="${SITE}assets/img/og.jpg" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(OG_ALT)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(social)}" />
    <meta name="twitter:image" content="${SITE}assets/img/og.jpg" />
    <meta name="twitter:image:alt" content="${esc(OG_ALT)}" />
    <link rel="canonical" href="${SITE}${path}" />`;
const OG_ALT = 'Arthur Barbosa, com o Arthx, uma bola vermelha de olhos grandes, entre o nome e o sobrenome';

const brand = (root) => `<link rel="icon" href="${root}assets/brand/ah.svg" type="image/svg+xml" />
    <link rel="icon" href="${root}assets/brand/favicon-32.png" sizes="32x32" type="image/png" />
    <link rel="apple-touch-icon" href="${root}assets/brand/apple-touch-icon.png" />
    <link rel="manifest" href="${root}site.webmanifest" />`;

const top = (scripts) => `<meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${policy(scripts)}" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta name="theme-color" content="#000000" />
    <meta name="color-scheme" content="dark" />
    <style>${TRANSITION}</style>`;

/**
 * Página completa, com o Arthx, a cápsula e todos os sistemas. Os módulos são pedidos no fim do corpo: em rede lenta,
 * o estilo, a fonte e o Arthx da abertura chegam antes deles, e a primeira tela não espera por código.
 */
export function page(version, { file, id, head, main, data = null, extra = '' }) {
  const k = kit(version, file), map = importmap(version);
  return `<!doctype html>
<html lang="pt-BR" data-accent="vermelho">
  <head>
    ${top([BOOT, map])}
    <script>${BOOT}</script>
    <script type="importmap">${map}</script>
    ${meta(head)}
    ${brand('')}
    <link rel="preload" href="assets/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin />${extra ? `\n    ${extra}` : ''}
    <link rel="stylesheet" href="css/base.css${k.v}" />
    <link rel="stylesheet" href="css/sistemas.css${k.v}" />
    <link rel="stylesheet" href="css/paginas.css${k.v}" />
    <link rel="stylesheet" href="css/partes.css${k.v}" />
    <script defer src="vendor/gsap/gsap.min.js"></script>
    <script defer src="vendor/gsap/ScrollTrigger.min.js"></script>
    <script type="module" src="js/main.js${k.v}"></script>${data ? `\n    <script type="application/ld+json">${JSON.stringify(data)}</script>` : ''}
  </head>
  <body data-page="${id}">
    <a class="skip" href="#conteudo">Pular para o conteúdo</a>
    <div class="watermark" aria-hidden="true"></div>
    ${island(k)}
    <main id="conteudo" tabindex="-1">
${main(k)}
    </main>
    ${footer(k)}
    <p class="toast" id="aviso" role="status"></p>
${MODULES.filter((f) => !LAZY.test(f)).map((f) => `    <link rel="modulepreload" href="${f}${k.v}" fetchpriority="low" />`).join('\n')}
  </body>
</html>
`;
}

/** Página leve, sem os sistemas: currículo e página não encontrada. */
export function plainPage(version, { file, id, head, main, root = '', module = null, noindex = false }) {
  const k = kit(version, file, root), deps = module ? MODULES.filter((f) => module.uses.includes(f)) : [];
  const map = deps.length ? `{\n      "imports": {\n${deps.map((f) => `        "./${f}": "./${f}?v=${version}"`).join(',\n')}\n      }\n    }` : null;
  return `<!doctype html>
<html lang="pt-BR" data-accent="vermelho">
  <head>
    ${top(map ? [BOOT, map] : [BOOT])}
    <script>${BOOT}</script>${map ? `\n    <script type="importmap">${map}</script>` : ''}
    ${noindex ? `<title>${esc(head.title)}</title>\n    <meta name="robots" content="noindex" />` : meta(head)}
    ${brand(root)}
    <link rel="preload" href="${root}assets/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${root}css/base.css${k.v}" />
    <link rel="stylesheet" href="${root}css/folha.css${k.v}" />${module ? `\n    <script type="module" src="${module.src}${k.v}"></script>` : ''}
  </head>
  <body data-page="${id}">
    <a class="skip" href="#conteudo">Pular para o conteúdo</a>
${main(k)}
  </body>
</html>
`;
}
