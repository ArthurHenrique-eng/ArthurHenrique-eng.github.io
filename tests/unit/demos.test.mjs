// As contas das quatro demonstrações, sem navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LIMIT, PACES, estimate, packs } from '../../js/demos/churrasco.js';
import { ITEMS, OPTIONS, QUESTION, ability, easiest } from '../../js/demos/tri.js';
import { JOBS, SKILLS, match, ranking } from '../../js/demos/talentix.js';
import { ZONES, clip, frame } from '../../js/demos/human3d.js';

const near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) <= d, `${a} deveria ser ${b}`);

test('a conta do churrasco dá o mesmo resultado do ChurrasPlan', () => {
  const e = estimate({ adults: 12, kids: 2 });
  near(e.meat, 5.2);
  near(e.drink, 17.5);
  near(e.coal, 2.6);
  near(e.ice, 7);
  assert.equal(e.beer, 0);
});

test('o ritmo muda carne e bebida, o carvão acompanha a carne e o gelo não muda', () => {
  const base = estimate({ adults: 10, kids: 0 });
  for (const [id, factor] of [['leve', 0.85], ['alto', 1.2]]) {
    const e = estimate({ adults: 10, kids: 0, pace: id });
    near(e.meat, base.meat * factor);
    near(e.drink, base.drink * factor);
    near(e.coal, e.meat * 0.5);
    near(e.ice, base.ice);
  }
  assert.deepEqual(PACES.map((p) => p.id), ['leve', 'normal', 'alto']);
});

test('a cerveja conta só os adultos, por quatro horas', () => {
  near(estimate({ adults: 10, kids: 5, beer: true }).beer, 0.45 * 10 * 4);
  assert.equal(estimate({ adults: 0, kids: 5, beer: true }).beer, 0);
});

test('número estranho não quebra a conta, e o limite é o do sistema', () => {
  for (const bad of [-3, Number.NaN, 'x', undefined]) near(estimate({ adults: bad, kids: 0 }).meat, 0);
  assert.equal(estimate({ adults: 9999, kids: 0 }).people, LIMIT);
  assert.equal(estimate({ adults: LIMIT, kids: 40 }).people, LIMIT);
  assert.deepEqual(packs(2.6, 3), 1);
  assert.deepEqual(packs(7, 5), 2);
  assert.equal(packs(0, 5), 0);
});

test('a questão de exemplo tem uma resposta certa, e a conta confere', () => {
  assert.equal(OPTIONS.length, 5);
  assert.deepEqual(OPTIONS.filter((o) => o.right).map((o) => [o.id, o.value]), [['C', 100 * 0.8 * 0.8]]);
  assert.ok(QUESTION.length > 60);
  for (const o of OPTIONS) assert.ok(o.why.length > 20, `a alternativa ${o.id} explica o erro`);
});

test('com os mesmos acertos, o padrão coerente recebe estimativa maior', () => {
  const easy = ability([true, true, true, false, false]), hard = ability([false, false, true, true, true]);
  assert.ok(easy > hard, `${easy} > ${hard}`);
  assert.deepEqual(easiest(3), [true, true, true, false, false]);
  let last = -Infinity;
  for (let n = 0; n <= 5; n++) { const now = ability(easiest(n)); assert.ok(now > last); last = now; }
  assert.equal(ITEMS.length, 5);
});

test('acertar mais um item nunca diminui a estimativa', () => {
  for (let mask = 0; mask < 32; mask++) {
    const set = [0, 1, 2, 3, 4].map((i) => !!(mask & (1 << i)));
    for (let i = 0; i < 5; i++) if (!set[i]) assert.ok(ability(set.with(i, true)) >= ability(set) - 1e-9);
  }
});

test('a compatibilidade pesa o obrigatório em dobro e mostra o que falta', () => {
  const job = { must: ['a', 'b'], nice: ['c'] };
  assert.deepEqual(match(['a', 'b', 'c'], job), { percent: 100, has: ['a', 'b', 'c'], gaps: [] });
  assert.equal(match(['a'], job).percent, 40);
  assert.deepEqual(match(['a'], job).gaps, ['b', 'c']);
  assert.equal(match([], job).percent, 0);
  const known = new Set(SKILLS.map((s) => s.id));
  for (const j of JOBS) for (const s of [...j.must, ...j.nice]) assert.ok(known.has(s), `${j.id}: ${s}`);
  const order = ranking(SKILLS.map((s) => s.id));
  assert.ok(order.every((j) => j.percent === 100));
  for (const j of JOBS) assert.match(j.company, /fict/i, 'a empresa inventada diz que é inventada');
});

test('cada parte do esqueleto tem recorte, ficha e enquadramento dentro da imagem', () => {
  assert.ok(ZONES.length >= 8);
  for (const z of ZONES) {
    for (const [x0, y0, x1, y1] of z.boxes) assert.ok(x0 >= 0 && y0 >= 0 && x1 <= 100 && y1 <= 100 && x1 > x0 && y1 > y0, z.id);
    assert.match(clip(z.boxes), /^polygon\(/);
    const f = frame(z.boxes);
    assert.ok(f.scale > 1 && f.scale <= 3.2 && f.x >= 0 && f.x <= 100 && f.y >= 0 && f.y <= 100, `${z.id}: ${JSON.stringify(f)}`);
    assert.ok(z.name && z.text.length > 30);
  }
});
