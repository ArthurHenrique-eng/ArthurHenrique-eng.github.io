// Wardrobe Manager: traduz o estado da personalidade em roupa e baixa as próximas antes da hora.
// Usa os figurinos prontos do pacote arthx-wardrobe. A expressão vem sempre do estado, junto com a roupa.
export class WardrobeManager {
  #loading = new Map();

  constructor({ actor }) {
    this.actor = actor;
    this.current = undefined;
    this.extra = null;
  }

  setActor(actor, state) {
    this.actor = actor;
    this.current = undefined;
    this.extra = null;
    this.#loading.clear();
    if (state) return this.apply(state, { instant: true });
  }

  /** Veste o figurino do estado. Pedido repetido não faz nada. */
  async apply(state, { instant = false } = {}) {
    this.dropExtra();
    const { outfit, expression } = state;
    if (outfit === this.current) { this.actor.setExpression(expression); return false; }
    this.current = outfit;
    try {
      await this.actor.setOutfit(outfit, { instant, expression });
      return true;
    } catch (e) {
      console.warn('Arthx: figurino indisponível', outfit, e);
      if (this.current === outfit) this.current = undefined;
      return false;
    }
  }

  /** A roupa já está na memória? */
  has(outfit) { return !outfit || Boolean(this.actor.has?.(outfit)); }

  /** Baixa a roupa sem vestir. Resolve quando ela estiver pronta, ou quando não der: nunca falha. */
  ready(outfit) {
    if (this.has(outfit)) return Promise.resolve();
    if (!this.#loading.has(outfit)) {
      const actor = this.actor, forget = () => { if (this.actor === actor) this.#loading.delete(outfit); };
      this.#loading.set(outfit, Promise.resolve(actor.prepare?.(outfit)).then(forget, forget));
    }
    return this.#loading.get(outfit);
  }

  /** Baixa as roupas vizinhas, uma por vez, para não disputar com a leitura. */
  async ahead(outfits) { for (const outfit of new Set(outfits)) await this.ready(outfit); }

  /** Acessório passageiro (chapéu, bigode...). Só entra se couber na roupa atual. */
  async wearExtra(id) {
    this.dropExtra();
    if (!this.actor.canWear?.(id)) return false;
    this.extra = id;
    await this.actor.wear(id);
    if (this.extra !== id) this.actor.remove(id);
    return true;
  }
  dropExtra() { if (this.extra) { const id = this.extra; this.extra = null; this.actor.remove?.(id); } }
}
