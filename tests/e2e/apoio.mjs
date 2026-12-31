// Servidor local e navegador para os testes de ponta a ponta.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.json': 'application/json', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf' };

export const DESKTOP = { viewport: { width: 1440, height: 900 } };
export const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

export async function lab() {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)), file = join(ROOT, path.endsWith('/') ? `${path}index.html` : path);
    try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body); } catch { res.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
  return {
    base,
    /** Abre uma página. Sem `gl`, o 3D é bloqueado e o Arthx fica em imagem: é o caminho dos aparelhos sem WebGL. `plain` é para as páginas sem o Arthx (currículo e 404). `init` roda na página antes de tudo. */
    async open(url = 'index.html', { gl = false, first = false, js = true, plain = false, init = null, ...options } = DESKTOP) {
      const context = await browser.newContext({ locale: 'pt-BR', javaScriptEnabled: js, ...options }), page = await context.newPage();
      page.setDefaultTimeout(15_000);
      page.problems = [];
      page.on('pageerror', e => page.problems.push(e.message));
      page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|segue em imagem|ERR_FAILED/.test(m.text())) page.problems.push(m.text()); });
      page.on('response', r => { if (r.status() >= 400) page.problems.push(`${r.status()} ${r.url()}`); });
      if (!gl) await page.route('**/vendor/three/**', r => r.abort());
      await page.route(u => !u.href.startsWith(base) && /^https?:/.test(u.protocol), r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>externo</title>' }));
      if (!first && js) await page.addInitScript(() => sessionStorage.setItem('arthx-abertura', '1'));
      if (init) await page.addInitScript(init);
      await page.goto(base + url);
      if (js && !plain) {
        await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
        await page.evaluate(async () => { const src = document.querySelector('script[type=module]').src; window.site = (await import(src)).portfolio; });
        if (gl) await page.waitForFunction(() => document.querySelector('.stage.is-3d'), null, { timeout: 45_000 });
      }
      return page;
    },
    async close() { await browser.close(); server.close(); },
  };
}

/** Abre uma parte recolhida, pelo nome dela, como a pessoa faz. Se já está aberta, fica. */
export const unfold = async (page, id) => { if (!(await page.locator(id).evaluate((n) => n.open))) await page.click(`${id} > summary`); };

/** Espera a página e o Arthx pararem. */
export const settled = async page => { await page.evaluate(() => { window.calmFor = 0; }); await page.waitForFunction(() => {
  const y = Math.round(scrollY), same = window.lastY === y && !window.site.arthx.flight && document.querySelector('.island').dataset.state !== 'navegando' && !document.querySelector('.is-morphing');
  window.lastY = y;
  window.calmFor = same ? (window.calmFor ?? 0) + 1 : 0;
  return window.calmFor > 12;
}); };
