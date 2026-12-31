// A única lista de destinos do site. A cápsula, o menu radial, a busca, a visita guiada e os links com
// data-go usam estes mesmos registros: nome, ícone, dica e endereço não se repetem em outro lugar.
import { CHANNELS } from './pessoa.js';
import { mail, whatsapp } from './mensagens.js';
import { OTHERS } from './projetos.js';
import { TOTAL } from './certificados.js';
import { TECHS } from './tecnologias.js';

export const HOME = 'index.html';
export const PAGES = { inicio: HOME, projetos: 'projetos.html', experiencias: 'experiencias.html', curriculo: 'curriculo.html' };

const out = (url) => ({ kind: 'link', url });
const sec = (hash, context = hash) => ({ kind: 'section', page: HOME, hash, context });

export const AREAS = [
  ['arthur', 'Arthur'],
  ['projetos', 'Projetos'],
  ['percurso', 'Percurso'],
  ['canais', 'Canais'],
];

/**
 * `area` agrupa o menu radial. `main` marca os quatro que ficam ao redor do Arthx, maiores.
 * `hint` é a dica que aparece no radial e entra no nome acessível do link.
 * `where` é o que a cápsula escreve quando a pessoa está ali (na falta dele, vale o nome).
 * `shortcut` diz qual dos atalhos da cápsula fica aceso.
 * `radial: false` deixa o destino só na busca e nos atalhos.
 */
export const DESTINATIONS = [
  { id: 'inicio', label: 'Início', area: 'arthur', icon: 'inicio', hint: 'A abertura do site', ...sec('inicio') },
  { id: 'sobre', label: 'Sobre mim', area: 'arthur', main: true, icon: 'sobre', hint: 'Quem é o Arthur, em 30 segundos', shortcut: 'sobre', ...sec('sobre') },
  { id: 'resumo', label: 'Resumo de 30 segundos', area: 'arthur', icon: 'relogio', hint: 'Para copiar e enviar', shortcut: 'sobre', radial: false, ...sec('resumo', 'sobre') },
  { id: 'curriculo', label: 'Currículo', area: 'arthur', icon: 'documento', hint: 'Para imprimir ou salvar em PDF', kind: 'page', page: 'curriculo.html', context: 'todas-experiencias', radial: false },
  { id: 'topo', label: 'Voltar ao topo', area: 'arthur', icon: 'topo', hint: 'Sobe esta página', kind: 'top', context: 'inicio' },

  { id: 'projetos', label: 'Projetos', area: 'projetos', main: true, icon: 'projetos', hint: 'Os principais, para testar na página', shortcut: 'projetos', ...sec('projetos') },
  { id: 'human3d', label: 'Human3D', area: 'projetos', main: true, icon: 'corpo', hint: 'Projeto principal, no ar', where: 'Human3D, projeto principal', shortcut: 'projetos', ...sec('human3d') },
  { id: 'churrasplan', label: 'ChurrasPlan', area: 'projetos', icon: 'brasa', hint: 'Conta do churrasco, no ar', where: 'ChurrasPlan, no ar', shortcut: 'projetos', ...sec('churrasplan') },
  { id: 'enemtri', label: 'ENEM TRI', area: 'projetos', icon: 'prova', hint: 'Simulados do ENEM, no ar', where: 'ENEM TRI, no ar', shortcut: 'projetos', ...sec('enemtri') },
  { id: 'talentix', label: 'Talentix', area: 'projetos', icon: 'vagas', hint: 'Projeto acadêmico, em equipe', where: 'Talentix, projeto acadêmico', shortcut: 'projetos', ...sec('talentix') },
  { id: 'todos-projetos', label: 'Todos os projetos', area: 'projetos', icon: 'grade', hint: 'Página com busca e filtros', shortcut: 'projetos', kind: 'page', page: 'projetos.html', context: 'todos-projetos' },

  { id: 'ia', label: 'IA no meu fluxo', area: 'percurso', icon: 'ia', hint: 'Como dirijo, reviso e testo', ...sec('ia') },
  { id: 'tecnologias', label: 'Tecnologias', area: 'percurso', icon: 'codigo', hint: `${TECHS.length}, cada uma com a prova`, ...sec('tecnologias') },
  { id: 'formacao', label: 'Formação', area: 'percurso', icon: 'formacao', hint: 'SENAC Minas e SESI', ...sec('formacao') },
  { id: 'certificados', label: 'Certificados', area: 'percurso', icon: 'certificado', hint: `${TOTAL.count} cursos, com o documento`, ...sec('certificados', 'formacao') },
  { id: 'experiencia', label: 'Experiência', area: 'percurso', icon: 'trabalho', hint: 'Freelance em tecnologia', where: 'Experiência em tecnologia', ...sec('experiencia') },
  { id: 'todas-experiencias', label: 'Todas as experiências', area: 'percurso', icon: 'percurso', hint: 'O percurso completo', where: 'Experiência profissional', kind: 'page', page: 'experiencias.html', context: 'todas-experiencias', radial: false },

  { id: 'briefing', label: 'Montar briefing', area: 'canais', icon: 'briefing', hint: 'Seu projeto em cinco passos', where: 'Briefing do projeto', ...sec('briefing') },
  { id: 'github', label: 'GitHub', area: 'canais', icon: 'github', hint: 'Código aberto, em outra aba', ...out(CHANNELS.github.url), context: 'tecnologias' },
  { id: 'linkedin', label: 'LinkedIn', area: 'canais', icon: 'linkedin', hint: 'Abre em outra aba', ...out(CHANNELS.linkedin.url), context: 'experiencia' },
  { id: 'instagram', label: 'Instagram', area: 'canais', icon: 'instagram', hint: 'Abre em outra aba', ...out(CHANNELS.instagram.url), context: 'contato' },
  { id: 'whatsapp', label: 'WhatsApp', area: 'canais', icon: 'whatsapp', hint: 'Conversa começada, em outra aba', ...out(whatsapp()), context: 'contato', radial: false },
  { id: 'contato', label: 'Contato', area: 'canais', main: true, icon: 'conversa', hint: 'Canais, cartão e mensagem', where: 'Canais de contato', ...sec('contato') },
  { id: 'email', label: 'E-mail', area: 'canais', icon: 'email', hint: 'Abre com a mensagem começada', kind: 'mail', url: mail(), context: 'contato' },
  { id: 'duvidas', label: 'Dúvidas', area: 'canais', icon: 'duvida', hint: 'Pergunte ao Arthx', ...sec('duvidas', 'contato') },
];

const BY_ID = new Map(DESTINATIONS.map((d) => [d.id, d]));
export const destination = (id) => BY_ID.get(id) ?? null;
export const radialDestinations = () => DESTINATIONS.filter((d) => d.radial !== false);

/** O que a cápsula escreve em cada parte. Os projetos da página própria entram com o próprio nome. */
const TILES = new Map(OTHERS.map((one) => [one.id, one.name]));
export const whereOf = (id) => TILES.get(id) ?? destination(id)?.where ?? destination(id)?.label ?? '';
export const shortcutOf = (id) => (TILES.has(id) ? 'projetos' : destination(id)?.shortcut ?? null);

export function hrefFor(d) {
  if (d.url) return d.url;
  if (d.kind === 'top') return '#conteudo';
  return d.hash ? `${d.page}#${d.hash}` : d.page;
}

/** Endereços da versão anterior do site que ainda podem estar salvos por aí. */
export const OLD_HASH = {
  prompt: 'ia', linguagens: 'tecnologias', cursos: 'certificados', trajetoria: 'formacao', freelance: 'experiencia',
  'p-churrasplan': 'churrasplan', 'p-enemtri': 'enemtri', 'p-talentix': 'talentix',
};
export const OLD_PAGE = { 'p-lumora': 'lumora', 'p-biblioteca': 'biblioteca', 'p-academiafit': 'academia-fit', 'p-estoque': 'estoque', 'p-python': 'python' };
