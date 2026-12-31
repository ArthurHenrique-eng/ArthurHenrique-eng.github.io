// O Arthx parado de verdade, e o Arthx acompanhando a leitura sem atropelar a pessoa.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, PHONE, lab, settled } from './apoio.mjs';

let site;
before(async () => { site = await lab(); });
after(() => site.close());

test('em repouso, 60 segundos sem tremor: nu e com figurino', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true });
  const report = await p.evaluate(async () => {
    const { arthx, engine } = window.site, actor = arthx.actor, a = actor.arthx, { Vector3 } = await import('three'), pos = new Vector3(), out = {};
    engine.stop(); actor.run(false);
    const size = 316 / 0.486, eye = a.faces.find(f => /Eye|Olho/i.test(f.name) || /Eye/i.test(f.parent?.name)) ?? a.faces[0];   // corpo de 316 px, o maior do site
    eye.geometry.computeBoundingSphere();
    const at = () => { pos.copy(eye.geometry.boundingSphere.center).applyMatrix4(eye.matrixWorld).project(actor.camera); return [pos.x * size / 2, pos.y * size / 2]; };
    for (const outfit of [null, 'casual', 'student', 'executive']) {
      if (outfit) await a.wearOutfit(outfit, { instant: true, react: false }); else a.undress({ instant: true });
      for (let i = 0; i < 600; i++) a.update(1 / 60);              // a elasticidade assenta
      let step = 0, jolts = 0, before = at(), speed = [0, 0]; const xs = [], ys = [];
      for (let i = 0; i < 3600; i++) {
        a.update(1 / 60);
        const now = at(), v = [now[0] - before[0], now[1] - before[1]];
        if (i) { step = Math.max(step, Math.hypot(...v)); if (Math.hypot(v[0] - speed[0], v[1] - speed[1]) > 0.15) jolts++; }
        before = now; speed = v; xs.push(now[0]); ys.push(now[1]);
      }
      const still = at(); a.update(0); const same = at();
      out[outfit ?? 'nu'] = { jolts, step, range: Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), zero: Math.hypot(still[0] - same[0], still[1] - same[1]) };
    }
    return out;
  });
  for (const [who, r] of Object.entries(report)) {
    assert.equal(r.jolts, 0, `${who}: ${r.jolts} trancos`);
    assert.ok(r.step < 0.3, `${who}: passo de ${r.step.toFixed(2)} px em um quadro`);
    assert.ok(r.range > 0.5 && r.range < 12, `${who}: respira ${r.range.toFixed(1)} px`);
    assert.ok(r.zero < 0.001, `${who}: um quadro sem tempo não muda a pose`);
  }
  await p.context().close();
});

test('o olhar segue o mouse, ignora o tremor da mão e volta ao mouse depois de uma olhada', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true });
  await p.evaluate(() => { site.engine.stop(); window.looks = 0; const a = site.arthx.actor.arthx, look = a.lookAt.bind(a); a.lookAt = (...v) => { window.looks++; window.last = v; look(...v); }; });
  await p.mouse.move(200, 200); await p.waitForTimeout(120);
  const far = await p.evaluate(() => [window.looks, window.last[0]]);
  assert.ok(far[0] > 0 && far[1] < -0.3, `olha para a esquerda: ${far}`);
  for (let i = 0; i < 20; i++) await p.mouse.move(200 + (i % 2) * 2, 200 + (i % 3));
  await p.waitForTimeout(120);
  assert.equal(await p.evaluate(() => window.looks), far[0], 'dois pixels de mão tremendo não mexem no olho');
  await p.evaluate(() => site.arthx.glance(document.querySelector('.hero__side'), 0.4));
  assert.ok(await p.evaluate(() => window.last[0]) > 0, 'olhou para os botões, à direita');
  await p.waitForFunction(v => Math.abs(window.last[0] - v) < 0.001, far[1]);
  await p.context().close();
});

test('ao abrir, os olhos já são do mouse; a olhada para o conteúdo é só para quem chega rolando', async () => {
  const p = await site.open();
  assert.equal(await p.evaluate(() => { window.seen = []; const a = site.arthx, glance = a.glance.bind(a); a.glance = (t, s) => { const did = glance(t, s); if (did) window.seen.push(t.className); return did; }; return Boolean(a.glancing); }), false, 'ninguém rolou: ele não começa preso a um título');
  await p.mouse.move(720, 500);
  for (let i = 0; i < 14; i++) { await p.mouse.wheel(0, 40); await p.waitForTimeout(60); }
  await p.waitForFunction(() => window.seen.length > 0);
  await p.context().close();
});

test('descer e subir a página: ele passa por todas as seções, em ordem, sem erro', async () => {
  const p = await site.open();
  await p.evaluate(() => { window.path = []; site.bus.on('arthx:land', ({ host }) => window.path.push(host)); });
  const roll = async dy => {
    for (let i = 0, still = 0, last = -1; i < 160 && still < 3; i++) {
      await p.mouse.wheel(0, dy); await p.waitForTimeout(110);
      const y = await p.evaluate(() => Math.round(scrollY)); still = y === last ? still + 1 : 0; last = y;
    }
    await settled(p);
  };
  await p.mouse.move(1420, 500);
  await roll(130);
  const down = await p.evaluate(() => window.path.splice(0)), order = ['sobre', 'human3d', 'churrasplan', 'enemtri', 'talentix', 'ia', 'tecnologias', 'formacao', 'experiencia', 'briefing', 'contato'];
  assert.deepEqual(down, order);
  await roll(-130);
  assert.deepEqual(await p.evaluate(() => window.path), [...order.slice(0, -1).reverse(), 'inicio']);
  await p.waitForFunction(() => site.engine.state.context === 'inicio');   // uma fantasia espontânea pode estar terminando
  assert.deepEqual(p.problems, []);
  await p.context().close();
});

test('no título Projetos ele já espera no primeiro cartão, em vez de ficar para trás', async () => {
  const p = await site.open();
  await p.evaluate(() => scrollTo({ top: document.getElementById('projetos').getBoundingClientRect().top + scrollY - innerHeight * 0.4, behavior: 'instant' }));
  await p.waitForFunction(() => site.nav.section === 'projetos');
  await p.waitForFunction(() => site.arthx.host === 'human3d' && !site.arthx.flight && site.engine.state.context === 'human3d');
  await p.context().close();
});

test('todo lugar onde o Arthx pousa tem espaço para ele, do celular à tela larga', async () => {
  for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1440, 900]]) for (const url of ['index.html', 'projetos.html', 'experiencias.html']) {
    const p = await site.open(url, { viewport: { width, height } });
    const spots = await p.evaluate(() => [...document.querySelectorAll('[data-perch]')].map(el => { const r = el.getBoundingClientRect(), mid = r.left + r.width / 2; return { host: el.closest('[data-host]')?.dataset.host ?? el.className, w: r.width, h: r.height, inside: mid > 0 && mid < innerWidth }; }));
    assert.ok(spots.length > 0);
    for (const s of spots) assert.ok(s.w > 90 && Math.abs(s.w - s.h) < 1 && s.inside, `${url} ${width}px, ${s.host}: ${s.w.toFixed(0)} x ${s.h.toFixed(0)}`);
    await p.context().close();
  }
});

test('na pilha de projetos a seção muda uma vez por cartão, sem ir e voltar', async () => {
  const p = await site.open();
  const seen = await p.evaluate(async () => {
    const out = [], next = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    site.bus.on('section:change', ({ id }) => out.push(id));
    const at = id => { const r = document.querySelector(`[data-host="${id}"]`).getBoundingClientRect(); return scrollY + r.top; };
    const from = at('human3d') - innerHeight, to = at('talentix');
    for (let y = from; y <= to; y += 40) { scrollTo({ top: y, behavior: 'instant' }); await next(); }
    for (let y = to; y >= from; y -= 40) { scrollTo({ top: y, behavior: 'instant' }); await next(); }
    return out.join(' ');
  });
  assert.match(seen, /human3d churrasplan enemtri talentix enemtri churrasplan human3d/);
  await p.context().close();
});

test('rolagem muito rápida: ele espera a pessoa parar, em vez de pular em cada seção', async () => {
  const p = await site.open();
  await p.evaluate(() => { window.hops = 0; const go = site.arthx.hop.bind(site.arthx); site.arthx.hop = (...a) => { window.hops++; return go(...a); }; });
  await p.evaluate(() => new Promise(done => { const end = document.documentElement.scrollHeight - innerHeight; const go = () => { scrollBy({ top: 420, behavior: 'instant' }); if (scrollY < end - 2) requestAnimationFrame(go); else done(); }; go(); }));
  await p.waitForFunction(() => site.arthx.host === 'contato' && !site.arthx.flight);
  assert.ok(await p.evaluate(() => window.hops) <= 2, `${await p.evaluate(() => window.hops)} pulos`);
  assert.equal(await p.evaluate(() => site.engine.state.context), 'contato');
  await p.context().close();
});

test('com um menu aberto a rolagem não tira o Arthx dele', async () => {
  const p = await site.open();
  await p.click('#ilhaArthx'); await p.waitForFunction(() => document.querySelector('.radial .stage') && !site.arthx.flight);
  await p.evaluate(() => { scrollTo({ top: 2400, behavior: 'instant' }); }); await p.waitForTimeout(700);
  assert.ok(await p.evaluate(() => !!document.querySelector('.radial .stage')));
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('.radial').open && !site.arthx.flight && document.querySelector(`[data-host="${site.arthx.host}"] .stage`) && site.arthx.host !== 'inicio');
  await p.context().close();
});

test('as etapas do trabalho se preenchem com a leitura e ficam cheias com movimento reduzido', async () => {
  const p = await site.open();
  const read = () => p.evaluate(() => [...document.querySelectorAll('.steps li')].map(li => li.classList.contains('is-on')));
  const put = f => p.evaluate(k => { const r = document.querySelector('.steps').getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height * k - innerHeight * 0.64, behavior: 'instant' }); }, f);
  await put(-0.3); await p.waitForFunction(() => document.querySelectorAll('.steps li.is-on').length === 1);
  await put(0.55); await p.waitForFunction(() => document.querySelectorAll('.steps li.is-now').length === 1 && document.querySelectorAll('.steps li.is-on').length > 1);
  await put(1.2); await p.waitForFunction(() => document.querySelectorAll('.steps li.is-on').length === 4);
  assert.deepEqual(await read(), [true, true, true, true]);
  await p.click('#ilhaMenu'); await p.click('#ajusteMovimento');
  assert.equal(await p.evaluate(() => document.querySelector('.steps').classList.contains('is-live')), false);
  await p.context().close();
});

// Enquanto o site sobe, partes acima mudam de altura (no celular, uns 2000 px). O Chrome costuma segurar a rolagem sozinho;
// com `overflow-anchor: none` ele se comporta como navegador que não segura.
const NOTEBOOK = { viewport: { width: 1292, height: 673 } };       // a janela de um notebook de 1366 px, com as barras do Chrome
/** Abre a página inicial com um arquivo preso na rede, leva `mark` ao meio da tela e solta. `read` olha a página antes e depois. */
async function lateBoot(options, late, mark, read, anchor = 'auto') {
  let free; const gate = new Promise((r) => { free = r; }), p = await site.open('404.html', { ...options, plain: true });
  await p.route(late, async (r) => { await gate; await r.continue().catch(() => {}); });
  await p.goto(`${site.base}index.html`, { waitUntil: 'commit' }); await p.locator('footer').first().waitFor();
  if (late.includes('demos')) await p.waitForFunction(() => document.documentElement.dataset.ready === '1'); await p.waitForTimeout(900);
  await p.evaluate(([mark, anchor]) => { document.documentElement.style.overflowAnchor = anchor; document.querySelector(mark).scrollIntoView({ block: 'center', behavior: 'instant' }); }, [mark, anchor]); await p.waitForTimeout(250);
  const before = await p.evaluate(read, mark); free();
  await p.waitForFunction(() => document.documentElement.dataset.ready === '1' && document.querySelectorAll('.demo').length === 4, null, { timeout: 20_000 }); await p.waitForTimeout(900);
  const after = await p.evaluate(read, mark); await p.context().close();
  return { before, after };
}
const topOf = (mark) => Math.round(document.querySelector(mark).getBoundingClientRect().top);
// No rodapé, o meio da tela está nas perguntas, que viram o assistente: ali o ponto é o equivalente, não o mesmo.
const MARKS = { '#ia h2': 4, '#formacao .schools h3': 4, '#contato h2': 4, footer: 40 };
for (const [name, late] of [['o site inteiro chega', '**/js/main.js*'], ['as demonstrações chegam', '**/js/demos/**']]) for (const anchor of ['auto', 'none']) {
  test(`rede lenta: quem já desceu continua no mesmo ponto quando ${name} (${anchor === 'auto' ? 'com' : 'sem'} ajuda do navegador)`, async () => {
    const wrong = [];
    for (const [device, options] of Object.entries({ celular: PHONE, notebook: NOTEBOOK })) for (const [mark, slack] of Object.entries(MARKS)) {
      const { before, after } = await lateBoot(options, late, mark, topOf, anchor);
      if (Math.abs(after - before) > slack) wrong.push(`${device}, ${mark}: andou ${after - before} px`);
    }
    assert.deepEqual(wrong, []);
  });
}
test('rede lenta: quem lia a lista das etapas com IA continua nela quando ela vira a linha interativa', async () => {
  for (const options of [PHONE, NOTEBOOK]) for (const nth of [2, 6, 10]) {
    const { after } = await lateBoot(options, '**/js/main.js*', `.flow__list li:nth-child(${nth}) h3`, () => { const r = document.querySelector('#fluxo').getBoundingClientRect(); return { covers: r.top < innerHeight / 2 && r.bottom > innerHeight / 2, live: document.querySelector('#fluxo').className, top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
    assert.ok(after.covers && /is-live/.test(after.live), `etapa ${nth}: ${JSON.stringify(after)}`);
  }
});

test('rede lenta: quem clica num destino enquanto o site sobe chega nele e fica', async () => {
  const LATE = ['flow', 'tech', 'certificates', 'order', 'assistant', 'hero'];   // cada um muda a altura da página acima do destino; o primeiro, em até 2600 px
  for (const [device, options] of Object.entries({ celular: PHONE, notebook: NOTEBOOK })) for (const [pause, gap] of [[0, 0], [350, 0], [2500, 0], [100, 450]]) {
    const free = {}, p = await site.open('404.html', { ...options, plain: true });
    for (const name of LATE) { const gate = new Promise((r) => { free[name] = r; }); await p.route(`**/js/ui/${name}.js*`, async (r) => { await gate; await r.continue().catch(() => {}); }); }
    await p.goto(`${site.base}index.html`, { waitUntil: 'commit' }); await p.waitForFunction(() => document.querySelector('.deck .card[style*="--h"]')); await p.waitForTimeout(300);
    await p.locator('.hero a[data-go="contato"]').first().click(); await p.waitForTimeout(pause); for (const name of LATE) { free[name](); if (gap) await p.waitForTimeout(gap); }
    await p.waitForFunction(() => document.documentElement.dataset.ready === '1' && document.querySelectorAll('.demo').length === 4); await p.waitForTimeout(2200);
    const off = await p.evaluate(() => { const t = document.querySelector('#contato'); return Math.round(t.getBoundingClientRect().top - parseFloat(getComputedStyle(t).scrollMarginTop)); });
    assert.ok(Math.abs(off) <= 4, `${device}, ${pause} ms e depois ${gap} ms: parou a ${off} px do destino`); await p.context().close();
  }
});
test('rede lenta: com uma janela aberta, a página de trás continua no mesmo ponto', async () => {
  for (const anchor of ['auto', 'none']) {
    let free; const gate = new Promise((r) => { free = r; }), p = await site.open('404.html', { ...PHONE, plain: true });
    await p.route('**/js/demos/**', async (r) => { await gate; await r.continue().catch(() => {}); });
    await p.goto(`${site.base}index.html`, { waitUntil: 'commit' }); await p.waitForFunction(() => document.documentElement.dataset.ready === '1'); await p.waitForTimeout(400);
    await p.evaluate((anchor) => { document.documentElement.style.overflowAnchor = anchor; document.querySelector('#contato h2').scrollIntoView({ block: 'center', behavior: 'instant' }); }, anchor); await p.waitForTimeout(500);
    const before = await p.evaluate(topOf, '#contato h2'); await p.keyboard.press('Control+k'); await p.waitForSelector('dialog[open]'); free();
    await p.waitForFunction(() => document.querySelectorAll('.demo').length === 4); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog[open]')); await p.waitForTimeout(500);
    const after = await p.evaluate(topOf, '#contato h2'); assert.ok(Math.abs(after - before) <= 4, `${anchor}: andou ${after - before} px`); await p.context().close();
  }
});

// O navegador devolve a altura em pixels numa página que ainda vai mudar de tamanho: a pessoa caía até 2300 px longe de onde estava.
for (const how of ['recarregar', 'voltar de outra página']) {
  test(`${how} devolve a pessoa ao mesmo ponto`, async () => {
    const wrong = [], ready = (p) => p.waitForFunction(() => document.documentElement.dataset.ready === '1' && (document.body.dataset.page !== 'inicio' || document.querySelectorAll('.demo').length === 4));
    for (const [device, options] of Object.entries({ celular: PHONE, notebook: NOTEBOOK })) for (const [url, mark, seen] of [
      ['index.html', '#talentix', '#projetos'], ['index.html', '#tecnologias', '#tecnologias'], ['index.html#contato', '#formacao .schools li:nth-child(2) h3', '#formacao .schools li:nth-child(2) h3'], ['index.html', '#contato .channels', '#contato .channels'], ['projetos.html', '.tile:nth-of-type(6)', '.tile:nth-of-type(6)'],
    ]) {
      const p = await site.open(url, options); await ready(p); await p.waitForTimeout(500);
      await p.evaluate((mark) => document.querySelector(mark).scrollIntoView({ block: 'center', behavior: 'instant' }), mark); await p.waitForTimeout(700);
      const before = await p.evaluate(topOf, seen);
      if (how === 'recarregar') await p.reload(); else { await p.goto(`${site.base}experiencias.html`); await ready(p); await p.goBack(); }
      await ready(p); await p.waitForTimeout(900);
      const after = await p.evaluate(topOf, seen); if (Math.abs(after - before) > 4) wrong.push(`${device}, ${url}, ${mark}: ${after - before} px`);
      assert.deepEqual(p.problems, []); await p.context().close();
    }
    assert.deepEqual(wrong, []);
  });
}

// Notebook comum no zoom de 100%: sobram cerca de 590 px de altura, e a pilha de cartões tem de continuar.
test('a pilha de projetos anima também em 1348x591', async () => {
  const p = await site.open('index.html', { viewport: { width: 1348, height: 591 } });
  await p.waitForFunction(() => document.querySelector('.deck > .card[style*="--h"]'));
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.deck > .card')).position), 'sticky');
  await p.evaluate(() => scrollTo({ top: document.querySelectorAll('.deck > .card')[1].getBoundingClientRect().top + scrollY - 80, behavior: 'instant' }));
  await p.waitForFunction(() => new DOMMatrix(getComputedStyle(document.querySelector('.deck > .card')).transform).a < 0.97);
  await p.context().close();
});
