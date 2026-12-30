// As páginas publicadas são exatamente o que os dados e os modelos geram. Se alguém editar o HTML à mão,
// ou mudar um dado sem gerar de novo, este teste avisa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { files } from '../../tools/site/index.mjs';

const read = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');
const version = (await read('index.html')).match(/css\/base\.css\?v=([\w-]+)/)[1];

for (const [path, content] of Object.entries(files(version))) {
  test(`${path} está em dia com os dados (rode "node tools/gerar.mjs" se falhar)`, async () => {
    assert.ok((await read(path).catch(() => '')) === content, `${path} foi editado à mão ou está atrasado`);
  });
}

test('Gerar duas vezes dá o mesmo resultado', () => {
  assert.deepEqual(files(version), files(version));
});

test('O currículo em PDF é o do currículo atual, em uma página (rode "node tools/pdf.mjs" se falhar)', async () => {
  const { PDF, mark } = await import('../../tools/pdf.mjs');
  const bytes = await readFile(new URL(`../../${PDF}`, import.meta.url));
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
  const note = JSON.parse(await read(`${PDF}.json`));
  assert.equal(note.source, await mark(), 'o PDF foi gerado de uma versão antiga do currículo');
  assert.equal(note.pages, 1, 'o currículo impresso passou de uma página');
});
