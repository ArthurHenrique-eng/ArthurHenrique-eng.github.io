// As tecnologias e a prova de cada uma. A prova é sempre calculada: vem dos projetos e dos certificados,
// nunca de um número escrito à mão.
import { PROJECTS } from './projetos.js';
import { CERTIFICATES, sumHours } from './certificados.js';

export const TECHS = [
  { id: 'python', name: 'Python', icon: 'python', group: 'linguagem' },
  { id: 'js', name: 'JavaScript', icon: 'js', group: 'linguagem' },
  { id: 'ts', name: 'TypeScript', icon: 'ts', group: 'linguagem' },
  { id: 'php', name: 'PHP', icon: 'php', group: 'linguagem' },
  { id: 'sql', name: 'SQL', icon: 'dados', group: 'linguagem' },
  { id: 'html', name: 'HTML', icon: 'html', group: 'linguagem' },
  { id: 'css', name: 'CSS', icon: 'css', group: 'linguagem' },
  { id: 'java', name: 'Java', icon: 'java', group: 'linguagem' },
  { id: 'node', name: 'Node.js', icon: 'node', group: 'linguagem' },
  { id: 'csharp', name: 'C#', icon: 'csharp', group: 'linguagem' },
  { id: 'react', name: 'React', icon: 'react', group: 'biblioteca' },
  { id: 'three', name: 'Three.js', icon: 'three', group: 'biblioteca' },
  { id: 'fastapi', name: 'FastAPI', icon: 'fastapi', group: 'biblioteca' },
  { id: 'flask', name: 'Flask', icon: 'flask', group: 'biblioteca' },
  { id: 'tkinter', name: 'Tkinter', icon: 'janela', group: 'biblioteca' },
  { id: 'mysql', name: 'MySQL', icon: 'mysql', group: 'banco' },
  { id: 'postgres', name: 'PostgreSQL', icon: 'postgres', group: 'banco' },
  { id: 'sqlite', name: 'SQLite', icon: 'sqlite', group: 'banco' },
];

export const TOOLS = ['Git e GitHub', 'VS Code', 'Visual Studio 2022'];
export const GROUPS = { linguagem: 'Linguagens', biblioteca: 'Bibliotecas e frameworks', banco: 'Bancos de dados' };

// Onde a tecnologia já foi usada, da prova mais forte para a mais fraca.
export const LEVELS = {
  produto: 'Em produto no ar',
  equipe: 'Em equipe',
  projeto: 'Em projeto com código aberto',
  curso: 'Em curso',
  estudo: 'Em estudo',
};

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const named = (text, name) => new RegExp(`(^|[^\\p{L}\\d])${escape(name)}($|[^\\p{L}\\d])`, 'iu').test(text);

export const tech = (id) => TECHS.find((one) => one.id === id);
export const projectsWith = (one) => PROJECTS.filter((p) => p.langs.includes(one.id) || p.stack.includes(one.name));
export const coursesWith = (one) => CERTIFICATES.filter((c) => c.langs.includes(one.id) || named(c.title, one.name));

/**
 * A prova de uma tecnologia.
 *
 * Sobre as horas: um curso como "Programador Web" (200 h) trata de HTML, CSS, JavaScript e SQL ao mesmo
 * tempo, e o certificado não diz quanto foi para cada uma. Contar 200 h em cada linguagem inventa horas: a
 * soma do painel dava 1.810 h contra as 926 h dos certificados. Dividir por igual inventa outra coisa, uma
 * proporção que nenhum documento informa. Por isso o número é apresentado como o que ele é: a carga total
 * dos cursos que tratam daquele assunto, e não horas de estudo da tecnologia. Esses números não se somam.
 */
export function proof(id) {
  const one = tech(id);
  if (!one) return null;
  const projects = projectsWith(one);
  const courses = coursesWith(one);
  const levels = [];
  if (projects.some((p) => p.live)) levels.push('produto');
  if (projects.some((p) => p.nature === 'equipe')) levels.push('equipe');
  if (projects.some((p) => p.code)) levels.push('projeto');
  if (courses.length) levels.push('curso');
  if (!levels.length) levels.push('estudo');
  return { ...one, projects, courses, hours: sumHours(courses), shared: courses.some((c) => c.langs.length > 1), levels };
}

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** A frase curta que resume a prova, igual no botão, no painel, no assistente e na busca. */
export function summary(id) {
  const p = proof(id);
  const parts = [];
  if (p.projects.length) parts.push(count(p.projects.length, 'projeto', 'projetos'));
  if (p.courses.length) parts.push(count(p.courses.length, 'curso', 'cursos'));
  return parts.length ? parts.join(' e ') : 'Ainda sem prova aqui';
}

/** "Cursos que somam 280 h", com o plural certo e sem fingir que são horas só daquela tecnologia. */
export function hoursLine(id) {
  const p = proof(id);
  if (!p.courses.length) return '';
  if (!p.hours) return count(p.courses.length, 'curso, sem carga informada', 'cursos, sem carga informada');
  return p.courses.length === 1 ? `Curso de ${p.hours} h` : `${p.courses.length} cursos que somam ${p.hours} h`;
}

/** O que falta para a prova ficar mais forte, só quando ainda não há projeto. */
export function gap(id) {
  const p = proof(id);
  if (p.projects.length) return null;
  return p.courses.length
    ? { have: `Vi ${p.name} em curso, com certificado. Ainda não tenho projeto publicado com ela.`, next: 'Próximo passo: levar o que estudei para um projeto publicado.' }
    : { have: `Já usei ${p.name}, mas ainda não tenho projeto nem certificado para mostrar nesta página.`, next: 'Próximo passo: publicar um projeto que sirva de prova.' };
}
