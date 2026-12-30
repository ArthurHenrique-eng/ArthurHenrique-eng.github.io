// O Arthx parado de verdade, e o Arthx acompanhando a leitura sem atropelar a pessoa.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, lab, settled } from './apoio.mjs';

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
  await p.evaluate(() => site.arthx.glance(document.querySelector('.hero .acts'), 0.4));
  assert.ok(await p.evaluate(() => window.last[0]) > 0, 'olhou para os botões, à direita');
  await p.waitForFunction(v => Math.abs(window.last[0] - v) < 0.001, far[1]);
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
  const down = await p.evaluate(() => window.path.splice(0)), order = ['sobre', 'human3d', 'churrasplan', 'enemtri', 'talentix', 'ia', 'tecnologias', 'formacao', 'experiencia', 'briefing', 'contato', 'duvidas'];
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
  await p.waitForFunction(() => site.arthx.host === 'duvidas' && !site.arthx.flight);
  assert.ok(await p.evaluate(() => window.hops) <= 2, `${await p.evaluate(() => window.hops)} pulos`);
  assert.equal(await p.evaluate(() => site.engine.state.context), 'duvidas');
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
