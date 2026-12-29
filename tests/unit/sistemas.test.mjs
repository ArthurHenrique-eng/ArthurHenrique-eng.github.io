import test from 'node:test';
import assert from 'node:assert/strict';
import { DESTINATIONS, hrefFor, radialDestinations } from '../../js/core/navigation.js';
import { Preferences, clean } from '../../js/core/preferences.js';
import { springEase } from '../../js/core/motion.js';
import { mailto } from '../../js/ui/sections.js';
import { ring } from '../../js/ui/ring.js';
import { CONTEXTS } from '../../js/arthx/personality-engine.js';

const LABELS = ['Início', 'Sobre mim', 'Projetos', 'Human3D', 'ChurrasPlan', 'ENEM TRI', 'Talentix', 'Todos os projetos', 'Tecnologias', 'Formação', 'Certificados', 'Experiência', 'GitHub', 'LinkedIn', 'Instagram', 'Contato', 'E-mail', 'Dúvidas', 'Voltar ao topo'];

test('o menu radial tem as 19 opções pedidas, com contexto válido', () => {
  const list = radialDestinations();
  assert.deepEqual(list.map(d => d.label), LABELS);
  for (const d of list) { assert.ok(CONTEXTS[d.context], d.id); assert.ok(hrefFor(d), d.id); }
});

test('destinos têm id único e links externos usam https', () => {
  assert.equal(new Set(DESTINATIONS.map(d => d.id)).size, DESTINATIONS.length);
  for (const d of DESTINATIONS.filter(d => d.kind === 'link')) assert.match(d.url, /^https:\/\//);
});

test('o círculo cabe na tela e nenhum botão encosta em outro', () => {
  const sizes = LABELS.map(l => ({ w: 40 + l.length * 8.4, h: 48 }));
  for (const [width, height] of [[390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080], [3440, 1440]]) {
    const edge = width < 600 ? 10 : 28, r = ring(sizes, { width, height, core: Math.min(380, width * 0.42), pad: { top: edge, right: edge, bottom: edge, left: edge } });
    if (width > height && height >= 700) {
      const span = k => Math.max(...r.points.map(p => p[k])) - Math.min(...r.points.map(p => p[k]));
      assert.ok(span('x') / span('y') < 1.25, `${width}x${height}: redondo, não oval`);
    }
    assert.ok(r.gap >= 5, `${width}x${height}: folga ${r.gap.toFixed(1)}`);
    assert.ok(r.core >= 84, `${width}x${height}: miolo ${r.core.toFixed(0)}`);
    r.points.forEach((p, i) => {
      assert.ok(Math.abs(p.x) + sizes[i].w / 2 <= width / 2 + 0.5, `${width}: ${LABELS[i]} sai na horizontal`);
      assert.ok(Math.abs(p.y) + sizes[i].h / 2 <= height / 2 + 0.5, `${height}: ${LABELS[i]} sai na vertical`);
    });
  }
});

test('preferências adulteradas caem no padrão', () => {
  const base = { accent: 'vermelho', motion: 'normal', volume: 0.6 };
  for (const bad of [null, 'x', [], { accent: '"><script>', motion: 1, volume: 'alto' }, { volume: NaN }]) assert.deepEqual(clean(bad), base);
  assert.equal(clean({ volume: 9 }).volume, 1);
  assert.equal(clean({ volume: -3 }).volume, 0);
  assert.deepEqual(Object.keys(clean({ accent: 'coral', __proto__: { admin: 1 }, extra: 1 })), ['accent', 'motion', 'volume']);
});

test('preferências funcionam mesmo com o armazenamento bloqueado', () => {
  const blocked = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } };
  const p = new Preferences(blocked);
  assert.equal(p.set('accent', 'coral'), 'coral');
  assert.equal(p.get('accent'), 'coral');
});

test('a mola começa em 0, passa do ponto e termina em 1', () => {
  const e = springEase(190, 13, 0.8), v = Array.from({ length: 101 }, (_, i) => e(i / 100));
  assert.ok(Math.abs(v[0]) < 1e-9);
  assert.ok(Math.max(...v) > 1.02 && Math.max(...v) < 1.4);
  assert.equal(v[100], 1);
});

test('o mailto escapa tudo que a pessoa escreve', () => {
  const href = mailto({ name: 'Ana & Cia', email: 'ana@exemplo.com', message: 'Oi?\r\nbcc=x&cc=y #teste' });
  const url = new URL(href);
  assert.equal(url.pathname, 'arthurhpb7@gmail.com');
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
  assert.equal(url.hash, '');
  assert.match(url.searchParams.get('body'), /bcc=x&cc=y #teste/);
});
