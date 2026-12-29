// Avisos entre módulos: ninguém chama ninguém direto, todos escutam.
export class Bus {
  #on = new Map();
  on(type, fn) {
    if (!this.#on.has(type)) this.#on.set(type, new Set());
    this.#on.get(type).add(fn);
    return () => this.#on.get(type)?.delete(fn);
  }
  emit(type, detail) {
    for (const fn of [...(this.#on.get(type) ?? [])]) fn(detail);
  }
}
