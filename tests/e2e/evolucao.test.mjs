// As novidades de 30/12/2026, usadas como o visitante usa: caminhos, demonstrações, provador, fluxo com IA,
// assistente, resumo, currículo, briefing, busca, filtros e compartilhar.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DESKTOP, PHONE, lab, settled, unfold } from './apoio.mjs';
import { PATHS } from '../../js/data/caminhos.js';
import { CERTIFICATES, TOTAL } from '../../js/data/certificados.js';
import { FLOW } from '../../js/data/ia.js';
import { OUTFITS, RARE } from '../../js/data/figurinos.js';
import { LIVE, OPEN, PROJECTS } from '../../js/data/projetos.js';
import { pitchText, vcard } from '../../js/data/resumo.js';
import { CONTEXTS } from '../../js/arthx/personality-engine.js';
import { ACCENT, NAME, PATH, PATH_OFF, SECTIONS, lineFor } from '../../js/data/falas.js';
import { estimate } from '../../js/demos/churrasco.js';
import { ranking } from '../../js/demos/talentix.js';

let site;
before(async () => { site = await lab(); });
after(() => site.close());

const jump = (p, id) => p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
const copied = async (p) => { await p.context().grantPermissions(['clipboard-read', 'clipboard-write']); return () => p.evaluate(() => navigator.clipboard.readText()); };
const PLAIN = ['curriculo.html', '404.html'];                    // páginas sem o Arthx
const messageOf = (href) => new URL(href).searchParams.get('text') ?? new URLSearchParams(href.split('?')[1]).get('body');

test('os dois caminhos da abertura mudam as chamadas e a mensagem, e não escondem nada', async () => {
  const p = await site.open(), parts = () => p.locator('main section[id]:visible').count(), before = await parts();
  const calls = () => p.locator('#chamadas a:visible').allTextContents().then(l => l.map(t => t.trim()));
  assert.deepEqual(await calls(), ['Ver projetos', 'Falar comigo']);
  for (const id of ['recrutador', 'projeto']) {
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.click(`[data-choose=${id}]`); await settled(p);
    assert.deepEqual([await p.evaluate(() => document.documentElement.dataset.path), await p.evaluate(() => site.visit.path)], [id, id]);
    assert.deepEqual(await calls(), PATHS[id].acts.map(a => a.label));
    assert.equal(await parts(), before, 'nenhuma parte some');
  }
  assert.equal(await p.evaluate(() => site.visit.intent), 'freelance', 'quem quer um projeto já escreve sobre projeto');
  // A escolha vale nas outras páginas desta visita.
  await p.goto(`${site.base}projetos.html`); await p.waitForFunction(() => document.documentElement.dataset.ready === '1');
  assert.equal(await p.evaluate(() => document.documentElement.dataset.path), 'projeto');
  await p.context().close();
});

test('os números que sobem são só desenho: quem ouve a página recebe sempre o valor certo', async () => {
  const p = await site.open('index.html', { viewport: { width: 844, height: 390 } });   // janela baixa: a faixa fica abaixo da primeira tela, e só ali ela conta
  const seen = await p.evaluate(() => new Promise(done => {
    const nodes = [...document.querySelectorAll('[data-count]')], read = new Set(), shown = new Set(), end = performance.now() + 2600;
    scrollTo({ top: document.querySelector('.proof').getBoundingClientRect().top + scrollY - 300, behavior: 'instant' });
    requestAnimationFrame(function look() {
      for (const n of nodes) {
        const copy = n.cloneNode(true), drawn = copy.querySelector('[aria-hidden]');
        if (drawn) { shown.add(drawn.textContent); drawn.remove(); }
        if (copy.textContent !== n.dataset.count) read.add(`${copy.textContent} em vez de ${n.dataset.count}`);
      }
      performance.now() < end ? requestAnimationFrame(look) : done({ wrong: [...read], drawn: shown.size, left: document.querySelectorAll('[data-count] [aria-hidden]').length });
    });
  }));
  assert.deepEqual(seen.wrong, []); assert.ok(seen.drawn > 5, `a contagem aparece (${seen.drawn} valores)`); assert.equal(seen.left, 0, 'e some quando termina');
  await p.context().close();
});

test('a faixa de prova diz os números dos dados, e cada fato leva à sua prova', async () => {
  const p = await site.open(), text = (await p.locator('.proof').innerText()).replace(/\s+/g, ' ');
  for (const part of [`${LIVE.length} sistemas no ar`, `${PROJECTS.length} projetos`, `${TOTAL.hours} horas`]) assert.ok(text.includes(part), `${part} em "${text}"`);
  for (const [name, title] of [['sistemas no ar', 'Projetos'], ['horas de certificado', 'Certificados']]) {
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.locator('.proof a', { hasText: name }).click(); await settled(p); await p.waitForTimeout(250);
    assert.match(await p.evaluate(() => document.activeElement.textContent), new RegExp(title));
  }
  await p.context().close();
});

// ------------------------------------------------------- demonstrações
test('Human3D: a ficha começa preenchida, acompanha a parte escolhida e isola', async () => {
  const p = await site.open(); await jump(p, 'human3d'); await settled(p);
  const box = p.locator('#human3d + .card .bones'), sheet = () => box.locator('.bones__sheet').innerText();
  const first = await sheet(); assert.ok(first.trim().length > 40, 'nunca vazia');
  const seen = new Set();
  for (const label of await box.locator('.bones__pick').all()) { await label.click(); seen.add(await sheet()); }
  assert.equal(seen.size, await box.locator('.bones__pick').count(), 'uma ficha para cada parte');
  await box.locator('.bones__acts button').first().click();
  assert.equal(await box.evaluate(n => n.hasAttribute('data-alone')), true);
  // A captura do sistema continua a um clique.
  const card = p.locator('#human3d + .card');
  assert.equal(await card.locator('.view__screen img').isVisible(), false);
  await card.locator('.card__more > summary').click(); assert.ok(await card.locator('.view__screen img').isVisible());
  assert.ok(await box.isVisible(), 'a demonstração continua no lugar');
  await p.context().close();
});

test('abrir o estudo de caso não tira do lugar o que a pessoa tocou, e a captura aparece inteira', async () => {
  for (const [width, height] of [[1366, 768], [390, 844]]) {
    const p = await site.open('index.html', { viewport: { width, height }, hasTouch: width < 900, isMobile: width < 900 });
    for (const id of ['human3d', 'churrasplan', 'enemtri', 'talentix']) {
      await jump(p, id); await settled(p);
      const name = p.locator(`#${id} + .card .card__more > summary`); await p.evaluate((id) => site.cases.show(id), id); await name.scrollIntoViewIfNeeded(); await settled(p);
      const at = () => name.evaluate((n) => Math.round(n.getBoundingClientRect().top));
      for (const turn of ['abrir', 'fechar']) {
        const before = await at(); await name.evaluate((n) => n.click()); await p.waitForTimeout(350); const after = await at();
        assert.ok(Math.abs(after - before) <= 2, `${width}, ${id}, ${turn}: saiu do lugar, de ${before} para ${after}`);
        if (turn === 'abrir') {
          const cut = await p.evaluate(async (id) => { const i = document.querySelector(`#${id} + .card .view__screen img`), r = i.getBoundingClientRect(); return (r.width / r.height) / (i.getAttribute('width') / i.getAttribute('height')); }, id);
          assert.ok(cut >= 0.99, `${width}, ${id}: a captura perde ${Math.round((1 - cut) * 100)}% da largura`);
        }
      }
    }
    await p.context().close();
  }
});

test('a captura baixada é a do tamanho da tela de quem vê, e a escondida espera', async () => {
  // No celular a captura é recortada em um quadrado: ela é desenhada mais larga do que a caixa, e a conta tem de saber disso.
  const screen = (width, height, deviceScaleFactor) => ({ viewport: { width, height }, deviceScaleFactor });
  for (const [name, options, file] of [['monitor comum', screen(1440, 900, 1), 1100], ['alta densidade', screen(1440, 900, 2), 1100], ['celular simples', screen(360, 740, 2), 1100], ['celular de tela fina', screen(390, 844, 3), 1760], ['tablet', screen(768, 1024, 2), 1100]]) {
    const p = await site.open('projetos.html', options), img = p.locator('#enemtri .screen > img');
    await img.scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('#enemtri .screen > img').currentSrc);
    assert.match(await img.evaluate((e) => e.currentSrc), new RegExp(`enemtri-${file}\\.webp`), name);
    const { need, said } = await img.evaluate((e) => { const need = Math.max(e.offsetWidth, e.offsetHeight * 1.6), probe = document.createElement('i'); const rule = e.sizes.split(/, (?![^(]*\))/).find((s) => !s.startsWith('(') || matchMedia(s.slice(0, s.indexOf(')') + 1)).matches); probe.style.cssText = `position:absolute;width:${rule.replace(/^\([^)]*\) /, '')}`; document.body.append(probe); return { need, said: probe.offsetWidth }; });
    assert.ok(Math.abs(said / need - 1) < 0.12, `${name}: a página diz ${said} px e desenha ${Math.round(need)} px`);
    await p.context().close();
  }
  const p = await site.open('index.html'), asked = []; p.on('request', (r) => { if (/talentix-\d+\.webp/.test(r.url())) asked.push(r.url()); });
  await p.evaluate(() => site.cases.show('talentix')); await jump(p, 'talentix'); await settled(p);
  assert.equal(asked.length, 0, 'recolhida, ela não é baixada');
  await p.locator('[data-project="talentix"] .card__more > summary').click(); await p.locator('[data-project="talentix"] .view__screen img').scrollIntoViewIfNeeded();
  await p.waitForFunction(() => document.querySelector('[data-project="talentix"] .view__screen img').naturalWidth > 0);
  assert.equal(asked.length, 1, 'uma captura só'); assert.match(asked[0], /talentix-1100\.webp/);
  await p.context().close();
});

test('ChurrasPlan: a conta da página é a do sistema, com limite, cerveja e aviso', async () => {
  const p = await site.open(); await jump(p, 'churrasplan'); await settled(p);
  const box = p.locator('.grill'), kg = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const amounts = () => box.locator('.grill__list li:visible').evaluateAll(l => Object.fromEntries(l.map(n => [n.dataset.item, n.querySelector('b').textContent.replace(/\s/g, ' ').trim()])));
  const check = async (state) => { const e = estimate(state); await p.waitForFunction(t => document.querySelector('.grill [data-item=meat] b').textContent.includes(t), kg(e.meat)); await p.waitForTimeout(500); const a = await amounts(); for (const key of ['meat', 'drink', 'coal', 'ice', ...(state.beer ? ['beer'] : [])]) assert.ok(a[key].includes(kg(e[key])), `${key}: ${a[key]} e a conta dá ${kg(e[key])}`); assert.equal('beer' in a, !!state.beer); };
  await check({ adults: 12, kids: 2 });
  await box.locator('.stepper').first().locator('button').last().click(); await check({ adults: 13, kids: 2 });
  await box.locator('#churras-adults').fill('40'); await box.locator('.choice label', { hasText: 'Comem bem' }).click(); await box.locator('.grill__beer').click();
  await check({ adults: 40, kids: 2, pace: 'alto', beer: true });
  await box.locator('#churras-adults').fill('99999'); await box.locator('#churras-adults').blur();
  assert.equal(await box.locator('#churras-adults').inputValue(), '200', 'o número absurdo vira o limite');
  await p.context().close();
});

test('ENEM TRI: responder corrige na hora, explica, e a régua muda com o padrão de acertos', async () => {
  const p = await site.open(); await jump(p, 'enemtri'); await settled(p);
  const box = p.locator('.exam');
  assert.match(await box.locator('.exam__tag').innerText(), /exemplo/i, 'identificada como demonstração');
  await box.locator('.exam__option').nth(1).click();
  assert.equal(await box.locator('.exam__option[data-wrong]').count(), 1); assert.equal(await box.locator('.exam__option[data-right]').count(), 0, 'errou: explica, sem entregar a resposta');
  const why = await box.locator('.exam__why').innerText(); assert.ok(why.length > 40);
  await box.locator('.exam__option', { hasText: '64 cm' }).click();
  assert.equal(await box.locator('.exam__option[data-right]').count(), 1); assert.notEqual(await box.locator('.exam__why').innerText(), why);
  await box.locator('button', { hasText: 'Ver como a TRI estima' }).click();
  const pin = () => box.locator('.exam__pin:not(.exam__pin--ghost)').evaluate(n => parseFloat(n.style.getPropertyValue('--at')));
  const strip = box.locator('.exam__strip > button'), seen = new Set([await pin()]);
  for (const b of await strip.all()) { await b.click(); await p.waitForTimeout(40); seen.add(await pin()); }
  assert.ok(seen.size >= 4, `a régua se mexe: ${[...seen]}`);
  assert.doesNotMatch(await box.innerText(), /nota oficial de|sua nota é/i, 'nenhuma nota oficial inventada');
  await p.context().close();
});

test('Talentix: marcar habilidade muda a porcentagem e a ordem, com tudo dito fictício', async () => {
  const p = await site.open(); await jump(p, 'talentix'); await settled(p);
  const box = p.locator('.match'), rows = () => box.locator('.match__jobs > li').evaluateAll(l => l.map(n => [n.dataset.job, n.querySelector('.match__head b').textContent]));
  const want = (skills) => ranking(skills).map(j => [j.id, `${j.percent}%`]);
  assert.deepEqual(await rows(), want(['web', 'js', 'sql']));
  await box.locator('.match__skills label', { hasText: 'Python' }).click(); await box.locator('.match__skills label', { hasText: 'Git' }).click();
  assert.deepEqual(await rows(), want(['python', 'web', 'js', 'sql', 'git']));
  await box.locator('.match__head').first().click(); assert.equal(await box.locator('.match__head').first().getAttribute('aria-expanded'), 'true');
  await box.locator('.match__body:visible button').click();
  assert.match(await box.locator('.match__body:visible').innerText(), /enviad|candidat/i);
  assert.match(await box.innerText(), /fict/i);
  assert.match(await p.locator('#talentix + .card').innerText(), /equipe/i, 'o cartão diz que é de equipe');
  await p.context().close();
});

test('uma demonstração que não abre deixa a captura no lugar', async () => {
  const p = await site.open('404.html', { ...DESKTOP, js: false }), context = await p.context().browser().newContext({ ...DESKTOP }), page = await context.newPage();
  await p.context().close();
  await page.route('**/vendor/three/**', r => r.abort()); await page.route('**/js/demos/churrasco.js*', r => r.fulfill({ contentType: 'text/javascript', body: 'throw new Error("falha proposital")' }));
  await page.addInitScript(() => sessionStorage.setItem('arthx-abertura', '1'));
  await page.goto(`${site.base}index.html`); await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await jump(page, 'churrasplan'); await page.waitForTimeout(1500);
  const card = page.locator('#churrasplan + .card');
  assert.ok(await card.locator('.view__screen img').isVisible()); assert.equal(await card.locator('.view__switch:visible').count(), 0, 'sem botão para algo que não existe');
  await jump(page, 'enemtri'); await page.waitForSelector('.exam__option');
  await context.close();
});

// -------------------------------------------------- Arthx e fluxo com IA
test('provador: oito personalidades com nome e descrição; sair devolve a roupa da parte', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: true }); await jump(p, 'formacao');
  await p.waitForFunction(() => document.querySelector('.stage.is-3d') && site.wardrobe.current === 'student', null, { timeout: 45_000 }); await settled(p);
  await p.click('#ilhaMenu'); await p.click('#provadorAbrir'); await p.waitForFunction(() => document.querySelector('#provador').open);
  assert.equal(await p.locator('.dress__one').count(), 8);
  const said = new Set();
  for (const one of OUTFITS) {
    await p.locator('.dress__one', { hasText: one.name }).first().click();
    await p.waitForFunction(o => site.wardrobe.current === o, one.outfit, { timeout: 15_000 });
    said.add(await p.locator('.dress__said').innerText());
  }
  assert.equal(said.size, 8, 'cada uma com o seu texto');
  await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('#provador').open && site.wardrobe.current === 'student');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ilhaMenu');
  await p.context().close();
});

test('clicar no Arthx abre o mapa; cutucar ali dentro varia, conta e guarda surpresas', async () => {
  const p = await site.open(); await p.evaluate(() => document.querySelector('.stage__hit').click());
  await p.waitForFunction(() => document.querySelector('#radial').open); await p.waitForTimeout(900);
  const said = [];
  for (let i = 0; i < 10; i++) { await p.click('.radial__poke'); await p.waitForTimeout(120); said.push((await p.locator('.radial__say').innerText()).replace(/\s+/g, ' ')); }
  assert.ok(new Set(said).size >= 8, `reações variadas: ${said.join(' | ')}`);
  assert.equal(await p.evaluate(() => site.engine.state.outfit), RARE[10].outfit, 'na décima vem a primeira surpresa');
  assert.equal(await p.locator('#radial p.sr[role=status]').evaluate(n => n.textContent.length > 0), true, 'e quem ouve a página também sabe');
  await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  await p.context().close();
});

test('IA no meu fluxo: dez etapas por clique e por seta, cada uma com quem faz o quê e a trava', async () => {
  const p = await site.open(); await jump(p, 'ia'); await settled(p);
  const tabs = p.locator('.flow__stop'); assert.equal(await tabs.count(), FLOW.length); assert.equal(FLOW.length, 10);
  await tabs.first().focus();
  const seen = new Set();
  for (let i = 0; i < FLOW.length; i++) {
    assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-selected')), 'true');
    const text = await p.locator('.flow__stage').innerText(); seen.add(text);
    assert.equal(await p.locator('.flow__stage dt').count(), 3, 'eu, a IA e a trava');
    await p.keyboard.press('ArrowRight');
  }
  assert.equal(seen.size, 10);
  assert.match(await p.locator('#ia').innerText(), /ferramenta de desenvolvimento/);
  await p.context().close();
});

test('no contato o Arthx recebe a pessoa em cima do título, com fala, e reage ao que ela pergunta', async () => {
  for (const view of [DESKTOP, PHONE]) {
    const p = await site.open('index.html', view); await p.evaluate(() => site.nav.go('contato')); await settled(p);
    await p.waitForFunction(() => site.arthx.host === 'contato' && !site.arthx.flight && document.querySelector('.say.is-on'), null, { timeout: 15_000 });
    const at = await p.evaluate(() => {
      const box = (e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
      const hit = document.querySelector('.stage__hit');
      return { body: box(hit), title: box(document.querySelector('#contato .title')), bar: box(document.querySelector('.island__bar')), view: innerHeight, outfit: site.wardrobe.current };
    });
    assert.ok(at.body.top > at.bar.bottom - 2 && at.body.bottom < at.view, `à vista: ${JSON.stringify(at)}`);
    assert.ok(Math.abs(at.body.bottom - at.title.top) < 26, `sentado no título: ${Math.round(at.body.bottom)} e ${Math.round(at.title.top)}`);
    assert.equal(at.outfit, 'contact');
    await p.evaluate(() => { window.moves = []; const play = site.animation.play.bind(site.animation); site.animation.play = (name, ...rest) => { window.moves.push(name); return play(name, ...rest); }; });
    await unfold(p, '#duvidas'); await p.locator('.ask__chip').first().click();
    assert.ok((await p.evaluate(() => window.moves)).includes('concordar'), 'ele confirma a resposta');
    await p.context().close();
  }
});

test('assistente: responde com link para a parte certa e admite quando não sabe', async () => {
  const p = await site.open(); await unfold(p, '#duvidas'); await settled(p);
  assert.match(await p.locator('.ask__note').innerText(), /não|local/i, 'diz o que é');
  await p.fill('#perguntaCampo', 'quais projetos estão no ar?'); await p.keyboard.press('Enter');
  const last = p.locator('.ask__turn').last();
  for (const one of LIVE) assert.match(await last.innerText(), new RegExp(one.name));
  await p.fill('#perguntaCampo', 'qual a comida favorita dele?'); await p.keyboard.press('Enter');
  assert.match(await last.innerText(), /não invento/i);
  assert.match(messageOf(await last.locator('a[href*="wa.me"]').getAttribute('href')), /comida favorita/);
  await p.locator('.ask__chip').first().click(); assert.ok(await p.locator('.ask__turn').count() >= 3);
  assert.equal(await p.locator('.ask__log').getAttribute('role'), 'log');
  await p.context().close();
});

// ------------------------------------------------------- quem contrata
test('resumo de 30 segundos: um clique copia o texto inteiro e confirma no botão', async () => {
  const p = await site.open(), read = await copied(p); await unfold(p, '#resumo');
  const b = p.locator('#resumo [data-copy]').first(), name = await b.innerText(); await b.click();
  assert.equal(await read(), pitchText());
  assert.notEqual(await b.innerText(), name, 'o próprio botão confirma');
  await p.waitForFunction(() => document.querySelector('#aviso').textContent.trim().length > 0);
  await p.context().close();
});

test('currículo: abre, imprime em uma página limpa, traz os dados do site e o PDF pronto', async () => {
  const p = await site.open('curriculo.html', { ...DESKTOP, plain: true });
  const text = await p.locator('main').innerText();
  for (const part of ['Human3D', 'ChurrasPlan', 'ENEM TRI', 'SENAC', String(TOTAL.hours)]) assert.ok(text.includes(part), part);
  await p.evaluate(() => { window.print = () => { window.printed = true; }; }); await p.click('#imprimir'); assert.equal(await p.evaluate(() => window.printed), true);
  await p.emulateMedia({ media: 'print' });
  const look = await p.evaluate(() => ({ back: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.querySelector('main')).color, bar: getComputedStyle(document.querySelector('.bar')).display }));
  assert.deepEqual([look.back, look.bar], ['rgb(255, 255, 255)', 'none']); assert.notEqual(look.ink, 'rgb(255, 255, 255)');
  const pdf = await p.request.get(`${site.base}assets/curriculo-arthur-barbosa.pdf`); assert.equal(pdf.status(), 200); assert.equal((await pdf.body()).subarray(0, 5).toString(), '%PDF-');
  await p.context().close();
});

test('cartão de contato: o arquivo baixado é o mesmo dos dados', async () => {
  const p = await site.open(); await unfold(p, '#porTelefone');
  const link = p.locator('a[download][href$=".vcf"]').first(), [file] = await Promise.all([p.waitForEvent('download'), link.click()]);
  assert.equal((await readFile(await file.path(), 'utf8')).replace(/\r\n/g, '\n').trim(), vcard().replace(/\r\n/g, '\n').trim());
  await p.context().close();
});

test('o seletor de intenção troca a mensagem do WhatsApp e do e-mail', async () => {
  const p = await site.open(); await jump(p, 'contato'); await settled(p); const seen = new Set();
  for (const name of ['Estágio', 'Vaga júnior', 'Freelance']) {
    await p.locator('#intencao label', { hasText: name }).click();
    const links = await p.evaluate(() => ['whatsapp', 'email'].map(c => document.querySelector(`#contato [data-channel=${c}]`).href));
    assert.match(links[0], /^https:\/\/wa\.me\/\d+\?text=/); assert.match(links[1], /^mailto:.+subject=.+body=/);
    assert.equal(messageOf(links[0]), messageOf(links[1]), 'a mesma conversa nos dois canais'); seen.add(messageOf(links[0]));
  }
  assert.equal(seen.size, 3);
  await p.context().close();
});

test('nenhum botão de WhatsApp ou e-mail do site abre a conversa vazia', async () => {
  for (const url of ['index.html', 'projetos.html', 'experiencias.html', 'curriculo.html', '404.html']) {
    const p = await site.open(url, { ...DESKTOP, plain: PLAIN.includes(url) }), links = await p.evaluate(() => [...document.querySelectorAll('a[href*="wa.me"], a[href^="mailto:"]')].map(a => a.href));
    for (const l of links) assert.ok((messageOf(l) ?? '').length > 20, `${url}: ${l}`);
    await p.context().close();
  }
});

test('briefing: cinco passos só com o teclado, erro gentil, voltar sem perder e texto pronto nos quatro canais', async () => {
  const p = await site.open(), read = await copied(p); await jump(p, 'briefing'); await settled(p);
  const card = p.locator('#montador'), next = card.locator('.acts .btn--main').last(), title = () => card.locator('h3').innerText();
  const first = await title();
  await next.focus(); await p.keyboard.press('Enter');
  assert.ok((await card.locator('#briefErro').innerText()).length > 10, 'diz o que falta'); assert.equal(await title(), first, 'e não avança');
  await card.locator('.types input').first().focus(); await p.keyboard.press('Space'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown');
  const type = await card.locator('.types input:checked').getAttribute('value');
  await next.focus(); await p.keyboard.press('Enter');
  await card.locator('textarea').first().fill('Organizar os pedidos da loja'); await card.locator('.order__fields label', { hasText: 'Meus clientes' }).click();
  await next.click(); await card.locator('.order__fields label', { hasText: 'Login' }).first().click();
  // Voltar dois passos e seguir: as respostas continuam lá.
  await card.locator('.order__steps button').first().click(); assert.equal(await card.locator('.types input:checked').getAttribute('value'), type);
  await next.click(); assert.equal(await card.locator('textarea').first().inputValue(), 'Organizar os pedidos da loja');
  await next.click(); assert.ok(await card.locator('.order__fields label', { hasText: 'Login' }).first().locator('input').isChecked());
  await next.click(); await next.click();                                            // prazo e investimento são opcionais
  await next.click(); assert.ok((await card.locator('#briefErro').innerText()).length > 10);
  await card.locator('.order__fields input:not([type=radio])').first().fill('Ana Teste'); await card.locator('.order__fields input:not([type=radio])').nth(1).fill('31 99999-0000');
  await next.click(); await p.waitForSelector('#briefTexto');
  const text = await p.inputValue('#briefTexto'), subject = await p.inputValue('#briefAssunto');
  for (const part of ['Organizar os pedidos da loja', 'Login', 'Ana Teste', '31 99999-0000', 'combinados por escrito']) assert.ok(text.includes(part), `${part} no texto`);
  assert.ok(subject.length > 10);
  // A prévia é editável, e a edição vai junto.
  await p.fill('#briefTexto', `${text}\nLinha a mais.`);
  const send = card.locator('.order__send'), whats = await send.locator('a', { hasText: 'WhatsApp' }).getAttribute('href'), mail = await send.locator('a', { hasText: 'e-mail' }).getAttribute('href');
  assert.ok(messageOf(whats).includes('Linha a mais.')); assert.ok(messageOf(mail).replace(/\r/g, '').includes('Linha a mais.')); assert.ok(decodeURIComponent(mail).includes(subject));
  await send.locator('button', { hasText: 'Copiar' }).click(); assert.ok((await read()).includes('Linha a mais.'));
  const [file] = await Promise.all([p.waitForEvent('download'), send.locator('button', { hasText: 'Baixar' }).first().click()]);
  assert.match(file.suggestedFilename(), /\.(md|txt)$/); assert.ok((await readFile(await file.path(), 'utf8')).includes('Linha a mais.'));
  // Dado pessoal não fica guardado no navegador.
  assert.equal(await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }).includes('Ana Teste')), false);
  await p.context().close();
});

// ------------------------------------------------------ busca e atalhos
test('busca geral: Ctrl+K em qualquer página, acha por nome, sem acento, e faz a ação', async () => {
  const p = await site.open('projetos.html'); await p.focus('.island__name');
  await p.keyboard.press('Control+k'); await p.waitForFunction(() => document.querySelector('#busca').open);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'buscaCampo');
  await p.keyboard.type('formacao'); await p.waitForTimeout(120);
  assert.match(await p.locator('#buscaLista [aria-selected=true]').innerText(), /Formação/);
  await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.activeElement.className), 'island__name', 'o foco volta a quem chamou');
  await p.keyboard.press('Control+k'); await p.keyboard.type('fastapi'); await p.keyboard.press('Enter');
  await p.waitForURL('**/index.html*'); await p.waitForFunction(() => document.documentElement.dataset.ready === '1' && document.querySelector('#provas h3')?.textContent === 'FastAPI');
  await p.keyboard.press('Control+k'); await p.keyboard.type('cor amarelo'); await p.keyboard.press('Enter');
  await p.waitForFunction(() => document.documentElement.dataset.accent === 'amarelo');
  await p.keyboard.press('Control+k'); await p.keyboard.type('zzzz'); await p.waitForTimeout(120);
  assert.match(await p.locator('#busca').innerText(), /Perguntar ao Arthx/, 'sem resultado ainda há saída');
  await p.context().close();
});

test('atalhos: a ajuda abre pelo painel e nenhum atalho dispara enquanto a pessoa digita', async () => {
  const p = await site.open(); await unfold(p, '#porEmail'); await settled(p);
  await p.click('#fMensagem'); await p.keyboard.type('Olá? / quero falar de um projeto k?');
  assert.equal(await p.evaluate(() => document.querySelector('dialog[open]')), null);
  assert.equal(await p.inputValue('#fMensagem'), 'Olá? / quero falar de um projeto k?');
  await p.click('#ilhaMenu'); await p.click('#atalhosAbrir'); await p.waitForFunction(() => document.querySelector('#atalhos').open);
  assert.ok(await p.locator('#atalhos kbd').count() >= 4);
  await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('#atalhos').open);
  await p.context().close();
});

test('compartilhar: seção e projeto com mensagem pronta e link certo', async () => {
  const p = await site.open(), read = await copied(p); await jump(p, 'churrasplan'); await settled(p);
  await p.evaluate(() => { delete Navigator.prototype.share; });
  await p.click('#ilhaMenu'); await p.click('#compartilharAbrir'); await p.waitForFunction(() => document.querySelector('#compartilhar').open);
  const links = await p.locator('.share__list a').evaluateAll(l => l.map(a => decodeURIComponent(a.href)));
  assert.ok(links.some(l => l.includes('wa.me') || l.includes('whatsapp'))); assert.ok(links.some(l => l.includes('linkedin.com'))); assert.ok(links.some(l => l.startsWith('mailto:')));
  for (const l of links) assert.ok(l.includes(`${site.base}#churrasplan`), l);                 // no ar, o endereço é o do site publicado
  await p.locator('#compartilhar button', { hasText: 'Copiar' }).click(); assert.match(await read(), /#churrasplan$/);
  await p.context().close();
});

test('certificados: filtrar por instituição, mês e tecnologia bate com os dados e tem estado vazio', async () => {
  const p = await site.open(); await jump(p, 'certificados'); await unfold(p, '#certFiltro'); await p.click('#certTodos'); await settled(p);
  const selects = p.locator('#certFiltro select'), shown = () => p.locator('#certLista [data-certificate]:visible').count();
  assert.equal(await shown(), 14);
  const by = CERTIFICATES[0].by; await selects.nth(0).selectOption(by); assert.equal(await shown(), CERTIFICATES.filter(c => c.by === by).length);
  const none = await selects.nth(2).locator('option').evaluateAll(l => l.map(o => o.value).filter(Boolean)).then(langs => langs.find(l => !CERTIFICATES.some(c => c.by === by && c.langs.includes(l))));
  if (none) { await selects.nth(2).selectOption(none); assert.equal(await shown(), 0); assert.ok(await p.locator('#certVazio').isVisible()); await p.locator('#certVazio button').click(); }
  else for (const i of [0]) await selects.nth(i).selectOption('');
  assert.equal(await shown(), 14);
  assert.match(await p.locator('#certStatus').innerText(), /14/);
  await p.context().close();
});

test('no celular, escolher uma tecnologia leva à ficha, com o Arthx nela, e dá para voltar à lista', async () => {
  const p = await site.open('index.html', PHONE); await p.evaluate(() => site.nav.go('tecnologias')); await settled(p); await p.waitForTimeout(300);
  const seen = q => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight * 0.7; }, q);
  assert.ok(await seen('.stage'), 'ele recebe a pessoa no título');
  await p.locator('.tech__one', { hasText: 'FastAPI' }).tap(); await p.waitForTimeout(500); await settled(p); await p.waitForTimeout(300);
  assert.ok(await seen('#provas'), 'a ficha está na tela'); assert.equal(await p.textContent('#provas h3'), 'FastAPI');
  assert.match(await p.evaluate(() => site.arthx.perch.className), /perch--tech$/);
  await p.locator('.tech__again').tap(); await p.waitForTimeout(400); await settled(p); assert.ok(await seen('#tecEscolha'));
  await p.context().close();
});

/** O que está errado no que a pessoa vê: rolagem para o lado, alvo com menos de 44 px, letra com menos de 13 px e texto cortado. Lista vazia é o certo. */
const scan = () => {
  const out = [], page = document.documentElement, root = document.querySelector('dialog[open]') ?? document.body;
  const heard = e => { for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).clipPath === 'inset(50%)') return true; return false; };   // texto só para quem ouve a página
  const shown = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('.sr, .skip, .stage, script, style, noscript') && !heard(e);
  if (page.scrollWidth > page.clientWidth) out.push(`a página rola ${page.scrollWidth - page.clientWidth}px para o lado`);
  for (const e of root.querySelectorAll('a, button, summary, select, input:not([type=radio]):not([type=checkbox]):not([type=hidden]), textarea, label:has(input[type=radio], input[type=checkbox])')) {
    if (!shown(e) || getComputedStyle(e).display === 'inline') continue;   // link no meio de uma frase é a exceção da WCAG 2.5.8
    const r = e.getBoundingClientRect(); if (r.height < 43.5) out.push(`alvo ${Math.round(r.width)}x${Math.round(r.height)}: ${(e.textContent.trim() || e.getAttribute('aria-label') || e.id).slice(0, 40)}`);
  }
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (walk.nextNode()) {
    const t = walk.currentNode, e = t.parentElement; if (!t.data.trim() || e.closest('svg, [aria-hidden=true]') || !shown(e)) continue;
    const size = parseFloat(getComputedStyle(e).fontSize); if (size < 12.99) out.push(`texto ${size}px: ${t.data.trim().slice(0, 40)}`);
    range.selectNodeContents(t);
    for (const r of range.getClientRects()) {
      let cut = Math.max(-r.left, r.right - page.clientWidth);
      for (let box = e; box && box !== document.body; box = box.parentElement) {
        const { overflowX, overflowY } = getComputedStyle(box), b = box.getBoundingClientRect(), rolls = /auto|scroll/;
        if (rolls.test(overflowX)) { cut = 0; break; }                                    // ali a pessoa rola para o lado
        if (overflowX !== 'visible') cut = Math.max(cut, b.left - r.left, r.right - b.right);
        if (rolls.test(overflowY)) break;
        if (overflowY !== 'visible') cut = Math.max(cut, b.top - r.top - 3, r.bottom - b.bottom - 3);   // a caixa da letra é mais alta que a letra
      }
      if (r.width > 1 && cut > 1.5) out.push(`texto cortado em ${Math.round(cut)}px: ${t.data.trim().slice(0, 50)}`);
    }
  }
  return [...new Set(out)];
};
const PAGES = ['index.html', 'projetos.html', 'experiencias.html', 'curriculo.html', '404.html'];

for (const [width, height] of [[390, 844], [320, 568]]) test(`celular de ${width} px: nada pequeno nem cortado nas janelas`, async () => {
  const p = await site.open('index.html', { ...PHONE, viewport: { width, height } }), wrong = {};
  for (const [name, open] of Object.entries({ painel: () => site.island.open?.(), mapa: () => site.radial.open(), busca: () => site.palette.open(), provador: () => site.dressing.open(), apresentacao: () => site.show.open('human3d'), certificado: () => site.certs.open('programador-web') })) {
    await p.evaluate(open); await p.waitForTimeout(900); assert.ok(await p.evaluate(() => site.island.isOpen || document.querySelector('dialog[open]')), `${name} abriu`); const found = await p.evaluate(scan); if (found.length) wrong[name] = found;
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog[open]')); await p.waitForTimeout(300);
  }
  assert.deepEqual(wrong, {}); await p.context().close();
});

test('dos sete tamanhos de tela às janelas baixas: nada rola para o lado, nada é cortado ou pequeno, e as quatro chamadas da abertura estão à vista', async () => {
  const wrong = {};
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1280, 800], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440], ...LOW]) for (const url of PAGES) {
    const p = await site.open(url, { viewport: { width, height }, ...small(width), plain: PLAIN.includes(url) }); await p.waitForTimeout(400);
    // Em 320 px o nome da parte termina em reticências na cápsula; ele está inteiro no título da página.
    const found = (await p.evaluate(scan)).filter((f) => width > 320 || !/cortado em \d+px: Experiência profissional$/.test(f));
    if (url === 'index.html' && width > 320) found.push(...await p.evaluate(() => { const calls = [...document.querySelectorAll('.hero :is(a, button)')].filter(e => e.checkVisibility() && !e.closest('.stage')); return [...calls.filter(e => e.getBoundingClientRect().bottom > innerHeight).map(e => `fora da primeira tela: ${e.textContent.trim()}`), ...(calls.length < 4 ? [`só ${calls.length} chamadas`] : [])]; }));
    if (found.length) wrong[`${url} em ${width}x${height}`] = found;
    await p.context().close();
  }
  assert.deepEqual(wrong, {});
});

test('página não encontrada: funciona de um endereço fundo e devolve a pessoa ao site', async () => {
  const p = await site.open('404.html', { ...DESKTOP, plain: true }); assert.match(await p.locator('h1').innerText(), /\S/);
  const links = await p.locator('main a').evaluateAll(l => l.map(a => a.getAttribute('href'))); assert.ok(links.length >= 2);
  for (const l of links) assert.match(l, /^(\/|https:|mailto:)/, `${l} vale em qualquer endereço`);
  await p.context().close();
});

/** O que o balão cobre: texto, botão, a cápsula (com o painel, quando está aberto) ou o fim da janela. Lista vazia é o certo.
 *  Sem `line`, vale a fala que já está no ar. `within` é a janela em que ele está, quando não é a página. */
const covering = (p, line = null, { within = 'body', wait = 700 } = {}) => p.evaluate(async ([line, within, wait]) => {
  if (line) { site.arthx.hush(); site.arthx.say(line, 60); }
  await new Promise(r => setTimeout(r, wait));
  const from = document.querySelector(within), dialog = from.closest('dialog'), bubble = document.querySelector('.stage .say'), a = bubble.getBoundingClientRect(), hits = [];
  if (!bubble.classList.contains('is-on')) return ['a fala não apareceu'];
  const cross = (b) => { const l = Math.max(a.left, b.left), r = Math.min(a.right, b.right), t = Math.max(a.top, b.top), m = Math.min(a.bottom, b.bottom); return r - l > 2 && m - t > 2 && [(l + r) / 2, (t + m) / 2]; };
  // Só conta o que está à vista: no baralho, o cartão da frente esconde o texto dos de trás.
  const seen = (e, b) => { const at = cross(b); if (!at) return false; const top = document.elementsFromPoint(...at).find(n => !n.closest('.stage')); return top && (e.contains(top) || (top.contains(e) && getComputedStyle(e).pointerEvents === 'none')); };
  const skip = (e) => e.closest('.stage, script, style, .sr, [aria-hidden="true"]:not(.hero__word *)') || e.closest('dialog') !== dialog || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const walk = document.createTreeWalker(from, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || skip(e)) continue; const r = document.createRange(); r.selectNodeContents(n); if ([...r.getClientRects()].some(b => seen(e, b))) hits.push(n.data.trim().slice(0, 50)); }
  for (const e of from.querySelectorAll('a, button, input, select, textarea')) if (!skip(e) && seen(e, e.getBoundingClientRect())) hits.push(e.textContent.trim().slice(0, 50) || e.getAttribute('aria-label') || e.id);
  if (!dialog && cross(document.querySelector('.island').getBoundingClientRect())) hits.push('a cápsula');
  if (a.left < 0 || a.right > innerWidth + 0.5) hits.push('a borda da tela');
  if (a.top < 0) hits.push(`o alto da janela, por ${Math.ceil(-a.top)} px`);
  if (a.bottom > innerHeight) hits.push('o pé da janela');
  return hits;
}, [line, within, wait]);
/** Janelas de verdade: a do notebook perde uns 135 px para as barras do navegador, e a do celular, uns 180. */
const LOW = [[1292, 673], [1366, 633], [390, 664]];
const small = (width) => ({ hasTouch: width < 900, isMobile: width < 900 });

test('a fala dele nunca cobre texto, botão ou a cápsula, no celular e no notebook', async () => {
  for (const [width, height] of [[390, 844], [1366, 768], [1292, 673], [390, 664]]) {
    const p = await site.open('index.html', { viewport: { width, height }, ...small(width) }), bad = []; let measured = 0;
    for (const id of Object.keys(SECTIONS).filter(id => !['inicio', 'todos-projetos', 'todas-experiencias'].includes(id))) {
      await p.evaluate((id) => site.nav.go(id, { focus: false }), id); await settled(p);
      // Parte sem poleiro, ou recolhida, não tem o Arthx: nada a medir ali. As que falam sozinhas têm de ter.
      if (!(await p.evaluate((id) => site.arthx.host === id, id))) { assert.ok(!['ia', 'contato'].includes(id), `${id}: ele não chegou`); continue; }
      measured += 1;
      for (const line of new Set([null, 'recrutador', 'projeto'].map(path => lineFor(id, path)))) {
        const hits = await covering(p, line); if (hits.length) bad.push(`${id}, "${line}": ${hits.join(' | ')}`);
      }
    }
    assert.deepEqual(bad, [], `${width}x${height}`); assert.ok(measured >= 7, `${measured} partes medidas`);
    await p.context().close();
  }
});

test('na abertura a fala cabe entre a cápsula e o nome, e escolher um caminho não mexe no nome', async () => {
  for (const [width, height] of [...LOW, [1292, 723], [1366, 768], [1440, 900], [1280, 640], [1024, 768], [390, 844], [768, 1024], [360, 740], [844, 390]]) {
    const p = await site.open('index.html', { viewport: { width, height }, hasTouch: width < 900, isMobile: width < 900 });
    const name = () => p.evaluate(() => Math.round(document.querySelector('.hero__name').getBoundingClientRect().top)), still = await name();
    for (const [path, lines] of [[null, [...NAME, ...Object.values(ACCENT), PATH_OFF]], ['recrutador', [PATH.recrutador]], ['projeto', [PATH.projeto]]]) {
      if (path) { await p.click(`[data-choose="${path}"]`); await p.waitForFunction((o) => site.wardrobe.current === o, PATHS[path].outfit); await p.waitForTimeout(500); }
      assert.equal(await name(), still, `${width}x${height}: o nome andou ao escolher ${path}`);
      for (const line of lines) assert.deepEqual(await covering(p, line), [], `${width}x${height}: ${path ?? 'sem caminho'}, "${line}"`);
    }
    await p.context().close();
  }
});

test('perto da cápsula a fala desce um pouco; se nem assim couber, ele fica quieto', async () => {
  const p = await site.open('index.html', { viewport: { width: 1292, height: 723 } }), line = PATH.projeto;
  await p.click('[data-choose="projeto"]'); await p.waitForFunction((o) => site.wardrobe.current === o, PATHS.projeto.outfit); await p.waitForTimeout(500);
  const on = () => p.evaluate(() => document.querySelector('.stage .say').classList.contains('is-on'));
  const roll = async (y) => { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(250); };
  assert.deepEqual(await covering(p, line), []); assert.ok(await on());
  // Na escala nova sobra espaço em cima da fala: primeiro a página rola essa folga, e daí para a frente a medida é a de sempre.
  const room = await p.evaluate(() => Math.round(document.querySelector('.stage .say').getBoundingClientRect().top - document.querySelector('.island').getBoundingClientRect().bottom));
  assert.ok(room >= 0, `folga de ${room} px`);
  await roll(room + 10); assert.equal(await on(), false, 'a página rolou e levou a fala para baixo da cápsula: ele para de falar');
  assert.deepEqual(await covering(p, line), [], 'ali ela ainda cabe, um pouco mais baixa'); assert.ok(await on());
  await roll(room + 70); await p.evaluate((l) => site.arthx.say(l, 60), line); assert.equal(await on(), false, 'bem mais abaixo, não cabe');
  await roll(0); assert.deepEqual(await covering(p, line), []); assert.ok(await on());
  await p.context().close();
});

test('a resposta à cor espera fechar o painel que está por cima dele; longe do painel, sai na hora', async () => {
  const p = await site.open(), said = () => p.evaluate(() => { const b = document.querySelector('.stage .say'); return b.classList.contains('is-on') ? b.textContent : ''; });
  const open = async () => { await p.click('#ilhaMenu'); await p.waitForFunction(() => !document.querySelector('.is-morphing')); };
  const pick = async (id) => { await p.click(`.swatches label:has(input[name=cor][value=${id}])`); await p.waitForTimeout(250); };
  await open();
  for (const id of ['amarelo', 'branco']) { await pick(id); assert.equal(await said(), '', `${id}: embaixo do painel ninguém lê`); }
  await p.keyboard.press('Escape');
  await p.waitForFunction((t) => { const b = document.querySelector('.stage .say'); return b.classList.contains('is-on') && b.textContent === t; }, ACCENT.branco);
  assert.deepEqual(await covering(p), []);
  // Quem vai para outra parte não leva junto a resposta atrasada.
  await open(); await pick('coral'); await p.click('#ilhaPainel [data-go=contato]'); await settled(p); await p.waitForTimeout(400);
  assert.notEqual(await said(), ACCENT.coral);
  await open(); await pick('vermelho'); await p.keyboard.press('Escape');
  await p.waitForFunction((t) => document.querySelector('.stage .say').classList.contains('is-on') && document.querySelector('.stage .say').textContent === t, ACCENT.vermelho); assert.deepEqual(await covering(p), []);
  // O painel que abre por cima de uma fala faz ele parar de falar.
  await p.keyboard.press('Escape'); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await settled(p);
  await p.evaluate((t) => site.arthx.say(t, 60), NAME[0]); assert.equal(await said(), NAME[0]);
  await open(); assert.equal(await said(), '');
  await p.context().close();
});

test('na apresentação a fala de cada capítulo aparece inteira, em janela baixa e no celular', async () => {
  for (const [width, height] of [...LOW, [1280, 640], [1440, 900], [1920, 1080], [390, 844], [844, 390]]) {
    const p = await site.open('projetos.html', { viewport: { width, height }, ...small(width), reducedMotion: 'reduce' }), bad = [];
    await p.evaluate((id) => site.show.open(id), PROJECTS[0].id);
    for (const one of PROJECTS) {
      for (let i = 0; i < await p.locator('.show__step').count(); i++) {
        await p.evaluate((i) => site.show.go(i), i);
        const hits = await covering(p, null, { within: '#apresentacao', wait: 60 }); if (hits.length) bad.push(`${one.id}, capítulo ${i + 1}: ${hits.join(' | ')}`);
      }
      await p.evaluate(() => site.show.step(1));
    }
    assert.deepEqual(bad, [], `${width}x${height}`);
    await p.context().close();
  }
});

test('no provador a fala de cada roupa aparece inteira, em janela baixa e no celular', async () => {
  for (const [width, height] of [...LOW, [1440, 900], [390, 844], [844, 390]]) {
    const p = await site.open('index.html', { viewport: { width, height }, ...small(width), reducedMotion: 'reduce' }), bad = [];
    await p.evaluate(() => site.perform({ act: 'provador' })); await p.waitForSelector('#provador[open]');
    for (const o of OUTFITS) {
      await p.evaluate((id) => site.dressing.wear(id), o.id);
      const hits = await covering(p, null, { within: '#provador', wait: 60 }); if (hits.length) bad.push(`${o.id}: ${hits.join(' | ')}`);
    }
    assert.deepEqual(bad, [], `${width}x${height}`);
    await p.context().close();
  }
});

test('no briefing o passo está sempre à vista e ele aparece inteiro, com a fala, também em janela baixa e em celular estreito', async () => {
  for (const [width, height] of [...LOW, [320, 568], [344, 700], [360, 640], [390, 844], [1440, 900]]) {
    const p = await site.open('index.html', { viewport: { width, height }, ...small(width) }), card = p.locator('#montador'), next = card.locator('.acts .btn--main').last();
    const type = (e, text) => e.evaluate((e, text) => { e.value = text; e.dispatchEvent(new Event('input', { bubbles: true })); }, text);
    const steps = [
      () => card.locator('.types input').nth(2).evaluate((e) => e.click()),
      () => type(card.locator('textarea').first(), 'Organizar os pedidos da loja'),
      () => card.locator('.order__fields input[type=checkbox]').first().evaluate((e) => e.click()),
      () => {},
      async () => { const fields = card.locator('.order__fields input:not([type=radio])'); await type(fields.nth(0), 'Ana Teste'); await type(fields.nth(1), '31 99999-0000'); },
    ];
    await p.evaluate(() => site.nav.go('briefing')); await settled(p); await p.waitForFunction(() => site.arthx.host === 'briefing' && !site.arthx.flight);
    for (const [i, fill] of steps.entries()) {
      await fill(); await next.scrollIntoViewIfNeeded(); await next.click();        // o botão fica no pé do cartão: em janela baixa, chegar nele esconde o Arthx
      await settled(p); const where = `${width}x${height}, depois do passo ${i + 1}`;
      const at = await p.evaluate(() => { const box = (q) => { const r = document.querySelector(q).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; }; return { body: box('.stage__hit'), bar: box('.island__bar'), title: box('#montador h3'), line: document.querySelector('.stage .say').textContent, view: innerHeight }; });
      // Ele mora em cima do título da parte. Em janela baixa, o passo comprido ocupa a tela e ele sai inteiro dela: meio escondido, nunca.
      if (at.body.bottom <= at.bar.bottom && i < steps.length - 1) { assert.ok(at.title.top > at.bar.bottom && at.title.bottom < at.view, `${where}: o título do passo está à vista`); continue; }
      const under = at.body.right > at.bar.left && at.body.left < at.bar.right ? at.bar.bottom : 0;
      assert.ok(at.body.top >= under - 1 && at.body.bottom - at.body.top > 44, `${where}: ele aparece inteiro (${JSON.stringify(at)})`);
      assert.ok(at.title.top > at.bar.bottom && at.title.bottom < at.view, `${where}: e o título do passo também`);
      assert.deepEqual(await covering(p, at.line), [], `${where}: "${at.line}"`);
      assert.deepEqual(await p.evaluate(() => {
        const lines = (n) => { const g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()]; }, say = document.querySelector('.stage .say'), b = say.getBoundingClientRect();
        const names = [...document.querySelectorAll('.order__steps button')].filter((n) => n.lastChild.offsetWidth > 2).map((n) => lines(n.lastChild)[0]);
        return [...names.flatMap((r, i) => (names[i + 1] && names[i + 1].top < r.bottom && r.right > names[i + 1].left - 3 ? [`nome do passo ${i + 1} encosta no seguinte`] : [])), ...lines(say).filter((r) => r.left < b.left + 8 || r.right > b.right - 8).map(() => 'o texto da fala sai do balão'), ...(document.documentElement.scrollWidth > innerWidth ? ['rola para o lado'] : [])];
      }), [], where);
    }
    assert.equal(await p.evaluate(() => site.wardrobe.current), 'champion', 'a comemoração é vista');
    const again = card.locator('button', { hasText: 'Começar outro briefing' }), wide = await again.evaluate((e) => e.offsetWidth / e.parentElement.offsetWidth);
    assert.ok(width < 900 || wide < 0.5, `o botão tem o tamanho do texto (${wide.toFixed(2)} da largura)`);
    await p.context().close();
  }
});

test('assistente: a cada resposta, a pergunta e o campo continuam na tela', async () => {
  for (const [width, height] of [...LOW, [390, 844], [1440, 900]]) {
    const p = await site.open('index.html', { viewport: { width, height }, ...small(width) });
    await p.evaluate(() => site.nav.go('duvidas')); await settled(p);
    for (const [i, question] of ['Quais projetos estão no ar?', 'Ele sabe Python?', 'Qual é a capital da França?', 'Como falar com o Arthur?'].entries()) {
      await p.fill('#perguntaCampo', question); await p.press('#perguntaCampo', 'Enter'); await settled(p);
      const at = await p.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return { turn: r('.ask__turn:last-child').top, field: r('.ask__form').bottom, bar: r('.island__bar').bottom, view: innerHeight }; });
      assert.ok(at.field <= at.view, `${width}x${height}, pergunta ${i + 1}: o campo passou do pé da janela em ${Math.round(at.field - at.view)} px`);
      assert.ok(at.turn >= at.bar, `${width}x${height}, pergunta ${i + 1}: a pergunta ficou sob a cápsula`);
    }
    await p.context().close();
  }
});

test('rolar por conta própria na visita troca a roupa junto, e a visita segue de onde estava', async () => {
  const p = await site.open(), there = (id) => p.waitForFunction((id) => site.arthx.host === id && !site.arthx.flight, id), stop = () => p.evaluate(() => site.tour.plan.stop.id);
  await p.evaluate(() => site.tour.start()); await settled(p);
  while (await stop() !== 'churrasplan') { await p.click('.tour .btn--main'); await settled(p); }
  await there('churrasplan'); assert.equal(await p.evaluate(() => site.wardrobe.current), CONTEXTS.churrasplan.outfit);
  await jump(p, 'enemtri'); await there('enemtri');
  await p.waitForFunction((o) => site.wardrobe.current === o, CONTEXTS.enemtri.outfit, { timeout: 4000 });
  assert.ok(await p.locator('.tour').isVisible()); assert.equal(await stop(), 'churrasplan', 'a rolagem não mexe no roteiro');
  await p.click('.tour .btn--main'); await settled(p); await p.click('.tour .btn--main'); await settled(p);
  assert.equal(await stop(), 'talentix'); await there('talentix'); assert.equal(await p.evaluate(() => site.wardrobe.current), CONTEXTS.talentix.outfit);
  await p.context().close();
});

test('voltar ao topo com um caminho escolhido não passa pela roupa de sempre', async () => {
  const p = await site.open(); await p.click('[data-choose=recrutador]'); await p.waitForFunction((o) => site.wardrobe.current === o, PATHS.recrutador.outfit);
  await p.evaluate(() => site.nav.go('contato')); await settled(p);
  await p.evaluate(() => { window.worn = new Set(); site.bus.on('personality:change', ({ state }) => window.worn.add(state.outfit)); site.nav.go('inicio'); });
  await settled(p); await p.waitForFunction(() => site.arthx.host === 'inicio' && !site.arthx.flight);
  assert.deepEqual(await p.evaluate(() => [...window.worn]), [PATHS.recrutador.outfit]);
  await p.context().close();
});

test('projetos sem resultado: o aviso é visto inteiro, com a saída, e o Arthx não cobre nada dele', async () => {
  for (const [width, height] of [...LOW, [1440, 900]]) {
    const p = await site.open('projetos.html', { viewport: { width, height }, ...small(width) });
    await p.click('details:has(#filtro) > summary, #filtro summary'); await p.fill('#filtro input[type=search]', 'zzz'); await p.waitForSelector('#vazio:not([hidden])'); await settled(p); await p.locator('#vazio button').scrollIntoViewIfNeeded(); await settled(p);
    const at = await p.evaluate(() => { const box = (q) => { const r = document.querySelector(q).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; }; return { body: box('.stage__hit'), card: box('#vazio'), view: innerHeight }; });
    assert.ok(at.body.bottom <= at.card.top + 1 || at.body.top >= at.card.bottom, `${width}x${height}: ele cobre o aviso ${JSON.stringify(at)}`);
    assert.ok(at.card.bottom <= at.view + 1, `${width}x${height}: ${JSON.stringify(at)}`);
    await p.click('#vazio button'); assert.ok(await p.locator('#vazio').isHidden(), 'limpar os filtros traz a lista de volta');
    await p.context().close();
  }
});

test('o balão tem a largura da frase, também quando ela quebra em duas linhas', async () => {
  const p = await site.open('index.html', PHONE);
  for (const line of [PATH.projeto, 'Oi.', 'Uma frase comprida o bastante para quebrar em duas linhas no celular.']) {
    await covering(p, line);
    const spare = await p.evaluate(() => { const b = document.querySelector('.stage .say'), r = document.createRange(); r.selectNodeContents(b); return b.getBoundingClientRect().width - r.getBoundingClientRect().width; });
    assert.ok(spare > 24 && spare < 40, `"${line}": sobram ${Math.round(spare)} px`);
  }
  await p.context().close();
});

test('na página de projetos a tela do produto desliza de leve com a rolagem, e fica parada no movimento reduzido', async () => {
  const folga = async (p) => { const out = []; for (const at of [0.85, 0.15]) { await p.evaluate(at => { const e = document.querySelector('#enemtri .tile__shot').parentElement; scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * at, behavior: 'instant' }); }, at); await p.waitForTimeout(250); out.push(await p.evaluate(() => document.querySelector('#enemtri .tile__text').getBoundingClientRect().top - document.querySelector('#enemtri .tile__shot').getBoundingClientRect().bottom)); } return out[1] - out[0]; };
  const p = await site.open('projetos.html'), by = await folga(p);
  assert.ok(by > 5 && by < 20, `${by.toFixed(1)} px`);
  const calmo = await site.open('projetos.html', { ...DESKTOP, reducedMotion: 'reduce' });
  assert.equal(Math.round(await folga(calmo)), 0);
  await Promise.all([p, calmo].map(q => q.context().close()));
});

test('fluxo com IA no celular: a etapa escolhida vem para a tela, com o Arthx junto', async () => {
  const p = await site.open('index.html', PHONE);
  await p.evaluate(() => document.querySelector('.flow__stage').scrollIntoView({ block: 'end', behavior: 'instant' }));
  await p.waitForFunction(() => site.arthx.host === 'ia' && !site.arthx.flight);
  const next = p.locator('.flow__stage .btn', { hasText: 'Próxima etapa' });
  for (let i = 1; i < FLOW.length; i++) {
    await next.click();
    await p.waitForFunction((i) => { const r = document.querySelectorAll('.flow__stop')[i].getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }, i, { timeout: 2500 });
  }
  await p.waitForFunction(() => { const r = document.querySelector('.stage').getBoundingClientRect(), mid = r.left + r.width / 2; return !site.arthx.flight && mid > 30 && mid < innerWidth - 30; });
  await p.locator('.flow__stop').last().focus(); await p.keyboard.press('Home');
  await p.waitForFunction(() => { const r = document.querySelector('.flow__stop').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; });
  await p.context().close();
});

test('cada parte veste e fala do seu jeito: nenhum contexto fica sem fala', async () => {
  // A abertura fala pelo nome e pelo caminho; "projetos" é só o título, e quem fala é o primeiro cartão. Decisão: nos cartões
  // da página de projetos ele olha e não fala, porque seriam nove falas seguidas. O que ele diz de cada um está na apresentação.
  const quiet = ['inatividade', 'surpresa', 'inicio', 'projetos', 'lumora', 'biblioteca', 'academia-fit', 'estoque', 'python'];
  for (const id of Object.keys(CONTEXTS)) assert.equal(Boolean(lineFor(id, null)), !quiet.includes(id), id);
  // Sozinho, ele só fala na abertura, na IA e no contato (pedido do Arthur, 30/12/2026). Nas outras partes, chega calado.
  const p = await site.open(), said = {};
  for (const id of ['projetos', 'ia', 'formacao', 'briefing', 'contato']) {
    await jump(p, id); await settled(p); await p.waitForTimeout(900);
    said[id] = await p.evaluate(() => { const b = document.querySelector('.stage .say'); return b.classList.contains('is-on') ? b.textContent : ''; });
  }
  assert.deepEqual(said, { projetos: '', ia: lineFor('ia'), formacao: '', briefing: '', contato: lineFor('contato') });
  await p.context().close();
});
