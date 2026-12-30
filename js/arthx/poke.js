// Cutucar o Arthx. As reações variam, um contador discreto acompanha e três surpresas esperam quem insiste.
import { POKES } from '../data/falas.js';
import { RARE } from '../data/figurinos.js';

const KEY = 'arthx-cutucadas';
const warns = (n) => Boolean(RARE[n + 1]);

/** O que acontece na cutucada de número `n`. A última frase da lista anuncia uma surpresa: só vem logo antes dela. */
export function pokeAt(n) {
  if (RARE[n]) return { ...RARE[n], rare: true, gesture: 'comemorar' };
  if (warns(n)) return { ...POKES.at(-1) };
  let turn = 0;
  for (let k = 1; k < n; k++) if (!RARE[k] && !warns(k)) turn++;
  const one = POKES[turn % (POKES.length - 1)];
  return { ...one, say: one.say.replace('{n}', n) };
}

export class Poke {
  constructor({ engine, animation, audio, session = globalThis.sessionStorage }) {
    Object.assign(this, { engine, animation, audio, session });
    try { this.count = Number(session.getItem(KEY)) || 0; } catch { this.count = 0; }
  }
  /** Uma cutucada. Devolve a frase e o contador, para quem chamou mostrar. */
  hit() {
    this.count++;
    try { this.session.setItem(KEY, this.count); } catch { /* navegação privada: conta só nesta página */ }
    const { say, gesture, rare, outfit, expression, personality } = pokeAt(this.count);
    if (rare) {
      this.engine.setContext(this.engine.state.context, { priority: 'manual', look: { outfit, expression, personality }, seconds: 7 });
      this.audio.play('assinatura');
    }
    this.animation.play(gesture);
    return { say, count: this.count, rare: Boolean(rare) };
  }
}
