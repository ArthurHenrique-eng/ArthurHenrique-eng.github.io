// A fonte única de dados: contas, textos montados e respostas, sem navegador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CERTIFICATES, TOTAL } from '../../js/data/certificados.js';
import { LIVE, OPEN, PROJECTS, chapters, facts, project, situation } from '../../js/data/projetos.js';
import { TECHS, gap, hoursLine, proof, summary } from '../../js/data/tecnologias.js';
import { DESTINATIONS, destination, hrefFor, radialDestinations, whereOf } from '../../js/data/destinos.js';
import { GENERAL, fits, forIntent, forProject, mail, whatsapp } from '../../js/data/mensagens.js';
import { EMPTY, STEPS, TYPES, build, featuresFor, missing } from '../../js/data/briefing.js';
import { FAQ, answer, suggestions } from '../../js/data/respostas.js';
import { pitchText, vcard } from '../../js/data/resumo.js';
import { stops } from '../../js/data/visita.js';
import * as ia from '../../js/data/ia.js';
import { CHANNELS, INTENTS } from '../../js/data/pessoa.js';
import { ACCENTS, BACKGROUNDS } from '../../js/core/preferences.js';
import * as falas from '../../js/data/falas.js';
import { OUTFITS, RARE } from '../../js/data/figurinos.js';

test('São 14 certificados e 926 horas informadas, cada um com a imagem no repositório', () => {
  assert.deepEqual(TOTAL, { count: 14, hours: 926 });
  assert.equal(new Set(CERTIFICATES.map((c) => c.id)).size, 14);
  for (const c of CERTIFICATES) assert.ok(existsSync(new URL(`../../${c.image}`, import.meta.url)), c.image);
});

test('As horas de uma tecnologia são as dos cursos que tratam dela, nunca uma soma maior que o total', () => {
  for (const one of TECHS) {
    const p = proof(one.id);
    assert.equal(p.hours, p.courses.reduce((t, c) => t + c.hours, 0), one.name);
    assert.ok(p.hours <= TOTAL.hours, one.name);
    if (p.courses.length > 1) assert.match(hoursLine(one.id), /cursos que somam \d+ h$/);
  }
  assert.equal(hoursLine('python'), '2 cursos que somam 160 h');
  assert.equal(hoursLine('node'), 'Curso de 40 h');
  assert.equal(hoursLine('react'), '');
});

test('Tecnologia sem projeto diz o que há e o próximo passo; com projeto, não precisa', () => {
  for (const id of ['java', 'node', 'csharp']) {
    assert.equal(proof(id).projects.length, 0, id);
    assert.ok(gap(id).have.length > 20 && gap(id).next.startsWith('Próximo passo:'), id);
  }
  assert.equal(gap('python'), null);
  assert.equal(summary('csharp'), 'Ainda sem prova aqui');
  assert.deepEqual(proof('react').projects.map((p) => p.id), ['human3d']);
  assert.ok(!proof('java').courses.some((c) => /javascript/i.test(c.title)), 'Java não pega carona em JavaScript');
});

test('Publicação, natureza e código de um projeto nunca se misturam no mesmo selo', () => {
  for (const one of PROJECTS) assert.deepEqual(situation(one).map((s) => s.id), ['publicacao', 'natureza', 'codigo'], one.id);
  const labels = (id) => situation(project(id)).map((s) => s.label);
  assert.deepEqual(labels('human3d'), ['No ar', 'Projeto próprio', 'Código privado']);
  assert.deepEqual(labels('churrasplan'), ['No ar', 'Projeto próprio', 'Código aberto']);
  assert.deepEqual(labels('talentix'), ['Sem versão publicada', 'Acadêmico, em equipe', 'Código aberto']);
  assert.deepEqual([LIVE.length, OPEN.length, PROJECTS.length], [3, 7, 9]);
});

test('Todo projeto principal tem o estudo de caso inteiro e quatro capítulos com fala e enquadramento', () => {
  for (const one of PROJECTS.filter((p) => p.main)) assert.deepEqual(facts(one).map(([label]) => label), ['Problema', 'Solução', 'Meu papel', 'O que aprendi', 'Próximo passo'], one.id);
  for (const one of PROJECTS) {
    assert.ok(one.problem && one.about && one.similar, one.id);
    const list = chapters(one);
    assert.equal(list.length, 4);
    for (const c of list) {
      const [left, top, k] = c.focus;                             // o trecho da tela que o capítulo mostra
      assert.ok(c.say && k >= 1 && left >= 0 && top >= 0 && left + 1 / k <= 1.001 && top + 1 / k <= 1.001, `${one.id}/${c.id}: ${c.focus}`);
    }
  }
});

test('Os 19 destinos continuam no menu radial, com duas partes novas, e todos têm dica e ícone', () => {
  const ids = radialDestinations().map((d) => d.id);
  for (const id of ['inicio', 'sobre', 'topo', 'projetos', 'human3d', 'churrasplan', 'enemtri', 'talentix', 'todos-projetos', 'tecnologias', 'formacao', 'certificados', 'experiencia', 'github', 'linkedin', 'instagram', 'contato', 'email', 'duvidas']) assert.ok(ids.includes(id), id);
  assert.deepEqual(ids.filter((id) => ['ia', 'briefing'].includes(id)), ['ia', 'briefing']);
  assert.equal(ids.length, 21);
  assert.deepEqual(DESTINATIONS.filter((d) => d.main).map((d) => d.id).sort(), ['contato', 'human3d', 'projetos', 'sobre']);
  for (const d of DESTINATIONS) { assert.ok(d.hint && d.icon && d.context, d.id); assert.ok(hrefFor(d), d.id); }
  assert.equal(whereOf('human3d'), 'Human3D, projeto principal');
  assert.equal(whereOf('lumora'), 'Lumora App');
});

test('Nenhum canal abre conversa vazia, e a mensagem combina com a origem', () => {
  assert.equal(new URL(whatsapp()).searchParams.get('text'), GENERAL.message);
  assert.match(new URL(destination('whatsapp').url).searchParams.get('text'), /portfólio/);
  assert.match(destination('email').url, /^mailto:[^?]+\?subject=.+&body=.+/);
  assert.match(forProject(project('churrasplan')).message, /ChurrasPlan.*um sistema como o ChurrasPlan/);
  for (const id of Object.keys(INTENTS)) assert.notEqual(forIntent(id).message, GENERAL.message, id);
  assert.equal(forIntent('qualquer').message, GENERAL.message);
  assert.match(mail({ subject: 'A & B', message: 'um\ndois' }), /subject=A%20%26%20B&body=um%0D%0Adois$/);
  assert.ok(fits(whatsapp()) && !fits(whatsapp('x'.repeat(4000))));
});

test('Os canais usam endereço seguro', () => {
  for (const [id, c] of Object.entries(CHANNELS)) assert.match(c.url, /^https:\/\//, id);
});

const full = { ...EMPTY, type: 'sistema', goal: 'Controlar as mesas do restaurante', audience: ['Minha equipe'], features: ['login', 'relatorios'], extra: 'mapa das mesas', deadline: 'Tenho uma data', date: '2027-03-15', budget: 'Ainda não sei', name: 'Ana Souza', reply: 'whatsapp', address: '(31) 90000-0000', note: 'Começamos em uma loja só.' };

test('O briefing pronto tem assunto, texto e arquivo com tudo o que a pessoa respondeu', () => {
  const b = build(full, new Date('2027-01-05T15:00:00Z'));
  assert.equal(b.subject, 'Briefing: Sistema web ou painel, de Ana Souza');
  for (const part of ['Controlar as mesas do restaurante', 'Minha equipe', 'Login e contas, Relatórios, mapa das mesas', 'Até 15/03/2027', 'Ainda não sei', 'Ana Souza', 'WhatsApp, (31) 90000-0000', 'Começamos em uma loja só.', 'por escrito']) {
    assert.ok(b.text.includes(part), part);
  }
  assert.match(b.markdown, /^# Briefing: Sistema web ou painel\n\nMontado em 05\/01\/2027/);
  assert.match(b.markdown, /- Login e contas\n- Relatórios\n- mapa das mesas/);
  assert.equal(b.file, 'briefing-sistema-2027-01-05');
});

test('Campo em branco não vira linha vazia, e função de outro tipo não vaza para o texto', () => {
  const b = build({ ...EMPTY, type: 'landing', goal: 'Divulgar um curso', features: ['login', 'whatsapp'] });
  assert.ok(!/undefined|null|: *\n/.test(b.text), b.text);
  assert.ok(!b.text.includes('Login'), 'login não existe em landing page');
  assert.ok(b.text.includes('Integração com WhatsApp') && !b.text.includes('Prazo'));
});

test('A validação do briefing pede só o necessário e explica como resolver', () => {
  assert.equal(missing('tipo', EMPTY).field, 'type');
  assert.equal(missing('objetivo', { ...EMPTY, goal: 'site' }).field, 'goal');
  assert.equal(missing('funcoes', EMPTY), null);
  assert.equal(missing('prazo', EMPTY), null, 'prazo e investimento são opcionais');
  assert.equal(missing('contato', { ...EMPTY, name: 'Ana' }).field, 'address');
  assert.match(missing('contato', { ...EMPTY, name: 'Ana', address: '9999' }).text, /DDD/);
  assert.match(missing('contato', { ...EMPTY, name: 'Ana', reply: 'email', address: 'ana@' }).text, /@/);
  for (const s of STEPS) assert.equal(missing(s.id, full), null, s.id);
  for (const t of TYPES) assert.ok(featuresFor(t.id).length >= 6 && featuresFor(t.id).every((f) => f.label), t.id);
});

test('O assistente responde com os dados do site, sem confundir assuntos', () => {
  const ids = {
    'Você tem experiência com Java?': 'tecnologia:java', 'sabe javascript?': 'tecnologia:js', 'quais projetos usam Python?': 'tecnologia:python',
    'quais projetos estão no ar': 'no-ar', 'Quanto custa um site?': 'preco', 'preciso de um site para minha loja': 'freelance',
    'ele usa IA?': 'ia', 'você é uma IA?': 'robo', 'me fala do human 3d': 'projeto:human3d', 'onde ele mora?': 'lugar', 'fala inglês?': 'idiomas',
    'tem vaga para estágio?': 'disponibilidade', 'quando ele se forma?': 'formacao', 'ele sabe C#?': 'tecnologia:csharp', oi: 'oi', 'ele já trabalhou em time?': 'equipe', 'qual o melhor time do mundo?': 'fora',
  };
  for (const [q, id] of Object.entries(ids)) assert.equal(answer(q).id, id, q);
  assert.match(answer('certificados').text, /14 certificados e 926 horas/);
  assert.equal(answer('   '), null);
});

test('Fora do que está escrito, o assistente admite e leva a pergunta para um canal de verdade', () => {
  const a = answer('Qual é a comida favorita dele?');
  assert.ok(a.out);
  assert.match(a.text, /não está escrito/);
  assert.match(new URL(a.links[0].url).searchParams.get('text'), /comida favorita/);
  assert.match(a.links[1].url, /^mailto:/);
});

test('Todo link do assistente aponta para um destino, uma tecnologia ou um endereço que existe', () => {
  const check = (l, where) => { if (l.go) assert.ok(destination(l.go) || project(l.go), `${where}: ${l.go}`); else assert.ok(l.url || l.tech || l.act, where); assert.ok(l.label, where); };
  for (const f of FAQ) f.links.forEach((l) => check(l, f.id));
  for (const one of [...PROJECTS.map((p) => p.name), ...TECHS.map((t) => t.name)]) answer(one).links.forEach((l) => check(l, one));
  for (const path of [null, 'recrutador', 'projeto']) for (const s of suggestions(path)) assert.equal(answer(s.ask).id, s.id, s.ask);
});

test('O resumo copiável e o cartão de contato trazem os canais e os números certos', () => {
  const text = pitchText();
  for (const part of ['Arthur Barbosa', 'Human3D', 'ChurrasPlan', 'ENEM TRI', '926 horas', 'julho de 2027', 'linkedin.com/in/arthurhenrique-eng', 'https://arthurhenrique-eng.github.io/']) assert.ok(text.includes(part), part);
  assert.ok(text.length < 1100, `${text.length} caracteres`);
  const card = vcard();
  assert.match(card, /^BEGIN:VCARD\r\nVERSION:3\.0\r\nN:Barbosa;Arthur;;;\r\nFN:Arthur Barbosa\r\n/);
  assert.match(card, /TEL;TYPE=CELL:\+5531989695319/);
  assert.ok(card.endsWith('END:VCARD\r\n'));
});

test('A visita passa pelo site inteiro; quem quer um projeto passa também pelo briefing', () => {
  const ids = stops().map((s) => s.id);
  assert.deepEqual(ids, ['inicio', 'sobre', 'human3d', 'churrasplan', 'enemtri', 'talentix', 'ia', 'tecnologias', 'formacao', 'experiencia', 'contato']);
  assert.ok(stops('projeto').some((s) => s.id === 'briefing'));
  for (const s of stops('projeto')) { assert.ok(destination(s.id), s.id); assert.ok(s.say.length <= 95, `${s.id}: ${s.say.length}`); }
});

test('O fluxo com IA tem as dez etapas do pedido, cada uma com quem faz e a trava', () => {
  assert.equal(ia.FLOW.length, 10);
  for (const s of ia.FLOW) for (const k of ['title', 'me', 'ai', 'lock']) assert.ok(s[k]?.length > 3, `${s.id}.${k}`);
  assert.deepEqual(Object.keys(ia), ['FLOW'], 'a seção tem só o fluxo, por decisão de 30 de dezembro de 2026');
});

test('Há uma fala para cada cor, fundo, tecnologia e caminho, e todas são curtas', () => {
  for (const a of ACCENTS) assert.ok(falas.ACCENT[a.id], a.id);
  assert.deepEqual(Object.keys(falas.BACKGROUND), BACKGROUNDS.map((b) => b.id));
  for (const t of TECHS) assert.ok(falas.TECH[t.id], t.id);
  assert.deepEqual(Object.keys(falas.PATH), ['recrutador', 'projeto']);
  const all = [...falas.NAME, ...Object.values(falas.ACCENT), ...Object.values(falas.BACKGROUND), ...Object.values(falas.PATH), ...Object.values(falas.TECH), ...Object.values(falas.DONE), ...falas.POKES.map((p) => p.say), ...Object.values(falas.SECTIONS).flatMap(Object.values), ...OUTFITS.map((o) => o.say), ...Object.values(RARE).map((r) => r.say)];
  for (const line of all) assert.ok(line.length <= 72, `${line.length}: ${line}`);
});

test('O provador tem as oito personalidades pedidas', () => {
  assert.deepEqual(OUTFITS.map((o) => o.name), ['Programador', 'Cientista', 'Chef', 'Estudante', 'Executivo', 'Casual', 'Social', 'Humor']);
  for (const o of OUTFITS) assert.ok(o.text && o.say && o.where && o.outfit && o.expression, o.id);
});
