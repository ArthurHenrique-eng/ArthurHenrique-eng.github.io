// Theme Manager: cor de destaque. O site é sempre escuro e o Arthx, sempre vermelho.
import { ACCENTS } from './preferences.js';

export class ThemeManager {
  constructor({ bus, prefs }) {
    this.bus = bus;
    this.prefs = prefs;
    this.accents = ACCENTS;
    this.apply(prefs.get('accent'));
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
