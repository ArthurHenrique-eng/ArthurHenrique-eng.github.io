import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, PHONE, lab } from './apoio.mjs';

let site;
before(async () => { site = await lab(); });
after(() => site.close());

test('o som começa desligado, só liga com um clique e obedece ao volume', async () => {
  const p = await site.open();
  await p.click('#ilhaArthx'); await p.waitForTimeout(900); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  assert.deepEqual(await p.evaluate(() => [site.audio.enabled, site.audio.ctx ?? null]), [false, null]);
  await p.click('#ilhaMenu'); await p.click('#ajusteSom');
  await p.waitForFunction(() => site.audio.enabled && site.audio.ctx.state === 'running');
  assert.equal(await p.getAttribute('#ajusteSom', 'aria-pressed'), 'true');
  await p.fill('#ajusteVolume', '20');
  assert.equal(await p.evaluate(() => site.audio.volume), 0.2);
  await p.click('#ajusteSom'); assert.equal(await p.evaluate(() => site.audio.enabled), false);
  await p.reload(); await p.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await p.click('#ilhaMenu');
  assert.equal(await p.getAttribute('#ajusteSom', 'aria-pressed'), 'false');
  assert.equal(await p.inputValue('#ajusteVolume'), '20');
  await p.context().close();
});

/** Onde a cor de destaque precisa aparecer, com a propriedade e o papel da cor. */
const PAINTED = {
  'index.html': [['.hero .btn--main', 'backgroundColor', '--accent'], ['.card__kind', 'color', '--accent-text'], ['.tech__word[aria-pressed=true] .tech__mark', 'backgroundColor', '--accent'], ['.tech__word[aria-pressed=true]', 'backgroundColor', '--accent-soft'], ['.tech__word[aria-pressed=true] .tech__logo', 'color', '--accent-text'], ['.school--now .school__state', 'color', '--accent-text'], ['.cert__icon', 'color', '--accent-text'], ['.cert__go', 'color', '--accent-text'], ['.form .btn--main', 'backgroundColor', '--accent']],
  'projetos.html': [['.filter [aria-pressed=true]', 'backgroundColor', '--accent'], ['.tile .card__kind', 'color', '--accent-text'], ['.island__links [aria-current]', 'backgroundColor', '--accent-soft']],
  'experiencias.html': [['.job .btn--main', 'backgroundColor', '--accent']],
};
test('as quatro cores: valem nas três páginas, sobrevivem a recarregar e pintam o que é interativo', async () => {
  const p = await site.open(), seen = new Set();
  const paint = async (color, url) => {
    await p.waitForTimeout(350);                                 // as cores mudam com uma transição curta
    const r = await p.evaluate(list => {
      const probe = document.body.appendChild(document.createElement('i')), real = v => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
      const wrong = list.filter(([q, prop, v]) => getComputedStyle(document.querySelector(q))[prop] !== real(v)).map(([q, prop]) => `${q} ${prop}`), accent = real('--accent');
      probe.remove();
      return { wrong, accent, name: document.documentElement.dataset.accent };
    }, PAINTED[url]);
    assert.deepEqual([r.name, r.wrong], [color, []], `${color} em ${url}`);
    return r.accent;
  };
  for (const color of ['coral', 'amarelo', 'branco', 'vermelho']) {
    await p.goto(`${site.base}index.html`); await p.waitForFunction(() => document.documentElement.dataset.ready === '1');
    await p.click('#ilhaMenu'); await p.click(`.swatches input[value=${color}]`); await p.keyboard.press('Escape');
    seen.add(await paint(color, 'index.html'));
    await p.reload(); await p.waitForFunction(() => document.documentElement.dataset.ready === '1');
    await paint(color, 'index.html');
    for (const url of ['projetos.html', 'experiencias.html']) { await p.goto(site.base + url); await p.waitForFunction(() => document.documentElement.dataset.ready === '1'); await paint(color, url); }
    await p.click('#ilhaMenu');
    assert.equal(await p.isChecked(`.swatches input[value=${color}]`), true, `${color}: marcada no painel de outra página`);
  }
  assert.equal(seen.size, 4, 'quatro cores diferentes');
  assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--voice').trim()), '#ffc83d');
  await p.context().close();
});

test('movimento reduzido: nada anima sozinho e tudo continua funcionando', async () => {
  const p = await site.open('index.html', { ...DESKTOP, reducedMotion: 'reduce', first: true });
  // No modo calmo toda transição dura 0,01 ms; a de um quadro qualquer ainda pode aparecer na lista.
  const long = () => p.evaluate(() => document.getAnimations().filter(a => a.effect.getComputedTiming().duration > 1).length);
  assert.deepEqual([...await p.evaluate(() => [site.motion.calm, site.engine.spontaneous]), await long()], [true, false, 0]);
  await p.click('#ilhaArthx'); await p.click('.radial__item[data-id=contato]');
  await p.waitForFunction(() => Math.abs(document.getElementById('contato').getBoundingClientRect().top - parseFloat(getComputedStyle(document.getElementById('contato')).scrollMarginTop)) < 4);
  await p.evaluate(() => document.getElementById('churrasplan').scrollIntoView());
  await p.click('[data-present=churrasplan]');
  assert.equal(await p.textContent('#showNome'), 'ChurrasPlan');
  await p.context().close();
});

test('o botão Animações liga e desliga o movimento', async () => {
  const p = await site.open();
  await p.click('#ilhaMenu'); await p.click('#ajusteMovimento');
  assert.equal(await p.evaluate(() => site.motion.calm && !site.engine.spontaneous && document.documentElement.dataset.motion), 'calmo');
  await p.click('#ajusteMovimento');
  assert.equal(await p.evaluate(() => !site.motion.calm && site.engine.spontaneous), true);
  await p.context().close();
});

test('o ajuste de movimento chega aos figurinos já carregados', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true });
  const wardrobe = () => p.evaluate(() => { const a = site.arthx.actor.arthx; return [a.reducedMotion, a.actions.idle.timeScale]; });
  assert.deepEqual(await wardrobe(), [false, 1]);
  await p.click('#ilhaMenu'); await p.click('#ajusteMovimento');
  assert.deepEqual(await wardrobe(), [true, 0.35]);
  await p.click('#ajusteMovimento');
  assert.deepEqual(await wardrobe(), [false, 1]);
  await p.context().close();
});

test('escolher uma tecnologia mostra os projetos e cursos dela', async () => {
  const p = await site.open();
  assert.equal((await p.textContent('.tech .needs-js')).trim(), 'Selecione uma tecnologia para ver os projetos e cursos relacionados.');
  assert.deepEqual(await p.$$eval('.tech__name', n => n.map(x => x.textContent)), ['Python', 'JavaScript', 'SQL', 'PHP', 'HTML', 'CSS', 'Java', 'Node.js']);
  for (const w of await p.$$('.tech__word')) {
    await w.click();
    assert.ok(await w.$eval('.tech__logo', n => n.getBoundingClientRect().width >= 30 && n.querySelector('use').getBBox().width > 0), 'logotipo desenhado');
    assert.deepEqual([await w.getAttribute('aria-pressed'), await p.locator('.tech__word[aria-pressed=true]').count()], ['true', 1]);
    const name = (await w.$eval('.tech__name', n => n.textContent)).trim(), title = await p.textContent('#provas h3');
    assert.ok(title.startsWith(`${name}: `) && /\d/.test(title), title);
    assert.ok(await p.$$eval('#provas li', n => n.length) > 0, name);
  }
  await p.click('.tech__word[data-lang=python]'); await p.click('#provas button:has-text("ChurrasPlan")');
  await p.waitForFunction(() => document.querySelector('.show').open);
  await p.context().close();
});

test('todos os certificados abrem, e o LinkedIn só depois da imagem', async () => {
  const p = await site.open();
  const n = await p.locator('[data-certificate]').count();
  assert.equal(n, 14);
  for (let i = 0; i < n; i++) {
    const b = p.locator('[data-certificate]').nth(i);
    await b.click();
    await p.waitForFunction(() => document.querySelector('.cert-modal__foot a').getAttribute('aria-disabled') === 'false');
    assert.match(await p.getAttribute('.cert-modal__foot a', 'href'), /^https:\/\/www\.linkedin\.com\//);
    assert.ok(await p.evaluate(() => { const i = document.querySelector('.cert-modal__img img'); return i.naturalWidth > 300 && i.getBoundingClientRect().width > 200 && document.querySelectorAll('.cert__open.is-open').length === 1; }), 'imagem inteira e linha marcada');
    assert.equal(await p.getAttribute('.cert-modal__img', 'href'), await b.getAttribute('href'));
    assert.ok(await p.evaluate(() => { const r = document.querySelector('#certificado').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'cabe na tela');
    await p.keyboard.press('Escape');
  }
  assert.deepEqual(p.problems, []);
  await p.context().close();
});

test('certificado que não carrega avisa, mantém o LinkedIn fechado e tenta de novo', async () => {
  const p = await site.open();
  const link = () => p.evaluate(() => { const a = document.querySelector('.cert-modal__foot a'); return [a.getAttribute('aria-disabled'), a.hasAttribute('href')]; });
  await p.route('**/certificados/**', r => r.abort());
  await p.click('.cert__open >> nth=2');
  await p.waitForSelector('.cert-modal__fail', { state: 'visible' });
  assert.match(await p.textContent('.cert-modal__fail'), /Não foi possível carregar/);
  assert.deepEqual(await link(), ['true', false]);
  await p.unroute('**/certificados/**');
  await p.click('.cert-modal__fail button');
  await p.waitForSelector('.cert-modal__img', { state: 'visible' });
  assert.deepEqual(await link(), ['false', true]);
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('.cert__open.is-open') && document.activeElement.matches('.cert__open'));   // a linha apaga e recebe o foco de volta
  await p.context().close();
});

test('o filtro de projetos conta certo e não esconde o Arthx', async () => {
  const p = await site.open('projetos.html');
  for (const b of await p.$$('[data-filter]')) {
    await b.click();
    const r = await p.evaluate(() => { const lang = document.querySelector('[data-filter][aria-pressed=true]').dataset.filter, on = [...document.querySelectorAll('.tile:not([hidden])')]; return { n: on.length, right: on.every(t => !lang || t.dataset.langs.split(' ').includes(lang)), status: document.querySelector('#filtroStatus').textContent, seen: document.querySelector('.stage').getClientRects().length > 0 }; });
    assert.ok(r.n > 0 && r.right && r.seen && r.status.includes(`${r.n} projeto`), JSON.stringify(r));
  }
  await p.context().close();
});

test('o Arthx e os acessórios não cobrem botões nem títulos', async () => {
  // Com os acessórios, ele ocupa até 1,42 corpo de altura e 2,14 de largura.
  const [lista, inicio] = await Promise.all([site.open('projetos.html'), site.open()]);
  for (const width of [390, 844, 1024, 1292, 1440, 2560]) {
    await Promise.all([lista, inicio].map(p => p.setViewportSize({ width, height: 800 })));
    const covered = await lista.evaluate(() => {
      const perch = document.querySelector('.perch--page').getBoundingClientRect(), ball = perch.width * 0.486;
      const left = perch.right - ball * 2.14, top = document.querySelector('.seat').getBoundingClientRect().top - ball * 1.42;
      const filter = [...document.querySelectorAll('.filter button')].filter(b => { const r = b.getBoundingClientRect(); return r.right > left && r.bottom > top; });
      const tiles = [...document.querySelectorAll('.tile')], last = tiles.map(t => t.querySelector('.acts').getBoundingClientRect().bottom);
      const rows = tiles.filter(t => {
        const y = t.getBoundingClientRect().top, d = t.querySelector('.perch--tile').getBoundingClientRect().width * 0.486;
        return last.some(b => b < y && b > y - d * 1.42);
      });
      return [...filter, ...rows.map(t => t.querySelector('h2'))].map(n => n.textContent);
    });
    assert.deepEqual(covered, [], `projetos, ${width}`);
    const gap = await inicio.evaluate(() => {
      const p = document.querySelector('.perch--talk').getBoundingClientRect();
      return p.top + p.height * 0.775 - p.width * 0.486 - document.querySelector('#t-cont').getBoundingClientRect().bottom;
    });
    assert.ok(gap > 0, `contato, ${width}: ${gap.toFixed(0)}`);
  }
  await Promise.all([lista, inicio].map(p => p.context().close()));
});

test('o formulário confere os campos e só prepara o e-mail', async () => {
  const p = await site.open();
  await p.click('#formContato [type=submit]');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'fNome');
  await p.fill('#fNome', 'Ana <b>Souza</b>'); await p.fill('#fMensagem', 'Oi, Arthur! Tenho uma vaga de estágio.');
  await p.click('#formContato [type=submit]');
  const href = await p.getAttribute('#emailPronto', 'href');
  assert.match(decodeURIComponent(href), /^mailto:arthurhpb7@gmail\.com\?subject=Contato pelo portfólio: Ana <b>Souza<\/b>/);
  await p.context().close();
});

test('copiar avisa quem usa e quem ouve a página', async () => {
  const p = await site.open('index.html', { ...DESKTOP, permissions: ['clipboard-read', 'clipboard-write'] });
  await p.click('[data-copy]');
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'arthurhpb7@gmail.com');
  assert.match(await p.textContent('#aviso'), /copiado/);
  assert.equal(await p.getAttribute('#aviso', 'role'), 'status');
  await p.context().close();
});

test('sem JavaScript, o conteúdo e a navegação continuam', async () => {
  for (const device of [DESKTOP, PHONE]) {
    const p = await site.open('index.html', { ...device, js: false });
    assert.ok(await p.isVisible('.island a:has-text("Projetos")'));
    assert.equal(await p.getAttribute('.cert__open >> nth=0', 'href'), 'assets/img/certificados/programador-web.webp', 'o certificado abre como imagem');
    for (const t of ['Human3D', 'Talentix', 'Desenvolvedor freelance', 'Programador Web']) assert.ok(await p.locator(`main :text("${t}")`).first().isVisible(), t);
    assert.equal(await p.isVisible('#formContato'), false);
    await p.context().close();
  }
});

test('endereços antigos do site continuam valendo', async () => {
  const p = await site.open('index.html#cursos');
  assert.equal(new URL(p.url()).hash, '#certificados');
  await p.goto(`${site.base}index.html?x=1#p-lumora`); await p.waitForURL('**/projetos.html#lumora');
  await p.context().close();
});

test('trocar de página faz a transição, sem erro no console', async () => {
  const p = await site.open();
  await p.addInitScript(() => addEventListener('pagereveal', e => { window.moved = Boolean(e.viewTransition); }));
  for (const page of ['projetos.html', 'experiencias.html', 'index.html']) {
    const errors = []; const note = e => errors.push(e.message); p.on('pageerror', note);
    await p.evaluate(u => { location.href = u; }, page);
    await p.waitForURL(`**/${page}`); await p.waitForFunction(() => document.documentElement.dataset.ready === '1');
    assert.equal(await p.evaluate(() => window.moved), true, page);
    assert.deepEqual(errors, [], page); p.off('pageerror', note);
  }
  await p.context().close();
});

test('nenhuma página rola para o lado', async () => {
  for (const url of ['index.html', 'projetos.html', 'experiencias.html']) {
    const p = await site.open(url);
    for (const w of [320, 360, 390, 430, 600, 768, 900, 1024, 1366, 1920, 2560, 3440]) {
      await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(80);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), false, `${url} em ${w}px`);
    }
    await p.context().close();
  }
});
