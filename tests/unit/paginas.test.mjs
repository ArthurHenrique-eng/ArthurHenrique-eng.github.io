import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DESTINATIONS } from '../../js/core/navigation.js';

const root = new URL('../../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
const PAGES = ['index.html', 'projetos.html', 'experiencias.html'], html = Object.fromEntries(PAGES.map(p => [p, read(p)]));
const part = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);

test('a Dynamic Island é a mesma em todas as páginas', () => {
  const island = p => part(html[p], '<header class="island"', '</header>');
  assert.ok(island('index.html').length > 400);
  for (const p of PAGES) assert.equal(island(p), island('index.html'), p);
  for (const t of ['Arthur Barbosa', 'Projetos', 'Sobre mim', 'GitHub', 'Arthx Assistente']) assert.ok(island('index.html').includes(t), t);
});

test('a política de segurança libera só o início e o importmap da página', () => {
  for (const p of PAGES) {
    const scripts = [...html[p].matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)].filter(m => !/ld\+json/.test(m[1]));
    assert.equal(scripts.length, 2, `${p}: dois scripts embutidos`);
    for (const [, , code] of scripts) assert.ok(html[p].includes(`'sha256-${createHash('sha256').update(code).digest('base64')}'`), `${p}: hash de ${code.slice(0, 20)}`);
    const styles = [...html[p].matchAll(/<style>([\s\S]*?)<\/style>/g)];
    assert.equal(styles.length, 1, `${p}: só a regra da transição`);
    assert.ok(html[p].includes(`style-src 'self' 'sha256-${createHash('sha256').update(styles[0][1]).digest('base64')}'`), `${p}: hash do estilo`);
    assert.equal(html[p].match(/'sha256-/g).length, 3, `${p}: nenhum hash sobrando`);
    assert.ok(html[p].indexOf('importmap') < html[p].indexOf('rel="stylesheet"'), `${p}: o importmap vem antes do CSS, senão os módulos esperam por ele`);
    assert.ok(!/unsafe-inline|'unsafe-eval'/.test(html[p]), p);
    assert.ok(!/\sstyle="|\son[a-z]+="/.test(html[p]), `${p}: sem estilo nem evento embutido`);
  }
});

test('todo arquivo e toda âncora citados existem', () => {
  for (const p of PAGES) {
    for (const [, url] of html[p].matchAll(/(?:src|href|data-image|data-zoom)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:)/.test(url)) continue;
      const [path, hash] = url.split('#'), file = path.split('?')[0] || p;
      assert.ok(existsSync(fileURLToPath(new URL(file, root))), `${p}: ${url}`);
      if (hash && !hash.startsWith('i-')) assert.ok(html[file].includes(`id="${hash}"`), `${p}: ${url}`);
    }
    const ids = [...html[p].matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${p}: ids repetidos`);
  }
  for (const d of DESTINATIONS.filter(d => d.hash)) assert.ok(html[d.page].includes(`id="${d.hash}"`), d.id);
});

test('os projetos principais vêm na ordem pedida e o Talentix fica à parte', () => {
  const ids = [...html['index.html'].matchAll(/data-project="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids, ['human3d', 'churrasplan', 'enemtri', 'talentix']);
  assert.match(html['index.html'], /Projeto acadêmico integrador/);
});

test('links externos novos abrem protegidos', () => {
  for (const p of PAGES) for (const [tag] of html[p].matchAll(/<a[^>]+target="_blank"[^>]*>/g)) assert.match(tag, /rel="noopener noreferrer"/, tag);
});

test('todo símbolo usado existe no arquivo de símbolos', () => {
  const has = new Set([...read('assets/icons/sprite.svg').matchAll(/id="i-([\w-]+)"/g)].map(m => m[1]));
  for (const page of PAGES) for (const [, id] of html[page].matchAll(/#i-([\w-]+)"/g)) assert.ok(has.has(id), `${page}: i-${id}`);
  for (const file of ['island', 'radial', 'sections', 'presentation', 'tour']) {
    for (const [, id] of read(`js/ui/${file}.js`).matchAll(/\bicon\('([\w-]+)'\)/g)) assert.ok(has.has(id), `${file}: i-${id}`);
  }
});
