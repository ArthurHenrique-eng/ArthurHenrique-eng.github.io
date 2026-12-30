import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AREAS, DESTINATIONS, hrefFor, radialDestinations } from '../../js/core/navigation.js';
import { Preferences, clean } from '../../js/core/preferences.js';
import { springEase } from '../../js/core/motion.js';
import { mailto } from '../../js/ui/sections.js';
import { ring } from '../../js/ui/ring.js';
import { CONTEXTS } from '../../js/arthx/personality-engine.js';

const LABELS = ['Início', 'Sobre mim', 'Voltar ao topo', 'Projetos', 'Human3D', 'ChurrasPlan', 'ENEM TRI', 'Talentix', 'Todos os projetos', 'Tecnologias', 'Formação', 'Certificados', 'Experiência', 'GitHub', 'LinkedIn', 'Instagram', 'Contato', 'E-mail', 'Dúvidas'];

test('o menu radial tem as 19 opções pedidas, com contexto válido', () => {
  const list = radialDestinations();
  assert.deepEqual(list.map(d => d.label), LABELS);
  for (const d of list) { assert.ok(CONTEXTS[d.context], d.id); assert.ok(hrefFor(d), d.id); }
});

test('destinos têm id único e links externos usam https', () => {
  assert.equal(new Set(DESTINATIONS.map(d => d.id)).size, DESTINATIONS.length);
  for (const d of DESTINATIONS.filter(d => d.kind === 'link')) assert.match(d.url, /^https:\/\//);
});

test('todo destino tem área, ícone que existe no arquivo de símbolos e uma frase', async () => {
  const sprite = await readFile(new URL('../../assets/icons/sprite.svg', import.meta.url), 'utf8'), areas = AREAS.map(([id]) => id);
  for (const d of DESTINATIONS) {
    assert.ok(areas.includes(d.area), d.id);
    assert.ok(sprite.includes(`id="i-${d.icon}"`), `${d.id}: falta i-${d.icon}`);
    assert.ok(d.hint, d.id);
  }
  const order = radialDestinations().map(d => areas.indexOf(d.area));
  assert.deepEqual(order, [...order].sort((x, y) => x - y), 'cada área fica junta no círculo');
});

test('o círculo cabe, tem espaço igual e nenhum disco ou nome encosta em outro', () => {
  const labels = LABELS.map(l => ({ w: l.length * 7.6, h: 20 }));
  for (const [width, height] of [[768, 1024], [1024, 768], [1280, 720], [1280, 800], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440], [3440, 1440]]) {
    const at = `${width}x${height}`, r = ring(labels, { width, height, pad: 14, lead: 1 });
    assert.ok(r.fits, at);
    assert.ok(Math.abs(r.points[1].x) < 1e-6 && r.points[1].y < 0, `${at}: a primeira área fica centrada no topo`);
    const step = r.points.map((p, i) => Math.hypot(p.x - r.points[(i + 1) % 19].x, p.y - r.points[(i + 1) % 19].y));
    assert.ok(Math.max(...step) - Math.min(...step) < 0.01, `${at}: espaço igual`);
    assert.ok(r.core / 2 < r.radius - r.disc, `${at}: o Arthx cabe no meio`);
    const box = r.points.flatMap((p, i) => [{ i, x: p.x, y: p.y, w: r.disc, h: r.disc }, { i, x: p.x + p.lx, y: p.y + p.ly, ...labels[i] }]);
    for (const [k, n] of box.entries()) {
      assert.ok(Math.abs(n.x) + n.w / 2 <= width / 2 && Math.abs(n.y) + n.h / 2 <= height / 2, `${at}: ${LABELS[n.i]} sai da tela`);
      for (const o of box.slice(k + 1)) assert.ok(Math.abs(n.x - o.x) >= (n.w + o.w) / 2 || Math.abs(n.y - o.y) >= (n.h + o.h) / 2 || (o.i === n.i), `${at}: ${LABELS[n.i]} e ${LABELS[o.i]}`);
    }
  }
  for (const [width, height] of [[320, 568], [390, 844], [430, 932], [844, 390]]) assert.equal(ring(labels, { width, height, pad: 14, lead: 1 }).fits, false, `${width}x${height}: vira painel`);
});

test('as quatro cores de destaque têm contraste de texto em todos os usos', async () => {
  const css = await readFile(new URL('../../css/base.css', import.meta.url), 'utf8');
  const lum = hex => { const n = hex.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3').slice(1).match(/../g).map(h => parseInt(h, 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]; };
  const contrast = (x, y) => { const [hi, lo] = [lum(x), lum(y)].sort((m, n) => n - m); return (hi + 0.05) / (lo + 0.05); };
  const read = block => Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{3,6});/g)].map(m => [m[1], m[2]]));
  const root = read(css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {'))));
  const looks = { vermelho: root };
  for (const name of ['coral', 'amarelo', 'branco']) { const from = css.indexOf(`:root[data-accent="${name}"]`); looks[name] = { ...root, ...read(css.slice(from, css.indexOf('}', from))) }; }
  const mix = (x, y, k) => `#${[1, 3, 5].map(i => Math.round(parseInt(x.slice(i, i + 2), 16) * k + parseInt(y.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
  for (const [name, c] of Object.entries(looks)) {
    const soft = mix(c.accent, c.surface, 0.17);
    for (const [what, x, y] of [['botão', c['accent-ink'], c.accent], ['botão com o mouse', c['accent-ink'], c['accent-hover']], ['texto no fundo', c['accent-text'], '#000000'], ['texto no cartão', c['accent-text'], c.surface], ['texto no item escolhido', c['accent-text'], soft], ['nome no item escolhido', c.text, soft], ['apoio no item escolhido', c.muted, soft]]) {
      assert.ok(contrast(x, y) >= 4.5, `${name}, ${what}: ${contrast(x, y).toFixed(2)}`);
    }
  }
  assert.equal(root.voice, '#ffc83d', 'a voz do Arthx não depende da cor de destaque');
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
