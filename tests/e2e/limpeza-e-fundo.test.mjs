// Menos coisa à vista, mesma capacidade; e o fundo preto ou branco escolhido pela pessoa.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, PHONE, lab, settled } from './apoio.mjs';
import { PROJECTS } from '../../js/data/projetos.js';

let site;
before(async () => { site = await lab(); });
after(() => site.close());

const NOTEBOOK = { viewport: { width: 1366, height: 768 } };
const saved = (values) => `localStorage.setItem('arthx-ajustes', ${JSON.stringify(JSON.stringify(values))})`;
const seen = (page, q) => page.evaluate((s) => { const n = document.querySelector(s); return !!n && n.checkVisibility({ visibilityProperty: true }) && n.getBoundingClientRect().height > 0; }, q);

test('a primeira tela tem dois caminhos, a disponibilidade uma vez só e um sinal de que há mais', async () => {
  const page = await site.open('index.html', NOTEBOOK);
  assert.equal(await page.locator('.hero .btn').count(), 0, 'só os dois caminhos parecem botão');
  assert.equal(await page.locator('.paths__one').count(), 2);
  const now = await page.evaluate(() => ({ word: parseFloat(getComputedStyle(document.querySelector('.hero__name')).fontSize), proof: document.querySelector('.proof').getBoundingClientRect().top, foot: document.querySelector('.hero__foot').getBoundingClientRect().bottom, high: innerHeight, text: document.querySelector('.hero').textContent }));
  assert.ok(now.word <= 90, `o nome mede ${now.word}px`);
  assert.ok(now.proof < now.high - 24, 'os números já aparecem no pé da primeira tela');
  assert.ok(now.foot < now.high);
  assert.equal(now.text.match(/estágio/g).length, 1);
  await page.context().close();
});

test('o que já existe são três números, cada um com o seu destino', async () => {
  const page = await site.open('index.html');
  assert.deepEqual(await page.$$eval('.proof a', (all) => all.map((a) => [a.textContent.replace(/\s+/g, ' ').trim(), a.dataset.go])), [['3 sistemas no ar', 'projetos'], ['9 projetos', 'todos-projetos'], ['926 horas de certificado', 'certificados']]);
  await page.context().close();
});

test('o resumo nasce recolhido, abre pelo teclado e já vem aberto para quem recruta', async () => {
  const page = await site.open('index.html');
  assert.equal(await page.locator('#resumo').evaluate((n) => n.open), false);
  await page.focus('#resumo > summary');
  await page.keyboard.press('Enter');
  assert.ok(await seen(page, '[data-copy="resumo"]'));
  assert.ok(await seen(page, '#ler30'));
  await page.keyboard.press('Enter');
  await page.click('[data-choose="recrutador"]');
  assert.equal(await page.locator('#resumo').evaluate((n) => n.open), true);
  await page.context().close();
  const direct = await site.open('index.html#resumo');
  assert.equal(await direct.locator('#resumo').evaluate((n) => n.open), true, 'um link para o resumo mostra o resumo');
  await direct.context().close();
});

test('cada projeto mostra o essencial e guarda o estudo de caso', async () => {
  const page = await site.open('index.html');
  for (const id of ['human3d', 'churrasplan', 'enemtri', 'talentix']) {
    await page.evaluate((i) => window.site.cases.show(i), id);
    const card = page.locator(`.card[data-project="${id}"]`), fold = card.locator('details');
    assert.equal(await fold.evaluate((n) => n.open), false);
    assert.equal(await card.locator('.btn--main:not(.demo *)').count(), 1, `${id}: uma ação principal`);
    assert.equal(await card.locator('.view__switch').count(), 0);
    assert.equal((await card.locator('.card__about').textContent()).match(/[.!?](\s|$)/g).length, 1, `${id}: uma frase`);
    await fold.locator('summary').focus();
    await page.keyboard.press('Enter');
    const text = await fold.innerText();
    const one = PROJECTS.find((p) => p.id === id);
    for (const part of [one.problem, one.solution, one.role, one.learned, one.next]) assert.ok(text.includes(part), `${id}: ${part}`);
    assert.ok(await fold.locator('img').evaluate((n) => n.checkVisibility()), 'a tela do sistema fica no detalhe');
  }
  await page.context().close();
});

test('compartilhar fica no menu, no rodapé e no fim da apresentação, e não em cada título', async () => {
  const page = await site.open('index.html');
  assert.equal(await page.locator('main .linkto, main [data-share]').count(), 0);
  assert.ok(await seen(page, '.foot [data-share="site"]'));
  await page.evaluate(() => window.site.show.open('human3d'));
  await page.waitForSelector('#apresentacao[open]');
  for (let i = 0; i < 3; i++) await page.evaluate(() => window.site.show.turn(1));
  await page.click('.show__chapter [data-share]');
  await page.waitForSelector('#compartilhar[open]');
  assert.match(await page.textContent('#compartilhar h2'), /Human3D/);
  await page.context().close();
});

test('IA no meu fluxo fica só com o fluxo, e nada aponta para o que saiu', async () => {
  const page = await site.open('index.html');
  assert.deepEqual(await page.$$eval('#ia > *', (all) => all.map((n) => n.className || n.id)), ['sec__head', 'flow is-live']);
  const text = await page.innerText('#ia');
  for (const gone of ['Anatomia de um prompt', 'Auditoria com evidência', 'Fato, hipótese', 'O que eu não negocio', 'Onde isso aparece']) assert.ok(!text.includes(gone), gone);
  for (const a of ['O que eu faço', 'O que a IA faz', 'A trava', 'Próxima etapa']) assert.ok(text.includes(a), a);
  const dead = await page.evaluate(async () => {
    const { commands } = await import(new URL('js/ui/palette.js', location.href)), { DESTINATIONS } = await import(new URL('js/data/destinos.js', location.href));
    return [...DESTINATIONS.filter((d) => d.kind === 'section' && !document.getElementById(d.hash)).map((d) => d.id), ...commands().filter((c) => /prompt|auditoria/i.test(c.label)).map((c) => c.id), ...[...document.querySelectorAll('a[href^="#"]')].filter((a) => a.hash.length > 1 && !document.getElementById(a.hash.slice(1))).map((a) => a.hash)];
  });
  assert.deepEqual(dead, []);
  await page.context().close();
  const old = await site.open('index.html#prompt');
  assert.equal(new URL(old.url()).hash, '#ia', 'um endereço antigo cai na parte que ficou');
  await old.context().close();
});

test('os filtros nascem recolhidos e continuam funcionando', async () => {
  const page = await site.open('index.html');
  for (const [box, field] of [['#tecFiltro', '#tecFiltro input[type="search"], #tecFiltro input[type="text"]'], ['#certFiltro', '#certFiltro select']]) {
    assert.equal(await seen(page, field), false, `${box} recolhido`);
    await page.focus(`${box} > summary`);
    await page.keyboard.press('Enter');
    assert.equal(await seen(page, field), true, `${box} abre pelo teclado`);
  }
  await page.context().close();
  const all = await site.open('projetos.html');
  assert.equal(await seen(all, '#filtroOrdem'), false);
  await all.click('#filtroMais > summary');
  await all.click('#filtro label:has-text("Python")');
  await all.click('#filtroMais > summary');
  assert.match(await all.innerText('#filtroStatus'), /com Python/, 'o filtro ativo continua à vista');
  assert.ok(await seen(all, '#filtro .tools__end .btn'));
  await all.context().close();
});

test('certificados: seis de início, e todos em um clique', async () => {
  const page = await site.open('index.html');
  const shown = () => page.$$eval('.cert', (all) => all.filter((n) => n.checkVisibility()).length);
  assert.equal(await shown(), 6);
  const more = page.locator('#certTodos');
  assert.equal(await more.innerText(), 'Ver todos os 14');
  assert.equal(await more.getAttribute('aria-expanded'), 'false');
  await more.focus();
  await page.keyboard.press('Enter');
  assert.equal(await shown(), 14);
  assert.equal(await more.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Enter');
  assert.equal(await shown(), 6);
  await page.evaluate(() => window.site.certs.filter.set({ query: 'bradesco' }));
  assert.ok(await shown() > 0, 'a busca olha todos, não só os seis');
  await page.context().close();
});

test('contato: um caminho em destaque, e-mail e assistente recolhidos', async () => {
  const page = await site.open('index.html');
  assert.equal(await page.locator('#contato .btn--main').evaluateAll((all) => all.filter((n) => n.checkVisibility()).length), 1);
  assert.equal(await seen(page, '#formContato'), false);
  await page.click('#porEmail > summary');
  assert.equal(await seen(page, '#formContato'), true);
  assert.equal(await seen(page, '#perguntaCampo'), false);
  await page.evaluate(() => window.site.nav.go('duvidas'));
  await settled(page);
  assert.equal(await seen(page, '#perguntaCampo'), true, 'ir às dúvidas abre o painel');
  assert.ok(await page.locator('.ask__chip').count() <= 4);
  await page.context().close();
});

test('a página de projetos mostra o primeiro projeto inteiro na primeira tela do notebook', async () => {
  const page = await site.open('projetos.html', NOTEBOOK);
  const { bottom, high } = await page.evaluate(() => ({ bottom: document.querySelector('.tile').getBoundingClientRect().bottom, high: innerHeight }));
  assert.ok(bottom <= high, `termina em ${bottom} de ${high}`);
  await page.context().close();
});

test('fora da abertura, da IA e do contato, o Arthx só fala quando alguém mexe', async () => {
  const page = await site.open('index.html');
  for (const id of ['sobre', 'human3d', 'tecnologias', 'formacao', 'experiencia', 'briefing']) {
    await page.evaluate((i) => window.site.nav.go(i), id);
    await settled(page);
    assert.equal(await page.locator('.say.is-on').count(), 0, id);
  }
  await page.evaluate(() => window.site.nav.go('ia'));
  await page.waitForSelector('.say.is-on');
  await page.context().close();
});

test('fundo branco: escolhido no painel, guardado e aplicado antes da primeira pintura em toda página', async () => {
  const page = await site.open('index.html');
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor), 'rgb(0, 0, 0)', 'o preto continua sendo o padrão');
  await page.click('#ilhaMenu');
  await page.waitForFunction(() => !document.querySelector('.is-morphing'));
  assert.deepEqual(await page.$$eval('.panel__set fieldset', (all) => all.map((f) => [f.querySelector('legend').textContent, f.querySelectorAll('input').length])), [['Fundo', 2], ['Cor de destaque', 4]]);
  await page.focus('input[name="fundo"]:checked');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor), 'rgb(255, 255, 255)');
  assert.deepEqual(await page.evaluate(() => [document.querySelector('meta[name="theme-color"]').content, document.querySelector('meta[name="color-scheme"]').content]), ['#ffffff', 'light']);
  for (const file of ['projetos.html', 'experiencias.html', 'curriculo.html', '404.html', 'index.html']) {
    // Sem nenhum módulo: o que pinta a página é só o que já veio no topo do HTML.
    await page.route('**/js/**', (r) => r.abort());
    await page.goto(site.base + file, { waitUntil: 'commit' });
    await page.waitForSelector('main', { state: 'attached' });
    assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.fundo, document.querySelector('meta[name="theme-color"]').content]), ['branco', '#ffffff'], file);
    await page.waitForFunction(() => getComputedStyle(document.documentElement).backgroundColor === 'rgb(255, 255, 255)');
    await page.unroute('**/js/**');
  }
  await page.context().close();
});

test('o fundo muda pela busca e não mexe no resto que a pessoa já tinha escolhido', async () => {
  const page = await site.open('index.html', { ...DESKTOP, init: saved({ accent: 'amarelo', motion: 'calmo', volume: 0.3 }) });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.fundo ?? 'preto'), 'preto');
  await page.keyboard.press('Control+k');
  await page.keyboard.type('fundo branco');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.documentElement.dataset.fundo === 'branco');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('arthx-ajustes'))), { accent: 'amarelo', background: 'branco', motion: 'calmo', volume: 0.3 });
  await page.context().close();
});

test('desligar as animações, ou trocar no meio de uma, não deixa nada pela metade', async () => {
  const page = await site.open('index.html');
  const half = (box) => page.evaluate((q) => [...document.querySelectorAll(`${q}, ${q} *`)].filter((n) => n.textContent.trim() && !n.closest('.stage') && (Number(getComputedStyle(n).opacity) < 1 && n.style.opacity || (n.style.transform && !/^(none|)$/.test(getComputedStyle(n).transform) && getComputedStyle(n).transform !== 'matrix(1, 0, 0, 1, 0, 0)'))).map((n) => `${n.className}: ${n.style.cssText}`), box);
  await page.evaluate(() => { window.site.show.open('human3d'); window.site.show.step(1); window.site.motion.setCalm(true); });
  assert.deepEqual(await half('#apresentacao'), []);
  await page.keyboard.press('Escape');
  await page.evaluate(() => { window.site.motion.setCalm(false); document.querySelector('.flow__stop:nth-of-type(3)')?.click(); document.querySelectorAll('.flow__stop')[4].click(); window.site.motion.setCalm(true); });
  assert.deepEqual(await half('#ia'), []);
  await page.evaluate(() => { window.site.motion.setCalm(false); document.querySelector('[data-choose="projeto"]').click(); });
  await page.waitForTimeout(900);
  assert.deepEqual(await half('.hero__side'), []);
  await page.context().close();
});

test('só com Tab, o foco nunca fica atrás da cápsula nem do cartão seguinte', async () => {
  const walk = async (options) => {
    const page = await site.open('index.html', options), hidden = [];
    await page.waitForFunction(() => document.querySelectorAll('.demo').length === 4); await page.waitForTimeout(400);
    for (let i = 0; i < 160; i += 1) {
      await page.keyboard.press('Tab'); await page.waitForTimeout(70);
      const at = await page.evaluate(() => {
        const e = document.activeElement; if (!e || e === document.body || !e.closest('main')) return { out: !!e?.closest?.('footer') };
        const n = e.matches('input[type=radio], input[type=checkbox]') ? e.closest('label') ?? e.parentElement : e, r = n.getBoundingClientRect();
        const top = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), Math.min(innerHeight - 2, Math.max(1, r.top + Math.min(r.height / 2, 24))));
        return { ok: !!top && (n.contains(top) || top.contains(n)), name: `${n.textContent.trim().slice(0, 40)} (${Math.round(r.top)})` };
      });
      if (at.out) break;
      if (at.ok === false) hidden.push(at.name);
    }
    await page.context().close(); return hidden;
  };
  assert.deepEqual(await Promise.all([walk({ viewport: { width: 1366, height: 768 } }), walk(PHONE)]), [[], []]);
});

test('no painel, nenhum nome de botão passa da borda dele', async () => {
  for (const options of [{ viewport: { width: 1366, height: 768 } }, { viewport: { width: 1920, height: 1080 } }, { viewport: { width: 768, height: 1024 } }, PHONE, { ...PHONE, viewport: { width: 320, height: 568 } }]) {
    const page = await site.open('index.html', options); await page.click('#ilhaMenu'); await page.waitForFunction(() => !document.querySelector('.is-morphing')); await page.waitForTimeout(600);
    const out = await page.evaluate(() => [...document.querySelectorAll('#ilhaPainel :is(button, a, label)')].filter((n) => n.checkVisibility()).filter((n) => { const text = document.createRange(), box = n.getBoundingClientRect(); text.selectNodeContents(n); return [...text.getClientRects()].some((r) => r.width > 1 && (r.right > box.right + 0.5 || r.left < box.left - 0.5)); }).map((n) => n.textContent.trim()));
    assert.deepEqual(out, [], `${options.viewport.width} px`);
    await page.context().close();
  }
});

test('o currículo sai igual no papel com os dois fundos', async () => {
  const looks = [];
  for (const background of ['preto', 'branco']) {
    const page = await site.open('curriculo.html', { ...DESKTOP, plain: true, init: saved({ background, accent: 'coral' }) });
    await page.emulateMedia({ media: 'print' });
    looks.push(await page.evaluate(() => ['body', 'h1', '.sheet__role', '.sheet a', '.sheet > section'].map((q) => { const s = getComputedStyle(document.querySelector(q)); return [s.color, s.backgroundColor, s.borderTopColor].join(' '); })));
    await page.context().close();
  }
  assert.deepEqual(looks[1], looks[0]);
  assert.match(looks[0][0], /^rgb\(0, 0, 0\) rgb\(255, 255, 255\)/);
});

test('no celular, os dois fundos cabem sem rolagem lateral e nada fica menor que 13 px', async () => {
  for (const background of ['preto', 'branco']) for (const file of ['index.html', 'projetos.html', 'experiencias.html']) {
    const page = await site.open(file, { ...PHONE, init: saved({ background }) });
    const now = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('main *')].filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.data.trim()) && n.checkVisibility() && !n.closest('.sr, .demo') && parseFloat(getComputedStyle(n).fontSize) < 13).map((n) => n.className) }));
    assert.deepEqual(now, { wide: 0, small: [] }, `${file}, ${background}`);
    await page.context().close();
  }
});
