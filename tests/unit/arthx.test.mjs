// Guarda-roupa e gestos do Arthx, com um ator de mentira no lugar do modelo 3D.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WardrobeManager } from '../../js/arthx/wardrobe-manager.js';
import { AnimationManager } from '../../js/arthx/animation-manager.js';

const actor = ({ slow = 0, broken = [] } = {}) => {
  const log = [], ready = new Set();
  const load = async (outfit) => { if (slow) await new Promise((r) => { setTimeout(r, slow); }); if (broken.includes(outfit)) throw new Error('rede'); ready.add(outfit); };
  return {
    log, ready,
    prepare: (outfit) => { log.push(`baixa ${outfit}`); return load(outfit); },
    has: (outfit) => !outfit || ready.has(outfit),
    async setOutfit(outfit, { instant, expression } = {}) { await load(outfit); log.push(`veste ${outfit} ${expression}${instant ? ' na hora' : ''}`); },
    setExpression: (name) => log.push(`rosto ${name}`),
    canWear: () => true, async wear(id) { log.push(`põe ${id}`); }, remove: (id) => log.push(`tira ${id}`),
    gesture() {}, hold() {}, release() {}, lean() {}, kick() {},
  };
};
const look = (outfit, expression = 'neutro') => ({ outfit, expression });

test('a expressão vai junto com a roupa, em um pedido só', async () => {
  const a = actor(), w = new WardrobeManager({ actor: a });
  await w.apply(look('human3d', 'curioso'));
  assert.deepEqual(a.log, ['veste human3d curioso'], 'sem uma segunda expressão por cima, que fazia o rosto piscar');
  await w.apply(look('human3d', 'sonolento'));
  assert.deepEqual(a.log.slice(1), ['rosto sonolento'], 'mesma roupa: só muda o rosto');
});

test('ready baixa uma vez, resolve quando a roupa está pronta e nunca falha', async () => {
  const a = actor({ slow: 5, broken: ['humor'] }), w = new WardrobeManager({ actor: a });
  assert.equal(w.has('student'), false);
  await Promise.all([w.ready('student'), w.ready('student')]);
  assert.equal(w.has('student'), true);
  assert.deepEqual(a.log, ['baixa student']);
  await w.ready('humor');
  await w.ready(null);
  assert.equal(a.log.length, 2);
  await w.ready('humor');
  assert.equal(a.log.length, 3, 'o que falhou pode ser tentado de novo');
});

test('ahead baixa os vizinhos um depois do outro', async () => {
  const a = actor({ slow: 1 }), w = new WardrobeManager({ actor: a });
  await w.ahead(['student', null, 'student', 'executive', 'contact']);
  assert.deepEqual(a.log, ['baixa student', 'baixa executive', 'baixa contact']);
});

test('roupa que não abre não trava as próximas', async () => {
  const a = actor({ broken: ['humor'] }), w = new WardrobeManager({ actor: a });
  assert.equal(await w.apply(look('humor')), false);
  assert.equal(await w.apply(look('casual', 'feliz')), true);
  assert.equal(w.current, 'casual');
});

test('um gesto desfeito devolve a expressão do estado atual', () => {
  const a = actor(), w = new WardrobeManager({ actor: a });
  let now = 'curioso';
  const g = new AnimationManager({ actor: a, wardrobe: w, expression: () => now });
  g.play('surpresa');
  now = 'serio';
  g.cancel();
  assert.deepEqual(a.log, ['rosto surpreso', 'rosto serio']);
});

test('cutucar: as frases variam, contam certo e avisam antes de cada surpresa', async () => {
  const { pokeAt } = await import('../../js/arthx/poke.js');
  const { POKES, RARE } = await import('../../js/data/falas.js').then(async (f) => ({ ...f, ...(await import('../../js/data/figurinos.js')) }));
  const say = Array.from({ length: 60 }, (_, i) => pokeAt(i + 1));
  say.forEach((p, i) => {
    const n = i + 1;
    assert.ok(p.say && !p.say.includes('{n}'), `cutucada ${n}`);
    if (i) assert.notEqual(p.say, say[i - 1].say, `cutucada ${n} repete a anterior`);
    assert.equal(Boolean(p.rare), Boolean(RARE[n]), `cutucada ${n}`);
    assert.equal(p.say === POKES.at(-1).say, Boolean(RARE[n + 1]), `o aviso só vem antes de uma surpresa (${n})`);
    if (/\d/.test(p.say)) assert.ok(p.say.includes(String(n)), p.say);
  });
});
