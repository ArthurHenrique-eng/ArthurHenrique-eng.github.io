// Theme Manager: fundo (preto ou branco) e cor de destaque. O Arthx é sempre vermelho.
// O topo do HTML já aplica os dois antes da primeira pintura; aqui mora a troca com a página aberta.
import { ACCENTS, BACKGROUNDS } from './preferences.js';

/** A barra do navegador e os controles do sistema acompanham o fundo. */
const PAINT = { preto: { 'theme-color': '#000000', 'color-scheme': 'dark' }, branco: { 'theme-color': '#ffffff', 'color-scheme': 'light' } };

export class ThemeManager {
  constructor({ bus, prefs }) {
    this.bus = bus;
    this.prefs = prefs;
    this.accents = ACCENTS;
    this.backgrounds = BACKGROUNDS;
    this.apply(prefs.get('accent'));
    this.#paint(this.background);
  }
  get background() { return this.prefs.get('background') ?? 'preto'; }
  get isLight() { return this.background === 'branco'; }
  /** O nome da cor no fundo em uso: "Branco" no fundo branco é grafite. */
  nameOf(accent) { const one = ACCENTS.find((a) => a.id === accent); return (this.isLight && one?.light) || one?.label || accent; }
  #paint(id) {
    const root = document.documentElement;
    if (id === 'branco') root.dataset.fundo = id; else delete root.dataset.fundo;
    for (const [name, content] of Object.entries(PAINT[id])) document.querySelector(`meta[name="${name}"]`)?.setAttribute('content', content);
  }
  setBackground(id) {
    const background = this.prefs.set('background', id);
    this.#paint(background);
    this.bus.emit('theme:background', background);
    return background;
  }
  get accent() { return this.prefs.get('accent'); }
  apply(accent) { document.documentElement.dataset.accent = accent; }
  setAccent(id) {
    const accent = this.prefs.set('accent', id);
    this.apply(accent);
    this.bus.emit('theme:accent', accent);
    return accent;
  }
}
