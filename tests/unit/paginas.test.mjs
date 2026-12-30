import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DESTINATIONS } from '../../js/data/destinos.js';
import { reach } from '../../tools/site/base.mjs';

const root = new URL('../../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
const PAGES = ['index.html', 'projetos.html', 'experiencias.html'], html = Object.fromEntries(PAGES.map(p => [p, read(p)]));
// O currículo e a página de erro têm barra própria, mas os endereços e os símbolos deles também são conferidos.
const ALL = [...PAGES, 'curriculo.html', '404.html'], full = { ...html, 'curriculo.html': read('curriculo.html'), '404.html': read('404.html') };
const walk = (dir) => readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(`${dir}${e.name}/`) : [`${dir}${e.name}`]));
const part = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);

test('a Dynamic Island é a mesma em todas as páginas', () => {
  // Decisão: na página inicial os atalhos são âncoras (#projetos); nas outras, levam o nome dela na frente.
  const island = p => part(html[p], '<header class="island"', '</header>').replaceAll('href="index.html#', 'href="#').replaceAll('href="index.html"', 'href="#inicio"');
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
  for (const p of ALL) {
    for (const [, url] of full[p].matchAll(/\s(?:src|href|data-image|data-zoom)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;
      const [path, hash] = url.split('#'), file = path.split('?')[0].replace(/^\//, '') || (url.startsWith('/') ? 'index.html' : p);
      assert.ok(existsSync(fileURLToPath(new URL(file, root))), `${p}: ${url}`);
      if (hash && !hash.startsWith('i-')) assert.ok(full[file].includes(`id="${hash}"`), `${p}: ${url}`);
    }
    const ids = [...full[p].matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${p}: ids repetidos`);
  }
  for (const d of DESTINATIONS.filter(d => d.hash)) assert.ok(html[d.page].includes(`id="${d.hash}"`), d.id);
});

test('a foto e as capturas vêm em duas larguras, e cada arquivo mede o que a página diz', () => {
  const wide = (file) => { const b = readFileSync(new URL(file, root)), kind = b.toString('latin1', 12, 16); return kind === 'VP8X' ? b.readUIntLE(24, 3) + 1 : kind === 'VP8L' ? (b.readUInt32LE(21) & 0x3fff) + 1 : b.readUInt16LE(26) & 0x3fff; };
  const sets = PAGES.flatMap((p) => [...html[p].matchAll(/<img[^>]+srcset="([^"]+)"[^>]*>/g)]);
  assert.equal(sets.length, 4 + 8 + 1, 'quatro no início, oito em projetos (a do Sistema Python já é pequena) e a foto');
  for (const [tag, set] of sets) {
    assert.match(tag, /sizes="[^"]+"/);
    for (const one of set.split(', ')) { const [file, width] = one.split(' '); assert.equal(`${wide(file)}w`, width, file); }
  }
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
  for (const page of ALL) for (const [, id] of full[page].matchAll(/#i-([\w-]+)"/g)) assert.ok(has.has(id), `${page}: i-${id}`);
  // Todo o JavaScript: os símbolos escritos no código e os que vêm dos dados.
  let seen = 0;
  for (const file of walk('js/')) {
    for (const [, id] of read(file).matchAll(/\bicon(?:\(|: )'([\w-]+)'/g)) { seen++; assert.ok(has.has(id), `${file}: i-${id}`); }
  }
  assert.ok(seen > 60, `só ${seen} símbolos lidos: a busca parou de achar`);
});

test('nenhum arquivo de JavaScript sobra: todos são alcançados por alguma página ou pelo gerador', () => {
  const starts = ['js/main.js', 'js/curriculo.js'], used = new Set(starts.flatMap(f => [f, ...reach(f)]));
  for (const file of walk('tools/')) for (const [, path] of read(file).matchAll(/from '(?:\.\.\/)+(js\/[^']+)'/g)) used.add(path);
  assert.deepEqual(walk('js/').filter(f => !used.has(f)), []);
});

test('o manifesto e os ícones existem no tamanho que declaram', () => {
  const manifest = JSON.parse(read('site.webmanifest'));
  for (const { src, sizes, type } of manifest.icons) {
    const file = new URL(src, root);
    assert.ok(existsSync(fileURLToPath(file)), src);
    if (type !== 'image/png') continue;
    const bytes = readFileSync(file);
    assert.equal(`${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`, sizes, src);
  }
  assert.ok(manifest.icons.some(i => i.purpose === 'maskable'));
  for (const s of manifest.shortcuts) assert.ok(existsSync(fileURLToPath(new URL(s.url, root))), s.url);
});
