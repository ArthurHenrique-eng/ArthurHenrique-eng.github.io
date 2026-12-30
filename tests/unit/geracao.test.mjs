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
