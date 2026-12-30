// Provador: o visitante veste o Arthx com as oito personalidades do pacote. A escolha vale enquanto a
// janela está aberta; ao sair, ele volta à roupa da parte do site em que a pessoa está.
import { el, icon, modal } from '../core/dom.js';
import { OUTFITS, outfit } from '../data/figurinos.js';

export class DressingRoom {
  constructor({ bus, audio, motion, engine, arthx, wardrobe, animation }) {
    Object.assign(this, { bus, audio, motion, engine, arthx, wardrobe, animation });
    this.perch = el('div', { class: 'perch perch--dress', 'aria-hidden': 'true' });
    this.name = el('h3'), this.text = el('p'), this.where = el('p', { class: 'dress__where' });
    this.said = el('div', { class: 'dress__said', role: 'status' }, this.name, this.text, this.where);
    this.picks = OUTFITS.map((o) => el('label', { class: 'dress__one' }, el('input', { type: 'radio', name: 'personalidade', value: o.id, on: { change: () => this.wear(o.id) } }), el('span', {}, o.name)));
    this.dialog = el('dialog', { class: 'dress', id: 'provador', 'aria-labelledby': 'provadorTitulo' }, el('div', { class: 'dress__box' },
      el('div', { class: 'dress__stage' }, this.perch),
      el('div', { class: 'dress__side' },
        el('h2', { id: 'provadorTitulo' }, 'Provador do Arthx'),
        el('p', { class: 'dress__lede' }, 'Cada roupa traz um jeito de olhar, de falar e de se mexer.'),
        el('fieldset', { class: 'dress__picks' }, el('legend', { class: 'sr' }, 'Personalidade'), this.picks),
        this.said,
        el('p', { class: 'dress__how' }, 'Como funciona: o corpo e as peças foram modelados no Blender. O navegador baixa só a roupa que vai usar, e o Three.js a encaixa no corpo.')),
      el('button', { class: 'round dress__close', type: 'button', 'aria-label': 'Fechar o provador', on: { click: () => this.dialog.close() } }, icon('close'))));
    document.body.append(this.dialog);
    this.modal = modal(this.dialog, { onClose: () => this.#left() });
    this.dialog.addEventListener('click', (e) => { if (e.target === this.dialog) this.dialog.close(); });
  }
  get isOpen() { return this.dialog.open; }

  open(from) {
    if (this.isOpen) return;
    const now = OUTFITS.find((o) => o.outfit === this.engine.state.outfit) ?? OUTFITS[0];
    this.modal.open(from);
    this.audio.play('abrir');
    this.arthx.hop(this.perch);
    this.bus.emit('dress:open');
    this.wear(now.id, { first: true });
    this.dialog.querySelector('input:checked')?.focus({ preventScroll: true });
  }

  async wear(id, { first = false } = {}) {
    const o = outfit(id), turn = this.turn = Symbol(id);
    this.id = id;
    this.dialog.querySelector(`input[value="${id}"]`).checked = true;
    this.name.textContent = o.name;
    this.text.textContent = o.text;
    this.where.textContent = o.where;
    this.dialog.dataset.wait = '1';
    await this.wardrobe.ready(o.outfit);                                // espera a peça chegar: ele nunca fica pela metade
    if (turn !== this.turn || !this.isOpen) return;
    delete this.dialog.dataset.wait;
    this.engine.setContext(this.engine.state.context, { priority: 'manual', look: { outfit: o.outfit, personality: o.personality, expression: o.expression } });
    if (!first) { this.audio.play('ligar'); this.arthx.actor.kick(-0.12); }
    this.arthx.say(o.say, 5);
  }
  #left() {
    this.turn = null;
    this.audio.play('fechar');
    this.arthx.hush();
    this.arthx.goHome();
    this.engine.clear('manual');
    this.bus.emit('dress:close');
  }
}
