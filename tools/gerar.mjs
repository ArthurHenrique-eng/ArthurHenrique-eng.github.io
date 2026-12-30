// Escreve as páginas do site a partir dos dados de js/data e dos modelos de tools/site.
//   node tools/gerar.mjs                 refaz as páginas com a versão atual
//   node tools/gerar.mjs 20261230-2      refaz com uma versão nova (obrigatório ao mudar CSS ou JavaScript publicado)
// As páginas prontas ficam no repositório: o GitHub Pages só serve arquivos, sem montar nada.
import { readFile, writeFile } from 'node:fs/promises';
import { files } from './site/index.mjs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const current = async () => (await readFile(at('index.html'), 'utf8')).match(/css\/base\.css\?v=([\w-]+)/)?.[1];
const version = process.argv[2] ?? (await current());
if (!/^\d{8}-\d+$/.test(version ?? '')) { console.error('Versão no formato AAAAMMDD-N. Exemplo: node tools/gerar.mjs 20261230-2'); process.exit(1); }

let changed = 0;
for (const [path, content] of Object.entries(files(version))) {
  const before = await readFile(at(path), 'utf8').catch(() => null);
  if (before === content) continue;
  await writeFile(at(path), content);
  changed++;
  console.log(`${path}: ${before === null ? 'criado' : 'atualizado'}`);
}
console.log(changed ? `Versão ${version}, ${changed} arquivos.` : `Versão ${version}, nada mudou.`);
