// Os 20 itens da auditoria de 30/12/2026 que mudam comportamento, um teste para cada um.
// Os itens 1, 7, 12, 13 e 14 têm testes também em ilha-e-menu e secoes-e-ajustes.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, PHONE, lab, settled } from './apoio.mjs';
import { stops } from '../../js/data/visita.js';
import { CONTEXTS } from '../../js/arthx/personality-engine.js';
import { STEPS } from '../../js/data/briefing.js';

let site;
before(async () => { site = await lab(); });
after(() => site.close());

const jump = (p, id) => p.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
const fail = (page, file) => page.route(`**/${file}*`, r => r.fulfill({ contentType: 'text/javascript', body: 'throw new Error("falha proposital")' }));
/** Abre a página já com um arquivo quebrado de propósito. */
async function broken(file, url = 'index.html') {
  const p = await site.open('404.html', { ...DESKTOP, js: false }), context = await p.context().browser().newContext({ ...DESKTOP, locale: 'pt-BR' }), page = await context.newPage();
  await p.context().close();
  page.setDefaultTimeout(15_000); page.uncaught = [];
  page.on('pageerror', e => page.uncaught.push(e.message));
  await page.route('**/vendor/three/**', r => r.abort());
  await page.addInitScript(() => sessionStorage.setItem('arthx-abertura', '1'));
  await fail(page, file);
  await page.goto(site.base + url);
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  return page;
}

test('2. o voo passa por cima da cápsula, nunca atrás, e não rouba clique dela', async () => {
  const p = await site.open();
  await jump(p, 'human3d'); await settled(p);
  // Sai da cápsula: rola para longe, volta para a cápsula e pousa no próximo cartão. O pulo é visto quadro a quadro.
  const seen = await p.evaluate(async () => {
    const out = { frames: 0, behind: 0, stolen: 0, gone: 0 }, bar = document.querySelector('.island').getBoundingClientRect(), stage = document.querySelector('.stage');
    const z = (n) => Number(getComputedStyle(n).zIndex) || 0;
    document.getElementById('churrasplan').scrollIntoView({ behavior: 'instant' });
    for (let i = 0; i < 160; i++) {
      await new Promise(r => requestAnimationFrame(r));
      if (!stage.classList.contains('is-flying')) { if (out.frames) break; continue; }
      out.frames++;
      const r = stage.getBoundingClientRect(), over = r.left < bar.right && r.right > bar.left && r.top < bar.bottom && r.bottom > bar.top;
      if (over && z(stage) <= z(document.querySelector('.island'))) out.behind++;
      if (Number(getComputedStyle(stage).opacity) < 1 || r.width < 40) out.gone++;
      for (const q of ['#ilhaMenu', '#ilhaBusca', '#ilhaArthx']) { const b = document.querySelector(q).getBoundingClientRect(), top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (!top?.closest('.island')) out.stolen++; }
    }
    return out;
  });
  assert.ok(seen.frames > 5, `houve voo (${seen.frames} quadros)`);
  assert.deepEqual([seen.behind, seen.stolen, seen.gone], [0, 0, 0]);
  await p.context().close();
});

test('2. chegando à cápsula ele encolhe em cima da borda e entra; não vira um ponto solto', async () => {
  const p = await site.open('index.html', PHONE);                  // no celular a cápsula ocupa a largura toda: o poleiro passa por baixo dela; no computador sai pelo lado
  await jump(p, 'tecnologias'); await p.waitForFunction(() => site.arthx.host === 'tecnologias'); await settled(p);
  const sizes = await p.evaluate(async () => {
    const out = [];
    for (let i = 0; i < 60; i++) { scrollBy({ top: 8, behavior: 'instant' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); if (site.arthx.host !== 'tecnologias') break; out.push(site.arthx.tucked); }
    return out;
  });
  assert.ok(sizes.some(k => k > 0 && k < 1), 'encolhe aos poucos');
  assert.ok(sizes.every(k => k === 0 || k >= 0.36), `nenhum tamanho entre nada e 36%: ${sizes.map(k => k.toFixed(2))}`);
  assert.equal(sizes.at(-1), 0);
  await p.context().close();
});

for (const [width, height] of [[1920, 959], [1366, 768]]) {
  test(`3. Talentix: o Arthx pousa visível e de executivo assim que o cartão chega (${width}x${height})`, async () => {
    const p = await site.open('index.html', { viewport: { width, height }, gl: true });
    await jump(p, 'talentix');
    await p.waitForFunction(() => site.arthx.host === 'talentix' && !site.arthx.flight && site.wardrobe.current === 'talentix');
    await settled(p);
    const r = await p.evaluate(() => {
      const perch = document.querySelector('[data-host=talentix] .perch').getBoundingClientRect(), d = perch.width * 0.486, bar = document.querySelector('.island').getBoundingClientRect(), base = perch.top + perch.height * 0.787;
      return { host: document.querySelector('.stage').closest('[data-host]').dataset.host, mood: site.engine.state.personality, tucked: site.arthx.tucked, top: base - d * 1.06 - bar.bottom, bottom: innerHeight - base, body: d, room: [...document.querySelectorAll('.card')].map(c => Math.round(c.querySelector('.perch--shot').offsetWidth)) };
    });
    assert.deepEqual([r.host, r.mood, r.tucked], ['talentix', 'executivo', 1]);
    assert.ok(r.top >= 0 && r.bottom > 40, `corpo inteiro na tela: ${JSON.stringify(r)}`);
    assert.equal(new Set(r.room).size, 1, `a mesma reserva de espaço nos quatro cartões: ${r.room}`);
    await p.context().close();
  });
}

test('4. ele pousa vestido na primeira visita a cada parte, mesmo com a rede lenta', async () => {
  const context = { ...DESKTOP, gl: true }, p = await site.open('index.html', context);
  await p.route('**/*.glb*', async r => { await new Promise(go => setTimeout(go, 350)); await r.continue(); });
  await p.evaluate(() => { window.landed = []; site.bus.on('arthx:land', ({ host }) => window.landed.push([host, site.wardrobe.current])); });
  await p.mouse.move(1420, 500);
  // Lê no ritmo de quem lê: uma parte de cada vez, com um instante em cada tela.
  const end = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let y = 0; y <= end + 400; y += 260) { await p.evaluate(t => scrollTo({ top: t, behavior: 'instant' }), y); await p.waitForTimeout(240); }
  await settled(p);
  const landed = await p.evaluate(() => window.landed), due = (host) => (host === 'briefing' ? STEPS[0] : CONTEXTS[host]).outfit;   // no briefing a roupa é a da etapa
  assert.deepEqual(landed.filter(([host, worn]) => worn !== due(host)), []);
  assert.ok(new Set(landed.map(([host]) => host)).size >= 8, `passou por ${landed.map(([host]) => host)}`);
  await p.context().close();
});

test('4. quem pediu economia de dados não baixa roupa antes da hora', async () => {
  const p = await site.open('404.html', { ...DESKTOP, js: false }), context = await p.context().browser().newContext({ ...DESKTOP }), page = await context.newPage(), glb = [];
  await p.context().close();
  page.on('request', r => { if (/\.glb/.test(r.url())) glb.push(r.url()); });
  await page.addInitScript(() => { Object.defineProperty(navigator, 'connection', { value: { saveData: true, addEventListener() {} } }); sessionStorage.setItem('arthx-abertura', '1'); });
  await page.goto(`${site.base}index.html`); await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await page.waitForTimeout(2500);
  assert.deepEqual(glb, []);
  await context.close();
});

test('5. visita: o foco é da barra, dá para voltar, e parar devolve o foco a quem chamou', async () => {
  const p = await site.open();
  await p.click('#ilhaMenu'); await p.focus('#visita'); await p.keyboard.press('Enter');
  await p.waitForFunction(() => !document.querySelector('.tour').hidden);
  const read = () => p.evaluate(() => ({ focus: document.activeElement.textContent.trim(), inside: !!document.activeElement.closest('.tour'), count: document.querySelector('.tour__count').textContent, back: document.querySelector('.tour .acts button:nth-child(2)').disabled }));
  await settled(p);
  const n = stops().length;
  assert.deepEqual(await read(), { focus: 'Próximo', inside: true, count: `Parada 1 de ${n}`, back: true });
  await p.keyboard.press('Enter'); await settled(p); await p.waitForTimeout(500);
  assert.deepEqual(await read(), { focus: 'Próximo', inside: true, count: `Parada 2 de ${n}`, back: false }, 'o foco continua na barra depois da rolagem');
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await settled(p);
  assert.equal((await read()).count, `Parada 1 de ${n}`);
  assert.ok((await read()).inside, 'voltar à primeira apaga o "Anterior", e o foco segue na barra');
  await p.mouse.click(700, 500);                                    // foco fora da barra: o Esc vale do mesmo jeito
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(() => document.querySelector('.tour').hidden), true);
  await p.context().close();
});

test('5. visita: parar com o foco na barra devolve o foco; navegar por conta própria encerra com aviso', async () => {
  const p = await site.open();
  await p.evaluate(() => { const b = document.querySelector('#ilhaArthx'); b.focus(); site.tour.start(b); });
  await settled(p); await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'ilhaArthx');
  await p.evaluate(() => site.tour.start(document.querySelector('#ilhaArthx'))); await settled(p);
  await p.click('.island__links a:has-text("Sobre mim")');
  await p.waitForFunction(() => document.querySelector('.tour').hidden && /Visita encerrada/.test(document.querySelector('#aviso').textContent));
  await settled(p);
  assert.match(await p.evaluate(() => document.activeElement.tagName), /^H[12]$/, 'o foco vai para onde a pessoa pediu');
  await p.context().close();
});

test('9 e 10. a visita passa pelo site inteiro, com a barra neutra e o botão na cor escolhida', async () => {
  const p = await site.open('projetos.html');
  await p.click('#ilhaMenu'); await p.click('.swatches label:has(input[value=branco])'); await p.click('#visita');
  await p.waitForURL('**/index.html');
  await p.waitForFunction(() => document.documentElement.dataset.ready === '1' && !document.querySelector('.tour').hidden);
  await p.evaluate(async () => { window.site = (await import(document.querySelector('script[type=module]').src)).portfolio; });
  const ids = stops().map(s => s.id);
  assert.ok(['inicio', 'sobre', 'human3d', 'tecnologias', 'formacao', 'experiencia', 'contato'].every(id => ids.includes(id)), 'abertura, sobre, projetos, tecnologias, formação, experiência e contato');
  for (const [i, id] of ids.entries()) {
    await settled(p); await p.mouse.move(700, 300);                 // o mouse sai do botão para a cor lida ser a de repouso
    await p.waitForTimeout(350);
    const r = await p.evaluate(() => {
      const tour = document.querySelector('.tour'), b = tour.getBoundingClientRect(), probe = document.body.appendChild(document.createElement('i')), real = v => { probe.style.color = v; return getComputedStyle(probe).color; };
      const out = { context: site.engine.state.context, count: tour.querySelector('.tour__count').textContent, in: b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth, bar: getComputedStyle(tour).backgroundColor === real('var(--capsule)'), button: getComputedStyle(tour.querySelector('.btn--main'), '::before').backgroundColor === real('var(--accent)') };
      probe.remove();
      return out;
    });
    assert.deepEqual(r, { context: id, count: `Parada ${i + 1} de ${ids.length}`, in: true, bar: true, button: true });
    await p.click('.tour .btn--main');
  }
  assert.equal(await p.evaluate(() => document.querySelector('.tour').hidden), true);
  await p.context().close();
});

test('17. a barra da visita não cobre o fim da página', async () => {
  const p = await site.open('index.html', PHONE);
  await p.evaluate(() => site.tour.start()); await settled(p);
  await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await p.waitForTimeout(400);
  const gap = await p.evaluate(() => document.querySelector('.tour').getBoundingClientRect().top - [...document.querySelectorAll('.foot a, .foot p')].at(-1).getBoundingClientRect().bottom);
  assert.ok(gap >= 0, `falta ${gap}px`);
  await p.context().close();
});

test('6. apresentação: nada com foco e invisível, trocar mantém o foco e anuncia nome e posição', async () => {
  const p = await site.open();
  await jump(p, 'human3d'); await settled(p);
  await p.focus('[data-present=human3d]'); await p.keyboard.press('Enter');
  await p.waitForFunction(() => document.querySelector('.show').open);
  await p.keyboard.press('Tab');                                    // o primeiro Tab, no meio da sequência
  const hidden = () => p.evaluate(() => [...document.querySelectorAll('.show :is(a[href], button:not([disabled]))')].filter(n => n.getClientRects().length).filter(n => { for (let e = n; e && !e.matches('.show'); e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 0.99) return true; return false; }).map(n => n.textContent.trim() || n.getAttribute('aria-label')));
  await p.waitForTimeout(60);
  assert.deepEqual(await hidden(), []);
  const next = p.locator('.show [aria-label="Próximo projeto"]');
  await next.focus(); await p.keyboard.press('Enter');
  await p.waitForFunction(() => document.querySelector('#showNome').textContent === 'ChurrasPlan');
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Próximo projeto');
  await p.waitForFunction(() => { const s = document.querySelector('.show [role=status].sr').textContent; return /ChurrasPlan/.test(s) && /2 de 4/.test(s); });
  const zoom = p.locator('.show__zoom');
  assert.equal(await zoom.getAttribute('aria-pressed'), 'false');
  await zoom.click(); assert.equal(await zoom.getAttribute('aria-pressed'), 'true');
  assert.equal(await p.evaluate(() => document.querySelectorAll('.show button button, .show button a, .show button p, .show button div, .show button h2').length), 0, 'HTML válido dentro do botão');
  await p.context().close();
});

for (const file of ['js/ui/tour.js', 'js/ui/radial.js', 'js/ui/tech.js', 'js/core/audio.js', 'js/arthx/controller.js', 'js/ui/order.js']) {
  test(`8. um arquivo quebrado não derruba o resto (${file})`, async () => {
    const p = await broken(file);
    assert.ok((await p.evaluate(() => document.documentElement.dataset.failed ?? '')).length > 0, 'a falha fica registrada');
    assert.deepEqual(p.uncaught, [], 'nenhum erro solto');
    // Cápsula, busca, apresentação, certificados e contato continuam. O que quebrou é o único que falta.
    await p.click('#ilhaMenu'); assert.equal(await p.getAttribute('.island', 'data-state'), 'aberta'); await p.keyboard.press('Escape');
    await p.click('#ilhaBusca'); await p.waitForFunction(() => document.querySelector('#busca').open); await p.keyboard.press('Escape');
    await p.click('#ilhaArthx'); await p.waitForFunction(() => document.querySelector('dialog[open]')); await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('dialog[open]'));
    await p.locator('[data-present=churrasplan]').click(); await p.waitForFunction(() => document.querySelector('.show').open); await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('dialog[open]'));
    await p.locator('.cert__open').first().click(); await p.waitForFunction(() => document.querySelector('#certificado').open); await p.keyboard.press('Escape');
    if (!file.includes('tech')) { await p.locator('.tech__one').nth(3).click(); assert.equal(await p.textContent('#provas h3'), 'PHP'); }
    if (!file.includes('order')) assert.ok(await p.locator('#montador.is-live').count());
    else assert.ok(await p.locator('#briefing a[href*="wa.me"], #briefing a[href^="mailto:"]').count(), 'sem o montador, o briefing ainda oferece o contato direto');
    await p.context().close();
  });
}

test('8. um ouvinte que quebra não impede os outros', async () => {
  const p = await site.open();
  const r = await p.evaluate(() => { let after = 0; site.bus.on('teste:queda', () => { throw new Error('falha proposital'); }); site.bus.on('teste:queda', () => { after++; }); site.bus.emit('teste:queda'); return after; });
  assert.equal(r, 1);
  await p.context().close();
});

for (const [name, device] of Object.entries({ computador: DESKTOP, celular: PHONE })) {
  test(`11. o painel da cápsula é enxuto e bem marcado (${name})`, async () => {
    const p = await site.open('index.html', device);
    await p.click('#ilhaMenu'); await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const panel = document.querySelector('#ilhaPainel'), box = document.querySelector('.island').getBoundingClientRect(), shown = n => n.getClientRects().length > 0;
      const targets = [...document.querySelectorAll('.island :is(a, button, label, input[type=range])')].filter(shown).map(n => ({ n: n.textContent.trim() || n.getAttribute('aria-label') || n.id, b: n.getBoundingClientRect() }));
      return {
        links: [...panel.querySelectorAll('a')].filter(shown).length, tall: box.height / innerHeight,
        small: targets.filter(({ b }) => b.height < 43.5 || b.width < 43.5).map(({ n, b }) => `${n} ${b.width.toFixed(0)}x${b.height.toFixed(0)}`),
        heads: panel.querySelectorAll('h1, h2, h3').length, legend: !!panel.querySelector('fieldset > legend'),
        name: document.querySelector('.island__name').textContent.trim(), where: !!document.querySelector('.island__name #ilhaOnde'), size: parseFloat(getComputedStyle(document.querySelector('#ilhaOnde')).fontSize),
        first: document.querySelector('h1, h2, h3').tagName,
      };
    });
    assert.ok(r.links <= 7, `${r.links} atalhos no painel`);
    assert.ok(r.tall < 0.66, `${Math.round(r.tall * 100)}% da altura`);
    assert.deepEqual([r.small, r.heads, r.legend, r.name, r.where, r.size, r.first], [[], 0, true, 'Arthur Barbosa', false, 14, 'H1']);
    await p.context().close();
  });
}

test('14. o formulário mostra a regra antes do erro', async () => {
  const p = await site.open();
  const r = await p.evaluate(() => ['fNome', 'fMensagem'].map(id => { const n = document.getElementById(id), hint = document.getElementById((n.getAttribute('aria-describedby') ?? '').split(' ')[0]); return [n.required, n.minLength, hint?.textContent ?? '', hint?.getClientRects().length > 0]; }));
  assert.deepEqual(r.map(([a, b, , d]) => [a, b, d]), [[true, 2, true], [true, 10, true]]);
  assert.ok(r.every(([, n, text]) => text.includes(String(n))), JSON.stringify(r));
  assert.match(await p.locator('a:has-text("Lattes")').first().getAttribute('href'), /^https:\/\/lattes\.cnpq\.br\//);
  await p.context().close();
});

test('15. parado, ele cochila onde estiver, com a roupa da seção, e acorda no primeiro movimento (decisão)', async () => {
  // Os 45 s de espera viram 0,7 s só neste teste.
  const p = await site.open('index.html', { ...DESKTOP, init: () => { const wait = window.setTimeout; window.setTimeout = (fn, ms, ...rest) => wait(fn, ms === 45_000 ? 700 : ms, ...rest); } });
  const state = () => p.evaluate(() => { const { context, outfit, expression, idle } = site.engine.state; return { context, outfit, expression, idle }; });
  const asleep = () => p.waitForFunction(() => site.engine.state.expression === 'sonolento');
  await asleep(); assert.equal((await state()).context, 'inatividade', 'na abertura ele descansa à vontade');
  await p.evaluate(() => site.nav.go('human3d')); await settled(p); await p.waitForFunction(() => site.engine.state.context === 'human3d');
  await asleep(); assert.deepEqual(await state(), { context: 'human3d', outfit: CONTEXTS.human3d.outfit, expression: 'sonolento', idle: true }, 'na seção ele cochila vestido');
  await p.mouse.move(300, 300); await p.mouse.move(320, 310);
  const awake = await state(); assert.equal(awake.idle, false); assert.notEqual(awake.expression, 'sonolento');
  await p.context().close();
});

test('16. a abertura nunca mostra um centro vazio nem um círculo vazio na cápsula', async () => {
  const p = await site.open('404.html', { ...DESKTOP, js: false }), context = await p.context().browser().newContext({ ...DESKTOP }), page = await context.newPage();
  await p.context().close();
  await page.route('**/vendor/three/**', r => r.abort());
  await page.route('**/js/ui/radial.js*', async r => { await new Promise(go => setTimeout(go, 900)); await r.continue(); });   // aparelho lento: o site leva quase um segundo a mais para subir
  await page.addInitScript(() => {
    window.frames16 = [];
    const look = () => {
      const img = document.querySelector('#arthxInicial'), mini = document.querySelector('.mini');
      if (!img && window.frames16.length) window.frames16.push({ t: performance.now(), size: 0, o: 0, mid: 0, done: true, mini: true });   // saiu da página: o centro está vazio
      if (img) { const r = img.getBoundingClientRect(), t = performance.now(); let o = 1; for (let e = img; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); window.frames16.push({ t, size: r.width, o, mid: r.top + r.height / 2, done: img.complete && img.naturalWidth > 0, mini: !mini || !mini.getClientRects().length || getComputedStyle(mini).backgroundImage !== 'none' }); }
      if (performance.now() < 4500) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.goto(`${site.base}index.html`); await page.waitForTimeout(4600);
  const frames = await page.evaluate(() => window.frames16), drawn = frames.filter(f => f.done);
  assert.ok(frames.length > 20);
  const empty = drawn.filter(f => f.o < 0.5 || f.size < 60 || f.mid < 0 || f.mid > 900);
  const gap = empty.length ? empty.at(-1).t - empty[0].t : 0;
  assert.ok(gap < 350, `centro vazio por ${gap.toFixed(0)} ms`);
  assert.ok(await page.evaluate(() => !!document.querySelector('link[rel=preload][href*="mini.webp"]')) || frames.every(f => f.mini), 'o mini Arthx vem pré-carregado');
  await context.close();
});

test('16. com a imagem dele ainda na rede, a abertura já mostra o Arthx, borrado, e troca pela nítida', async () => {
  const p = await site.open('404.html', { ...DESKTOP, js: false }), context = await p.context().browser().newContext({ ...DESKTOP }), page = await context.newPage();
  await p.context().close();
  let arrive; const held = new Promise(r => { arrive = r; });
  await page.addInitScript(() => sessionStorage.setItem('arthx-abertura', '1'));   // sem a entrada animada, ele fica parado no lugar
  await page.route('**/vendor/three/**', r => r.abort()); await page.route('**/arthx-*.webp', async r => { await held; await r.continue(); });
  await page.goto(`${site.base}index.html`, { waitUntil: 'commit' }); await page.waitForFunction(() => document.documentElement.dataset.ready === '1' && performance.getEntriesByName('first-contentful-paint').length);
  const color = async () => {
    const { x, y } = await page.evaluate(() => { const r = document.querySelector('.perch--hero').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.7 }; });
    const shot = (await page.screenshot({ clip: { x, y, width: 2, height: 2 } })).toString('base64');
    return page.evaluate(async data => { const i = new Image(); i.src = `data:image/png;base64,${data}`; await i.decode(); const c = new OffscreenCanvas(1, 1).getContext('2d'); c.drawImage(i, 0, 0); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); }, shot);
  };
  const [r, g] = await color(); assert.ok(r > 120 && g < 90, `no centro havia rgb(${r}, ${g}, …)`);
  arrive(); await page.waitForFunction(() => { const i = document.querySelector('#arthxInicial'); return i.complete && i.naturalWidth === 800 && getComputedStyle(i).backgroundImage === 'none'; });
  const [r2, g2] = await color(); assert.ok(r2 > 120 && g2 < 90, `com a imagem, rgb(${r2}, ${g2}, …)`);
  await context.close();
});

test('17. botão desligado parece desligado', async () => {
  const p = await site.open();
  await p.evaluate(() => site.tour.start()); await settled(p);
  const [off, on] = await p.evaluate(() => { const [, back, next] = document.querySelectorAll('.tour .acts button'); return [back, next].map(b => [b.disabled, getComputedStyle(b).cursor, getComputedStyle(b).color]); });
  assert.equal(off[0], true); assert.notEqual(off[1], 'pointer'); assert.notEqual(off[2], on[2]);
  await p.context().close();
});

test('17. movimento reduzido vale mesmo sem JavaScript', async () => {
  const p = await site.open('index.html', { ...DESKTOP, js: false, reducedMotion: 'reduce' });
  const slow = await p.evaluate(() => [...document.querySelectorAll('*')].filter(n => getComputedStyle(n).transitionDuration.split(', ').concat(getComputedStyle(n).animationDuration.split(', ')).some(d => parseFloat(d) > 0.011)).length);
  assert.equal(slow, 0);
  await p.context().close();
});

test('18. com movimento reduzido no sistema, nada de 3D é baixado até a pessoa ligar as animações', async () => {
  const p = await site.open('404.html', { ...DESKTOP, js: false }), context = await p.context().browser().newContext({ ...DESKTOP, reducedMotion: 'reduce' }), page = await context.newPage(), heavy = [];
  await p.context().close();
  page.on('request', r => { if (/three|\.glb/.test(r.url())) heavy.push(r.url().split('/').at(-1)); });
  await page.goto(`${site.base}index.html`); await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await page.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' })); await page.waitForTimeout(2500);
  assert.deepEqual(heavy, []);
  await page.click('#ilhaMenu'); await page.click('#ajusteMovimento');
  await page.waitForFunction(() => document.querySelector('.stage.is-3d'), null, { timeout: 45_000 });
  assert.ok(heavy.some(f => f.startsWith('three')) && heavy.some(f => f.includes('.glb')));
  await page.reload(); await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.motion), 'ligado', 'a escolha da pessoa vale mais que a do sistema na próxima visita');
  await context.close();
});

test('18. som recusado pelo navegador vira uma explicação, não um botão mudo', async () => {
  const p = await site.open();
  await p.evaluate(() => { site.audio.enable = () => Promise.resolve(false); });
  await p.click('#ilhaMenu'); await p.click('#ajusteSom');
  await p.waitForFunction(() => document.querySelector('#ajusteSomAviso').getClientRects().length > 0 && document.querySelector('#ajusteSomAviso').textContent.trim().length > 20);
  assert.equal(await p.getAttribute('#ajusteSom', 'aria-pressed'), 'false');
  await p.context().close();
});

test('18. aparelho sem WebGL não baixa a biblioteca 3D nem as peças, e não registra erro', async () => {
  const p = await site.open('index.html', { ...DESKTOP, gl: false, init: () => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); }; } });
  await p.waitForTimeout(2500);
  const heavy = await p.evaluate(() => performance.getEntriesByType('resource').map(e => e.name).filter(n => /vendor\/three|\.glb|actor-3d/.test(n)));
  assert.deepEqual(heavy, []); assert.deepEqual(p.problems, []);
  assert.ok(await p.locator('.stage img').first().isVisible(), 'o Arthx segue em imagem');
  await p.context().close();
});

test('19. voltar pelo navegador leva o foco à parte que ficou na tela', async () => {
  const p = await site.open();
  await p.click('.island__links a:has-text("Projetos")'); await settled(p);
  await p.evaluate(() => site.nav.go('contato')); await settled(p);
  assert.equal(await p.evaluate(() => document.activeElement.id), 't-cont');
  await p.goBack(); await p.waitForFunction(() => location.hash === '#projetos'); await settled(p); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ tag: document.activeElement.tagName, seen: document.activeElement.getBoundingClientRect(), h: innerHeight }));
  assert.match(r.tag, /^H[123]$/); assert.ok(r.seen.bottom > 0 && r.seen.top < r.h, 'o título com foco está na tela');
  await p.context().close();
});

test('19. duas navegações seguidas: vale a última', async () => {
  const p = await site.open();
  await p.evaluate(() => { window.ends = []; site.bus.on('nav:end', ({ dest }) => window.ends.push(dest.id)); site.nav.go('contato'); setTimeout(() => site.nav.go('sobre'), 220); });
  await p.waitForFunction(() => window.ends.length > 0); await settled(p); await p.waitForTimeout(400);
  assert.deepEqual(await p.evaluate(() => window.ends), ['sobre']);
  assert.equal(await p.evaluate(() => document.activeElement.id), 't-sobre');
  await p.context().close();
});

test('19. quem mexe em outra coisa durante a viagem não perde o foco', async () => {
  const p = await site.open();
  await p.evaluate(() => site.nav.go('contato'));
  await p.waitForTimeout(120);
  await p.click('#ilhaBusca'); await p.keyboard.type('human');
  await p.waitForTimeout(2600);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'buscaCampo');
  await p.context().close();
});
