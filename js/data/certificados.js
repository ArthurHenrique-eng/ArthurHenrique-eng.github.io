// Os 14 certificados, na ordem em que aparecem. Nome, instituição, carga e mês vêm do documento e não
// mudam sem confirmação do Arthur. `langs` diz de quais tecnologias o curso trata.
// `linkedin` só existe quando o link abre a credencial certa; sem ele, o botão avisa que abre a lista.

export const LINKEDIN_LIST = 'https://www.linkedin.com/in/arthurhenrique-eng/details/certifications/';

export const MONTHS = { '2026-10': 'Outubro de 2026', '2026-09': 'Setembro de 2026' };

export const SCHOOL_NAMES = { ifrs: 'IFRS', ifmg: 'IFMG', cisco: 'Cisco Networking Academy', bradesco: 'Fundação Bradesco' };

const c = (id, month, by, hours, name, langs, more = {}) => ({
  id, month, by, hours, name, title: more.title ?? name, langs, linkedin: more.linkedin ?? null,
  image: `assets/img/certificados/${id}.webp`,
});

export const CERTIFICATES = [
  c('programador-web', '2026-10', 'ifrs', 200, 'Programador Web', ['html', 'css', 'js', 'sql']),
  c('administrador-de-banco-de-dados', '2026-10', 'ifrs', 200, 'Administrador de Banco de Dados', ['sql']),
  c('java-i-basico-40h', '2026-10', 'ifrs', 40, 'Programação Básica com Java I', ['java']),
  c('nodejs-basico-40h', '2026-10', 'ifrs', 40, 'Node.js: introdução a APIs modernas', ['js', 'node', 'sql'], {
    title: 'Node.js: Introdução ao Desenvolvimento de APIs Modernas',
  }),
  c('sistemas-web-avancado-30h', '2026-10', 'ifrs', 30, 'Projeto de Sistemas Web', []),
  c('php-basico-30h', '2026-10', 'ifrs', 30, 'PHP para iniciantes', ['php'], {
    title: 'PHP para Iniciantes: Fundamentos Práticos para o Desenvolvimento Web',
  }),
  c('php-intermediario-30h', '2026-10', 'ifrs', 30, 'Backend com PHP: POO e MySQL', ['php', 'sql'], {
    title: 'Desenvolvimento Backend com PHP: POO e Integração com MySQL',
  }),
  c('cybersecurity-basico-6h', '2026-10', 'cisco', 6, 'Introdução à Cibersegurança', [], {
    linkedin:
      'https://www.linkedin.com/in/arthurhenrique-eng/overlay/Certifications/2059045304/treasury/?profileId=ACoAAFwcKFUB05XuIE0lOlItqPqsEmttSGcpU8s',
  }),
  c('office-2016', '2026-09', 'bradesco', 110, 'Pacote Microsoft Office 2016', []),
  c('python-avancado', '2026-09', 'ifmg', 80, 'Python, básico e avançado', ['python'], { title: 'Python, Básico + Avançado' }),
  c('programacao-web-avancado', '2026-09', 'ifmg', 80, 'Programação Web, básico e avançado', ['html', 'css', 'js', 'python', 'sql'], {
    title: 'Programação Web, Básico + Avançado',
  }),
  c('java-basico', '2026-09', 'ifmg', 40, 'Programador Java, básico', ['java'], { title: 'Programador Java, Nível Básico' }),
  c('web-designer', '2026-09', 'ifmg', 40, 'Web Designer', ['css']),
  // O documento não traz a carga horária. Ela aparece como "não informada" e não entra na soma.
  c('seguranca-digital', '2026-09', 'cisco', 0, 'Segurança e Proteção Digital', []),
];

export const sumHours = (list) => list.reduce((total, one) => total + one.hours, 0);
export const TOTAL = { count: CERTIFICATES.length, hours: sumHours(CERTIFICATES) };

export const certificate = (id) => CERTIFICATES.find((one) => one.id === id);
export const inMonth = (month) => CERTIFICATES.filter((one) => one.month === month);
