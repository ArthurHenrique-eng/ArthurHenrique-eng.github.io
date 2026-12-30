// Gera o currículo em PDF a partir de curriculo.html, com a mesma folha de impressão que o navegador usa.
//   node tools/pdf.mjs
// Precisa do Playwright, o mesmo dos testes. O arquivo ao lado do PDF guarda de qual versão ele saiu:
// tests/unit/geracao.test.mjs falha se o currículo mudar e o PDF não for refeito.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

export { PDF } from './site/curriculo.mjs';
import { PDF } from './site/curriculo.mjs';

const at = (path) => new URL(`../${path}`, import.meta.url);

/** Impressão digital do que aparece no papel: o conteúdo do currículo e a folha de estilo dele. */
export async function mark() {
  const page = await readFile(at('curriculo.html'), 'utf8'), sheet = await readFile(at('css/folha.css'), 'utf8');
  const [main] = page.match(/<main[\s\S]*<\/main>/);
  return createHash('sha256').update(main).update(sheet).digest('hex');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { lab } = await import('../tests/e2e/apoio.mjs');
  const site = await lab();
  try {
    const page = await site.open('curriculo.html', { js: false, viewport: { width: 1280, height: 900 } });
    await page.evaluate(() => document.fonts.ready);
    const bytes = await page.pdf({ path: fileURLToPath(at(PDF)), format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
    const pages = (bytes.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length;
    await writeFile(at(`${PDF}.json`), `${JSON.stringify({ origin: 'curriculo.html, pela folha de impressão do próprio site (node tools/pdf.mjs)', source: await mark(), pages }, null, 2)}\n`);
    console.log(`${PDF}: ${pages} página${pages === 1 ? '' : 's'}, ${Math.round(bytes.length / 1024)} KB`);
  } finally { await site.close(); }
}
