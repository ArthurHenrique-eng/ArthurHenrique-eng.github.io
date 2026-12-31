// Os títulos nascem e ficam com a mesma letra: nada anima fonte, largura, peso ou espaço de texto visível.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP, PHONE, lab, settled } from './apoio.mjs';

let site;
before(async () => { site = await lab(); });
after(() => site.close());

const TITLES = 'h1, h2, h3, h4, .title, .flow__title, summary';
/** A letra de cada título, as quebras de linha e qualquer sobra de animação no próprio elemento. */
const read = (page) => page.evaluate((q) => {
  const lines = (n) => { const r = document.createRange(); r.selectNodeContents(n); return new Set([...r.getClientRects()].filter((b) => b.width > 1).map((b) => Math.round(b.top - n.getBoundingClientRect().top))).size; };
  return Object.fromEntries([...document.querySelectorAll(q)].filter((n) => n.closest('main') && !n.closest('[hidden], .flow__stage, .order__form, .ask, .tech__proof') && n.getClientRects().length).map((n) => {
    const s = getComputedStyle(n), one = n.matches('.title');
    return [n.id || n.textContent.trim().slice(0, 40), [s.fontFamily, s.fontStretch, s.fontWeight, s.fontSize, s.letterSpacing, one ? lines(n) : 0, n.querySelectorAll('span').length, n.dataset.wide ?? '', /font|letter/.test(n.getAttribute('style') ?? '')].join(' | ')];
  }));
}, TITLES);
const same = (now, was, when) => { for (const id of Object.keys(was)) assert.equal(now[id], was[id], `${id}, ${when}`); };
/** Lê a letra dos títulos a cada quadro, para pegar também o estado de meio de caminho. */
const watch = (page) => page.evaluate(() => {
  window.fonts = new Map();
  const look = () => {
    for (const n of document.querySelectorAll('.title, .hero__word, main h3')) { const s = getComputedStyle(n), key = n.id || n.textContent.trim().slice(0, 40); (window.fonts.get(key) ?? window.fonts.set(key, new Set()).get(key)).add([s.fontFamily, s.fontStretch, s.fontWeight, s.letterSpacing, s.fontSize].join(' ')); }
    window.looking = requestAnimationFrame(look);
  };
  look();
});
const changed = (page) => page.evaluate(() => [...window.fonts].filter(([, all]) => all.size > 1).map(([name, all]) => [name, [...all].slice(0, 3)]));

for (const [name, size] of [['notebook', DESKTOP], ['celular', PHONE]]) {
  test(`no ${name}, rolar até cada título não muda a letra dele em nenhum quadro`, async () => {
    const page = await site.open('index.html', size), was = await read(page);
    assert.ok(was['t-form'], 'o título de #formacao está na conta');
    await watch(page);
    for (const id of await page.locator('main .title').evaluateAll((all) => all.map((n) => n.id).filter(Boolean))) {
      await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }), id);
      await page.waitForTimeout(160);
    }
    await page.evaluate(() => document.getElementById('formacao').scrollIntoView({ behavior: 'instant' }));
    await page.waitForTimeout(1200);
    assert.deepEqual(await changed(page), []);
    same(await read(page), was, 'depois de rolar');
    await page.context().close();
  });
}

test('interromper as animações, ligar e desligar o movimento e navegar pelo mapa e pela busca deixa os títulos iguais', async () => {
  const page = await site.open(), was = await read(page), leftovers = () => page.evaluate(() => document.querySelectorAll('.title[style*="font"], .title span, [data-wide]').length);
  await watch(page);
  // No meio da entrada de cada parte: as animações são cortadas à força e o movimento muda de ideia.
  for (const id of ['formacao', 'tecnologias', 'ia', 'contato']) {
    await page.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
    await page.waitForTimeout(120);
    await page.evaluate(() => { window.gsap.globalTimeline.getChildren(true, true, false).forEach((t) => { if (!t.scrollTrigger) t.kill(); }); });
    await page.evaluate(() => window.site.motion.setCalm(true));
    await page.waitForTimeout(60);
    await page.evaluate(() => window.site.motion.setCalm(false));
    same(await read(page), was, `depois de interromper em ${id}`);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(150);
  same(await read(page), was, 'com movimento reduzido no aparelho');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Pelo mapa do Arthx, como a pessoa faria.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.locator('#ilhaArthx').click();
  await page.locator('.radial [data-id="formacao"]').click();
  await page.waitForFunction(() => document.activeElement?.id === 't-form');
  await settled(page);
  same(await read(page), was, 'depois do mapa');
  // Pela busca geral.
  await page.keyboard.press('Control+k');
  await page.keyboard.type('experiência');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  await settled(page);
  same(await read(page), was, 'depois da busca');
  assert.deepEqual(await changed(page), [], 'nenhum quadro com outra letra');
  assert.equal(await leftovers(), 0, 'sobrou estilo, linha presa ou marca de animação em um título');
  await page.context().close();
});

test('nas páginas de projetos, experiências e currículo a letra dos títulos também não muda', async () => {
  for (const url of ['projetos.html', 'experiencias.html', 'curriculo.html']) {
    const page = await site.open(url, { ...DESKTOP, plain: url === 'curriculo.html' });
    await watch(page);
    const was = await read(page);
    for (let y = 0; y < 4000; y += 500) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(60); }
    assert.deepEqual(await changed(page), [], url);
    same(await read(page), was, url);
    await page.context().close();
  }
});
