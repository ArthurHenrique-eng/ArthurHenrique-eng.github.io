// Portfolio: monta os sistemas e liga um ao outro. Se um falhar, os demais seguem.
import { Bus } from './core/bus.js';
import { $, $$ } from './core/dom.js';
import { Preferences } from './core/preferences.js';
import { MotionSystem } from './core/motion.js';
import { ThemeManager } from './core/theme.js';
import { AudioManager } from './core/audio.js';
import { Navigation } from './core/navigation.js';
import { Island } from './ui/island.js';
import { RadialMenu } from './ui/radial.js';
import { ProjectPresentation } from './ui/presentation.js';
import { GuidedTour } from './ui/tour.js';
import { initCertificates, initContact, initCopy, initFilter, initTech } from './ui/sections.js';
import { CONTEXTS, PersonalityEngine } from './arthx/personality-engine.js';
import { WardrobeManager } from './arthx/wardrobe-manager.js';
import { AnimationManager } from './arthx/animation-manager.js';
import { ArthxController } from './arthx/controller.js';
import { ImageActor } from './arthx/actor-image.js';
import { ScrollStory } from './arthx/scroll-story.js';

const page = document.body.dataset.page;
const bus = new Bus();
const prefs = new Preferences();
const motion = new MotionSystem({ bus, prefs });
const theme = new ThemeManager({ bus, prefs });
const audio = new AudioManager({ bus, prefs });
const nav = new Navigation({ bus, motion, page });

// ------------------------------------------------------------------ Arthx
const engine = new PersonalityEngine({ emit: (type, detail) => bus.emit(`personality:${type}`, detail) });
const arthx = new ArthxController({ bus, motion, audio, home: $('#ilhaArthx'), actorFor: (stage, img) => new ImageActor({ stage, img, motion }) });
const wardrobe = new WardrobeManager({ actor: arthx.actor });
const animation = new AnimationManager({ actor: arthx.actor, wardrobe, audio, expression: () => engine.state.expression });
const HATS = ['churrasplan', 'student', 'humor', 'developer', 'enemtri'];
bus.on('personality:change', ({ state }) => {
  animation.cancel();
  wardrobe.apply(state);
  arthx.stage.classList.toggle('has-hat', HATS.includes(state.outfit));   // o balão de fala sobe um pouco
});
bus.on('personality:behaviour', ({ id }) => { if (arthx.visible && !arthx.flight && !arthx.glancing && !motion.calm) animation.play(id); });
bus.on('personality:behaviour:end', () => animation.cancel());

const radial = new RadialMenu({ bus, motion, audio, nav, engine, arthx, animation });
const show = new ProjectPresentation({ bus, motion, audio, engine, arthx, animation });
const tour = new GuidedTour({ bus, nav, engine, audio, page });
const island = new Island({ bus, motion, audio, theme, prefs, onArthx: from => radial.open(from), onTour: () => tour.start() });

// ------------------------------------------------------- página e Arthx
const busy = () => radial.dialog.open || show.isOpen;
let started = false, travelling = false, section = null;
const HOST = { certificados: 'formacao', duvidas: 'contato' };

function follow() {
  const id = HOST[section] ?? section;
  if (!CONTEXTS[id]) return;
  if (arthx.hosts.has(id)) { arthx.goTo(id); engine.setContext(id); }
}
const story = new ScrollStory({ bus, motion, arthx, animation, engine, follow, free: () => started && !busy() && !travelling });
bus.on('section:change', ({ id }) => { section = id; if (started && !travelling) story.section(id); });
bus.on('nav:start', ({ dest, here }) => {
  if (!here) return;
  travelling = true;
  engine.setContext(dest.context, { priority: 'navigation' });
  const target = dest.hash && dest.hash !== 'inicio' ? document.getElementById(dest.hash) : null;
  arthx.ride(!!target && target.getBoundingClientRect().top > 0);
});
bus.on('nav:end', ({ dest }) => {
  travelling = false;
  const id = arthx.hosts.has(dest.context) ? dest.context : HOST[section] ?? section;
  if (arthx.hosts.has(id)) { arthx.host = null; arthx.goTo(id); engine.setContext(id); } else arthx.goHome();
  engine.clear('navigation');
});
bus.on('arthx:poke', () => { if (!busy()) radial.open($('#ilhaArthx')); });
let hovered = 0;
bus.on('arthx:hover', () => { if (busy() || engine.behaviour || performance.now() - hovered < 2600) return; hovered = performance.now(); animation.play('feliz'); });
bus.on('arthx:land', ({ host }) => { const line = CONTEXTS[host]?.say; if (line && !busy() && !tour.isOn && page === 'inicio') arthx.sayOnce(host, line); });
for (const t of ['radial:open', 'show:open']) bus.on(t, () => engine.stop());
for (const t of ['radial:close', 'show:close']) bus.on(t, () => { if (!motion.calm) engine.start(); story.settle(); });
bus.on('motion:change', calm => { if (calm) engine.stop(); else engine.start(); });

// Na página de projetos, o Arthx vai até o cartão que a pessoa aponta.
if (page === 'projetos') for (const tile of $$('.tile')) tile.addEventListener('pointerenter', e => {
  if (e.pointerType !== 'mouse' || busy() || travelling) return;
  clearTimeout(tile.dataset.t);
  tile.dataset.t = setTimeout(() => { if (tile.matches(':hover') && !busy()) { arthx.goTo(tile.dataset.host); engine.setContext(tile.dataset.host); } }, 160);
});

// ------------------------------------------------------------- seções
const certs = initCertificates({ audio, onClose: row => { if (story.look(row, { seconds: 1.1, now: true })) arthx.actor.gesture('nod'); } });
initTech({ audio, motion, onProject: (id, from) => show.open(id, from), onCourse: (button, from) => certs.open(button, from), onPick: (word, proof) => story.react(word, proof) });
initFilter({ audio, onChange: () => { window.ScrollTrigger?.refresh(); const h = arthx.hosts.get(arthx.host); if (h && !h.perch.getClientRects().length) arthx.goTo('todos-projetos'); } });
initCopy();
initContact({ onSent: () => animation.play('comemorar') });

// ------------------------------------------------------------ inatividade
let resting;
const awake = () => {
  clearTimeout(resting);
  engine.clear('idle');
  resting = setTimeout(() => engine.setContext('inatividade', { priority: 'idle' }), 45_000);
};
for (const t of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart']) addEventListener(t, awake, { passive: true });
awake();

// ------------------------------------------------------------- abertura
nav.watch();
arthx.start(HOST[section] ?? section);
started = true;
engine.setContext(CONTEXTS[HOST[section] ?? section] ? HOST[section] ?? section : page === 'inicio' ? 'inicio' : page === 'projetos' ? 'todos-projetos' : 'todas-experiencias');
motion.startScroll();
story.start();
if (!motion.calm) engine.start();

/** Primeira visita: o Arthx cai entre o nome e o sobrenome e abre espaço. */
function opening() {
  const stage = arthx.stage, a = $('.hero__word--a'), b = $('.hero__word--b');
  if (!a || scrollY > 40 || motion.calm || location.hash || tour.pending) return;
  const { gsap } = motion;
  const hint = () => { if (!column) arthx.sayOnce('oi', matchMedia('(pointer: coarse)').matches ? 'Toque em mim para começar.' : 'Clique em mim para começar.', 5); };
  try { if (sessionStorage.getItem('arthx-abertura')) return; sessionStorage.setItem('arthx-abertura', '1'); } catch { /* sem sessão: a abertura toca de novo */ }
  const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), column = B.top > A.bottom - 4;
  const gap = column ? B.top - A.bottom : B.left - A.right, push = gap * 0.46;
  const axis = column ? 'y' : 'x';
  gsap.timeline({ onComplete: hint })
    .set(stage, { y: -innerHeight * 0.95 })
    .fromTo(a, { [axis]: push }, { [axis]: push, duration: 0.01 })
    .fromTo(b, { [axis]: -push }, { [axis]: -push, duration: 0.01 }, 0)
    .to(stage, { y: 0, duration: 0.55, ease: 'power2.in' }, 0.3)
    .call(() => { arthx.actor.kick(-0.17); audio.play('pouso'); })
    .to(a, { [axis]: 0, duration: 0.95, ease: 'arthx', clearProps: 'transform' }, 0.83)
    .to(b, { [axis]: 0, duration: 0.95, ease: 'arthx', clearProps: 'transform' }, 0.83)
    .set(stage, { clearProps: 'transform' });
}
if (page === 'inicio') {
  opening();
  if (tour.pending) addEventListener('load', () => tour.start(), { once: true });
}

// ---------------------------------------------------------------- Arthx 3D
/** O modelo entra depois do conteúdo, sem disputar com ele. */
async function bring3D() {
  const c = navigator.connection;
  if (c?.saveData || !window.WebGLRenderingContext) return;
  try {
    const { Actor3D } = await import('./arthx/actor-3d.js');
    const actor = await Actor3D.create({ stage: arthx.stage, motion });
    actor.setExpression(engine.state.expression);
    await wardrobe.setActor(actor, engine.state);
    animation.cancel();
    animation.setActor(actor);
    arthx.setActor(actor);
    actor.onlost = () => {                                         // a placa de vídeo soltou o canvas: volta à imagem
      const img = new ImageActor({ stage: arthx.stage, img: arthx.img, motion });
      actor.dispose();
      animation.setActor(img);
      arthx.setActor(img);
      wardrobe.setActor(img, engine.state);
    };
    bus.emit('arthx:3d', actor);
  } catch (e) { console.warn('Arthx segue em imagem: o 3D não abriu neste aparelho.', e); }
}
const later = window.requestIdleCallback ?? (f => setTimeout(f, 300));
/** Em rede lenta, a tela do projeto já está pronta quando a pessoa chega ao cartão. */
const shotsAhead = () => { if (!navigator.connection?.saveData) for (const img of $$('.deck img[loading="lazy"], .academic img[loading="lazy"]')) img.loading = 'eager'; };
const whenIdle = () => later(() => bring3D().finally(shotsAhead), { timeout: 2500 });
if (document.readyState === 'complete') whenIdle(); else addEventListener('load', whenIdle, { once: true });

document.documentElement.dataset.ready = '1';
export const portfolio = { bus, prefs, motion, theme, audio, nav, engine, arthx, wardrobe, animation, radial, show, tour, island, story };
