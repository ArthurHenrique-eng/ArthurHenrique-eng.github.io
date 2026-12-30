// A visita guiada, sem página: em que parada está, para onde vai e quem fica com o foco.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Itinerary } from '../../js/ui/tour.js';
import { stops } from '../../js/data/visita.js';

test('a visita mostra o site inteiro, uma parada por vez', () => {
  const v = new Itinerary(stops());
  assert.deepEqual(stops().map((s) => s.id), ['inicio', 'sobre', 'human3d', 'churrasplan', 'enemtri', 'talentix', 'ia', 'tecnologias', 'formacao', 'experiencia', 'contato']);
  assert.equal(v.label, 'Parada 1 de 11');
  assert.equal(v.back(), false, 'na primeira não há anterior');
  assert.equal(v.next(), true);
  assert.equal(v.stop.id, 'sobre');
  assert.equal(v.back(), true);
  assert.equal(v.stop.id, 'inicio');
  while (v.next());
  assert.deepEqual([v.stop.id, v.isLast, v.label], ['contato', true, 'Parada 11 de 11']);
});

test('quem quer um projeto passa pelo briefing', () => {
  assert.ok(stops('projeto').some((s) => s.id === 'briefing'));
  assert.ok(!stops('recrutador').some((s) => s.id === 'briefing'));
});
