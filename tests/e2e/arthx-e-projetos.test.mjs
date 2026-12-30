import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, PHONE, lab, settled } from './apoio.mjs';
import { stops } from '../../js/data/visita.js';

let site;
before(async () => { site = await lab(); });
after(() => site.close());

const jump = (p, id) => p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);

test('no 3D, cada seção veste o figurino certo e o Arthx pousa nela', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true });
  const expected = [['sobre', 'casual', 'casual'], ['human3d', 'cientista', 'human3d'], ['churrasplan', 'casual', 'churrasplan'], ['enemtri', 'estudante', 'enemtri'], ['talentix', 'executivo', 'talentix'], ['ia', 'cientista', 'scientist'], ['tecnologias', 'programador', 'developer'], ['formacao', 'estudante', 'student'], ['experiencia', 'executivo', 'executive'], ['briefing', 'executivo', 'developer'], ['contato', 'social', 'contact']];
  for (const [id, personality, outfit] of expected) {
    await jump(p, id);
    await p.waitForFunction(([i, o]) => site.engine.state.context === i && site.wardrobe.current === o && !site.arthx.flight && document.querySelector(`[data-host="${i}"] .stage`), [id, outfit]);
    assert.equal(await p.evaluate(() => site.engine.state.personality), personality, id);
    await p.waitForFunction(() => site.arthx.actor.arthx.items.size > 0, null).catch(() => assert.fail(`${id}: nenhuma peça vestida`));
  }
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await p.waitForFunction(() => site.engine.state.context === 'inicio' && site.wardrobe.current === null);
  assert.deepEqual(p.problems, []);
  await p.context().close();
});

/** Conta os programas de vídeo caros: o do ambiente de luz soma 256 amostras por ponto e trava a página em placa simples. */
const countHeavy = () => { const P = WebGL2RenderingContext.prototype, send = P.shaderSource; window.heavy = 0; P.shaderSource = function (shader, text) { if (text.includes('GGX_SAMPLES')) window.heavy++; return send.call(this, shader, text); }; };

test('o 3D nasce com o ambiente de luz pronto, sem calculá-lo no aparelho, e a imagem é a mesma', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true, init: countHeavy });
  assert.equal(await p.evaluate(() => window.heavy), 0, 'o ambiente foi calculado na placa de quem visita');
  for (const outfit of [null, 'executive', 'human3d']) {
    const { mean, far } = await p.evaluate(async (outfit) => {
      const { actor } = site.arthx, { scene, renderer } = actor, ready = scene.environment;
      const { createStudioEnvironment } = await import(new URL('arthx-wardrobe/runtime/studio.js', document.baseURI).href);
      const shot = () => { actor.draw(0); const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d'); g.drawImage(actor.canvas, 0, 0, 400, 400); return g.getImageData(0, 0, 400, 400).data; };
      actor.run(false);
      await actor.setOutfit(outfit, { instant: true });
      for (let i = 0; i < 10; i++) actor.arthx.update(0.1);
      const a = shot(); scene.environment = window.calculated ??= createStudioEnvironment(renderer); const b = shot(); scene.environment = ready;
      let sum = 0, over = 0, n = 0;
      for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 250) for (let k = 0; k < 3; k++) { const d = Math.abs(a[i + k] - b[i + k]); sum += d; n++; if (d > 6) over++; }
      return { mean: sum / n, far: over / n };
    }, outfit);
    assert.ok(mean < 0.4 && far < 0.001, `${outfit ?? 'sem roupa'}: diferença média de ${mean.toFixed(3)} em 255, e ${(far * 100).toFixed(3)}% longe`);
  }
  assert.deepEqual(p.problems, []);
  await p.context().close();
});

test('se o ambiente pronto não abrir, o aparelho calcula o seu e o Arthx nasce do mesmo jeito', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true, init: () => { delete window.DecompressionStream; } });
  assert.ok(await p.evaluate(() => site.arthx.actor.scene.environment.isPMREMTexture));
  assert.deepEqual(p.problems, []);
  await p.context().close();
});

test('a roupa chega pronta para o desenho: vestir não monta nada na placa de vídeo na hora', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true });
  const { base, ready, worn } = await p.evaluate(async () => {
    const { actor } = site.arthx, made = () => actor.renderer.info.programs.length;
    actor.run(false);
    const base = made(); await actor.prepare('executive');
    const ready = made(); await actor.setOutfit('executive', { instant: true }); actor.draw(0);
    return { base, ready, worn: made() };
  });
  assert.ok(ready > base, 'preparar também monta os programas das peças');
  assert.equal(worn, ready, 'vestir montou programa novo, e a página trava enquanto isso');
  await p.context().close();
});

test('o último pedido de roupa vence, mesmo quando o anterior demora mais para ficar pronto', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true });
  const outfit = await p.evaluate(async () => {
    const { actor } = site.arthx, { warm } = actor.arthx;
    let first = true;
    actor.arthx.warm = async (piece) => { if (first) { first = false; await new Promise((r) => { setTimeout(r, 500); }); } return warm(piece); };
    await Promise.all([actor.setOutfit('executive', { instant: true }), actor.setOutfit('scientist', { instant: true })]);
    await new Promise((r) => { setTimeout(r, 700); });
    return actor.arthx.outfit;
  });
  assert.equal(outfit, 'scientist');
  await p.context().close();
});

test('mudar de tamanho não deixa nem um quadro sem ele', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true });
  const [before, after] = await p.evaluate(() => {
    const { actor } = site.arthx, solid = () => { const c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d'); g.drawImage(actor.canvas, 0, 0, 40, 40); return g.getImageData(20, 22, 1, 1).data[3]; };
    actor.run(true); actor.draw(0);
    const before = solid(); actor.resize(Math.round(actor.size * 0.7));
    return [before, solid()];
  });
  assert.equal(before, 255);
  assert.equal(after, 255, 'o canvas ficou vazio até o quadro seguinte: ele pisca ao pousar');
  await p.context().close();
});

test('sem WebGL o Arthx segue em imagem e troca de roupa', async () => {
  const p = await site.open();
  await p.waitForTimeout(600);
  assert.equal(await p.evaluate(() => document.querySelector('.stage').classList.contains('is-3d')), false);
  await jump(p, 'churrasplan');
  await p.waitForFunction(() => /churrasplan/.test(document.querySelector('.stage img').src));
  await p.context().close();
});

test('um gesto espontâneo acontece e some quando a pessoa age', async () => {
  const p = await site.open();
  assert.equal(await p.evaluate(() => site.engine.spontaneous), true);
  assert.equal(await p.evaluate(() => { site.engine.trigger('concentrar'); return site.animation.running?.id; }), 'concentrar');
  await p.click('#ilhaArthx');
  assert.equal(await p.evaluate(() => site.engine.behaviour), null);
  assert.equal(await p.evaluate(() => site.engine.spontaneous), false);
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => site.engine.spontaneous);
  await p.context().close();
});

for (const [name, device] of Object.entries({ computador: DESKTOP, celular: PHONE })) {
  test(`apresentação de projeto: abre, avança, amplia e fecha (${name})`, async () => {
    const p = await site.open('index.html', device);
    await jump(p, 'human3d'); await settled(p);
    await p.click('[data-present=human3d]');
    await p.waitForFunction(() => document.querySelector('.show').open);
    assert.equal(await p.textContent('#showNome'), 'Human3D');
    assert.equal(await p.evaluate(() => site.engine.state.priority), 'presentation');
    await p.waitForFunction(() => document.querySelector('.show .stage') && !site.arthx.flight, null);
    await p.waitForTimeout(3400);
    const seen = await p.evaluate(() => [...document.querySelectorAll('.show__info > *:not([hidden])')].map(n => getComputedStyle(n).opacity));
    assert.ok(seen.every(o => o === '1'), `informações visíveis: ${seen}`);
    for (const next of ['ChurrasPlan', 'ENEM TRI', 'Talentix', 'Human3D']) { await p.click('[aria-label="Próximo projeto"]'); await p.waitForFunction(t => document.querySelector('#showNome').textContent === t, next); }
    await p.click('.show__zoom');
    assert.ok(await p.evaluate(() => document.querySelector('.show').classList.contains('is-zoomed')));
    await p.keyboard.press('Escape');
    assert.ok(await p.evaluate(() => document.querySelector('.show').open && !document.querySelector('.show').classList.contains('is-zoomed')));
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('.show').open && !site.arthx.flight && document.querySelector('[data-host=human3d] .stage'));
    assert.equal(await p.evaluate(() => document.activeElement.dataset.present), 'human3d');
    assert.equal(await p.evaluate(() => site.engine.state.priority), 'context');
    assert.deepEqual(p.problems, []);
    await p.context().close();
  });
}

test('a apresentação abre com a captura menor e troca pela nítida quando ela chega', async () => {
  const p = await site.open('index.html', DESKTOP), held = [];
  await p.route(/enemtri-1760\.webp/, (r) => { held.push(r); });
  const img = () => p.evaluate(() => { const i = document.querySelector('.show__screen img'); return [i.currentSrc.split('/').at(-1), i.complete && i.naturalWidth > 0]; });
  await jump(p, 'enemtri'); await settled(p);
  await p.click('[data-present=enemtri]'); await p.waitForFunction(() => document.querySelector('.show').open);
  await p.waitForFunction(() => { const i = document.querySelector('.show__screen img'); return i.complete && i.naturalWidth > 0; }, null, { timeout: 4000 });
  assert.deepEqual(await img(), ['enemtri-1100.webp', true], 'com a nítida ainda a caminho, a tela não fica vazia');
  await p.waitForFunction(() => true); assert.ok(held.length, 'a nítida foi pedida'); for (const r of held) await r.continue();
  await p.waitForFunction(() => /enemtri-1760/.test(document.querySelector('.show__screen img').currentSrc), null, { timeout: 4000 });
  assert.deepEqual(await img(), ['enemtri-1760.webp', true]);
  await p.click('.show__zoom'); await p.waitForFunction(() => /enemtri-zoom/.test(document.querySelector('.show__screen img').currentSrc), null, { timeout: 6000 });
  await p.context().close();
});

test('fechar a apresentação no meio não deixa nada invisível', async () => {
  const p = await site.open();
  await jump(p, 'enemtri'); await settled(p);
  await p.click('[data-present=enemtri]'); await p.waitForFunction(() => document.querySelector('.show').open);
  await p.waitForTimeout(250); await p.click('.show__close');
  await p.click('[data-present=enemtri]'); await p.waitForFunction(() => document.querySelector('.show').open);
  await p.click('[aria-label="Próximo projeto"]'); await p.click('[aria-label="Projeto anterior"]'); await p.click('[aria-label="Próximo projeto"]');
  await p.waitForTimeout(3800);
  assert.equal(await p.textContent('#showNome'), 'Talentix');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.show__info > *:not([hidden]), .show__zoom')].map(n => `${getComputedStyle(n).opacity} ${getComputedStyle(n).transform}`).filter(s => s !== '1 none')), []);
  await p.context().close();
});

test('a apresentação cabe inteira em janela baixa, com as setas à mostra', async () => {
  const p = await site.open();
  await p.setViewportSize({ width: 1292, height: 673 });
  await p.evaluate(() => document.querySelector('[data-present=churrasplan]').click());
  // A tela voa do cartão até o centro; a medida só vale depois que ela pousa.
  await p.waitForFunction(() => { const s = document.querySelector('.show'), m = s.querySelector('.show__zoom'); return s.open && getComputedStyle(m).transform === 'none' && s.querySelector('.show__media').getBoundingClientRect().top < innerHeight; });
  await p.waitForTimeout(1500);
  for (const [width, height] of [[1292, 673], [1280, 720], [1366, 768], [1440, 900], [2560, 1080]]) {
    await p.setViewportSize({ width, height });
    assert.equal(await p.evaluate(() => { const s = document.querySelector('.show'); return s.scrollHeight - s.clientHeight; }), 0, `${width}x${height}`);
  }
  await p.context().close();
});

// Decisão de 30/12/2026: a visita deixou de ser só de projetos e virou do site inteiro (item 9 da auditoria).
// O caminho completo no computador, com as cores, está em auditoria.test.mjs. Aqui é no celular, para quem quer um projeto.
test('a visita guiada passa por todas as paradas no ritmo da pessoa, também no celular', async () => {
  const p = await site.open('index.html', PHONE);
  await p.evaluate(() => site.visit.choose('projeto'));
  await p.evaluate(() => site.tour.start());
  const list = stops('projeto').map(s => s.id);
  assert.ok(list.includes('briefing') && !stops('recrutador').some(s => s.id === 'briefing'), 'o briefing só entra na visita de quem quer um projeto');
  for (const id of list) {
    await settled(p);
    assert.equal(await p.evaluate(() => site.engine.state.context), id);
    const r = await p.evaluate(() => {
      const tour = document.querySelector('.tour'), b = tour.getBoundingClientRect(), stage = document.querySelector('.stage').getBoundingClientRect();
      return { bar: b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth, touch: Math.min(...[...tour.querySelectorAll('button')].map(n => n.getBoundingClientRect().height)), him: site.arthx.tucked === 0 || stage.top + stage.height * 0.787 <= b.top + 2 };
    });
    assert.ok(r.bar, `${id}: barra na tela`);
    assert.ok(r.touch >= 44, `${id}: alvo de ${r.touch}px`);
    assert.ok(r.him, `${id}: o Arthx não fica atrás da barra`);
    await p.click('.tour .btn--main');
  }
  assert.equal(await p.evaluate(() => document.querySelector('.tour').hidden), true);
  await p.context().close();
});
