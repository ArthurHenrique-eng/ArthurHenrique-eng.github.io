import test from 'node:test';
import assert from 'node:assert/strict';
import { BEHAVIOURS, CONTEXTS, PERSONALITIES, PRIORITY, PersonalityEngine } from '../../js/arthx/personality-engine.js';

/** Motor com relógio e sorteio controlados. */
function lab({ random = () => 0.5 } = {}) {
  let t = 0, id = 0;
  const timers = new Map(), events = [];
  const engine = new PersonalityEngine({
    random, now: () => t, emit: (type, detail) => events.push([type, detail]),
    setTimer: (f, ms) => { timers.set(++id, { at: t + ms / 1000, f }); return id; }, clearTimer: i => timers.delete(i),
  });
  const advance = seconds => {
    const end = t + seconds;
    for (;;) {
      const next = [...timers].filter(([, x]) => x.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      timers.delete(next[0]); t = next[1].at; next[1].f();
    }
    t = end;
  };
  return { engine, events, advance, timers };
}

test('são oito personalidades e todo contexto usa uma delas', () => {
  assert.equal(Object.keys(PERSONALITIES).length, 8);
  for (const [id, c] of Object.entries(CONTEXTS)) assert.ok(PERSONALITIES[c.personality], id);
});

test('cada projeto e cada área tem o figurino pedido', () => {
  const outfit = id => CONTEXTS[id].outfit;
  assert.deepEqual(['human3d', 'churrasplan', 'talentix', 'enemtri', 'tecnologias', 'formacao', 'contato'].map(outfit), ['human3d', 'churrasplan', 'talentix', 'enemtri', 'developer', 'student', 'contact']);
});

test('a prioridade mais forte vence, seja qual for a ordem dos pedidos', () => {
  const { engine } = lab();
  engine.setContext('contato', { priority: 'manual' });
  engine.setContext('human3d');
  engine.setContext('talentix', { priority: 'presentation' });
  engine.setContext('formacao', { priority: 'navigation' });
  const seen = [];
  for (const p of Object.keys(PRIORITY).slice(0, 4)) { seen.push(engine.state.context); engine.clear(p); }
  assert.deepEqual(seen, ['contato', 'formacao', 'talentix', 'human3d']);
  assert.equal(engine.state.context, 'inicio');
});

test('ao terminar, volta ao estado anterior', () => {
  const { engine, advance } = lab();
  engine.setContext('churrasplan');
  engine.setContext('contato', { priority: 'manual', seconds: 3 });
  assert.equal(engine.state.context, 'contato');
  advance(3.1);
  assert.equal(engine.state.context, 'churrasplan');
});

test('pedido repetido não avisa de novo', () => {
  const { engine, events } = lab();
  engine.setContext('sobre'); engine.setContext('sobre');
  assert.equal(events.filter(([t]) => t === 'change').length, 1);
});

test('reset limpa tudo e volta ao padrão', () => {
  const { engine, timers } = lab();
  engine.setContext('sobre'); engine.setContext('contato', { priority: 'manual', seconds: 9 });
  engine.reset();
  assert.equal(engine.state.personality, 'padrao');
  assert.equal(timers.size, 0);
});

test('contexto ou prioridade inválidos são recusados', () => {
  const { engine } = lab();
  assert.throws(() => engine.setContext('nao-existe'));
  assert.throws(() => engine.setContext('sobre', { priority: 'urgente' }));
});

test('a inatividade só aparece quando a seção não pede nada', () => {
  const { engine } = lab();
  engine.setContext('human3d'); engine.setContext('inatividade', { priority: 'idle' });
  assert.equal(engine.state.context, 'human3d');
  engine.setContext('inicio');
  assert.equal(engine.state.context, 'inatividade');
});

test('gestos espontâneos: um por vez, sem repetir e respeitando o descanso', () => {
  let n = 0;
  const { engine, events, advance } = lab({ random: () => (n = (n * 7 + 3) % 97) / 97 });
  engine.start();
  advance(600);
  const log = events.filter(([t]) => t === 'behaviour').map(([, d]) => d.id);
  assert.ok(log.length > 15 && log.length < 60, `${log.length} gestos em 10 minutos: vivo, sem ser inquieto`);
  log.forEach((id, i) => { if (i) assert.notEqual(id, log[i - 1]); });
  let open = 0;
  for (const [type] of events) { if (type === 'behaviour') assert.equal(++open, 1); if (type === 'behaviour:end') open--; }
});

test('o intervalo entre gestos varia', () => {
  const a = lab({ random: () => 0 }).engine.interval(), b = lab({ random: () => 0.99 }).engine.interval();
  assert.ok(a >= 10 && b > a && b <= 24);
});

test('nada espontâneo acontece durante escolha, navegação ou apresentação', () => {
  for (const priority of ['manual', 'navigation', 'presentation']) {
    const { engine } = lab();
    engine.setContext('human3d', { priority });
    assert.equal(engine.trigger('inclinar'), null, priority);
  }
});

test('mudar de contexto cancela o gesto em andamento', () => {
  const { engine, events } = lab();
  assert.equal(engine.trigger('inclinar'), 'inclinar');
  assert.equal(engine.trigger('piscadela'), null);
  engine.setContext('sobre');
  assert.deepEqual(events.find(([t]) => t === 'behaviour:end')[1], { id: 'inclinar', cancelled: true });
});

test('a fantasia é temporária', () => {
  const { engine, advance } = lab();
  engine.trigger('fantasia');
  assert.equal(engine.state.personality, 'humoristica');
  advance(BEHAVIOURS.fantasia.time + 0.1);
  assert.equal(engine.state.context, 'inicio');
});

test('parar desliga os gestos', () => {
  const { engine, events, advance } = lab();
  engine.start(); engine.stop(); advance(300);
  assert.equal(events.length, 0);
});

test('parado em uma seção, ele fica com a roupa dela e o rosto de sono; qualquer sinal acorda', () => {
  const { engine, events } = lab();
  engine.setContext('human3d');
  engine.setContext('inatividade', { priority: 'idle' });
  assert.deepEqual([engine.state.context, engine.state.outfit, engine.state.expression, engine.state.idle], ['human3d', 'human3d', 'sonolento', true]);
  engine.clear('idle');
  assert.deepEqual([engine.state.expression, engine.state.idle], ['curioso', false]);
  assert.equal(events.filter(([t]) => t === 'change').length, 3, 'chegou, dormiu, acordou');
  engine.setContext('contato', { priority: 'manual' });
  engine.setContext('inatividade', { priority: 'idle' });
  assert.equal(engine.state.expression, 'feliz', 'com um menu aberto ele não dorme');
});

test('uma roupa escolhida vale por cima do contexto e some com ele', () => {
  const { engine, events } = lab();
  engine.setContext('contato');
  engine.setContext('contato', { priority: 'manual', look: { outfit: 'churrasplan', expression: 'feliz', personality: 'casual' } });
  assert.deepEqual([engine.state.context, engine.state.outfit, engine.state.personality, engine.state.label], ['contato', 'churrasplan', 'casual', 'Casual']);
  engine.setContext('contato', { priority: 'manual', look: { outfit: 'humor', expression: 'engracado', personality: 'humoristica' } });
  assert.equal(engine.state.outfit, 'humor');
  engine.clear('manual');
  assert.equal(engine.state.outfit, 'contact');
  assert.equal(events.filter(([t]) => t === 'change').length, 4, 'cada troca de roupa é avisada, mesmo no mesmo contexto');
});

test('na abertura, o caminho escolhido veste o Arthx mesmo sem sair do início', () => {
  const { engine } = lab();
  engine.setContext('inicio', { look: { outfit: 'executive', expression: 'feliz', personality: 'executivo' } });
  assert.deepEqual([engine.state.context, engine.state.outfit], ['inicio', 'executive']);
  engine.setContext('inicio');
  assert.equal(engine.state.outfit, null);
});

test('a página de IA e a do briefing têm personagem próprio', () => {
  assert.deepEqual([CONTEXTS.ia.personality, CONTEXTS.ia.outfit], ['cientista', 'scientist']);
  assert.deepEqual([CONTEXTS.briefing.personality, CONTEXTS.briefing.outfit], ['executivo', 'executive']);
});

test('todo destino e toda parte com lugar para o Arthx têm contexto', async () => {
  const { DESTINATIONS } = await import('../../js/data/destinos.js');
  const { OUTFITS, RARE } = await import('../../js/data/figurinos.js');
  const { PATHS } = await import('../../js/data/caminhos.js');
  for (const d of DESTINATIONS) assert.ok(CONTEXTS[d.context], d.id);
  for (const o of [...OUTFITS, ...Object.values(RARE), ...Object.values(PATHS)]) assert.ok(PERSONALITIES[o.personality], o.outfit);
});

test('dormindo, ele não faz graça', () => {
  const { engine } = lab();
  engine.setContext('sobre');
  engine.setContext('inatividade', { priority: 'idle' });
  assert.equal(engine.trigger('pulinho'), null);
  engine.clear('idle');
  assert.equal(engine.trigger('pulinho'), 'pulinho');
});
