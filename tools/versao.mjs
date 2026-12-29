// Troca a versão dos arquivos nas três páginas e recalcula os códigos da política de segurança.
// Uso, sempre que mudar CSS ou JavaScript:  node tools/versao.mjs 20261230-1
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const version = process.argv[2];
if (!/^[\w-]+$/.test(version ?? '')) { console.error('Diga a versão nova. Exemplo: node tools/versao.mjs 20261230-1'); process.exit(1); }

for (const page of ['index.html', 'projetos.html', 'experiencias.html']) {
  const file = new URL(`../${page}`, import.meta.url);
  const html = (await readFile(file, 'utf8')).replace(/\?v=[\w-]+/g, `?v=${version}`);
  const inline = [...html.matchAll(/<script(?:\s+type="importmap")?>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  await writeFile(file, html.replace(/'sha256-[^']+'(?: 'sha256-[^']+')*/, inline.join(' ')));
  console.log(`${page}: ${version}`);
}
