// Wardrobe Manager: traduz o estado da personalidade em roupa.
// Usa os figurinos prontos do pacote arthx-wardrobe e baixa cada peça só quando precisa.
export class WardrobeManager {
  constructor({ actor }) {
    this.actor = actor;
    this.current = undefined;
    this.extra = null;
  }

  setActor(actor, state) {
    this.actor = actor;
    this.current = undefined;
    this.extra = null;
    if (state) return this.apply(state, { instant: true });
  }

  /** Veste o figurino do estado. Pedido repetido não faz nada. */
  async apply(state, { instant = false } = {}) {
    this.dropExtra();
    if (state.outfit === this.current) { this.actor.setExpression(state.expression); return false; }
    this.current = state.outfit;
    try {
      await this.actor.setOutfit(state.outfit, { instant });
      if (this.current === state.outfit) this.actor.setExpression(state.expression);
      return true;
    } catch (e) {
      console.warn('Arthx: figurino indisponível', state.outfit, e);
      if (this.current === state.outfit) this.current = undefined;
      return false;
    }
  }

  preload(outfit) { if (outfit) this.actor.preload?.(outfit); }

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
