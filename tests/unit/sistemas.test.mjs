import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AREAS, DESTINATIONS, hrefFor, radialDestinations } from '../../js/data/destinos.js';
import { Preferences, clean } from '../../js/core/preferences.js';
import { springEase } from '../../js/core/motion.js';
import { mailto } from '../../js/ui/contact.js';
import { orbit } from '../../js/ui/orbit.js';
import { CONTEXTS } from '../../js/arthx/personality-engine.js';

// Os 19 destinos de antes continuam; "IA no meu fluxo" e "Montar briefing" entraram com as seções novas.
const KEPT = ['Início', 'Sobre mim', 'Voltar ao topo', 'Projetos', 'Human3D', 'ChurrasPlan', 'ENEM TRI', 'Talentix', 'Todos os projetos', 'Tecnologias', 'Formação', 'Certificados', 'Experiência', 'GitHub', 'LinkedIn', 'Instagram', 'Contato', 'E-mail', 'Dúvidas'];
const NEW = ['IA no meu fluxo', 'Montar briefing'];

test('o menu radial mantém os 19 destinos pedidos e ganha os das duas seções novas', () => {
  const list = radialDestinations(), labels = list.map(d => d.label);
  assert.deepEqual(KEPT.filter(l => !labels.includes(l)), []);
  assert.deepEqual(labels.filter(l => !KEPT.includes(l)).sort(), [...NEW].sort());
  assert.deepEqual(list.filter(d => d.main).map(d => d.label).sort(), ['Contato', 'Human3D', 'Projetos', 'Sobre mim'], 'os quatro principais');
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

test('no radial, os quatro principais são maiores e nada encosta em nada nem na borda da tela', () => {
  const outer = radialDestinations().filter(d => !d.main), labels = outer.map(d => ({ w: d.label.length * 7.7 + (d.kind === 'link' ? 18 : 0), h: 21 }));
  const sizes = AREAS.map(([id]) => outer.filter(d => d.area === id).length);
  for (const [width, height] of [[1024, 768], [1280, 650], [1280, 720], [1280, 800], [1366, 650], [1366, 768], [1440, 900], [1920, 959], [1920, 1080], [2560, 1440], [3440, 1440]]) {
    const at = `${width}x${height}`, r = orbit(labels, sizes, { width, height });
    assert.ok(r.fits, at);
    assert.ok(r.disc >= 44 && r.main.h >= 48 && r.main.w * r.main.h > r.disc ** 2 * 2, `${at}: alvo de toque e hierarquia`);
    assert.ok(r.core > r.disc * 2, `${at}: o Arthx é o maior do menu`);
    const box = [
      ...r.mains.map((p, i) => ({ who: `principal ${i}`, x: p.x, y: p.y, w: r.main.w, h: r.main.h })),
      ...r.points.flatMap((p, i) => [{ who: outer[i].label, x: p.x, y: p.y, w: r.disc, h: r.disc }, { who: outer[i].label, x: p.x + p.lx, y: p.y + p.ly, ...labels[i] }]),
    ];
    for (const [k, n] of box.entries()) {
      assert.ok(Math.abs(n.x) + n.w / 2 <= width / 2 - 16 && Math.abs(n.y) + n.h / 2 <= height / 2 - 16, `${at}: ${n.who} encosta na borda`);
      for (const o of box.slice(k + 1)) if (o.who !== n.who) assert.ok(Math.abs(n.x - o.x) >= (n.w + o.w) / 2 || Math.abs(n.y - o.y) >= (n.h + o.h) / 2, `${at}: ${n.who} e ${o.who}`);
    }
    for (const p of r.mains) {
      const dx = Math.max(0, Math.abs(p.x) - r.main.w / 2), dy = Math.max(0, Math.abs(p.y) - r.main.h / 2);
      assert.ok(Math.hypot(dx, dy) > r.core / 2 + 6, `${at}: o Arthx não encosta nos principais`);
    }
    // A área fica junta, e entre uma e outra o espaço é maior.
    const turn = r.points.map((p, i) => ((r.points[(i + 1) % r.points.length].a - p.a) * 180 / Math.PI + 720) % 360), edges = sizes.map((_, i) => sizes.slice(0, i + 1).reduce((x, y) => x + y) - 1);
    turn.forEach((t, i) => assert.ok(Math.abs(t - (edges.includes(i) ? turn[0] + 10 : turn[0])) < 0.01, `${at}: espaço depois de ${outer[i].label}`));
  }
  for (const [width, height] of [[320, 568], [390, 844], [430, 932], [844, 390], [768, 1024], [1024, 500]]) assert.equal(orbit(labels, sizes, { width, height }).fits, false, `${width}x${height}: vira painel`);
});

test('as quatro cores de destaque têm contraste em todos os usos, no fundo preto e no branco', async () => {
  const css = await readFile(new URL('../../css/base.css', import.meta.url), 'utf8');
  const lum = hex => { const n = hex.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3').slice(1).match(/../g).map(h => parseInt(h, 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]; };
  const contrast = (x, y) => { const [hi, lo] = [lum(x), lum(y)].sort((m, n) => n - m); return (hi + 0.05) / (lo + 0.05); };
  const read = block => Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{3,6});/g)].map(m => [m[1], m[2]]));
  const rule = start => { const from = css.indexOf(start); assert.ok(from >= 0, start); return read(css.slice(from, css.indexOf('}', from))); };
  const root = rule(':root {'), light = { ...root, ...rule(':root[data-fundo="branco"] {') };
  const looks = { 'preto, vermelho': root, 'branco, vermelho': light };
  for (const name of ['coral', 'amarelo', 'branco']) {
    looks[`preto, ${name}`] = { ...root, ...rule(`:root[data-accent="${name}"] {`) };
    looks[`branco, ${name}`] = { ...light, ...rule(`:root[data-fundo="branco"][data-accent="${name}"] {`) };
  }
  const mix = (x, y, k) => `#${[1, 3, 5].map(i => Math.round(parseInt(x.slice(i, i + 2), 16) * k + parseInt(y.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
  for (const [name, c] of Object.entries(looks)) {
    const pale = name.startsWith('branco'), soft = mix(c.accent, c.surface, pale ? 0.09 : 0.17), page = pale ? '#ffffff' : '#000000';
    for (const [what, x, y] of [['botão', c['accent-ink'], c.accent], ['botão com o mouse', c['accent-ink'], c['accent-hover']], ['texto no fundo', c['accent-text'], page], ['texto no cartão', c['accent-text'], c.surface], ['texto na demonstração', c['accent-text'], c.well], ['texto no item escolhido', c['accent-text'], soft], ['nome no item escolhido', c.text, soft], ['apoio no item escolhido', c.muted, soft], ['apoio no fundo', c.muted, page], ['apoio no cartão mais forte', c.muted, c['surface-2']], ['dica do campo', c.faint, c.well], ['fala do Arthx', c.ink, c.voice]]) {
      assert.ok(contrast(x, y) >= 4.5, `${name}, ${what}: ${contrast(x, y).toFixed(2)}`);
    }
    for (const [what, x, y] of [['foco no fundo', c['accent-text'], page], ['foco no cartão', c['accent-text'], c.surface], ['borda de campo', c.control, c.well], ['botão cheio no fundo', c.accent, page]]) {
      assert.ok(contrast(x, y) >= 3, `${name}, ${what}: ${contrast(x, y).toFixed(2)}`);
    }
  }
  assert.equal(root.voice, '#ffc83d', 'a voz do Arthx não depende da cor de destaque');
});

test('preferências adulteradas caem no padrão', () => {
  const base = { accent: 'vermelho', background: 'preto', motion: 'normal', volume: 0.6 };
  for (const bad of [null, 'x', [], { accent: '"><script>', background: 'cinza', motion: 1, volume: 'alto' }, { volume: NaN }]) assert.deepEqual(clean(bad), base);
  assert.equal(clean({ volume: 9 }).volume, 1);
  assert.equal(clean({ volume: -3 }).volume, 0);
  assert.deepEqual(Object.keys(clean({ accent: 'coral', __proto__: { admin: 1 }, extra: 1 })), ['accent', 'background', 'motion', 'volume']);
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
