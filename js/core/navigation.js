// Navigation: leva aos destinos, cuida do histórico e diz em que parte da página a pessoa está.
// A lista de destinos mora em js/data/destinos.js.
import { $, $$, landmark, reveal, whereAt } from './dom.js';
import { DESTINATIONS, HOME, OLD_HASH, OLD_PAGE, PAGES, destination, hrefFor } from '../data/destinos.js';

export class Navigation {
  #turn = 0;                                                      // só a navegação mais nova termina; as outras são abandonadas
  #touched = 0;                                                   // última vez que a pessoa mexeu na página
  #marks = [];
  #current = null;
  #page = null;
  #kept = null;                                                   // onde a pessoa estava, se ela recarregou ou voltou de outra página
  #put = null;                                                    // o que ficou no meio da tela depois de `settle`, e em que altura
  #noting;

  constructor({ bus, motion, page = document.body.dataset.page }) {
    this.bus = bus;
    this.motion = motion;
    this.file = PAGES[page] ?? HOME;
    this.#kept = Array.isArray(history.state?.place) ? history.state.place : null;
    document.addEventListener('click', (e) => this.#click(e));
    addEventListener('popstate', () => this.#back());
    document.addEventListener('focusin', (e) => { if (e.target.closest?.('main') && e.target.matches(':focus-visible')) requestAnimationFrame(() => this.#uncover(e.target)); });
    for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'click']) addEventListener(type, (e) => { if (e.isTrusted) this.#touched = performance.now(); }, { passive: true, capture: true });
    this.#legacy();
  }

  /** Quem anda por teclado vê onde está: se o foco ficou atrás da cápsula ou do cartão seguinte da pilha, a página o traz para fora. */
  #uncover(at) {
    if (document.activeElement !== at) return;
    const seen = at.matches('input[type=radio], input[type=checkbox]') ? at.closest('label') ?? at.parentElement : at;
    const box = seen.getBoundingClientRect(), bar = ($('.island')?.getBoundingClientRect().bottom ?? 0) + 10;
    const card = at.closest('.deck > .card'), over = card && document.elementFromPoint(box.left + box.width / 2, Math.min(innerHeight - 2, box.bottom - 6))?.closest('.deck > .card');
    if (over && over !== card) card.previousElementSibling.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (box.top < bar && box.height < innerHeight - bar) scrollBy({ top: box.top - bar, behavior: 'instant' });
  }

  #target(hash) { return /^[\w-]+$/.test(hash) ? document.getElementById(hash) : null; }

  #legacy() {
    const hash = location.hash.slice(1);
    if (this.file !== HOME) return;
    if (OLD_HASH[hash]) { history.replaceState(null, '', `#${OLD_HASH[hash]}`); this.#target(OLD_HASH[hash])?.scrollIntoView(); }
    else if (OLD_PAGE[hash]) location.replace(`projetos.html#${OLD_PAGE[hash]}`);
  }

  #click(e) {
    const a = e.target.closest?.('[data-go]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const d = destination(a.dataset.go);
    if (!d) return;
    if (this.isHere(d)) { e.preventDefault(); this.go(d.id); } else this.bus.emit('nav:start', { dest: d, here: false });
  }

  isHere(d) { return d.kind === 'top' || ((d.kind === 'section' || d.kind === 'page') && d.page === this.file); }

  /** Vai a um destino. Devolve false se ele não existir. Com `focus: false`, quem chamou cuida do foco. `at` é um ponto dentro do destino. */
  go(id, { focus = true, at = null } = {}) {
    const d = destination(id);
    if (!d) return false;
    if (!this.isHere(d)) {
      this.bus.emit('nav:start', { dest: d, here: false });
      if (d.kind === 'link') window.open(d.url, '_blank', 'noopener,noreferrer');
      else location.assign(hrefFor(d));
      return true;
    }
    const target = d.hash && d.hash !== 'inicio' ? this.#target(d.hash) : null;
    const url = target ? `#${d.hash}` : location.pathname + location.search;
    if (location.hash !== (target ? `#${d.hash}` : '')) history.pushState(null, '', url);
    this.#travel(d, at ?? target, focus ? target ?? $('main') : null);
    return true;
  }

  /** Rola, espera parar e só então entrega o foco e avisa que chegou. */
  async #travel(dest, target, landing) {
    const turn = ++this.#turn, since = performance.now(), mine = () => turn === this.#turn && this.#touched <= since;
    reveal(target);                                               // quem pede uma parte recolhida quer ver o que há nela
    this.bus.emit('nav:start', { dest, here: true });
    await this.scrollTo(target);
    // Uma parte da página pode mudar de altura durante a viagem: confere a chegada e completa o caminho.
    for (let i = 0; i < 3 && mine() && this.#short(target); i++) await this.scrollTo(target);
    if (turn !== this.#turn) return;                              // outra navegação começou no meio do caminho
    if (landing && mine()) this.focus(landing);                   // quem já mexeu em outra coisa fica onde está
    this.bus.emit('nav:end', { dest });
  }

  /** Parou antes (ou depois) do lugar? No fim da página não há mais para onde rolar. */
  #short(target) {
    const top = target ? target.getBoundingClientRect().top - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0) : -scrollY;
    if (Math.abs(top) < 3) return false;
    return top < 0 ? scrollY > 1 : scrollY < document.documentElement.scrollHeight - innerHeight - 2;
  }

  /** Voltar e avançar: o navegador devolve a posição e o foco vai para o título do que ficou na tela. */
  #back() {
    const turn = ++this.#turn, since = performance.now();
    this.#still().then(() => {
      if (turn !== this.#turn) return;
      this.read();
      const mark = this.#marks.find((m) => m.id === this.#current);
      if (this.#touched <= since) this.focus(mark && scrollY > 4 ? mark.el : $('main'));
      this.bus.emit('nav:back', { id: this.#current });
    });
  }

  focus(target) {
    const box = target.matches('.anchor') ? target.nextElementSibling : target;
    const head = box.matches('details') ? $('summary', box) : box.matches('main') ? $('h1', box) : box.matches('h1, h2, h3') ? box : $('h1, h2, h3', box) ?? box;
    if (!head.hasAttribute('tabindex')) head.tabIndex = -1;
    head.focus({ preventScroll: true });
  }

  /** Rola até o elemento (ou o topo) e resolve quando a página para. */
  scrollTo(target) {
    const behavior = this.motion.calm ? 'instant' : 'smooth';
    if (target) target.scrollIntoView({ behavior, block: 'start' }); else scrollTo({ top: 0, behavior });
    return this.#still();
  }
  #still() {
    return new Promise((done) => {
      let still = 0, last = -1, frames = 0;
      const watch = () => {
        const y = Math.round(scrollY);
        still = y === last ? still + 1 : 0;
        last = y;
        if (still > 7 || ++frames > 360) done(); else requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    });
  }

  /** Guarda no histórico onde a pessoa está. O navegador guarda só a altura em pixels, que muda enquanto o site sobe. */
  #remember() {
    const at = scrollY < 2 ? [] : whereAt();
    if (scrollY >= 2 && !at.length) return;
    try { history.replaceState({ ...history.state, place: at }, ''); } catch { /* histórico bloqueado: fica a altura que o navegador guardou */ }
  }

  /**
   * Põe a pessoa no lugar certo depois que a página ganha as partes interativas: onde ela estava, se recarregou ou
   * voltou de outra página; o destino do link, se chegou por um com #. Vale até ela mexer em alguma coisa.
   */
  settle() {
    const aim = this.#target(location.hash.slice(1)), top = (n) => n.getBoundingClientRect().top, [seen, was] = this.#put ?? [];
    if (this.#touched || this.#turn || !(this.#kept || aim)) return;
    reveal(aim);
    // Saiu do lugar: alguém rolou. O cartão da pilha não conta: ele muda de altura na tela ao grudar, sem ninguém rolar.
    const deck = seen?.closest('.deck > *'), stuck = deck && getComputedStyle(deck).position === 'sticky';
    if (!stuck && seen?.getClientRects().length && Math.abs(top(seen) - was) > 2) return;
    if (!this.#kept) aim.scrollIntoView({ behavior: 'instant' });
    else if (!this.#kept.length) scrollTo({ top: 0, behavior: 'instant' });
    else {
      const [box, y] = this.#kept.map(([name, y]) => [$(name), y]).find(([n]) => n?.getClientRects().length) ?? [];
      if (box) scrollBy({ top: top(box) - y, behavior: 'instant' });
    }
    const now = landmark();
    this.#put = now && [now, top(now)];
  }

  get section() { return this.#current; }

  /** Marca a parte da página que está na tela e avisa: `id` é a parte, `dest` é o destino do menu em que a pessoa está. */
  watch() {
    this.#page = this.file === HOME ? null : DESTINATIONS.find((d) => d.kind === 'page' && d.page === this.file)?.id;
    this.#marks = $$('[data-host], [data-section]').map((el) => ({ el, id: el.dataset.host ?? el.dataset.section }));
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; this.read(); }); } clearTimeout(this.#noting); this.#noting = setTimeout(() => this.#remember(), 250); }, { passive: true });
    addEventListener('pagehide', () => this.#remember());
    addEventListener('resize', () => this.read());
    this.read();
  }

  /** Lê de novo em que parte a pessoa está. Quem esconde ou mostra partes da página, como o filtro, chama isto depois. */
  read() {
    // No topo, a linha de leitura fica alta; ela desce até 55% da tela no começo da rolagem.
    const line = innerHeight * Math.min(0.55, 0.3 + scrollY / innerHeight), far = document.documentElement.scrollHeight - innerHeight;
    let found = null, last = null, before = null, nth = 0;
    for (const m of this.#marks) {
      const r = m.el.getBoundingClientRect();
      if (!r.height || (m.el.matches('details') && !m.el.open)) continue;   // escondido pelo filtro, ou recolhido: é só uma linha da parte de cima
      nth = before && Math.abs(before.top - r.top) < 4 && r.left >= before.right ? nth + 1 : 0;   // lado a lado: um depois do outro (cartões empilhados não contam)
      if (!found || r.top + nth * r.height * 0.45 <= line) found = m;
      before = r;
      last = m;
    }
    if (far > 4 && scrollY >= far - 4) found = last;              // fim da página: a última parte que está à vista
    this.bus.emit('page:progress', far > 0 ? Math.min(1, Math.max(0, scrollY / far)) : 0);
    if (found && found.id !== this.#current) { this.#current = found.id; this.bus.emit('section:change', { id: found.id, dest: this.#page ?? found.id }); }
  }
}
