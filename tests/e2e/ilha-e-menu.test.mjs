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

test('a ilha diz onde a pessoa está sem trocar os atalhos', async () => {
  const p = await site.open();
  for (const [id, text] of [['churrasplan', 'ChurrasPlan, no ar'], ['tecnologias', 'Tecnologias'], ['contato', 'Canais de contato']]) {
    await p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
    await p.waitForFunction(t => document.querySelector('#ilhaOnde').textContent === t, text);
  }
  assert.deepEqual(await p.$$eval('.island__links:not([hidden]) a', n => n.map(a => a.textContent.trim())), ['Projetos', 'Sobre mim', 'GitHub']);
  await p.context().close();
});

test('o mini Arthx fica feliz com o mouse e pisca', async () => {
  const p = await site.open();
  await p.hover('#ilhaArthx');
  await p.waitForFunction(() => document.querySelector('.mini').dataset.mood === 'feliz');
  await p.waitForFunction(() => document.querySelector('.mini').dataset.mood === 'pisca');
  await p.context().close();
});

test('em celular estreito nada sai da cápsula, qualquer que seja a parte da página', async () => {
  for (const width of [320, 344, 360, 390]) {
    const p = await site.open('index.html', { ...PHONE, viewport: { width, height: 640 } });
    for (const id of ['certificados', 'talentix', 'briefing']) {
      await p.evaluate((id) => site.nav.go(id), id); await settled(p); await p.waitForFunction(() => document.querySelector('.island').dataset.state === 'contexto'); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const box = (q) => document.querySelector(q).getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(document.querySelector('.island__name')); return { inside: Math.round(box('.island__bar').right - box('#ilhaArthx').right), free: Math.round(box('#ilhaBusca').left - g.getBoundingClientRect().right), where: document.querySelector('#ilhaOnde').textContent }; });
      assert.ok(r.inside >= 5 && r.free >= 0, `${width}px: ${JSON.stringify(r)}`);
    }
    await p.click('#ilhaMenu'); await p.waitForTimeout(700);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.island__panel :is(label, button, a)')].filter((n) => n.checkVisibility()).flatMap((n) => {
      const g = document.createRange(), b = n.getBoundingClientRect(); g.selectNodeContents([...n.childNodes].findLast((c) => c.textContent.trim()));
      const rects = [...g.getClientRects()], track = n.matches('.toggle') ? n.querySelector('i').getBoundingClientRect() : null;
      return rects.some((q) => q.left < b.left + 1 || q.right > b.right - 1) || (track && (track.width < 46 || rects[0].left < track.right + 5)) ? [n.textContent.trim()] : [];
    })), [], `${width}px: o nome passa da borda do botão no painel, ou encosta na chave`);
    await p.context().close();
  }
});

// Decisão: são 21 destinos, os 19 de antes e as duas seções novas (IA no meu fluxo e Montar briefing).
// O anel precisa de uns 1000px de largura para nenhum rótulo encostar na borda: tablet em pé usa o painel.
const OPTIONS = 21;
for (const [w, h] of [[320, 568], [390, 664], [390, 844], [430, 932], [844, 390], [768, 1024], [1024, 768], [1280, 537], [1280, 560], [1348, 591], [1280, 800], [1292, 673], [1366, 633], [1366, 768], [1440, 900], [1920, 1080]]) {
  test(`o menu radial cabe em ${w}x${h}`, async () => {
    const p = await site.open('index.html', { viewport: { width: w, height: h }, hasTouch: w < 1000, isMobile: w < 1000 });
    await p.click('#ilhaArthx'); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const d = document.querySelector('.radial'), items = [...document.querySelectorAll('.radial__item')], list = d.dataset.layout === 'painel';
      const parts = items.flatMap((n, i) => ['.radial__disc', '.radial__label'].map(q => ({ i, q, r: n.querySelector(q).getBoundingClientRect() })));
      const name = p => items[p.i].textContent, over = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const hit = parts.flatMap((a, k) => parts.slice(k + 1).filter(b => over(a.r, b.r)).map(b => `${name(a)} e ${name(b)}`));
      const out = parts.filter(({ r }) => r.left < 0 || r.right > innerWidth || (!list && (r.top < 0 || r.bottom > innerHeight))).map(name);
      // No anel, uma folga de 8px até a borda da janela, e os quatro principais maiores que os outros.
      const edge = list ? [] : parts.filter(({ r }) => r.left < 8 || r.right > innerWidth - 8 || r.top < 8 || r.bottom > innerHeight - 8).map(name);
      const area = n => { const b = n.getBoundingClientRect(); return b.width * b.height; }, mains = [...document.querySelectorAll('.radial__mains .radial__item')], rest = items.filter(n => !mains.includes(n));
      const close = document.querySelector('.radial__close').getBoundingClientRect(), icons = items.filter(n => n.querySelector('.radial__disc use')).length;
      return { layout: d.dataset.layout, n: items.length, icons, out, hit, close: parts.filter(p => over(p.r, close)).map(name), wide: d.scrollWidth > d.clientWidth, small: items.filter(n => { const b = n.getBoundingClientRect(); const min = innerHeight < 640 && !list ? 37.5 : 43.5; return b.height < min || b.width < min; /* anel encolhido: igual ao zoom de 90% */ }).map(n => n.textContent), edge, mains: mains.map(n => n.dataset.id), bigger: list || Math.min(...mains.map(area)) > 1.4 * Math.max(...rest.map(n => { const b = n.querySelector('.radial__disc').getBoundingClientRect(); return b.width * b.height; })) };
    });
    assert.deepEqual(r, { layout: w >= 1000 && h >= 550 ? 'anel' : 'painel', n: OPTIONS, icons: OPTIONS, out: [], hit: [], close: [], wide: false, small: [], edge: [], mains: ['sobre', 'projetos', 'human3d', 'contato'], bigger: true });
    await p.context().close();
  });
}

for (const [w, h] of [[1024, 768], [1280, 560], [1348, 591], [1280, 640], [1292, 673], [1366, 633], [1366, 768], [1440, 900], [1920, 1080]]) {
  test(`no centro do mapa, a dica e a fala não encostam em nada em ${w}x${h}`, async () => {
    const p = await site.open('index.html', { viewport: { width: w, height: h } });
    // Lê o texto do centro, linha por linha, e o que há em volta. Na fala conta o balão inteiro.
    const touching = () => p.evaluate(() => {
      const d = document.querySelector('.radial'), say = d.querySelector('.radial__say'), box = (n) => { const q = n.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; };
      const letters = (t) => { const m = t.getScreenCTM(); return Array.from({ length: t.getNumberOfChars() }, (_, i) => { const e = t.getExtentOfChar(i), c = [[e.x, e.y], [e.x + e.width, e.y], [e.x, e.y + e.height], [e.x + e.width, e.y + e.height]], x = c.map(([x, y]) => m.a * x + m.c * y + m.e), y = c.map(([x, y]) => m.b * x + m.d * y + m.f); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }); };
      const disc = (n) => { const [x, y, X, Y] = box(n), R = (X - x) / 2; return Array.from({ length: 12 }, (_, i) => { const a = -R + (i * R) / 6, b = a + R / 6, half = Math.sqrt(R * R - Math.min(a * a, b * b, a * b < 0 ? 0 : Infinity)); return [x + R - half, y + R + a, x + R + half, y + R + b]; }); };   // o disco é redondo: em fatias
      const lines = say.classList.contains('is-voice') ? [box(say)] : [...say.children].flatMap((n) => { const g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()].map((q) => [q.left, q.top, q.right, q.bottom]); });
      const around = [['.radial__curve', letters], ['.radial__disc', disc], ['.radial__label', (n) => [box(n)]], ['.radial__acts', (n) => [box(n)]]].flatMap(([q, read]) => [...d.querySelectorAll(q)].filter((n) => getComputedStyle(n).visibility === 'visible').map((n) => [n.textContent.trim() || n.closest('[data-id]')?.dataset.id || q, read(n)]));
      const hit = (a, b) => Math.min(a[2], b[2]) > Math.max(a[0], b[0]) && Math.min(a[3], b[3]) > Math.max(a[1], b[1]);
      const acts = box(d.querySelector('.radial__acts')), top = letters(d.querySelector('.radial__curve')).filter((q) => hit(q, acts)).length;
      return { said: say.innerText.replace(/\s+/g, ' ').trim(), on: around.filter(([, list]) => list.some((q) => lines.some((l) => hit(l, q)))).map(([name]) => name), top };
    });
    await p.focus('#ilhaArthx'); await p.keyboard.press('Enter'); await p.waitForTimeout(1300);
    const seen = [];
    for (let i = 0; i < OPTIONS; i++) { seen.push(await touching()); await p.keyboard.press('ArrowRight'); }
    for (let i = 0; i < 12; i++) { await p.click('.radial__poke'); seen.push(await touching()); }
    assert.equal(new Set(seen.map((x) => x.said)).size >= OPTIONS + 8, true, 'leu as dicas e as falas');
    assert.deepEqual(seen.filter((x) => x.on.length || x.top).map((x) => `${x.said} × ${x.on.join(', ')}${x.top ? ' e o botão de vestir' : ''}`), []);
    await p.context().close();
  });
}

test('teclado no menu radial: setas, Home, End, Esc e foco de volta', async () => {
  const p = await site.open();
  await p.focus('#ilhaArthx'); await p.keyboard.press('Enter');
  const on = () => p.evaluate(() => document.activeElement.textContent.trim());
  // Decisão: os quatro principais vêm primeiro também no teclado.
  await p.waitForFunction(() => document.activeElement.textContent.trim() === 'Sobre mim');
  await p.keyboard.press('ArrowRight'); assert.equal(await on(), 'Projetos');
  await p.keyboard.press('End'); assert.equal(await on(), 'Dúvidas');
  await p.keyboard.press('ArrowDown'); assert.equal(await on(), 'Sobre mim');
  await p.keyboard.press('ArrowLeft'); assert.equal(await on(), 'Dúvidas');
  await p.keyboard.press('Home'); assert.equal(await on(), 'Sobre mim');
  for (let i = 0; i < 24; i++) { await p.keyboard.press('Tab'); assert.ok(await p.evaluate(() => !document.activeElement || document.activeElement === document.body || !!document.activeElement.closest('.radial')), 'o foco não escapa'); }
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('.radial').open);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ilhaArthx');
  await p.context().close();
});

test('Esc repetido fecha o mapa na hora, e ele volta inteiro na próxima vez', async () => {
  const p = await site.open();
  const parts = () => p.evaluate(() => [...document.querySelectorAll('.radial__orbit, .radial__track, .radial__curve, .radial__item, .radial__label, .radial__say, .radial__acts')].filter((n) => getComputedStyle(n).opacity !== '1').map((n) => n.getAttribute('class')));
  await p.click('#ilhaArthx'); await p.waitForTimeout(1300);
  assert.deepEqual(await parts(), [], 'na primeira vez aparece tudo');
  // O navegador entrega o primeiro Esc ao site, que fecha com animação. No segundo, ele mesmo fecha a janela, no meio dela.
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('.radial').open);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ilhaArthx');
  await p.waitForTimeout(500);
  await p.click('#ilhaArthx'); await p.waitForTimeout(1300);
  assert.deepEqual(await parts(), [], 'na segunda vez também');
  // Quem já escolheu um destino chega nele, mesmo que aperte Esc logo depois.
  await p.click('.radial__item[data-id=contato]'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  await p.waitForFunction(() => location.hash === '#contato' && !document.querySelector('.radial').open);
  // Trocar pela busca com o mapa ainda se abrindo não deixa um arco pela metade.
  await settled(p);
  await p.click('#ilhaArthx'); await p.waitForTimeout(260); await p.keyboard.press('Control+k');
  await p.waitForFunction(() => document.querySelector('.seek')?.open && !document.querySelector('.radial').open);
  await p.waitForTimeout(100);
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.radial__arc')].map((n) => n.style.strokeDashoffset).filter(Boolean)), [], 'arcos inteiros');
  assert.deepEqual(p.problems, []);
  await p.context().close();
});

test('parar em uma opção veste o Arthx; fechar volta ao que era', async () => {
  const p = await site.open();
  await p.click('#ilhaArthx'); await p.waitForTimeout(1300);
  assert.equal(await p.getAttribute('.radial__item[data-id=inicio]', 'aria-current'), 'location', 'o menu mostra onde a pessoa está');
  await p.hover('.radial__item[data-id=talentix]');
  const look = await p.evaluate(() => { const on = [...document.querySelectorAll('.radial__item.is-aimed')], probe = document.body.appendChild(document.createElement('i')); probe.style.color = 'var(--accent)'; const want = getComputedStyle(probe).color; probe.remove(); return new Promise(r => setTimeout(() => r({ ids: on.map(n => n.dataset.id), painted: getComputedStyle(on[0].querySelector('.radial__disc')).backgroundColor === want, say: document.querySelector('.radial__say').textContent, near: [...document.querySelectorAll('.radial__group.is-near')].map(n => n.dataset.area) }), 300)); });
  assert.deepEqual(look, { ids: ['talentix'], painted: true, say: 'TalentixProjeto acadêmico, em equipe', near: ['projetos'] });
  await p.waitForFunction(() => site.engine.state.context === 'talentix' && site.engine.state.priority === 'manual');
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => site.engine.state.context === 'inicio');
  await p.context().close();
});

describe('destinos do menu radial', { concurrency: 4 }, () => { for (const from of [0, 1, 2, 3]) {
  test(`cada opção do menu radial leva ao lugar certo (parte ${from + 1} de 4)`, async () => {
    const p = await site.open();
    const all = await p.evaluate(() => site.radial.options.map(o => ({ id: o.id, kind: o.kind, hash: o.hash, page: o.page, url: o.url })));
    assert.equal(all.length, OPTIONS);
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
      assert.match(r.focus, /^(H[123]|SUMMARY)$/, `${d.id}: foco no título, ou no nome da parte que se abriu`);
      if (d.kind === 'top' || d.hash === 'inicio') assert.equal(r.y, 0, d.id); else assert.ok(r.end || Math.abs(r.top - r.margin) < 6, `${d.id}: parou a ${r.top - r.margin}px do lugar`);
    }
    assert.deepEqual(p.problems, []);
    await p.context().close();
  });
} });
