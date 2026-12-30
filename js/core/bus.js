// Avisos entre módulos: ninguém chama ninguém direto, todos escutam. Um ouvinte com erro não cala os outros.
import { note } from './boot.js';

export class Bus {
  #on = new Map();
  #broken = new WeakSet();
  on(type, fn) {
    if (!this.#on.has(type)) this.#on.set(type, new Set());
    this.#on.get(type).add(fn);
    return () => this.#on.get(type)?.delete(fn);
  }
  emit(type, detail) {
    for (const fn of [...(this.#on.get(type) ?? [])]) {
      try { fn(detail); } catch (error) {
        if (this.#broken.has(fn)) continue;                       // a rolagem repete o aviso muitas vezes: uma linha no console basta
        this.#broken.add(fn);
        note(`aviso ${type}`, error);
      }
    }
  }
}
