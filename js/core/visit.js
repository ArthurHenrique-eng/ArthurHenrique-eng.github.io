// O que a pessoa veio fazer. O caminho vem da abertura (recrutador ou projeto) e a intenção, do contato
// (estágio, vaga júnior ou freelance). Muda destaque, chamadas e mensagens. Nunca esconde conteúdo.
import { PATHS } from '../data/caminhos.js';
import { INTENTS } from '../data/pessoa.js';

const PATH = 'arthx-caminho', INTENT = 'arthx-intencao';
/** Intenção de quem só escolheu o caminho. */
const FIRST = { recrutador: 'estagio', projeto: 'freelance' };

export class Visit {
  constructor({ bus, session = globalThis.sessionStorage, root = document.documentElement }) {
    Object.assign(this, { bus, session, root });
    this.path = this.#read(PATH, PATHS);
    this.intent = this.#read(INTENT, INTENTS);
    this.#paint();
  }
  #read(key, known) { try { const v = this.session.getItem(key); return v && Object.hasOwn(known, v) ? v : null; } catch { return null; } }
  #save(key, value) { try { if (value) this.session.setItem(key, value); else this.session.removeItem(key); } catch { /* navegação privada: vale só nesta página */ } }
  #paint() { if (this.path) this.root.dataset.path = this.path; else delete this.root.dataset.path; }

  #set(path, intent) {
    const moved = path !== this.path, meant = intent !== this.intent;
    this.path = path;
    this.intent = intent;
    this.#save(PATH, path);
    this.#save(INTENT, intent);
    this.#paint();
    if (moved) this.bus.emit('visit:path', { path });
    if (meant) this.bus.emit('visit:intent', { intent });
  }
  /** Escolha na abertura. `null` desfaz. */
  choose(path) { this.#set(path, path ? (INTENTS[this.intent]?.path === path ? this.intent : FIRST[path]) : null); }
  /** Escolha no contato: acerta o caminho junto, para a página inteira falar a mesma língua. */
  setIntent(intent) { this.#set(intent ? INTENTS[intent].path : null, intent); }
}
