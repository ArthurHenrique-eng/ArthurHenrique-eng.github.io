// Ajustes salvos neste navegador. Só valores conhecidos entram; o resto é ignorado.
const KEY = 'arthx-ajustes';
export const ACCENTS = [
  { id: 'vermelho', label: 'Vermelho' },
  { id: 'coral', label: 'Coral' },
  { id: 'amarelo', label: 'Amarelo' },
  { id: 'branco', label: 'Branco', light: 'Grafite' },   // no fundo branco, a mesma escolha vira grafite
];
export const BACKGROUNDS = [
  { id: 'preto', label: 'Preto' },
  { id: 'branco', label: 'Branco' },
];

export function clean(raw) {
  const out = { accent: 'vermelho', background: 'preto', motion: 'normal', volume: 0.6 };
  if (!raw || typeof raw !== 'object') return out;
  if (ACCENTS.some(a => a.id === raw.accent)) out.accent = raw.accent;
  if (BACKGROUNDS.some(b => b.id === raw.background)) out.background = raw.background;
  if (raw.motion === 'calmo' || raw.motion === 'ligado') out.motion = raw.motion;   // 'ligado' vale mais que o ajuste do aparelho
  if (Number.isFinite(raw.volume)) out.volume = Math.min(1, Math.max(0, raw.volume));
  return out;
}

export class Preferences {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
    try { this.values = clean(JSON.parse(storage.getItem(KEY))); } catch { this.values = clean(); }
  }
  get(name) { return this.values[name]; }
  set(name, value) {
    this.values = clean({ ...this.values, [name]: value });
    try { this.storage.setItem(KEY, JSON.stringify(this.values)); } catch { /* navegação privada: vale só nesta visita */ }
    return this.values[name];
  }
}
