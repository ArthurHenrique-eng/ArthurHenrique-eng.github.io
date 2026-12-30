// Copiar, baixar e compartilhar. Tudo acontece no navegador da pessoa: nada passa por um servidor do site.
import { el } from './dom.js';

/** Copia um texto. Devolve false quando o navegador não deixa. */
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* sem permissão ou navegador antigo: tenta do outro jeito */ }
  const back = document.activeElement, box = el('textarea', { value: text, readOnly: true, tabIndex: -1, 'aria-hidden': 'true', class: 'sr' });
  (document.querySelector('dialog[open]') ?? document.body).append(box);
  box.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* fica false */ }
  box.remove();
  back?.focus?.({ preventScroll: true });
  return ok;
}

/** Entrega um texto como arquivo. */
export function download(name, text, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` })), a = el('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Folha de compartilhar do aparelho. Devolve false quando ela não existe; desistir conta como feito. */
export async function nativeShare(data) {
  if (!navigator.share || !matchMedia('(pointer: coarse)').matches) return false;
  try { await navigator.share(data); return true; } catch (e) { return e.name === 'AbortError'; }
}

/** Endereço público de uma parte do site, sem o que estiver sobrando na barra do navegador. */
export const addressOf = (file, hash) => new URL(`${file === 'index.html' ? '' : file}${hash ? `#${hash}` : ''}`, new URL('.', location.href)).href;
