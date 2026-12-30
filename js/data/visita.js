// A visita guiada: o site inteiro em poucas paradas, uma frase em cada uma. Quem escolheu "Quero um projeto"
// passa também pelo briefing. O texto fala do que está na tela, sem repetir o que a pessoa já vai ler.
import { TOTAL } from './certificados.js';

const STOPS = [
  { id: 'inicio', say: 'Eu sou o Arthx. A visita é curta, e dá para sair quando quiser.' },
  { id: 'sobre', say: 'Este é o Arthur. Estuda à noite e busca a primeira oportunidade em tecnologia.' },
  { id: 'human3d', say: 'O projeto principal: anatomia em 3D, com ficha de estudo. Escolha uma parte do corpo.' },
  { id: 'churrasplan', say: 'Churrasco sem conta no guardanapo. Mude o número de convidados.' },
  { id: 'enemtri', say: 'Responda a questão de exemplo e veja como a TRI pensa.' },
  { id: 'talentix', say: 'Este é de equipe, do curso técnico. Marque habilidades e compare com as vagas.' },
  { id: 'ia', say: 'Aqui ele mostra como usa IA: quem decide, quem revisa e o que trava um erro.' },
  { id: 'tecnologias', say: 'Cada tecnologia mostra a prova. Quando ainda não há prova, ela diz.' },
  { id: 'formacao', say: `Curso técnico em andamento e ${TOTAL.count} certificados. Cada linha abre o documento.` },
  { id: 'experiencia', say: 'Freelance com o combinado por escrito, antes de começar.' },
  { id: 'briefing', say: 'Cinco passos, e a sua ideia vira um texto pronto para enviar.', only: 'projeto' },
  { id: 'contato', say: 'Fim da visita. Agora é com você: vaga, projeto ou só um oi.' },
];

export const stops = (path = null) => STOPS.filter((s) => !s.only || s.only === path);
