// Arthx Controller: ONDE o Arthx está. Leva o palco de um poleiro a outro,
// cuida do olhar, do balão de fala e de ligar ou pausar o desenho.
import { $, $$, clamp, el } from '../core/dom.js';

/** Quanto o alvo do olhar precisa mudar para o Arthx se mexer. Uns 7 px do mouse em uma tela de 1440. */
const DEAD = 0.012;
/** Medidas do corpo dentro do palco quadrado: diâmetro e altura da base, em fração do lado. */
const BODY = 0.486, BASE = 0.787;
/** Lado do palco quando ele sai da cápsula: o corpo fica do tamanho do mini Arthx que mora ali. */
const SMALL = 90;
/** O máximo que o balão desce para não entrar embaixo da cápsula. Mais que isso e ele taparia o rosto. */
const DROP = 28;
/** Encolhido abaixo disso, a letra do balão fica pequena demais para ler. */
const LEGIBLE = 0.9;
/** Por quanto tempo uma fala que não coube espera a página parar ou o painel fechar, em segundos. Depois disso, o assunto já passou. */
const PATIENCE = 6;
/** Trecho do pulo em que ele dá a volta. No meio dela, de costas, a roupa troca. */
const TURN = [0.18, 0.82];

export class ArthxController {
  /** `home` é o botão do Arthx na cápsula; `bar`, a cápsula em si. A `island` é a cápsula com o painel, quando ele está aberto. */
  constructor({ bus, motion, audio, actorFor, home, bar }) {
    Object.assign(this, { bus, motion, audio, home, bar });
    this.island = bar?.closest('.island') ?? bar;
    const still = $('#arthxInicial'), seat = still?.parentElement;
    this.img = still ?? el('img', { src: 'assets/arthx/arthx-base.webp', width: 800, height: 800, alt: '' });
    still?.decode().catch(() => {}).then(() => still.classList.remove('hero__still'));   // até a imagem chegar, fica a versão borrada
    this.hit = el('div', { class: 'stage__hit' });
    this.bubble = el('p', { class: 'say' });
    this.stage = el('div', { class: 'stage', 'aria-hidden': 'true' }, this.img, this.hit, this.bubble);
    seat?.append(this.stage);                                         // no lugar da imagem, na mesma hora: em aparelho lento, o resto do site ainda leva segundos para subir
    this.actor = actorFor(this.stage, this.img);
    this.hosts = new Map($$('[data-host]').map(h => [h.dataset.host, { id: h.dataset.host, perch: $('[data-perch]', h) }]).filter(([, h]) => h.perch));
    this.said = new Set();
    this.pointer = null;
    this.visible = true;
    this.perch = null;
    this.host = null;
    this.flight = null;
    this.change = null;
    this.progress = 0;
    this.tucked = 1;
    this.shift = 0;
    this.drop = 0;
    this.spread = { left: 0, right: 0, top: 0 };
    this.speaking = false;
    this.aim = [9, 9];

    this.hit.addEventListener('click', () => bus.emit('arthx:poke'));
    this.hit.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') bus.emit('arthx:hover'); });
    addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { this.pointer = [e.clientX, e.clientY]; this.#gaze(); } }, { passive: true });
    addEventListener('scroll', () => { this.#tuck(); this.#gaze(); }, { passive: true });
    addEventListener('resize', () => { this.measure(); this.#tuck(); });
    if (this.island) new ResizeObserver(() => this.#tuck()).observe(this.island);
    document.addEventListener('visibilitychange', () => this.#power());
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.#power(); }, { rootMargin: '80px' }).observe(this.stage);
    motion.bus.on('motion:change', () => this.#power());
  }

  // ------------------------------------------------------------- lugares
  /** Começa no primeiro poleiro da página, sem animação. */
  start(id) {
    const first = this.hosts.get(id) ?? this.hosts.values().next().value;
    if (!first) return;
    this.host = first.id;
    this.perch = first.perch;
    this.settle(true);
  }

  /** Vai para o poleiro de uma seção. Seções sem poleiro não mudam nada. */
  goTo(id, options) {
    const h = this.hosts.get(id);
    if (!h || (this.host === id && this.perch === h.perch)) return false;
    this.host = id;
    this.hop(h.perch, options);
    return true;
  }
  /** Troca o poleiro de uma seção. Se o Arthx está nele, pula para o novo. */
  moveHost(id, perch, options) {
    const h = this.hosts.get(id);
    if (!h || h.perch === perch) return;
    const here = this.host === id && this.perch === h.perch;
    h.perch = perch;
    if (here) this.hop(perch, options);
  }
  goHome(options) { const h = this.hosts.get(this.host) ?? this.hosts.values().next().value; if (h) this.hop(h.perch, options); }

  rect() { return this.stage.getBoundingClientRect(); }

  /** De onde sair quando o Arthx não está na tela, ou já se recolheu: da cápsula, do tamanho do mini. */
  #origin() {
    const r = this.rect();
    if (this.stage.isConnected && r.width && this.tucked > 0.4 && r.bottom > -r.height * 0.2 && r.top < innerHeight + r.height * 0.2) return r;
    const m = (this.home?.getClientRects().length ? this.home : document.body).getBoundingClientRect(), w = SMALL;
    return { left: m.left + m.width / 2 - w / 2, top: m.top + m.height / 2 - w * 0.55, width: w, height: w };
  }

  /**
   * Quando a rolagem leva o poleiro até a cápsula, ele encolhe em cima da borda até sumir ali, em vez de
   * passar por trás dela. Ao voltar, cresce de novo. É só geometria: depende da rolagem, não do tempo.
   */
  #tuck() {
    let k = 1;
    if (this.perch && this.bar && !this.stage.classList.contains('is-flying') && !this.perch.closest('dialog')) {
      const p = this.perch.getBoundingClientRect(), b = this.bar.getBoundingClientRect(), body = p.width * BODY, mid = p.left + p.width / 2;
      const beside = mid + body * 0.6 < b.left || mid - body * 0.6 > b.right, tall = body * (this.stage.classList.contains('has-hat') ? 1.4 : 1.06);
      if (!beside) k = clamp((p.top + p.height * BASE - b.bottom - 6) / tall, 0, 1);
      if (k < 0.36) k = 0;                                         // menor que isso ele vira um ponto solto: entra de vez na cápsula
    }
    if (this.speaking && this.#short() > 0) this.#quiet();           // a página rolou, ou o painel abriu, com o balão no ar: a fala não passa por baixo
    if (this.late) { clearTimeout(this.again); this.again = setTimeout(() => this.#retry(), 120); }
    if (k === this.tucked) return;
    this.tucked = k;
    this.stage.classList.toggle('is-tucked', k === 0);
    this.stage.style.scale = k < 1 ? k.toFixed(3) : '';
    if (k < LEGIBLE) this.#quiet();
  }

  /** Roda uma vez no alto do pulo, quando ele está de costas: é ali que a roupa troca. Sem pulo, roda agora. */
  atTop(change) { if (this.flight && this.progress < 0.5) this.change = change; else { this.change = null; change(); } }
  #turnover() { const change = this.change; this.change = null; change?.(); }

  /** Solta o palco do poleiro e o prende à tela, para acompanhar a rolagem. */
  ride(down = true) {
    this.hush();                                                   // o que ele dizia era da parte de antes
    if (this.motion.calm || this.stage.closest('dialog')) return;
    const r = this.#origin();
    this.#endGlance();
    this.flight?.kill();
    this.flight = null;
    this.#float(document.body, r, r.width);
    this.perch = null;
    this.actor.kick(0.08);
    this.actor.hold(0, down ? -0.6 : 0.6);                         // olha para onde a página vai
  }

  #float(layer, r, size) {
    if (this.stage.parentNode !== layer) layer.append(this.stage);
    this.stage.classList.add('is-flying');
    this.stage.style.scale = '';
    this.tucked = 1;
    this.stage.style.width = this.stage.style.height = `${size}px`;
    this.#place(r.left, r.top, r.width / size);
  }
  #place(x, y, s) { this.stage.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`; }

  hop(perch, { instant = false } = {}) {
    if (!perch || (perch === this.perch && !this.flight)) return;
    const from = this.#origin();
    this.#endGlance();
    this.flight?.kill();
    this.flight = null;
    this.hush();
    this.waiting = null;
    this.perch = perch;
    if (instant || this.motion.calm) return this.settle(true);

    const size = perch.offsetWidth, to = perch.getBoundingClientRect();
    this.#float(perch.closest('dialog') ?? document.body, from, size);
    this.actor.resize(Math.max(size, from.width));
    this.actor.run(true);
    const dist = Math.hypot(to.left - from.left, to.top - from.top), arc = clamp(40 + dist * 0.22, 50, 210);
    const side = Math.sign(to.left - from.left) || 1, state = { p: 0 };
    let turning = false;
    this.progress = 0;
    this.actor.kick(0.12);
    this.actor.hold(side * 0.8, 0.25);
    this.actor.lean(-side * 0.16);
    this.audio.play('pulo');
    this.flight = this.motion.gsap.to(state, {
      p: 1, duration: clamp(0.5 + dist / 2600, 0.5, 0.86), ease: 'power1.inOut',
      onUpdate: () => {
        const p = this.progress = state.p, t = perch.getBoundingClientRect();   // o destino pode estar rolando junto com a página
        if (this.change && p < 0.5) turning = true;                 // vai trocar de roupa: dá uma volta no ar
        if (turning) { const k = clamp((p - TURN[0]) / (TURN[1] - TURN[0]), 0, 1); this.actor.turn(side * k * k * (3 - 2 * k)); }
        if (p >= 0.5) this.#turnover();
        this.#place(from.left + (t.left - from.left) * p, from.top + (t.top - from.top) * p - arc * 4 * p * (1 - p), (from.width + (t.width - from.width) * p) / size);
      },
      onComplete: () => { this.flight = null; this.settle(false); },
    });
  }

  settle(quiet) {
    this.#turnover();
    this.actor.turn(0);
    this.stage.classList.remove('is-flying');
    this.stage.removeAttribute('style');
    this.tucked = 1;
    this.perch.append(this.stage);
    this.#tuck();
    this.measure();
    this.actor.release();
    this.actor.lean(0);
    if (!quiet) { this.actor.kick(-0.13); this.audio.play('pouso'); this.bus.emit('arthx:land', { host: this.host }); }
    if (this.waiting) { const speech = this.waiting; this.waiting = null; this.say(...speech); }
    this.#gaze();
    this.#power();
  }

  measure() { if (this.perch && !this.flight) this.actor.resize(Math.round(this.perch.offsetWidth)); }

  // -------------------------------------------------------------- olhar
  /** Segue o ponteiro. Mudanças menores que a zona morta não mexem no olho. */
  #gaze() {
    if (!this.pointer || this.gazing || this.motion.calm) return;
    this.gazing = true;
    requestAnimationFrame(() => {
      this.gazing = false;
      if (!this.visible) return;
      const r = this.rect(), [x, y] = this.pointer;
      const to = [clamp((x - r.left - r.width / 2) / (innerWidth * 0.42), -1, 1), clamp(-(y - r.top - r.height * 0.55) / (innerHeight * 0.42), -1, 1)];
      if (Math.hypot(to[0] - this.aim[0], to[1] - this.aim[1]) < DEAD) return;
      this.aim = to;
      this.actor.look(...to);
    });
  }
  /** Direção de um elemento, de -1 a 1. Perto dele, o olho gira menos. */
  #toward(target) {
    const r = this.rect(), t = target.getBoundingClientRect(), dx = t.left + t.width / 2 - r.left - r.width / 2, dy = t.top + t.height / 2 - r.top - r.height * 0.55;
    const k = Math.max(Math.hypot(dx, dy), r.width * 0.5) || 1;
    return [dx / k, -dy / k];
  }
  /** Olha para um elemento da interface e fica olhando até release(). */
  lookAt(target) { this.#endGlance(); this.actor.hold(...this.#toward(target)); }

  /** Olhada curta, de quem acompanha a leitura. Perde para lookAt, pulos e gestos. */
  glance(target, seconds = 1.4) {
    if (this.motion.calm || !this.visible || this.flight || (this.actor.held && !this.glancing)) return false;
    clearTimeout(this.glancing);
    this.actor.hold(...this.#toward(target));
    this.glancing = setTimeout(() => { this.glancing = null; this.actor.release(); }, seconds * 1000);
    return true;
  }
  #endGlance() { if (this.glancing) { clearTimeout(this.glancing); this.glancing = null; this.actor.release(); } }

  // --------------------------------------------------------------- fala
  /**
   * Fala agora. No ar, guarda a frase para o pouso. Quando não há espaço para o balão, devolve `false` e tenta de
   * novo por alguns segundos: a página pode estar rolando até ele, ou o painel que está por cima pode fechar.
   */
  say(text, seconds = 3.4) {
    if (!text) return;
    this.late = null;
    if (this.flight) { this.waiting = [text, seconds]; return; }
    if (this.#speak(text, seconds)) return;
    this.late = { text, seconds, until: performance.now() + PATIENCE * 1000 };
    return false;
  }
  #retry() {
    const { late } = this;
    if (!late || this.flight) return;
    if (performance.now() > late.until) this.late = null;
    else if (this.#speak(late.text, late.seconds)) { this.late = null; if (late.key) this.said.add(late.key); }
  }
  #speak(text, seconds) {
    const b = this.bubble;
    clearTimeout(this.talk);
    b.textContent = text;
    b.style.width = '';
    b.style.setProperty('--drop', '0px');
    // Com a frase em duas linhas a caixa ficaria do tamanho do limite. Ela passa a ter a largura da linha mais comprida.
    const words = document.createRange();
    words.selectNodeContents(b);
    const zoom = b.getBoundingClientRect().width / b.offsetWidth || 1, { paddingLeft, paddingRight } = getComputedStyle(b);
    b.style.width = `${Math.ceil(words.getBoundingClientRect().width / zoom + parseFloat(paddingLeft) + parseFloat(paddingRight)) + 1}px`;
    const r = this.rect(), half = b.offsetWidth / 2, mid = r.left + r.width / 2, edge = document.documentElement.clientWidth - 12;
    this.shift = Math.round(mid - half < 12 ? 12 - (mid - half) : mid + half > edge ? edge - (mid + half) : 0);
    b.style.setProperty('--shift', `${this.shift}px`);
    // Perto da cápsula ou do alto da janela a fala desce um pouco, até encostar no que ele tem na cabeça. Se nem assim couber, ele fica quieto.
    this.drop = 0;
    this.spread = this.#open();
    const short = this.#short(8);
    if (short > DROP || this.tucked < LEGIBLE) { this.#quiet(); return false; }
    this.drop = Math.max(0, Math.ceil(short));
    b.style.setProperty('--drop', `${this.drop}px`);
    b.classList.add('is-on');
    this.speaking = true;
    this.talk = setTimeout(() => this.#quiet(), seconds * 1000);
    return true;
  }
  sayOnce(key, text, seconds) {
    if (this.said.has(key)) return;
    if (this.say(text, seconds) === false) this.late.key = key; else this.said.add(key);
  }
  /** Para de falar e esquece a frase que esperava a vez. */
  hush() { this.late = null; this.#quiet(); }
  #quiet() { clearTimeout(this.talk); this.bubble.classList.remove('is-on'); this.speaking = false; }

  /** Onde fica o balão aberto, a partir do canto do palco. Cada parte do site o põe em um lado: por isso a caixa é medida, sem a animação de entrada. */
  #open() {
    const b = this.bubble, on = b.classList.contains('is-on');
    b.style.transition = 'none';
    b.classList.add('is-on');
    const r = this.rect(), s = b.getBoundingClientRect();
    b.classList.toggle('is-on', on);
    b.getBoundingClientRect();                                       // fecha de novo antes de devolver a animação
    b.style.transition = '';
    return { left: s.left - r.left, right: s.right - r.left, top: s.top - r.top };
  }
  /** Quantos pixels o balão entra no que não pode encobrir, ou na folga pedida ali: a cápsula, com o painel, e o alto da janela. Zero ou menos: não entra. */
  #short(gap = 0) {
    const r = this.rect(), s = this.spread, bar = this.stage.closest('dialog') ? null : this.island?.getBoundingClientRect();
    const under = bar && r.left + s.right > bar.left && r.left + s.left < bar.right;
    return (under ? bar.bottom : 0) + gap - (r.top + s.top + this.drop);
  }

  // ------------------------------------------------------------- atores
  /** Troca a imagem pelo modelo 3D (ou volta à imagem) sem mudar de lugar. */
  setActor(actor) {
    this.actor.run(false);
    this.actor.turn(0);
    this.actor = actor;
    if (actor.canvas) {
      this.stage.prepend(actor.canvas);
      actor.resize(Math.round(this.perch?.offsetWidth ?? this.rect().width));
      actor.draw(0);
      this.stage.classList.add('is-3d');
    } else this.stage.classList.remove('is-3d');
    this.aim = [9, 9];
    this.#gaze();
    this.#power();
  }
  #power() { this.actor.run((this.visible || !!this.flight) && !document.hidden); }
}
