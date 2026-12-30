// As mensagens que já vão prontas quando a pessoa abre um canal. Nenhum botão do site abre conversa vazia:
// quem vem de um projeto pergunta sobre projeto parecido, quem recruta fala de vaga, e assim por diante.
import { EMAIL, INTENTS, PERSON, PHONE, SITE } from './pessoa.js';

export const GENERAL = {
  subject: 'Contato pelo portfólio',
  message: 'Olá, Arthur! Vi seu portfólio e quero conversar com você.',
};

export const forIntent = (id) => (INTENTS[id] ? { subject: INTENTS[id].subject, message: INTENTS[id].message } : GENERAL);

/** Quem abre um canal pelo currículo já chega falando de vaga. */
export const RESUME = {
  subject: 'Vaga para Arthur Barbosa',
  message: 'Olá, Arthur! Vi seu currículo no portfólio e quero conversar sobre uma vaga.',
};

export const forProject = (one) => ({
  subject: `Projeto parecido com ${one.name}`,
  message: `Olá, Arthur! Vi o projeto ${one.name} no seu portfólio e quero conversar sobre ${one.similar}.`,
});

/** O endereço do WhatsApp com a mensagem escrita. A pessoa ainda revisa e aperta enviar por lá. */
export const whatsapp = (message = GENERAL.message) => `https://wa.me/${PHONE.digits}?text=${encodeURIComponent(message)}`;

/** O endereço de e-mail com assunto e corpo. A quebra de linha segue a RFC 6068 (CRLF). */
export const mail = ({ subject = GENERAL.subject, message = GENERAL.message } = {}) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace(/\r?\n/g, '\r\n'))}`;

/** Acima disto, parte dos aplicativos corta o endereço no meio. Quem chama copia o texto antes de abrir. */
export const LINK_LIMIT = 1900;
export const fits = (url) => url.length <= LINK_LIMIT;

/** Compartilhar uma parte do site com outra pessoa. */
export const shareText = ({ title, url = SITE }) => `${title}: ${url}`;
export const shareLinks = ({ title, url = SITE }) => ({
  whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText({ title, url }))}`,
  linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${title}\r\n${url}`)}`,
});
export const SHARE_SITE = { title: `Portfólio de ${PERSON.name}`, url: SITE };
