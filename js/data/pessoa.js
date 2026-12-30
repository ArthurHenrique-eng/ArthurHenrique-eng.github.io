// Quem é o Arthur, onde falar com ele e o que ele fez fora dos projetos.
// Esta é a única cópia desses dados. A home, as páginas internas, o currículo, o cartão de contato,
// o assistente e o briefing leem daqui. Dado novo entra só com a confirmação do Arthur.

export const SITE = 'https://arthurhenrique-eng.github.io/';

export const PERSON = {
  name: 'Arthur Barbosa',
  first: 'Arthur',
  last: 'Barbosa',
  fullName: 'Arthur Henrique de Paula Barbosa',
  role: 'Desenvolvedor full stack em formação',
  city: 'Belo Horizonte, MG',
  photo: 'assets/img/optimized/arthur.webp',
  photoSmall: 'assets/img/optimized/arthur-640.webp',
  say: 'Minha curiosidade começa na modelagem dos dados e vai até a experiência de quem usa o sistema.',
  about:
    'Divido o problema, testo cada etapa e documento o que construí. Gosto de trabalhar em equipe, me adapto rápido e aprendo o que o projeto pedir. Busco minha primeira oportunidade em tecnologia para contribuir com o que já sei e evoluir com um time.',
  facts: [
    ['Como trabalho', 'Trabalho em equipe, adaptabilidade, capacidade de aprendizagem e atenção aos detalhes'],
    ['Idiomas', 'Português nativo, inglês e espanhol intermediários'],
    ['Onde moro', 'Belo Horizonte, MG'],
  ],
};

export const EMAIL = 'arthurhpb7@gmail.com';
export const PHONE = { digits: '5531989695319', shown: '(31) 98969-5319', international: '+55 31 98969-5319' };

export const CHANNELS = {
  whatsapp: { label: 'WhatsApp', url: `https://wa.me/${PHONE.digits}`, who: PHONE.shown, icon: 'whatsapp' },
  linkedin: { label: 'LinkedIn', url: 'https://www.linkedin.com/in/arthurhenrique-eng/', who: '/in/arthurhenrique-eng', icon: 'linkedin' },
  github: { label: 'GitHub', url: 'https://github.com/ArthurHenrique-eng', who: 'ArthurHenrique-eng', icon: 'github' },
  instagram: { label: 'Instagram', url: 'https://www.instagram.com/a.henriquexx7/', who: '@a.henriquexx7', icon: 'instagram' },
  lattes: { label: 'Lattes', url: 'https://lattes.cnpq.br/7321023170995883', who: 'Currículo acadêmico', icon: 'formacao' },
};

export const SCHOOLS = [
  {
    id: 'senac',
    name: 'Técnico em Desenvolvimento de Sistemas',
    school: 'SENAC Minas',
    where: 'Contagem (MG)',
    when: 'Até julho de 2027',
    end: '2027-07',
    shift: 'Noturno',
    state: 'Em andamento',
    now: true,
    about: 'Foco em desenvolvimento full stack: lógica, estruturas de dados, banco de dados e aplicações web.',
  },
  {
    id: 'sesi',
    name: 'Ensino Fundamental e Médio',
    school: 'Escola SESI Alvimar Carneiro de Rezende',
    when: 'Concluído em dezembro de 2025',
    end: '2025-12',
    state: 'Concluído',
  },
];

// Na home, a seção de tecnologia mostra só o freelance. O percurso inteiro, com o Jovem Aprendiz,
// fica em experiencias.html e no currículo (decisão do Arthur, 29/12/2026).
export const JOBS = [
  { id: 'faleiro', role: 'Jovem Aprendiz', where: 'Faleiro', when: 'Desde novembro de 2026', start: '2026-11' },
  {
    id: 'freelance',
    role: 'Desenvolvedor freelance',
    where: 'Tecnologia',
    when: 'Aberto a novos projetos',
    about: 'Sites e sistemas web sob medida, do banco de dados à interface.',
    terms: 'Prazo e valor são combinados por escrito depois de uma conversa sobre o seu projeto.',
    does: 'Faço sites, sistemas web e painéis de gestão.',
    tech: true,
  },
];

export const STEPS = [
  ['Conversa', 'Você conta o que precisa. Eu pergunto até entender o problema e quem vai usar.'],
  ['Proposta', 'Envio escopo, prazo e valor por escrito, antes de começar.'],
  ['Desenvolvimento', 'Construo em etapas e mostro cada parte funcionando.'],
  ['Entrega', 'Publico o site ou sistema e explico como usar e manter.'],
];

export const LOOKING = {
  short: 'Aberto a estágio, vaga júnior e freelance',
  place: 'Belo Horizonte, com aulas à noite no SENAC Minas',
};

// O que a pessoa veio fazer. Muda o destaque, a ordem das chamadas e a mensagem de contato.
export const INTENTS = {
  estagio: {
    label: 'Estágio',
    path: 'recrutador',
    subject: 'Vaga de estágio',
    message: 'Olá, Arthur! Vi seu portfólio e quero falar com você sobre uma vaga de estágio.',
    hint: 'Conte a empresa, a área, os horários e se é presencial ou remoto.',
    say: 'Estágio! Ele estuda à noite, vale contar o horário.',
  },
  junior: {
    label: 'Vaga júnior',
    path: 'recrutador',
    subject: 'Vaga de desenvolvedor júnior',
    message: 'Olá, Arthur! Vi seu portfólio e quero falar com você sobre uma vaga de desenvolvedor júnior.',
    hint: 'Conte a empresa, o time, a stack e o próximo passo do processo.',
    say: 'Vaga júnior! O código dele está a um clique.',
  },
  freelance: {
    label: 'Freelance',
    path: 'projeto',
    subject: 'Projeto freelance',
    message: 'Olá, Arthur! Vi seu portfólio e quero conversar sobre um projeto.',
    hint: 'Conte o que o projeto precisa resolver e quem vai usar.',
    say: 'Projeto novo! O briefing já sai organizado.',
  },
};
