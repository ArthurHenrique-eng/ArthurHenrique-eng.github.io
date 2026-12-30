// A base: um sistema que falha não derruba os outros, e as escolhas da pessoa são lidas com cuidado.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { absent, failures, safe } from '../../js/core/boot.js';
import { Bus } from '../../js/core/bus.js';
import { clean } from '../../js/core/preferences.js';
import { isCalm } from '../../js/core/motion.js';
import { Visit } from '../../js/core/visit.js';

/** Falhas propositais aparecem no console com o nome do sistema; aqui elas são esperadas. */
const quiet = async (run) => { const log = mock.method(console, 'error', () => {}); try { return await run(log); } finally { log.mock.restore(); } };

test('um ouvinte com erro não impede os outros de receber o aviso', () => quiet((log) => {
  const bus = new Bus(), seen = [];
  bus.on('x', () => seen.push(1));
  bus.on('x', () => { throw new Error('falha proposital'); });
  bus.on('x', () => seen.push(2));
  bus.emit('x'); bus.emit('x');
  assert.deepEqual(seen, [1, 2, 1, 2]);
  assert.equal(log.mock.callCount(), 1, 'o mesmo ouvinte só reclama uma vez');
}));

test('um sistema que não sobe vira um dublê: responde o que se sabe e não faz o resto', () => quiet(() => {
  const before = failures.length;
  const menu = safe('menu', () => { throw new Error('falha proposital'); }, { isOpen: false });
  assert.equal(failures.length, before + 1);
  assert.equal(failures.at(-1).name, 'menu');
  assert.equal(menu.isOpen, false);
  assert.equal(menu.open('qualquer coisa'), undefined);
  menu.isOpen = true;
  assert.equal(menu.isOpen, true);
}));

test('o dublê pode ser aguardado sem travar', async () => {
  const menu = absent();
  assert.equal(await menu, menu);
});

test('quem sobe sem erro volta como é', () => {
  const real = { a: 1 };
  assert.equal(safe('x', () => real), real);
});

test('o movimento obedece ao sistema até a pessoa decidir o contrário', () => {
  const at = (choice, system, gsap = {}) => isCalm({ gsap, choice, system });
  assert.deepEqual([at('normal', false), at('normal', true), at('calmo', false), at('ligado', true), at('ligado', false)], [false, true, true, false, false]);
  assert.equal(at('ligado', false, null), true, 'sem GSAP não há animação');
  assert.equal(clean({ motion: 'ligado' }).motion, 'ligado');
  assert.equal(clean({ motion: 'turbo' }).motion, 'normal');
});

const storage = (start = {}) => { const all = new Map(Object.entries(start)); return { getItem: (k) => all.get(k) ?? null, setItem: (k, v) => all.set(k, String(v)), removeItem: (k) => all.delete(k), all }; };

test('o caminho do visitante vale na visita inteira, avisa quem escuta e pode ser desfeito', () => {
  const bus = new Bus(), told = [], session = storage(), root = { dataset: {} };
  bus.on('visit:path', ({ path }) => told.push(path));
  const visit = new Visit({ bus, session, root });
  assert.equal(visit.path, null);
  visit.choose('recrutador');
  assert.deepEqual([visit.path, root.dataset.path, session.getItem('arthx-caminho')], ['recrutador', 'recrutador', 'recrutador']);
  assert.equal(new Visit({ bus: new Bus(), session, root: { dataset: {} } }).path, 'recrutador', 'continua em outra página');
  visit.choose(null);
  assert.deepEqual([visit.path, 'path' in root.dataset, session.getItem('arthx-caminho')], [null, false, null]);
  assert.deepEqual(told, ['recrutador', null]);
});

test('um valor estranho guardado no navegador não vira caminho nem intenção', () => {
  const visit = new Visit({ bus: new Bus(), session: storage({ 'arthx-caminho': '<b>', 'arthx-intencao': 'x' }), root: { dataset: {} } });
  assert.deepEqual([visit.path, visit.intent], [null, null]);
});

test('a intenção segue o caminho: quem quer projeto fala de freelance, quem recruta fala de vaga', () => {
  const visit = new Visit({ bus: new Bus(), session: storage(), root: { dataset: {} } });
  visit.choose('projeto');
  assert.equal(visit.intent, 'freelance');
  visit.choose('recrutador');
  assert.equal(visit.intent, 'estagio');
  visit.setIntent('junior');
  assert.deepEqual([visit.intent, visit.path], ['junior', 'recrutador']);
  visit.setIntent('freelance');
  assert.deepEqual([visit.intent, visit.path], ['freelance', 'projeto'], 'trocar a intenção acerta o caminho');
});

test('sem armazenamento, a escolha vale só nesta página', () => {
  const blocked = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); }, removeItem() { throw new Error('bloqueado'); } };
  const visit = new Visit({ bus: new Bus(), session: blocked, root: { dataset: {} } });
  visit.choose('projeto');
  assert.equal(visit.path, 'projeto');
});

test('a assinatura sonora tem o ritmo de uma bola parando de quicar e é curta', async () => {
  const { score } = await import('../../js/core/audio.js');
  const at = score('assinatura').map((n) => n.at), gaps = at.slice(1).map((t, i) => t - at[i]);
  assert.equal(at.length, 4);
  gaps.slice(1).forEach((g, i) => assert.ok(g < gaps[i], 'cada quique vem mais cedo que o anterior'));
  const pitch = (name) => score(name).map((n) => Math.round(n.from));
  assert.deepEqual(pitch('abrir'), pitch('assinatura').slice(0, 3), 'o radial abre com o mesmo motivo');
  assert.deepEqual(pitch('pouso').slice(-2), pitch('assinatura').slice(-2), 'o pouso fecha com as duas últimas notas');
  for (const name of ['assinatura', 'abrir', 'pouso', 'pulo', 'feliz', 'toque', 'fechar', 'viagem', 'ligar']) for (const n of score(name)) {
    assert.ok(n.at + n.time < 1.1, `${name}: curto`);
    assert.ok(n.gain > 0 && n.gain <= 0.7 && n.from > 60 && n.from < 2000, name);
  }
  assert.deepEqual(score('nao-existe'), []);
});

test('o som começa desligado e avisa quando o navegador não libera', async () => {
  const { AudioManager } = await import('../../js/core/audio.js');
  const bus = new Bus(), told = [], prefs = { get: () => 0.6, set: (k, v) => v };
  bus.on('audio:change', (on) => told.push(on));
  const audio = new AudioManager({ bus, prefs, Context: null });
  assert.equal(audio.enabled, false);
  assert.equal(await audio.enable(), false);
  const stuck = new AudioManager({ bus, prefs, Context: class { state = 'suspended'; currentTime = 0; createGain() { return { gain: {}, connect() {} }; } resume() { return Promise.reject(new Error('bloqueado')); } } });
  assert.equal(await stuck.enable(), false);
  assert.equal(stuck.enabled, false);
  assert.deepEqual(told, [], 'não anuncia que ligou');
});
