// Gera os ícones do site e a imagem que aparece quando o link é compartilhado.
//   node tools/imagens.mjs
// Os ícones saem de assets/brand/ah.svg. A imagem social usa a fonte, o nome e o Arthx do próprio site.
// Precisa do Playwright, o mesmo dos testes.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PERSON } from '../js/data/pessoa.js';
import { lab } from '../tests/e2e/apoio.mjs';

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const mark = await readFile(at('assets/brand/ah.svg'), 'utf8');
const full = mark.replace(/ rx="\d+"/, '');   // fundo até a borda: quem recorta é o sistema

const ICONS = [
  { file: 'assets/brand/favicon-32.png', size: 32, svg: mark },
  { file: 'assets/brand/apple-touch-icon.png', size: 180, svg: full },
  { file: 'assets/brand/icon-192.png', size: 192, svg: mark },
  { file: 'assets/brand/icon-512.png', size: 512, svg: mark },
  // No "maskable" o sistema pode cortar em círculo: o desenho fica nos 80% do meio.
  { file: 'assets/brand/icon-maskable-512.png', size: 512, svg: full, scale: 0.74 },
];

/** Quem veste o quê na imagem: os quatro projetos da página inicial. */
const CAST = ['human3d', 'churrasplan', 'enemtri', 'talentix'];

const social = () => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>
  @font-face { font-family: Archivo; src: url(assets/fonts/archivo-var.woff2) format("woff2"); font-weight: 100 900; font-stretch: 62% 125%; }
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #000; color: #f2f2f4; font-family: Archivo; }
  .marks { position: absolute; inset: 0; background: url(assets/brand/marca-dagua.svg) 0 0 / 460px; opacity: .055; }
  h1 { position: absolute; left: 0; right: 0; top: 104px; display: flex; justify-content: center; align-items: center; font-size: 112px; font-weight: 800; font-stretch: 118%; letter-spacing: -.045em; line-height: 1; white-space: nowrap; }
  h1 img { width: 420px; margin: -104px -106px -104px -103px; }
  p { position: absolute; left: 66px; bottom: 78px; width: 480px; font-size: 39px; font-weight: 600; line-height: 1.16; letter-spacing: -.02em; text-wrap: balance; }
  .cast { position: absolute; right: 30px; bottom: 36px; display: flex; }
  .cast img { width: 246px; margin: -46px -46px -46px -46px; }
</style><body><div class="marks"></div>
  <h1><span>${PERSON.first}</span><img src="assets/arthx/arthx-base.webp" alt=""><span>${PERSON.last}</span></h1>
  <p>${PERSON.role.replace(' em ', '<br>em ')}</p>
  <div class="cast">${CAST.map((name) => `<img src="assets/arthx/arthx-${name}.webp" alt="">`).join('')}</div>
</body></html>`;

const site = await lab();
try {
  const context = await (await site.open('404.html', { js: false })).context();
  const page = await context.newPage();
  const show = async (html, width, height) => {
    await page.unroute('**/imagem.html').catch(() => {});
    await page.route('**/imagem.html', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
    await page.setViewportSize({ width, height });
    await page.goto(`${site.base}imagem.html`);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
  };
  for (const { file, size, svg, scale = 1 } of ICONS) {
    const back = scale < 1 ? '#000' : 'transparent';
    await show(`<!doctype html><style>*{margin:0}body{width:${size}px;height:${size}px;background:${back};display:grid;place-items:center;overflow:hidden}svg{width:${size * scale}px;height:${size * scale}px;display:block}</style>${svg}`, size, size);
    await page.screenshot({ path: at(file), omitBackground: true });
    console.log(file);
  }
  await show(social(), 1200, 630);
  await page.screenshot({ path: at('assets/img/og.jpg'), type: 'jpeg', quality: 88 });
  await writeFile(at('assets/img/og.jpg.json'), `${JSON.stringify({ prompt: 'Origin: composta por tools/imagens.mjs com o nome, a fonte e as imagens do Arthx deste próprio site.', createdAt: new Date().toISOString() }, null, 2)}\n`);
  console.log('assets/img/og.jpg');
} finally { await site.close(); }
