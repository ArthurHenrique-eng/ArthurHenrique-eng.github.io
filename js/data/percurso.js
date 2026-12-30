// A linha do percurso, do mais novo para o mais antigo. Entra o que tem data em documento, no histórico
// público de um repositório ou confirmada pelo Arthur. O que não tem data fica de fora.
import { JOBS, SCHOOLS } from './pessoa.js';
import { MONTHS, inMonth, sumHours } from './certificados.js';
import { LIVE, project } from './projetos.js';
import { listed } from './resumo.js';

const senac = SCHOOLS[0], sesi = SCHOOLS[1], faleiro = JOBS[0];
const courses = (month) => {
  const list = inMonth(month);
  return { when: MONTHS[month], kind: 'Certificados', icon: 'certificado', title: `${list.length} certificados, ${sumHours(list)} horas informadas`, text: `${listed(list.slice(0, 3).map((c) => c.name))}, entre outros.`, go: 'certificados', link: 'Ver os documentos' };
};

export const PATH_LINE = [
  { when: 'Agora', now: true, kind: 'Objetivo', icon: 'alvo', title: 'Primeira oportunidade em tecnologia', text: 'Estágio ou vaga de desenvolvedor júnior. Projetos freelance seguem abertos.', go: 'contato', link: 'Falar comigo' },
  { when: `${senac.when.replace('Até', 'Em andamento, até')}`, now: true, kind: 'Formação', icon: 'formacao', title: senac.name, where: senac.school, text: senac.about, go: 'formacao', link: 'Ver a formação' },
  { when: 'No ar hoje', now: true, kind: 'Projetos', icon: 'mundo', title: listed(LIVE.map((one) => one.name)), text: 'Três sistemas publicados, para abrir e usar.', go: 'projetos', link: 'Ver os projetos' },
  { when: faleiro.when, kind: 'Trabalho', icon: 'trabalho', title: faleiro.role, where: faleiro.where },
  courses('2026-10'),
  { when: 'Setembro de 2026', kind: 'Projeto', icon: 'brasa', title: 'Primeira versão pública do ChurrasPlan', text: 'Do primeiro commit ao site publicado, com API, banco e interface.', url: project('churrasplan').code, link: 'Ver o histórico' },
  { when: 'Agosto e setembro de 2026', kind: 'Projeto em equipe', icon: 'equipe', title: 'Talentix, projeto acadêmico integrador', where: senac.school, text: 'API em Python, diagrama de classes, login e painel do candidato.', url: project('talentix').roleLink.url, link: 'Ver minhas entregas' },
  courses('2026-09'),
  { when: 'Dezembro de 2025', kind: 'Formação', icon: 'escola', title: sesi.name, where: sesi.school },
];
