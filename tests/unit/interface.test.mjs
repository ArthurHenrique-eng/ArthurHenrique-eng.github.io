// A parte de conta e de escolha das telas novas, sem navegador: busca, filtros, chamada final e comandos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { found, plural } from '../../js/core/find.js';
import { lastCall } from '../../js/ui/presentation.js';
import { KINDS, ORDERS, pickProjects } from '../../js/ui/projects.js';
import { pickCertificates } from '../../js/ui/certificates.js';
import { pickTechs } from '../../js/ui/tech.js';
import { commands, search } from '../../js/ui/palette.js';
import { project } from '../../js/data/projetos.js';
import { TOTAL } from '../../js/data/certificados.js';

test('a busca ignora acento, maiúscula e a ordem das palavras', () => {
  assert.ok(found('Programação Básica com Java I', 'java programacao'));
  assert.ok(found('Administrador de Banco de Dados', 'BANCO'));
  assert.ok(!found('ChurrasPlan', 'churras java'));
  assert.ok(found('qualquer coisa', '   '), 'busca vazia não esconde nada');
  assert.equal(plural(1, 'projeto', 'projetos'), '1 projeto');
  assert.equal(plural(0, 'projeto', 'projetos'), '0 projetos');
});

test('o último capítulo chama cada visitante para o que interessa a ele', () => {
  const churras = project('churrasplan');
  const labels = (path, one = churras) => lastCall(one, path).map((a) => a.label);
  assert.equal(labels('recrutador')[0], 'Ver o código');
  assert.ok(labels('recrutador').includes('Falar de vaga'));
  assert.equal(labels('projeto')[0], 'Quero algo parecido');
  assert.ok(labels('projeto').includes('Montar o briefing'));
  assert.match(decodeURIComponent(lastCall(churras, 'projeto')[0].url), /ChurrasPlan/);
  assert.equal(labels(null)[0], churras.live.action);
  assert.ok(!labels('recrutador', project('human3d')).includes('Ver o código'), 'código privado não vira botão');
  for (const path of ['recrutador', 'projeto', null]) assert.ok(lastCall(project('python'), path).length >= 2);
});

test('os projetos são filtrados por linguagem, tipo e busca, e a ordem é a pedida', () => {
  const ids = (choice) => pickProjects(choice).map((p) => p.id);
  assert.equal(ids({}).length, 9);
  assert.equal(ids({})[0], 'human3d', 'sem escolha, os principais vêm primeiro');
  assert.deepEqual(ids({ lang: 'php' }), ['human3d', 'enemtri']);
  assert.deepEqual(ids({ lang: 'ts' }), ['human3d']);
  assert.deepEqual(ids({ kind: 'ar' }), ['human3d', 'churrasplan', 'enemtri']);
  assert.deepEqual(ids({ kind: 'equipe' }), ['talentix']);
  assert.deepEqual(ids({ kind: 'desktop' }), ['python']);
  assert.deepEqual(ids({ query: 'churrasco' }), ['churrasplan']);
  assert.deepEqual(ids({ query: 'fastapi', kind: 'equipe' }), ['talentix'], 'a stack também entra na busca');
  assert.deepEqual(ids({ query: 'nada disso existe' }), []);
  const names = pickProjects({ order: 'nome' }).map((p) => p.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'pt-BR')));
  assert.ok(KINDS.length >= 4 && ORDERS.length === 3);
});

test('os certificados são filtrados por instituição, mês, tecnologia e busca, sem perder a conta', () => {
  assert.equal(pickCertificates({}).length, TOTAL.count);
  assert.equal(pickCertificates({ by: 'cisco' }).length, 2);
  assert.equal(pickCertificates({ lang: 'java' }).length, 2);
  assert.equal(pickCertificates({ month: '2026-09' }).length, 6);
  assert.equal(pickCertificates({ query: 'office' }).length, 1);
  assert.equal(pickCertificates({ by: 'ifrs', lang: 'php' }).length, 2);
  assert.equal(pickCertificates({ by: 'cisco', lang: 'php' }).length, 0);
});

test('as tecnologias são filtradas por nome e pelo nível de prova', () => {
  const ids = (choice) => pickTechs(choice).map((t) => t.id);
  assert.equal(ids({}).length, 18);
  assert.deepEqual(ids({ query: 'sql' }).sort(), ['mysql', 'postgres', 'sql', 'sqlite']);
  assert.ok(ids({ level: 'produto' }).includes('three'));
  assert.deepEqual(ids({ level: 'estudo' }), ['csharp']);
  assert.ok(ids({ level: 'curso' }).includes('java') && !ids({ level: 'produto' }).includes('java'));
});

test('a busca geral acha seção, projeto, tecnologia, certificado e ação', () => {
  const all = commands({ calm: false, sound: false });
  assert.equal(new Set(all.map((c) => c.id)).size, all.length, 'cada comando tem um id próprio');
  for (const c of all) assert.ok(c.label && c.icon && c.group, c.id);
  const first = (q) => search(all, q)[0];
  assert.equal(first('talentix').group, 'Projetos');
  assert.equal(first('react').id, 'tec:react');
  assert.equal(first('copiar e-mail').id, 'acao:email');
  assert.equal(first('curriculo').id, 'acao:curriculo');
  assert.equal(first('briefing').id, 'ir:briefing');
  assert.ok(search(all, 'java').some((c) => c.group === 'Certificados'));
  assert.ok(search(all, 'contato').some((c) => c.id === 'ir:contato'));
  assert.deepEqual(search(all, 'xyzabc'), []);
  const empty = search(all, '');
  assert.ok(empty.length >= 6 && empty.length <= 12, 'sem busca, só o essencial');
});

test('os comandos de ligar e desligar dizem o que vai acontecer', () => {
  const label = (state, id) => commands(state).find((c) => c.id === id).label;
  assert.equal(label({ calm: false, sound: false }, 'acao:animacoes'), 'Desligar animações');
  assert.equal(label({ calm: true, sound: false }, 'acao:animacoes'), 'Ligar animações');
  assert.equal(label({ calm: false, sound: true }, 'acao:som'), 'Desligar o som');
  assert.equal(label({ calm: false, sound: false }, 'acao:som'), 'Ligar o som');
});
