// Isolamento: cada sistema do site sobe por conta própria. Se um falhar, ele fica de fora, o nome dele
// aparece no console e os outros seguem funcionando.
import { inPlace } from './dom.js';

export const failures = [];

export function note(name, error) {
  failures.push({ name, error });
  console.error(`Portfólio: "${name}" falhou e ficou de fora. O resto segue.`, error);
}

/**
 * Dublê de um sistema que não subiu. `known` diz o que ele responde; qualquer outra chamada não faz nada.
 * `then` fica vazio para o dublê poder passar por um await.
 */
export const absent = (known = {}) =>
  new Proxy(known, { get: (own, key) => (key in own ? own[key] : typeof key === 'symbol' || key === 'then' ? undefined : () => undefined) });

export function safe(name, start, known) {
  try { return start(); } catch (error) { note(name, error); return absent(known); }
}

/** O mesmo, para um sistema que mora em outro arquivo: o arquivo pode faltar ou ter erro. Quem já desceu a página não sai do lugar quando ele chega. */
export async function load(name, file, start, known) {
  try { const made = await file(); return await inPlace(() => start(made)); } catch (error) { note(name, error); return absent(known); }
}
