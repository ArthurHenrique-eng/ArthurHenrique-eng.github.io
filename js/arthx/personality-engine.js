// Contextual Personality Engine
// Decide QUEM o Arthx é agora. Não conhece a página nem o Three.js: recebe
// contextos, resolve prioridades e avisa quem quiser ouvir.
//
//   engine.setContext('human3d');                         // contexto da seção
//   engine.setContext('contato', { priority: 'manual' });  // escolha da pessoa
//   engine.clear('manual');                                // volta ao estado anterior
//   engine.reset();                                        // volta ao padrão

/** Menor número ganha. */
export const PRIORITY = { manual: 1, navigation: 2, presentation: 3, context: 4, spontaneous: 5, idle: 6 };

/** As 8 personalidades: jeito de se mexer, de olhar e o que faz sozinho. */
export const PERSONALITIES = {
  padrao: { label: 'Padrão', energy: 1, behaviours: { inclinar: 3, 'olhar-lado': 4, chapeu: 1, bigode: 1, oculos: 1, 'olhos-codigo': 1, vergonha: 1, piscadela: 2, fantasia: 1 } },
  programador: { label: 'Programador', energy: 0.8, behaviours: { 'olhar-lado': 3, inclinar: 2, concentrar: 3, comemorar: 1 } },
  cientista: { label: 'Cientista', energy: 0.8, behaviours: { inclinar: 3, 'olhar-lado': 3, surpresa: 2 } },
  casual: { label: 'Casual', energy: 1, behaviours: { inclinar: 2, 'olhar-lado': 2, bigode: 2, oculos: 1, piscadela: 2, pulinho: 1 } },
  estudante: { label: 'Estudante', energy: 1.1, behaviours: { concentrar: 2, 'olhar-lado': 2, comemorar: 2, surpresa: 1 } },
  executivo: { label: 'Executivo', energy: 0.6, behaviours: { concordar: 3, 'olhar-lado': 2, piscadela: 1 } },
  social: { label: 'Social', energy: 1.3, behaviours: { pulinho: 3, piscadela: 3, vergonha: 2, comemorar: 1, inclinar: 2 } },
  humoristica: { label: 'Humorística', energy: 1.4, behaviours: { surpresa: 2, piscadela: 2, pulinho: 2 } },
};

/**
 * Contextos do site. outfit null é o Arthx sem roupa nenhuma. O que ele diz em cada um está em js/data/falas.js.
 * "projetos" é um contexto de passagem, por decisão: só aparece quando a pessoa vai até lá por um menu ou link.
 * Na rolagem, o título da seção é seguido na hora pelo cartão do Human3D, e é nele que o Arthx pousa.
 */
export const CONTEXTS = {
  inicio: { personality: 'padrao', outfit: null, expression: 'neutro' },
  sobre: { personality: 'casual', outfit: 'casual', expression: 'feliz' },
  projetos: { personality: 'programador', outfit: 'developer', expression: 'animado' },
  human3d: { personality: 'cientista', outfit: 'human3d', expression: 'curioso' },
  churrasplan: { personality: 'casual', outfit: 'churrasplan', expression: 'feliz' },
  enemtri: { personality: 'estudante', outfit: 'enemtri', expression: 'concentrado' },
  talentix: { personality: 'executivo', outfit: 'talentix', expression: 'neutro' },
  'todos-projetos': { personality: 'programador', outfit: 'developer', expression: 'animado' },
  lumora: { personality: 'programador', outfit: 'developer', expression: 'concentrado' },
  biblioteca: { personality: 'estudante', outfit: 'student', expression: 'feliz' },
  'academia-fit': { personality: 'programador', outfit: 'developer', expression: 'concentrado' },
  estoque: { personality: 'programador', outfit: 'developer', expression: 'concentrado' },
  python: { personality: 'programador', outfit: 'developer', expression: 'concentrado' },
  tecnologias: { personality: 'programador', outfit: 'developer', expression: 'concentrado' },
  formacao: { personality: 'estudante', outfit: 'student', expression: 'animado' },
  ia: { personality: 'cientista', outfit: 'scientist', expression: 'curioso' },
  briefing: { personality: 'executivo', outfit: 'executive', expression: 'feliz' },
  experiencia: { personality: 'executivo', outfit: 'executive', expression: 'serio' },
  'todas-experiencias': { personality: 'executivo', outfit: 'executive', expression: 'serio' },
  contato: { personality: 'social', outfit: 'contact', expression: 'feliz' },
  duvidas: { personality: 'social', outfit: 'contact', expression: 'curioso' },
  inatividade: { personality: 'casual', outfit: 'casual', expression: 'sonolento' },
  surpresa: { personality: 'humoristica', outfit: 'humor', expression: 'engracado' },
};

/** Duração (s) e descanso mínimo (s) de cada gesto espontâneo. */
export const BEHAVIOURS = {
  inclinar: { time: 1.8, rest: 20 },
  'olhar-lado': { time: 1.8, rest: 14 },
  piscadela: { time: 0.9, rest: 14 },
  concentrar: { time: 2.2, rest: 14 },
  surpresa: { time: 1.4, rest: 18 },
  concordar: { time: 1.2, rest: 12 },
  pulinho: { time: 1.2, rest: 14 },
  vergonha: { time: 2, rest: 30 },
  comemorar: { time: 1.8, rest: 30 },
  chapeu: { time: 4.5, rest: 60 },
  bigode: { time: 4.5, rest: 60 },
  oculos: { time: 4.5, rest: 60 },
  'olhos-codigo': { time: 4, rest: 60 },
  fantasia: { time: 7, rest: 150 },
};

const BASE = 'inicio';

export class PersonalityEngine {
  #layers = new Map();
  #timers = new Map();
  #rest = new Map();
  #next = null;
  #ends = null;

  /**
   * @param {object} o
   * @param {(type: string, detail: object) => void} [o.emit]
   * @param {() => number} [o.random]  sorteio de 0 a 1 (trocável nos testes)
   * @param {() => number} [o.now]     relógio em segundos
   */
  constructor({ emit = () => {}, random = Math.random, now = () => performance.now() / 1000, setTimer = setTimeout, clearTimer = clearTimeout } = {}) {
    Object.assign(this, { emit, random, now, setTimer: (f, ms) => setTimer(f, ms), clearTimer: id => clearTimer(id) });
    this.state = this.#resolve();
    this.behaviour = null;
    this.lastBehaviour = null;
    this.spontaneous = false;
  }

  /** Contexto pedido em cada prioridade, do mais forte ao mais fraco. */
  get layers() { return [...this.#layers].sort((a, b) => PRIORITY[a[0]] - PRIORITY[b[0]]); }

  /** `look` troca a roupa, o rosto ou a personalidade do contexto: é assim que o provador e a abertura vestem o Arthx. */
  setContext(context, { priority = 'context', seconds, look = null } = {}) {
    if (!CONTEXTS[context]) throw new Error(`Contexto desconhecido: ${context}`);
    if (!PRIORITY[priority]) throw new Error(`Prioridade desconhecida: ${priority}`);
    this.#stopTimer(priority);
    this.#layers.set(priority, { context, look });
    if (seconds) this.#timers.set(priority, this.setTimer(() => this.clear(priority), seconds * 1000));
    return this.#update();
  }

  clear(priority) {
    this.#stopTimer(priority);
    if (!this.#layers.delete(priority)) return this.state;
    return this.#update();
  }

  reset() {
    for (const p of [...this.#timers.keys()]) this.#stopTimer(p);
    this.#layers.clear();
    return this.#update();
  }

  #stopTimer(p) { if (this.#timers.has(p)) { this.clearTimer(this.#timers.get(p)); this.#timers.delete(p); } }

  /**
   * A inatividade é a mais fraca de todas. Na abertura, ela tem roupa própria; em uma seção, ele fica com a
   * roupa dela e só o rosto muda para sonolento. Com um menu, uma janela ou uma navegação no comando, não vale.
   */
  #resolve() {
    const layers = this.layers.filter(([p, l]) => !(p === 'context' && l.context === BASE && !l.look));
    const [priority, { context, look }] = layers[0] ?? ['context', { context: BASE, look: null }];
    const idle = this.#layers.has('idle') && PRIORITY[priority] >= PRIORITY.context, state = { context, priority, ...CONTEXTS[context], ...look, idle };
    if (idle) state.expression = 'sonolento';
    // Do look só entram roupa, rosto e personalidade: o resto dele é assunto de quem chamou.
    return { context, priority, outfit: state.outfit, expression: state.expression, personality: state.personality, idle, label: PERSONALITIES[state.personality].label };
  }

  #update() {
    const previous = this.state, state = this.#resolve();
    this.state = state;
    if (['context', 'outfit', 'expression', 'personality'].some((k) => state[k] !== previous[k])) {
      this.cancelBehaviour();
      this.emit('change', { state, previous });
    }
    return state;
  }

  // ------------------------------------------------ gestos espontâneos
  start() { this.spontaneous = true; this.#schedule(); }
  stop() { this.spontaneous = false; this.cancelBehaviour(); this.clearTimer(this.#next); this.#next = null; }

  /** Intervalo até o próximo gesto: de 10 a 24 s, menor em personalidades agitadas. Entre um e outro, ele fica quieto. */
  interval() { return (10 + this.random() * 14) / PERSONALITIES[this.state.personality].energy; }

  #schedule() {
    this.clearTimer(this.#next);
    if (!this.spontaneous) return;
    this.#next = this.setTimer(() => { this.trigger(); this.#schedule(); }, this.interval() * 1000);
  }

  /** Um gesto só acontece se nada mais importante estiver no comando e se ele estiver acordado. */
  canAct() { return PRIORITY[this.state.priority] >= PRIORITY.context && !this.state.idle && !this.behaviour; }

  pick() {
    const t = this.now(), pool = Object.entries(PERSONALITIES[this.state.personality].behaviours)
      .filter(([id]) => id !== this.lastBehaviour && (this.#rest.get(id) ?? -Infinity) <= t);
    let r = this.random() * pool.reduce((s, [, w]) => s + w, 0);
    for (const [id, w] of pool) if ((r -= w) < 0) return id;
    return pool.at(-1)?.[0] ?? null;
  }

  trigger(id = this.pick()) {
    if (!id || !BEHAVIOURS[id] || !this.canAct()) return null;
    const b = BEHAVIOURS[id];
    this.behaviour = id;
    this.lastBehaviour = id;
    this.#rest.set(id, this.now() + b.time + b.rest);
    if (id === 'fantasia') {                                      // troca de roupa inteira, por conta própria
      this.behaviour = null;
      this.setContext('surpresa', { priority: 'spontaneous', seconds: b.time });
      return id;
    }
    this.emit('behaviour', { id, seconds: b.time });
    this.#ends = this.setTimer(() => this.#endBehaviour(), b.time * 1000);
    return id;
  }

  #endBehaviour() { const id = this.behaviour; this.behaviour = null; this.emit('behaviour:end', { id, cancelled: false }); }

  cancelBehaviour() {
    if (!this.behaviour) return;
    this.clearTimer(this.#ends);
    const id = this.behaviour;
    this.behaviour = null;
    this.emit('behaviour:end', { id, cancelled: true });
  }
}
