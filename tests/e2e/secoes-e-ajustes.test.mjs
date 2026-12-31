import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, PHONE, lab, settled, unfold } from './apoio.mjs';
import { CERTIFICATES, LINKEDIN_LIST, SCHOOL_NAMES, certificate } from '../../js/data/certificados.js';
import { TECHS, coursesWith, projectsWith } from '../../js/data/tecnologias.js';
import { KINDS, LANGS, pickProjects } from '../../js/ui/projects.js';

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
  'index.html': [['.paths__ball', 'backgroundColor', '--accent'], ['.fold > summary::after', 'borderBottomColor', '--accent-text'], ['.tech__one input:checked + .tech__face', 'backgroundColor', '--accent-soft'], ['.tech__one input:checked + .tech__face .ic', 'color', '--accent-text'], ['.school--now .school__state', 'color', '--accent-text'], ['.cert__go', 'color', '--accent-text'], ['.talk__main .btn--main::before', 'backgroundColor', '--accent'], ['.island__where', 'color', '--accent-text']],
  'projetos.html': [['#filtro .choice input:checked + span', 'backgroundColor', '--accent'], ['.island__links [aria-current]', 'backgroundColor', '--accent-soft']],
  'experiencias.html': [['.line__stop.is-now .line__dot', 'backgroundColor', '--accent']],
};
test('as quatro cores: valem nas três páginas, sobrevivem a recarregar e pintam o que é interativo', async () => {
  const p = await site.open(), seen = new Set();
  const paint = async (color, url) => {
    await p.waitForTimeout(350);                                 // as cores mudam com uma transição curta
    const r = await p.evaluate(list => {
      const probe = document.body.appendChild(document.createElement('i')), real = v => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
      const look = q => { const [node, part] = q.split('::'); return getComputedStyle(document.querySelector(node), part && `::${part}`); };
      const wrong = list.filter(([q, prop, v]) => look(q)[prop] !== real(v)).map(([q, prop]) => `${q} ${prop}`), accent = real('--accent');
      probe.remove();
      return { wrong, accent, name: document.documentElement.dataset.accent };
    }, PAINTED[url]);
    assert.deepEqual([r.name, r.wrong], [color, []], `${color} em ${url}`);
    return r.accent;
  };
  for (const color of ['coral', 'amarelo', 'branco', 'vermelho']) {
    await p.goto(`${site.base}index.html`); await p.waitForFunction(() => document.documentElement.dataset.ready === '1');
    await p.click('#ilhaMenu'); await p.click(`.swatches input[name=cor][value=${color}]`); await p.keyboard.press('Escape');
    seen.add(await paint(color, 'index.html'));
    await p.reload(); await p.waitForFunction(() => document.documentElement.dataset.ready === '1');
    await paint(color, 'index.html');
    for (const url of ['projetos.html', 'experiencias.html']) { await p.goto(site.base + url); await p.waitForFunction(() => document.documentElement.dataset.ready === '1'); await paint(color, url); }
    await p.click('#ilhaMenu');
    assert.equal(await p.isChecked(`.swatches input[name=cor][value=${color}]`), true, `${color}: marcada no painel de outra página`);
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
  // O contato é a última parte: com ela inteira na tela, a página pode acabar antes de encostar no topo.
  await p.waitForFunction(() => { const n = document.getElementById('contato'), top = n.getBoundingClientRect().top - parseFloat(getComputedStyle(n).scrollMarginTop); return Math.abs(top) < 4 || (top > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4); });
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

test('escolher uma tecnologia mostra onde ela aparece, em qualquer uma das 18', async () => {
  const p = await site.open(), names = await p.$$eval('.tech__one b', n => n.map(x => x.textContent));
  assert.deepEqual(names, TECHS.map(t => t.name));
  assert.equal(await p.locator('.tech__one input[type=radio]').count(), 18, 'escolha única: botões de opção de verdade');
  for (const t of TECHS) {
    const one = p.locator(`.tech__one:has(input[value="${t.id}"])`);
    await one.click();
    assert.ok(await one.locator('.ic').evaluate(n => n.getBoundingClientRect().width >= 22 && n.querySelector('use').getBBox().width > 0), `${t.name}: logotipo desenhado`);
    const r = await p.evaluate(() => ({ on: [...document.querySelectorAll('.tech__one input:checked')].map(i => i.value), title: document.querySelector('#provas h3').textContent, items: document.querySelectorAll('#provas .tech__part li').length, gap: document.querySelector('#provas .tech__gap')?.textContent ?? '', text: document.querySelector('#provas').innerText }));
    assert.deepEqual([r.on, r.title], [[t.id], t.name]);
    assert.ok(r.items > 0 || r.gap.length > 20, `${t.name}: sem prova e sem explicação`);
    if (!projectsWith(t).length) assert.ok(r.gap.length > 20, `${t.name}: sem projeto, diz o próximo passo`);
    const hours = coursesWith(t).reduce((n, c) => n + c.hours, 0);
    if (hours) assert.match(r.text, new RegExp(`som[a|e]\\w* ${hours} h|${hours} h`), `${t.name}: a conta dos cursos confere`);
  }
  await p.locator('.tech__one:has(input[value=python])').click(); await p.click('#provas button:has-text("ChurrasPlan")');
  await p.waitForFunction(() => document.querySelector('.show').open);
  assert.deepEqual(p.problems, []);
  await p.context().close();
});

test('todos os certificados abrem, com o LinkedIn livre desde o começo e o nome certo no botão', async () => {
  const p = await site.open();
  const n = await p.locator('[data-certificate]').count(), labels = [];
  assert.equal(n, 14);
  await p.click('#certTodos');
  for (let i = 0; i < n; i++) {
    const b = p.locator('[data-certificate]').nth(i), one = certificate(await b.getAttribute('data-certificate'));
    await b.click();
    // Decisão: o link não espera mais a imagem. Quem só quer conferir no LinkedIn não depende dela.
    assert.equal(await p.getAttribute('.cert-modal__foot a', 'aria-disabled'), null);
    assert.equal(await p.getAttribute('.cert-modal__foot a', 'href'), one.linkedin ?? LINKEDIN_LIST);
    labels.push((await p.textContent('.cert-modal__foot a')).trim());
    await p.waitForFunction(() => document.querySelector('#certificado').dataset.state === 'ok');
    assert.ok(await p.evaluate(() => { const i = document.querySelector('.cert-modal__img img'); return i.naturalWidth > 300 && i.getBoundingClientRect().width > 200 && document.querySelectorAll('.cert__open.is-open').length === 1; }), 'imagem inteira e linha marcada');
    assert.equal(await p.getAttribute('.cert-modal__img', 'href'), await b.getAttribute('href'));
    const text = await p.evaluate(() => document.querySelector('#certificado').innerText);
    for (const part of [one.name, ...(one.hours ? [`${one.hours} h`] : [])]) assert.ok(text.includes(part), `${one.name}: falta ${part}`);
    assert.ok(text.includes(one.by) || text.includes(SCHOOL_NAMES[one.by]), `${one.name}: falta a instituição`);
    assert.ok(await p.evaluate(() => { const r = document.querySelector('#certificado').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'cabe na tela');
    await p.keyboard.press('Escape');
  }
  assert.equal(labels.filter(l => l === 'Ver a credencial no LinkedIn').length, CERTIFICATES.filter(c => c.linkedin).length);
  assert.equal(labels.filter(l => l === 'Ver a lista no LinkedIn').length, CERTIFICATES.filter(c => !c.linkedin).length);
  assert.deepEqual(p.problems, []);
  await p.context().close();
});

test('certificado que não carrega avisa, deixa o LinkedIn livre e tenta de novo', async () => {
  const p = await site.open();
  await p.route('**/certificados/**', r => r.abort());
  await p.click('.cert__open >> nth=2');
  await p.waitForSelector('.cert-modal__fail', { state: 'visible' });
  assert.match(await p.textContent('.cert-modal__fail'), /A imagem não carregou/);
  assert.match(await p.getAttribute('.cert-modal__foot a', 'href'), /^https:\/\/www\.linkedin\.com\//);
  await p.unroute('**/certificados/**');
  await p.click('.cert-modal__fail button');
  await p.waitForSelector('.cert-modal__img', { state: 'visible' });
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('.cert__open.is-open') && document.activeElement.matches('.cert__open'));   // a linha apaga e recebe o foco de volta
  await p.context().close();
});

test('certificado que demora diz que está carregando, em voz alta, e desiste depois do prazo', async () => {
  const p = await site.open();
  await p.clock.install();
  await p.route('**/certificados/**', () => {});                    // a resposta nunca vem
  await p.click('.cert__open >> nth=1');
  assert.equal(await p.getAttribute('#certificado', 'data-state'), 'wait');
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('#certificado [role=status], #certificado [aria-live]')].some(n => /carregando/i.test(n.textContent))), 'a espera é anunciada');
  await p.clock.runFor(12_500);
  assert.equal(await p.getAttribute('#certificado', 'data-state'), 'fail');
  assert.ok(await p.isVisible('.cert-modal__fail button:has-text("Tentar de novo")'));
  await p.context().close();
});

test('busca, filtros e ordem dos projetos: a conta, a cápsula e o Arthx acompanham', async () => {
  const p = await site.open('projetos.html');
  const read = () => p.evaluate(() => { const on = [...document.querySelectorAll('.tile:not([hidden])')]; return { ids: on.map(t => t.id), status: document.querySelector('#filtroStatus').textContent, where: document.querySelector('#ilhaOnde').textContent, seen: document.querySelector('.stage').getClientRects().length > 0 }; });
  await unfold(p, '#filtroMais');
  let tried = 0;
  const [byLang, byKind] = [0, 1].map(i => p.locator('#filtro fieldset').nth(i));
  for (const lang of ['', ...LANGS.map(l => l.id)]) for (const kind of ['', ...KINDS.map(k => k.id)]) {
    await byLang.locator(`label:has(input[value="${lang}"])`).click(); await byKind.locator(`label:has(input[value="${kind}"])`).click();
    const want = pickProjects({ lang, kind }).map(x => x.id), r = await read();
    assert.deepEqual([...r.ids].sort(), [...want].sort(), `${lang || 'todas'} e ${kind || 'todos'}`);
    if (want.length) assert.ok(r.seen && r.status.startsWith(`${want.length} `), JSON.stringify(r));
    else assert.ok(await p.isVisible('#vazio'), 'sem resultado, a página diz e oferece limpar');
    tried++;
  }
  assert.ok(tried >= 30, `só ${tried} combinações`);
  await p.click('#filtro button:has-text("Limpar filtros")');
  assert.equal((await read()).ids.length, 9);
  await p.fill('#filtro input[type=search]', 'churrasco');
  await p.waitForFunction(() => document.querySelectorAll('.tile:not([hidden])').length === 1);
  assert.deepEqual((await read()).ids, ['churrasplan']);
  await p.context().close();
});

test('filtrar relê onde a pessoa está: nada de cápsula presa num cartão escondido', async () => {
  const p = await site.open('projetos.html');
  await p.evaluate(() => document.getElementById('biblioteca').scrollIntoView({ behavior: 'instant', block: 'center' }));
  await p.waitForFunction(() => /Biblioteca/.test(document.querySelector('#ilhaOnde').textContent) && site.arthx.host === 'biblioteca');
  await unfold(p, '#filtroMais');
  await p.locator('#filtro fieldset').nth(1).locator('label:has-text("Em equipe")').click();
  await p.waitForFunction(() => { const tile = [...document.querySelectorAll('.tile:not([hidden])')].map(t => t.querySelector('h2').textContent); return tile.length > 0 && !/Biblioteca/.test(document.querySelector('#ilhaOnde').textContent) && site.engine.state.context !== 'biblioteca' && !site.arthx.flight && site.arthx.stage.getClientRects().length > 0; });
  await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const id = site.nav.section, el = document.getElementById(id) ?? document.querySelector(`[data-host="${id}"]`); return { id, seen: el.getClientRects().length > 0 }; });
  assert.ok(r.seen, `no fim da página, a última parte visível, não uma escondida: ${r.id}`);
  await p.context().close();
});

test('o Arthx e os acessórios não cobrem botões nem títulos', async () => {
  // Com os acessórios, ele ocupa até 1,42 corpo de altura e 2,14 de largura. Os pés ficam a 77,5% do poleiro.
  const pages = await Promise.all(['projetos.html', 'experiencias.html', 'index.html'].map((url) => site.open(url)));
  for (const width of [390, 844, 1024, 1292, 1440, 2560]) for (const p of pages) {
    await p.setViewportSize({ width, height: 800 }); await p.waitForTimeout(120);
    const covered = await p.evaluate(() => {
      const out = [], text = (n) => { const g = document.createRange(), up = parseFloat(getComputedStyle(n).fontSize) * 0.19; g.selectNodeContents(n); return [...g.getClientRects()].map((b) => ({ left: b.left, right: b.right, bottom: b.bottom, width: b.width, top: b.top + up })); };   // do topo da caixa ao topo da maiúscula
      for (const perch of document.querySelectorAll('main .perch:not(.perch--hero, .perch--photo)')) {
        const r = perch.getBoundingClientRect(), ball = r.width * 0.486, mid = r.left + r.width / 2, foot = r.top + r.height * 0.775;
        const it = { left: mid - ball * 1.07, right: mid + ball * 1.07, top: foot - ball * 1.42, bottom: foot - 3 };   // três pixels: ele pisa no título
        const over = (b) => b.width && b.left < it.right && b.right > it.left && b.top < it.bottom && b.bottom > it.top;
        for (const n of document.querySelectorAll('main :is(h1, h2, h3, a, button, summary, select, input)')) {
          if (n.closest('.stage') || !n.checkVisibility()) continue;
          const boxes = n.matches('h1, h2, h3') ? text(n) : [n.getBoundingClientRect()];
          if (boxes.some(over)) out.push(`${perch.className}: ${(n.textContent.trim() || n.id).slice(0, 40)}, ${boxes.filter(over).map((b) => Math.round(Math.min(b.bottom - it.top, it.bottom - b.top)))}px`);
        }
      }
      return out;
    });
    assert.deepEqual(covered, [], `${p.url().split('/').pop()}, ${width}`);
  }
  await Promise.all(pages.map(p => p.context().close()));
});

test('o formulário confere os campos e só prepara o e-mail', async () => {
  const p = await site.open();
  await unfold(p, '#porEmail');
  await p.click('#formContato [type=submit]');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'fNome');
  assert.match(await p.innerText('#fStatus'), /^Faltam dois ajustes\./);
  await p.fill('#fEmail', 'ana'); await p.click('#formContato [type=submit]');
  assert.match(await p.innerText('#fStatus'), /^Faltam três ajustes\./, 'conta os campos de verdade');
  await p.fill('#fEmail', '');
  await p.fill('#fNome', 'Ana <b>Souza</b>'); await p.fill('#fMensagem', 'Oi, Arthur! Tenho uma vaga de estágio.');
  await p.click('#formContato [type=submit]');
  const href = await p.getAttribute('#emailPronto', 'href');
  assert.match(decodeURIComponent(href), /^mailto:arthurhpb7@gmail\.com\?subject=Contato pelo portfólio: Ana <b>Souza<\/b>/);
  await p.context().close();
});

test('copiar avisa quem usa e quem ouve a página', async () => {
  const p = await site.open('index.html', { ...DESKTOP, permissions: ['clipboard-read', 'clipboard-write'] });
  const button = '#contato [data-copy=email]';
  await unfold(p, '#porEmail');
  await p.click(button);
  await p.waitForFunction(() => /copiado/i.test(document.querySelector('#aviso').textContent));
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'arthurhpb7@gmail.com');
  assert.equal(await p.getAttribute('#aviso', 'role'), 'status');
  assert.ok(await p.evaluate(q => { const b = document.querySelector(q); return b.classList.contains('is-ok') && /copiado/i.test(b.textContent); }, button), 'confirma no próprio botão');
  // Copiar de novo volta a avisar quem ouve a página: o texto sai e entra outra vez.
  await p.evaluate(() => { window.said = []; new MutationObserver(() => window.said.push(document.querySelector('#aviso').textContent)).observe(document.querySelector('#aviso'), { childList: true, characterData: true, subtree: true }); });
  await p.click(button);
  await p.waitForFunction(() => window.said.some(t => t === '') && /copiado/i.test(window.said.at(-1)));
  await p.context().close();
});

test('sem JavaScript, o conteúdo e a navegação continuam', async () => {
  for (const device of [DESKTOP, PHONE]) {
    const p = await site.open('index.html', { ...device, js: false });
    assert.ok(await p.isVisible('.island a:has-text("Projetos")'));
    assert.equal(await p.getAttribute('.cert__open >> nth=0', 'href'), 'assets/img/certificados/programador-web.webp', 'o certificado abre como imagem');
    for (const t of ['Human3D', 'Talentix', 'Desenvolvedor freelance', 'Programador Web']) assert.ok(await p.locator(`main :text("${t}"):visible`).count(), t);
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
