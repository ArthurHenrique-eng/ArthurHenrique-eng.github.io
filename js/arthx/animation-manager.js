// Animation Manager: transforma gestos em movimento, um de cada vez.
// Um gesto novo cancela o anterior e desfaz o que ele deixou pela metade.
export class AnimationManager {
  constructor({ actor, wardrobe, audio, expression }) {
    Object.assign(this, { actor, wardrobe, audio, expression });
    this.running = null;
    this.timers = [];
  }
  setActor(actor) { this.actor = actor; }

  #after(s, fn) { this.timers.push(setTimeout(fn, s * 1000)); }

  /** Cada gesto monta o que faz e devolve como desfazer. */
  #script(id) {
    const { actor, wardrobe } = this, back = () => actor.setExpression(this.expression());
    const blowAndReveal = (item, face) => () => {                 // assopra, estica e a peça aparece
      actor.setExpression('surpreso'); actor.kick(0.09);
      this.#after(0.45, () => { wardrobe.wearExtra(item).then(ok => { if (ok) actor.setExpression(face); }); });
      return () => { wardrobe.dropExtra(); back(); };
    };
    return {
      inclinar: () => { actor.lean(0.2 * (Math.random() < 0.5 ? -1 : 1)); return () => actor.lean(0); },
      'olhar-lado': () => {
        const side = Math.random() < 0.5 ? -1 : 1;
        actor.hold(side * 0.95, 0.12); this.#after(0.9, () => actor.hold(-side * 0.7, 0));
        return () => actor.release();
      },
      piscadela: () => { actor.setExpression('piscadela'); this.#after(0.6, back); return back; },
      concentrar: () => { actor.setExpression('concentrado'); actor.hold(0, -0.35); return () => { actor.release(); back(); }; },
      surpresa: () => { actor.setExpression('surpreso'); actor.kick(0.1); return back; },
      concordar: () => { actor.gesture('nod'); return () => {}; },
      pulinho: () => { actor.gesture('hop'); return () => {}; },
      vergonha: () => { actor.setExpression('relaxado'); actor.hold(-0.7, -0.8); actor.lean(-0.14); return () => { actor.release(); actor.lean(0); back(); }; },
      comemorar: () => { actor.setExpression('feliz'); actor.gesture('celebrate'); return back; },
      chapeu: blowAndReveal('hat_propeller', 'feliz'),
      bigode: blowAndReveal('mustache_handlebar', 'engracado'),
      oculos: blowAndReveal('glasses_funny', 'animado'),
      'olhos-codigo': blowAndReveal('eyes_code', 'concentrado'),
      // reações, chamadas pela interface
      negar: () => { actor.gesture('shake'); actor.kick(-0.05); return () => {}; },
      feliz: () => { actor.setExpression('feliz'); actor.gesture('hop'); this.audio?.play('feliz'); this.#after(1.4, back); return back; },
      susto: () => { actor.setExpression('surpreso'); actor.kick(-0.12); this.#after(0.8, back); return back; },
    }[id];
  }

  play(id) {
    this.cancel();
    const run = this.#script(id);
    if (!run) return false;
    this.running = { id, undo: run() };
    return true;
  }

  cancel() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    const r = this.running;
    this.running = null;
    r?.undo?.();
  }
}
