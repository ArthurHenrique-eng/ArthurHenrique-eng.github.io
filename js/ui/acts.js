// O que a busca, o assistente e os atalhos pedem pelo nome. Cada ação responde com um aviso na tela.
import { el, toast } from '../core/dom.js';
import { copyText } from '../core/share.js';
import { VCARD_FILE } from '../data/resumo.js';

/**
 * @param {object} o
 * @param {object} o.windows  o que cada janela faz para abrir: visita, radial, provador, atalhos e compartilhar
 * @param {() => {title: string, url: string, name: string}} o.here  a parte do site em que a pessoa está
 */
export function initActs({ audio, motion, theme, nav, copy, here, windows, onDone }) {
  const acts = {
    ...windows,
    email: () => copy('email'),
    telefone: () => copy('telefone'),
    resumo: () => copy('resumo'),
    curriculo: () => nav.go('curriculo'),
    perguntar: () => nav.go('duvidas'),
    vcard() {
      const a = el('a', { href: VCARD_FILE, download: '' });
      document.body.append(a);
      a.click();
      a.remove();
      toast('Cartão de contato baixado. Abra o arquivo para salvar na agenda.');
      onDone('vcard');
    },
    async link() {
      const { url, name } = here();
      if (await copyText(url)) { toast(`Link copiado: ${name}`); onDone('link'); } else toast(`O navegador bloqueou a cópia. O endereço é ${url}`);
    },
    animacoes() { motion.setCalm(!motion.calm); toast(motion.calm ? 'Animações desligadas' : 'Animações ligadas'); },
    async som() {
      if (audio.enabled) { audio.disable(); toast('Som desligado'); return; }
      toast(await audio.enable() ? 'Som ligado' : 'O navegador não liberou o som. Toque na página e tente de novo pelos ajustes.');
    },
  };
  for (const { id, label } of theme.accents ?? []) acts[`cor-${id}`] = () => { theme.setAccent(id); toast(`Cor de destaque: ${theme.nameOf?.(id) ?? label ?? id}`); };
  for (const { id, label } of theme.backgrounds ?? []) acts[`fundo-${id}`] = () => { theme.setBackground(id); toast(`Fundo ${label.toLowerCase()}`); };
  return { run(name, from) { acts[name]?.(from); }, has: (name) => name in acts };
}
