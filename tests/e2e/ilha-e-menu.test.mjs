import test, { after, before, describe } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, PHONE, lab, settled } from './apoio.mjs';

let site;
before(async () => { site = await lab(); });
after(() => site.close());

for (const [name, device] of Object.entries({ computador: DESKTOP, celular: PHONE })) {
  test(`a ilha fica fixa e completa em todas as páginas (${name})`, async () => {
    for (const url of ['index.html', 'projetos.html', 'experiencias.html']) {
      const p = await site.open(url, device);
      const read = () => p.evaluate(() => { const r = document.querySelector('.island').getBoundingClientRect(); return { top: Math.round(r.top), mid: Math.round(r.left + r.width / 2), name: document.querySelector('.island__name').checkVisibility(), arthx: document.querySelector('#ilhaArthx').checkVisibility(), w: document.documentElement.clientWidth }; });
      const a = await read();
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(700);
      const b = await read();
      assert.equal(a.top, b.top, url);
      assert.ok(Math.abs(b.mid - b.w / 2) <= 1, `${url}: centralizada`);
      assert.ok(b.name && b.arthx, url);
      assert.deepEqual(p.problems, [], url);
      await p.context().close();
    }
  });
}

test('a ilha abre, fecha pelo botão, por Esc e clicando fora, e devolve o foco', async () => {
  const p = await site.open();
  const state = () => p.getAttribute('.island', 'data-state');
  await p.click('#ilhaMenu');
  assert.equal(await state(), 'aberta');
  assert.equal(await p.getAttribute('#ilhaMenu', 'aria-expanded'), 'true');
  await p.click('#ilhaMenu'); assert.notEqual(await state(), 'aberta');
  await p.click('#ilhaMenu'); await p.keyboard.press('Escape');
  assert.notEqual(await state(), 'aberta');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ilhaMenu');
  await p.click('#ilhaMenu'); await p.waitForTimeout(700); await p.mouse.click(30, 850);
  assert.notEqual(await state(), 'aberta');
  await p.context().close();
});

test('a ilha diz onde a pessoa está e, no contato, troca os atalhos', async () => {
  const p = await site.open();
  for (const [id, text] of [['churrasplan', 'ChurrasPlan, no ar'], ['tecnologias', 'Tecnologias'], ['contato', 'Canais de contato']]) {
    await p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
    await p.waitForFunction(t => document.querySelector('#ilhaOnde').textContent === t, text);
  }
  assert.deepEqual(await p.$$eval('.island__links:not([hidden]) a', n => n.map(a => a.textContent.trim())), ['WhatsApp', 'E-mail', 'LinkedIn']);
  await p.context().close();
});

test('o mini Arthx fica feliz com o mouse e pisca', async () => {
  const p = await site.open();
  await p.hover('#ilhaArthx');
  await p.waitForFunction(() => document.querySelector('.mini').dataset.mood === 'feliz');
  await p.waitForFunction(() => document.querySelector('.mini').dataset.mood === 'pisca');
  await p.context().close();
});

for (const [w, h] of [[320, 568], [360, 740], [390, 844], [844, 390], [768, 1024], [1280, 720], [2560, 1080]]) {
  test(`o menu radial cabe em ${w}x${h}`, async () => {
    const p = await site.open('index.html', { viewport: { width: w, height: h }, hasTouch: w < 1000, isMobile: w < 1000 });
    await p.click('#ilhaArthx'); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const d = document.querySelector('.radial'), box = [...document.querySelectorAll('.radial__item')].map(n => n.getBoundingClientRect()), list = d.dataset.layout === 'lista';
      let hit = 0;
      box.forEach((a, i) => box.slice(i + 1).forEach(b => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) hit++; }));
      return { n: box.length, out: box.filter(b => b.left < 0 || b.right > innerWidth || (!list && (b.top < 0 || b.bottom > innerHeight))).length, hit, wide: d.scrollWidth > d.clientWidth, small: box.filter(b => b.height < 43.5).length };
    });
    assert.deepEqual(r, { n: 19, out: 0, hit: 0, wide: false, small: 0 });
    await p.context().close();
  });
}

test('teclado no menu radial: setas, Home, End, Esc e foco de volta', async () => {
  const p = await site.open();
  await p.focus('#ilhaArthx'); await p.keyboard.press('Enter');
  const on = () => p.evaluate(() => document.activeElement.textContent.trim());
  await p.waitForFunction(() => document.activeElement.textContent === 'Início');
  await p.keyboard.press('ArrowRight'); assert.equal(await on(), 'Sobre mim');
  await p.keyboard.press('End'); assert.equal(await on(), 'Voltar ao topo');
  await p.keyboard.press('ArrowDown'); assert.equal(await on(), 'Início');
  for (let i = 0; i < 24; i++) { await p.keyboard.press('Tab'); assert.ok(await p.evaluate(() => !document.activeElement || document.activeElement === document.body || !!document.activeElement.closest('.radial')), 'o foco não escapa'); }
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('.radial').open);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ilhaArthx');
  await p.context().close();
});

test('parar em uma opção veste o Arthx; fechar volta ao que era', async () => {
  const p = await site.open();
  await p.click('#ilhaArthx'); await p.waitForTimeout(1300);
  await p.hover('.radial__item[data-id=talentix]');
  await p.waitForFunction(() => site.engine.state.context === 'talentix' && site.engine.state.priority === 'manual');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => site.engine.state.context === 'inicio');
  await p.context().close();
});

describe('destinos do menu radial', { concurrency: 4 }, () => { for (const from of [0, 1, 2, 3]) {
  test(`cada opção do menu radial leva ao lugar certo (parte ${from + 1} de 4)`, async () => {
    const p = await site.open();
    const all = await p.evaluate(() => site.radial.options.map(o => ({ id: o.id, kind: o.kind, hash: o.hash, page: o.page, url: o.url })));
    assert.equal(all.length, 19);
    for (const d of all.filter((_, i) => i % 4 === from)) {
      if (d.kind === 'link' || d.kind === 'mail') {
        const a = await p.evaluate(id => { const n = document.querySelector(`.radial__item[data-id="${id}"]`); return [n.href, n.target]; }, d.id);
        assert.deepEqual(a, [d.url, d.kind === 'link' ? '_blank' : ''], d.id);
        if (d.kind === 'mail') continue;
        const popup = p.context().waitForEvent('page');
        await p.click('#ilhaArthx'); await p.waitForTimeout(900);
        await p.click(`.radial__item[data-id="${d.id}"]`);
        await (await popup).close();
        await p.waitForFunction(() => !document.querySelector('.radial').open);
        continue;
      }
      await p.evaluate(() => scrollTo({ top: 2600, behavior: 'instant' })); await settled(p);
      await p.click('#ilhaArthx'); await p.waitForTimeout(900);
      await p.click(`.radial__item[data-id="${d.id}"]`);
      if (d.kind === 'page') { await p.waitForURL(`**/${d.page}`); await p.goBack(); await p.waitForFunction(() => document.documentElement.dataset.ready === '1'); await p.evaluate(async () => { window.site = (await import(document.querySelector('script[type=module]').src)).portfolio; }); continue; }
      await p.waitForFunction(() => !document.querySelector('.radial').open);
      await settled(p);
      const r = await p.evaluate(h => ({ y: scrollY, top: h ? document.getElementById(h).getBoundingClientRect().top : 0, margin: h ? parseFloat(getComputedStyle(document.getElementById(h)).scrollMarginTop) : 0, end: innerHeight + scrollY >= document.documentElement.scrollHeight - 4, open: document.querySelector('.radial').open, focus: document.activeElement.tagName }), d.hash === 'inicio' ? null : d.hash);
      assert.equal(r.open, false, d.id);
      assert.match(r.focus, /^H[123]$/, `${d.id}: foco no título`);
      if (d.kind === 'top' || d.hash === 'inicio') assert.equal(r.y, 0, d.id); else assert.ok(r.end || Math.abs(r.top - r.margin) < 6, `${d.id}: parou a ${r.top - r.margin}px do lugar`);
    }
    assert.deepEqual(p.problems, []);
    await p.context().close();
  });
} });
