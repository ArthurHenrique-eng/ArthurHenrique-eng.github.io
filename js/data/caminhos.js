// Os dois caminhos da abertura. Escolher um muda o destaque e as chamadas, nunca esconde conteúdo.
import { CHANNELS } from './pessoa.js';
import { forIntent, whatsapp } from './mensagens.js';

export const PATHS = {
  recrutador: {
    label: 'Sou recrutador', go: 'resumo', outfit: 'executive', personality: 'executivo', expression: 'feliz',
    acts: [
      { go: 'resumo', label: 'Resumo de 30 segundos' },
      { go: 'curriculo', label: 'Currículo' },
      { url: CHANNELS.github.url, label: 'Código no GitHub' },
      { url: whatsapp(forIntent('estagio').message), label: 'Falar de vaga' },
    ],
  },
  projeto: {
    label: 'Quero um projeto', go: 'briefing', outfit: 'developer', personality: 'programador', expression: 'animado',
    acts: [
      { go: 'briefing', label: 'Montar o briefing' },
      { go: 'experiencia', label: 'Como eu trabalho' },
      { go: 'projetos', label: 'Projetos no ar' },
      { url: whatsapp(forIntent('freelance').message), label: 'Falar no WhatsApp' },
    ],
  },
};
/** Para quem ainda não escolheu. */
export const DEFAULT_ACTS = [
  { go: 'projetos', label: 'Ver projetos' },
  { go: 'contato', label: 'Falar comigo' },
];
