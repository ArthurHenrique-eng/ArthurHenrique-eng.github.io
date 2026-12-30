// O resumo de 30 segundos e o cartão de contato, montados com os dados do site. O texto copiado, o que
// aparece na página e o arquivo .vcf saem daqui, então nunca discordam.
import { CHANNELS, EMAIL, PERSON, PHONE, SCHOOLS, SITE } from './pessoa.js';
import { LIVE, OPEN } from './projetos.js';
import { TOTAL } from './certificados.js';

const NUMBERS = ['nenhum', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
export const inWords = (n) => NUMBERS[n] ?? String(n);
export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
export const listed = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items.at(-1)}`);

const senac = SCHOOLS[0];
const WHAT = { human3d: 'atlas de anatomia em 3D', churrasplan: 'calculadora de churrasco', enemtri: 'simulados com estimativa pela TRI' };

/** Pares de rótulo e texto: a página mostra em lista, e o texto copiado usa as mesmas linhas. */
export const PITCH = [
  ['Quem', `${PERSON.name}, desenvolvedor full stack em formação, de Belo Horizonte (MG).`],
  ['Foco', 'Aplicações web completas: modelagem do banco, API e interface.'],
  ['No ar', `${listed(LIVE.map((one) => `${one.name} (${WHAT[one.id]})`))}. ${capital(inWords(OPEN.length))} projetos têm código aberto no GitHub.`],
  ['Stack', 'Python, JavaScript, TypeScript, PHP e SQL, com React, Three.js e FastAPI.'],
  ['Formação', `${senac.name} no ${senac.school}, à noite, até julho de 2027. ${TOTAL.count} certificados, ${TOTAL.hours} horas informadas.`],
  ['Busca', 'Estágio ou vaga júnior. Também aceita projeto freelance.'],
];

export const pitchText = () =>
  [
    ...PITCH.map(([label, text]) => `${label}: ${text}`),
    `Contato: WhatsApp ${PHONE.shown}, ${EMAIL}`,
    `LinkedIn: ${CHANNELS.linkedin.url}`,
    `GitHub: ${CHANNELS.github.url}`,
    `Portfólio: ${SITE}`,
  ].join('\n');

/** Cartão de contato no formato vCard 3.0, que iPhone, Android e Outlook abrem. */
export const vcard = () => {
  const safe = (text) => text.replace(/([,;\\])/g, '\\$1');
  return [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${PERSON.last};${PERSON.first};;;`,
    `FN:${PERSON.name}`,
    `TITLE:${safe(PERSON.role)}`,
    `TEL;TYPE=CELL:+${PHONE.digits}`,
    `EMAIL;TYPE=INTERNET:${EMAIL}`,
    `URL:${SITE}`,
    `URL:${CHANNELS.linkedin.url}`,
    `URL:${CHANNELS.github.url}`,
    'ADR;TYPE=HOME:;;;Belo Horizonte;MG;;Brasil',
    `NOTE:${safe('Aberto a estágio, vaga júnior e projeto freelance.')}`,
    'END:VCARD', '',
  ].join('\r\n');
};
export const VCARD_FILE = 'assets/arthur-barbosa.vcf';
