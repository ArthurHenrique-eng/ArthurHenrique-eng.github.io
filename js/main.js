// Portfolio: monta os sistemas e liga um ao outro.
// Cada sistema sobe isolado (core/boot.js): se o arquivo faltar ou a montagem der erro, o nome dele vai para o
// console e os demais seguem. Por isso só o mínimo é importado de forma fixa.
import { absent, failures, load, note } from './core/boot.js';
import { Bus } from './core/bus.js';
import { $, $$, inPlace, modal, wait } from './core/dom.js';

const page = document.body.dataset.page;
const bus = new Bus();
/** O armazenamento do navegador, ou um de mentira quando ele está bloqueado. */
const store = (name) => {
  try { const real = window[name]; real.getItem('arthx'); return real; }
  catch { const kept = new Map(); return { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, String(v)); }, removeItem: (k) => { kept.delete(k); } }; }
};
const session = store('sessionStorage');
const saving = !!navigator.connection?.saveData;
const later = (fn, timeout = 2500) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, 300));
/** O que só fica pronto no fim. Até lá, chamar qualquer um deles não faz nada, em vez de derrubar quem chamou. */
let acts = absent(), contact = absent(), certs = absent(), techs = absent(), filter = absent(), assistant = absent(), cases = absent();
let ambient = absent({ sharing: () => ({ name: 'este site', title: document.title, url: location.href }) }), order = absent({ look: null });

// ------------------------------------------------------------------- base
const prefs = await load('preferências', () => import('./core/preferences.js'), (m) => new m.Preferences(store('localStorage')), { get: () => undefined });
const motion = await load('movimento', () => import('./core/motion.js'), (m) => new m.MotionSystem({ bus, prefs }), { calm: true, gsap: null, system: { matches: false }, morph: (box, change) => { change(); return Promise.resolve(); } });
const [theme, audio, nav, visit, lines, paths] = await Promise.all([
  load('cores', () => import('./core/theme.js'), (m) => new m.ThemeManager({ bus, prefs }), { accents: [], accent: 'vermelho', backgrounds: [], background: 'preto' }),
  load('som', () => import('./core/audio.js'), (m) => new m.AudioManager({ bus, prefs }), { enabled: false, volume: 0.6, enable: () => Promise.resolve(false) }),
  load('navegação', () => import('./core/navigation.js'), (m) => new m.Navigation({ bus, motion, page }), { section: null, go: (id) => { location.hash = id; return true; } }),
  load('visitante', () => import('./core/visit.js'), (m) => new m.Visit({ bus, session }), { path: null, intent: null }),
  load('falas', () => import('./data/falas.js'), (m) => m, { lineFor: () => null, TALKS: [], ACCENT: {}, BACKGROUND: {}, TECH: {}, DONE: {} }),
  load('caminhos', () => import('./data/caminhos.js'), (m) => m.PATHS, {}),
]);

// ------------------------------------------------------------------ Arthx
let CONTEXTS = {};
const engine = await load('personalidade', () => import('./arthx/personality-engine.js'), (m) => {
  ({ CONTEXTS } = m);
  return new m.PersonalityEngine({ emit: (type, detail) => bus.emit(`personality:${type}`, detail) });
}, { state: { context: 'inicio', priority: 'context', outfit: null, expression: 'neutro', personality: 'padrao' }, behaviour: null });
const newImage = await load('Arthx em imagem', () => import('./arthx/actor-image.js'), (m) => (stage, img) => new m.ImageActor({ stage, img, motion }));
const arthx = await load('Arthx', () => import('./arthx/controller.js'), (m) => new m.ArthxController({ bus, motion, audio, home: $('#ilhaArthx'), bar: $('.island__bar'), actorFor: newImage }),
  { hosts: new Map(), said: new Set(), stage: document.createElement('div'), actor: absent(), host: null, flight: null, visible: false, glancing: null });
const wardrobe = await load('guarda-roupa', () => import('./arthx/wardrobe-manager.js'), (m) => new m.WardrobeManager({ actor: arthx.actor }), { current: null, has: () => false, ready: () => Promise.resolve(), setActor: () => Promise.resolve() });
const animation = await load('gestos', () => import('./arthx/animation-manager.js'), (m) => new m.AnimationManager({ actor: arthx.actor, wardrobe, audio, expression: () => engine.state.expression }), { running: null });
const poke = await load('cutucadas', () => import('./arthx/poke.js'), (m) => new m.Poke({ engine, animation, audio, session }), { count: 0, hit: () => ({ say: '', count: 0, rare: false }) });

/** Roupas com algo na cabeça: o balão de fala sobe um pouco. */
const HATS = ['churrasplan', 'student', 'humor', 'developer', 'enemtri', 'champion', 'birthday'];
bus.on('personality:change', ({ state }) => {
  animation.cancel();
  arthx.stage.classList.toggle('has-hat', HATS.includes(state.outfit));
  const dress = () => wardrobe.apply(state, { instant: !!arthx.flight && wardrobe.has(state.outfit) });
  if (arthx.flight && state.outfit !== wardrobe.current) arthx.atTop(dress); else dress();   // no ar, troca no alto do pulo e pousa vestido
});
bus.on('personality:behaviour', ({ id }) => { if (arthx.visible && !arthx.flight && !arthx.glancing && !motion.calm) animation.play(id); });
bus.on('personality:behaviour:end', () => animation.cancel());

// ----------------------------------------------------------------- janelas
const busy = () => !!$('dialog[open]');
const fields = { bus, motion, audio, nav, engine, arthx, animation, visit };
const [radial, show, tour, palette, help, dressing, share] = await Promise.all([
  load('mapa do Arthx', () => import('./ui/radial.js'), (m) => new m.RadialMenu({ ...fields, poke, onFitting: () => dressing.open($('#ilhaArthx')) })),
  load('apresentação', () => import('./ui/presentation.js'), (m) => new m.ProjectPresentation({ ...fields, onShare: (id, from) => share.open(ambient.sharing(id, page), from) })),
  load('visita guiada', () => import('./ui/tour.js'), (m) => new m.GuidedTour({ ...fields, page })),
  load('busca', () => import('./ui/palette.js'), (m) => new m.Palette({ audio, state: () => ({ calm: motion.calm, sound: audio.enabled, light: theme.isLight }), onRun: (run, from) => soon(() => perform(run, from)), onAsk: (question) => soon(() => ask(question)), onHelp: () => help.open() })),
  load('atalhos', () => import('./ui/palette.js'), (m) => m.shortcutsHelp({ audio })),
  load('provador', () => import('./ui/dressing.js'), (m) => new m.DressingRoom({ ...fields, wardrobe })),
  load('compartilhar', () => Promise.all([import('./ui/contact.js'), import('./core/share.js'), import('./data/mensagens.js')]), ([c, s, d]) => c.shareMenu({ audio, modal, nativeShare: s.nativeShare, shareLinks: d.shareLinks, onDone: done })),
]);
const down = (name) => failures.some((f) => f.name === name);
/** Se o mapa não subiu, clicar no Arthx abre a busca, que leva aos mesmos lugares. */
const openMap = (from) => (down('mapa do Arthx') ? palette : radial).open(from);
const island = await load('cápsula', () => import('./ui/island.js'), (m) => new m.Island({
  ...fields, theme, onArthx: openMap, onSearch: (from) => palette.open(from), onTour: (from) => tour.start(from), onFitting: (from) => dressing.open(from), onHelp: (from) => help.open(from), onShare: (from) => share.open(ambient.sharing(nav.section ?? 'inicio', page), from),
}));
/** O foco volta primeiro a quem abriu a janela; a ação vem logo depois. */
const soon = (fn) => setTimeout(fn, 0);

// ------------------------------------------------------- página e Arthx
/** Partes sem lugar próprio para ele: o Arthx fica na vizinha. */
const FIRST = { inicio: 'inicio', projetos: 'todos-projetos', experiencias: 'todas-experiencias' };
const HOST = { resumo: 'sobre', projetos: 'human3d', certificados: 'formacao', duvidas: 'contato' };
let section = null, started = false, travelling = false, trip = 0;
const spot = () => HOST[section] ?? section;
const lookFor = (id) => (id === 'inicio' && visit.path ? paths[visit.path] : id === 'briefing' ? order.look : null) ?? null;
const free = () => started && !busy() && !travelling;

/** Leva o Arthx e a roupa à parte atual. Espera a roupa por um instante, para ele pousar já vestido. Devolve false se algo o interrompeu. */
async function follow() {
  const id = spot();
  if (!CONTEXTS[id] || !arthx.hosts.has(id)) return true;
  const turn = ++trip, look = lookFor(id);
  await Promise.race([wardrobe.ready((look ?? CONTEXTS[id]).outfit), wait(700)]);
  if (turn !== trip || !free()) return false;
  arthx.goTo(id);
  engine.setContext(id, { look });
  if (tour.isOn === true) engine.setContext(id, { look, priority: 'presentation' });   // guiando, ele se veste para onde a pessoa está e não cochila
  return true;
}
/** Baixa roupas antes da hora. Quem pediu economia de dados só baixa a que vai usar. */
const ahead = (ids) => { if (!saving) wardrobe.ahead([...new Set(ids.map((id) => (lookFor(id) ?? CONTEXTS[id])?.outfit).filter(Boolean))]); };
const seats = $$('[data-host]'), order0 = seats.map((s) => s.dataset.host);
/** As roupas das partes vizinhas. Na abertura, só a da próxima: quem não rolar não baixa o resto. */
const around = () => { const at = order0.indexOf(spot()); if (at >= 0) later(() => ahead(at ? order0.slice(at - 1, at + 3) : order0.slice(1, 2))); };
const near = new Set();
/** Com a página mais curta, a abertura já tem várias partes por perto. Enquanto a pessoa não rola, só a primeira conta. */
const nearby = () => ahead([...near].filter((id) => scrollY > 2 || order0.indexOf(id) < 2));
addEventListener('scroll', nearby, { passive: true, once: true });
if (window.IntersectionObserver) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) near[e.isIntersecting ? 'add' : 'delete'](e.target.dataset.host);
    nearby();
  }, { rootMargin: '100% 0px' });
  for (const s of seats) seen.observe(s);
}
bus.on('arthx:3d', () => { nearby(); around(); });

const story = await load('leitura', () => import('./arthx/scroll-story.js'), (m) => new m.ScrollStory({ bus, motion, arthx, animation, engine, follow, free }));
bus.on('section:change', ({ id }) => { section = id; if (!started) return; if (!travelling) story.section(id); around(); });
bus.on('nav:start', ({ dest, here }) => {
  if (!here) return;
  travelling = true;
  trip++;
  engine.setContext(dest.context, { priority: 'navigation', look: lookFor(dest.context) });
  const target = dest.hash && dest.hash !== 'inicio' ? document.getElementById(dest.hash) : null;
  arthx.ride(!!target && target.getBoundingClientRect().top > 0);
});
bus.on('nav:end', async () => {
  travelling = false;
  arthx.host = null;                                              // ele viajou na cápsula: precisa pousar mesmo que a parte seja a mesma
  if (!arthx.hosts.has(spot())) arthx.goHome(); else if (!(await follow())) story.pending = true;
  if (!travelling) engine.clear('navigation');
});
bus.on('arthx:poke', () => { if (!busy()) openMap($('#ilhaArthx')); });
let hovered = -Infinity;
bus.on('arthx:hover', () => { if (busy() || engine.behaviour || performance.now() - hovered < 2600) return; hovered = performance.now(); animation.play('feliz'); });
/** A frase de chegada, uma vez só e em poucas partes: em toda seção, o balão vira ruído. */
const greet = (host) => { if (!lines.TALKS.includes(host)) return; const line = lines.lineFor(host, visit.path); if (line) arthx.sayOnce(host, line); };
bus.on('arthx:land', () => { if (page === 'inicio' && !busy()) motion.dip(arthx.perch); });
bus.on('arthx:land', ({ host }) => { if (!busy() && tour.isOn !== true) greet(host); });
bus.on('theme:accent', (accent) => { if (started) arthx.say(lines.ACCENT[accent]); });
bus.on('theme:background', (background) => { if (started) arthx.say(lines.BACKGROUND[background]); });
for (const w of ['radial', 'show', 'dress']) { bus.on(`${w}:open`, () => { trip++; engine.stop(); }); bus.on(`${w}:close`, () => { if (!motion.calm) engine.start(); soon(() => { story.pending = true; story.settle(); }); }); }
bus.on('motion:change', (calm) => { if (calm) engine.stop(); else { engine.start(); bring3D(); } });

// ------------------------------------------------------------------ ações
/** Algo deu certo: ele comenta e comemora baixo. Só ao concluir o briefing ele se permite mais. */
function done(kind) {
  arthx.say(lines.DONE[kind], 4);
  if (!engine.behaviour) animation.play('feliz');
}
[acts, ambient, contact] = await Promise.all([
  load('ações', () => import('./ui/acts.js'), (m) => m.initActs({
    audio, motion, theme, nav, onDone: done,
    copy: (kind) => contact.copyKind(kind, null, done),
    here: () => ambient.sharing(nav.section ?? 'inicio', page),
    windows: { visita: (from) => tour.start(from), radial: openMap, provador: (from) => dressing.open(from), atalhos: (from) => help.open(from), compartilhar: (from) => share.open(ambient.sharing(nav.section ?? 'inicio', page), from) },
  })),
  load('entorno', () => import('./ui/ambient.js'), (m) => m, { sharing: () => ({ name: 'este site', title: document.title, url: location.href }) }),
  load('contato', () => import('./ui/contact.js'), (m) => m),
]);
const KEEP = { tech: 'arthx-tecnologia', ask: 'arthx-pergunta' };
/** Vai a uma parte da página inicial e termina lá o que foi pedido, mesmo vindo de outra página. */
function onHome(key, value, there) {
  if (page === 'inicio') { there(value); return; }
  session.setItem(KEEP[key], value);
  nav.go(key === 'tech' ? 'tecnologias' : 'duvidas');
}
const openTech = (id) => onHome('tech', id, () => { nav.go('tecnologias', { focus: false, at: techs.at }); techs.focus(id); });
const ask = (question) => onHome('ask', question, () => { nav.go('duvidas', { focus: false }); assistant.ask(question, { focus: true }); });
function perform(run, from) {
  if (run.act) acts.run(run.act, from);
  else if (run.go) nav.go(run.go);
  else if (run.project) show.open(run.project, from);
  else if (run.tech) openTech(run.tech);
  else if (run.certificate) certs.open(run.certificate, from);
}

// ------------------------------------------------------------- conteúdo
// A altura da página mudou. O `true` espera a rolagem parar: medir no meio dela cancelaria a viagem até uma seção.
const layout = () => { window.ScrollTrigger?.refresh(true); if (started) nav.settle(); nav.read(); };
[certs, techs, filter, order, assistant, cases] = await Promise.all([
  load('certificados', () => import('./ui/certificates.js'), (m) => m.initCertificates({ audio, onFilter: layout, onClose: (row) => { if (row && story.look(row, { seconds: 1.1, now: true })) arthx.actor.gesture('nod'); } })),
  load('tecnologias', () => import('./ui/tech.js'), (m) => m.initTech({ audio, motion, nav, onProject: (id, from) => show.open(id, from), onCourse: (id, from) => certs.open(id, from), onPick: (id, chip, panel) => { story.react(chip, panel); if (spot() === 'tecnologias') arthx.say(lines.TECH[id]); } })),
  load('filtro de projetos', () => import('./ui/projects.js'), (m) => m.initProjects({ audio, onChange: () => {
    layout();
    const h = arthx.hosts.get(arthx.host);
    if (h && !h.perch.getClientRects().length) { arthx.goTo('todos-projetos'); engine.setContext('todos-projetos'); }   // o cartão dele saiu da lista
  } })),
  load('montador de briefing', () => import('./ui/order.js'), (m) => new m.OrderBuilder({
    audio, motion, session,
    onStep: (step, { problem } = {}) => { if (spot() === 'briefing' && !busy()) engine.setContext('briefing', { look: order.look }); arthx.say(problem ? 'Falta uma resposta aqui.' : step.say); },
    onDone: () => {
      engine.setContext(engine.state.context, { priority: 'manual', seconds: 6, look: { outfit: 'champion', expression: 'animado', personality: engine.state.personality } });
      audio.play('assinatura');
      animation.play('comemorar');
      arthx.say(lines.DONE.briefing, 6);
    },
  })),
  load('assistente', () => import('./ui/assistant.js'), (m) => new m.Assistant({ bus, audio, motion, visit, onLink: (link, from) => perform(link, from), onAnswer: (said) => { if (!engine.behaviour) animation.play(said.out ? 'inclinar' : 'concordar'); } })),
  load('demonstrações', () => import('./ui/cases.js'), (m) => m.initCases({ audio, motion, arthx, animation, onError: note, onLayout: layout })),
  load('fluxo com IA', () => import('./ui/flow.js'), (m) => m.initFlow({ audio, motion, arthx })),
  load('caminhos do visitante', () => import('./ui/hero.js'), (m) => m.initPaths({ bus, visit, audio, motion, arthx, onPath: (path, line) => { if (spot() === 'inicio') engine.setContext('inicio', { look: lookFor('inicio') }); arthx.say(line, 4.4); } })),
  load('nome elástico', () => import('./ui/hero.js'), (m) => m.initName({ motion, arthx, busy })),
  load('leitura do resumo', () => import('./ui/hero.js'), (m) => m.initPitch({ audio, arthx, story })),
  load('botões de copiar', () => import('./ui/contact.js'), (m) => m.initCopies({ onDone: done })),
  load('intenção de contato', () => import('./ui/contact.js'), (m) => m.initIntent({ bus, visit, audio })),
  load('formulário', () => import('./ui/contact.js'), (m) => m.initForm({ visit, onDone: () => { done('mensagem'); animation.play('comemorar'); } })),
  load('luz do fundo', () => import('./ui/ambient.js'), (m) => m.initGlow({ motion })),
  load('voltar ao topo', () => import('./ui/ambient.js'), (m) => m.initTop({ bus, nav })),
  load('botões de compartilhar', () => import('./ui/ambient.js'), (m) => m.initShare({ menu: share })),
]);

// Na página de projetos, o Arthx vai até o cartão que a pessoa aponta.
if (page === 'projetos') for (const tile of $$('.tile')) {
  let aiming;
  tile.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(aiming);
    aiming = setTimeout(() => { if (tile.matches(':hover') && free()) { arthx.goTo(tile.dataset.host); engine.setContext(tile.dataset.host); } }, 160);
  });
}

// ------------------------------------------------------------ inatividade
let resting;
const awake = () => {
  clearTimeout(resting);
  engine.clear('idle');
  resting = setTimeout(() => engine.setContext('inatividade', { priority: 'idle' }), 45_000);
};
for (const t of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart']) addEventListener(t, awake, { passive: true });
awake();

// ------------------------------------------------------------- começar
nav.settle();                                                     // as partes interativas mudaram a altura da página
nav.watch();
{
  const id = CONTEXTS[spot()] && arthx.hosts.has(spot()) ? spot() : FIRST[page];
  engine.setContext(id, { look: lookFor(id) });
  arthx.start(id);
}
started = true;
inPlace(() => motion.startScroll());
story.start();
if (!motion.calm) engine.start();
around();

if (page === 'inicio') {
  const waiting = { tech: session.getItem(KEEP.tech), ask: session.getItem(KEEP.ask) };
  for (const key of Object.values(KEEP)) session.removeItem(key);
  const hint = () => arthx.sayOnce('oi', matchMedia('(pointer: coarse)').matches ? 'Toque em mim para começar.' : 'Clique em mim para começar.', 5);
  if (tour.pending === true) tour.start();
  else if (waiting.tech) openTech(waiting.tech);
  else if (waiting.ask) ask(waiting.ask);
  else await load('abertura', () => import('./ui/hero.js'), (m) => m.opening({ motion, arthx, audio, session, hint }));
} else setTimeout(() => { if (!busy()) greet(arthx.host); }, 900);   // nas outras páginas ele já está no lugar: cumprimenta de lá

// ---------------------------------------------------------------- Arthx 3D
let model = null, able = null;
/** O aparelho desenha em 3D? Pergunta antes de baixar a biblioteca e as peças. */
function draws3D() {
  try { const gl = document.createElement('canvas').getContext('webgl2'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return Boolean(gl); } catch { return false; }
}
/** O modelo entra depois do conteúdo. Com as animações desligadas ele não é baixado: a imagem basta. */
function bring3D() {
  if (model || motion.calm || saving || down('Arthx') || !(able ??= draws3D())) return model ?? Promise.resolve();
  model = (async () => {
    const { Actor3D } = await import('./arthx/actor-3d.js');
    const actor = await Actor3D.create({ stage: arthx.stage, motion });
    actor.setExpression(engine.state.expression);
    await wardrobe.setActor(actor, engine.state);
    animation.cancel();
    animation.setActor(actor);
    arthx.setActor(actor);
    actor.onlost = () => {                                         // a placa de vídeo soltou o canvas: volta à imagem
      const img = newImage(arthx.stage, arthx.img);
      actor.dispose();
      animation.setActor(img);
      arthx.setActor(img);
      wardrobe.setActor(img, engine.state);
    };
    bus.emit('arthx:3d', actor);
  })().catch((e) => console.warn('Arthx segue em imagem: o 3D não abriu neste aparelho.', e));
  return model;
}
const whenIdle = () => later(bring3D);
if (document.readyState === 'complete') whenIdle(); else addEventListener('load', whenIdle, { once: true });

const root = document.documentElement.dataset;
if (failures.length) root.failed = failures.map((f) => f.name).join(', ');
root.ready = '1';
export const portfolio = { bus, prefs, motion, theme, audio, nav, visit, engine, arthx, wardrobe, animation, poke, radial, show, tour, island, story, palette, help, dressing, share, certs, techs, filter, order, assistant, cases, perform, failures };
