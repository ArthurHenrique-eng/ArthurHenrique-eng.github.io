// Busca de texto das listas do site: todas usam a mesma regra.
import { fold } from './dom.js';

/** Cada palavra digitada precisa aparecer no texto, em qualquer ordem, sem ligar para acento nem maiúscula. */
export function found(text, query) {
  const hay = fold(text);
  return fold(query ?? '').split(/\s+/).filter(Boolean).every((word) => hay.includes(word));
}
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
