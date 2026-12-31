// Os nove projetos. Cada informação mora em um campo só, para a página nunca misturar três coisas
// diferentes no mesmo selo: onde ele está publicado (`live`), de quem é (`nature`) e como está o código (`code`).
// O que ainda precisa do sim do Arthur está em `confirm` e vai para o relatório, nunca para a tela.

const REPO = 'https://github.com/ArthurHenrique-eng';

export const NATURE = {
  proprio: 'Projeto próprio',
  equipe: 'Projeto em equipe',
};

export const PROJECTS = [
  {
    id: 'human3d',
    name: 'Human3D',
    main: true,
    kind: 'Projeto principal',
    nature: 'proprio',
    live: { url: 'https://human3d.pages.dev', action: 'Abrir o Human3D', how: 'Criar conta é grátis e abre uma das quatro partes do corpo.' },
    code: null,
    langs: ['js', 'ts', 'php', 'sql'],
    stack: ['React', 'TypeScript', 'Three.js', 'PHP', 'PostgreSQL'],
    short: 'Atlas de anatomia humana em 3D, em português, com uma ficha de estudo para cada estrutura.',
    about:
      'Atlas de anatomia humana em 3D, em português. A pessoa abre uma parte do corpo, gira, aproxima, isola estruturas e lê a ficha de estudo de cada uma.',
    problem: 'No papel, a anatomia não gira: é difícil ver onde uma estrutura termina.',
    solution: 'O modelo em 3D e a ficha de estudo ficam lado a lado.',
    role: 'Projeto meu, do banco de dados à interface.',
    learned: 'Conteúdo de saúde precisa mostrar a fonte e dizer se um profissional já revisou.',
    next: 'Aumentar o número de fichas revisadas por profissionais.',
    alt: 'Human3D com o esqueleto humano em 3D no centro da tela',
    screen: 'O esqueleto humano em 3D, no centro da tela.',
    demo: 'human3d',
    says: [
      'Livro não gira. Eu giro.',
      'O corpo fica no meio porque é ele que a pessoa veio estudar.',
      'React na tela, Three.js no 3D, PHP e PostgreSQL por trás.',
      'Está no ar. Dá para abrir agora, com conta grátis.',
    ],
    focus: [[0, 0, 1], [0.273, 0.1, 2.2], [0.01, 0.2, 1.7], [0, 0, 1]],
    similar: 'uma plataforma como o Human3D',
  },
  {
    id: 'churrasplan',
    name: 'ChurrasPlan',
    main: true,
    kind: 'Projeto próprio',
    nature: 'proprio',
    live: { url: 'https://churrasplan.vercel.app', action: 'Abrir o ChurrasPlan', how: 'Gratuito e sem cadastro para fazer a conta.' },
    code: `${REPO}/ChurrasPlan`,
    langs: ['python', 'sql', 'js'],
    stack: ['Python', 'FastAPI', 'MySQL', 'JavaScript'],
    short: 'Calcula carne, bebida e custo do churrasco e divide a conta entre os convidados.',
    about:
      'Calcula a quantidade por convidado, estima o custo, divide a conta e gera uma lista para marcar no mercado. O front-end está na Vercel, e a API em FastAPI, no Render, com MySQL.',
    problem: 'Churrasco no olho sobra ou falta, e a conta fica com quem organizou.',
    solution: 'A turma vira quantidades, custo, divisão da conta e lista do mercado.',
    role: 'Projeto meu: regras, API, banco e interface.',
    learned: 'Regra em dois lugares vira erro: um teste confere se página e servidor fazem a mesma conta.',
    next: 'Continuar gratuito e de código aberto nas próximas versões.',
    alt: 'ChurrasPlan, página inicial com a conta de carne, bebidas, carvão e gelo para 14 pessoas',
    screen: 'A conta de carne, bebidas, carvão e gelo para 14 pessoas.',
    demo: 'churrasco',
    says: [
      'Todo mundo já foi a um churrasco que acabou cedo.',
      'A conta fica à mostra: dá para ver de onde saiu cada quilo.',
      'Python e FastAPI fazem a conta. O MySQL guarda a festa.',
      'Teste com a sua turma, é de graça.',
    ],
    focus: [[0, 0, 1], [0.02, 0.32, 1.5], [0.588, 0.15, 2.43], [0, 0, 1]],
    similar: 'um sistema como o ChurrasPlan',
  },
  {
    id: 'enemtri',
    name: 'ENEM TRI',
    main: true,
    kind: 'Projeto próprio',
    nature: 'proprio',
    live: { url: 'https://enemtri.onrender.com', action: 'Abrir o ENEM TRI', how: 'O simulado pede uma conta no próprio site.' },
    code: null,
    langs: ['php'],
    stack: ['PHP'],
    short: 'Simulados com as provas oficiais do ENEM, corrigidos na hora e com a nota estimada pela TRI.',
    about:
      'Simulados com as provas oficiais do INEP de 2009 a 2025. Abre o caderno em PDF, marca no cartão-resposta digital, corrige pelo gabarito oficial e estima a nota pela TRI em cada área.',
    problem: 'Corrigir prova antiga à mão não diz a nota: o ENEM não conta só acertos.',
    solution: 'Prova oficial, cartão-resposta, correção na hora e estimativa pela TRI.',
    role: 'Projeto meu, da correção à interface.',
    learned: 'Estimativa se apresenta como estimativa: uma faixa, e o aviso de que a nota oficial é a do INEP.',
    next: 'Incluir a prova de 2026.',
    alt: 'ENEM TRI, tela inicial dos simulados',
    screen: 'A entrada dos simulados.',
    demo: 'tri',
    says: [
      'Mesmos acertos, notas diferentes. Estranho? Eu explico.',
      'O caderno aparece grande porque é a prova oficial, do jeito que cai.',
      'PHP do começo ao fim, corrigindo pelo gabarito do INEP.',
      'Faça um simulado e volte para me contar.',
    ],
    focus: [[0, 0, 1], [0.01, 0.22, 1.75], [0.44, 0.28, 1.8], [0, 0, 1]],
    similar: 'um sistema de estudos como o ENEM TRI',
  },
  {
    id: 'talentix',
    name: 'Talentix',
    main: true,
    academic: true,
    kind: 'Projeto acadêmico em equipe',
    nature: 'equipe',
    live: null,
    code: 'https://github.com/PROJETO-SENAC-MINAS/Talentix',
    langs: ['python', 'sql', 'js'],
    stack: ['Python', 'FastAPI', 'MySQL', 'JavaScript'],
    short: 'Plataforma de recrutamento que cruza o perfil de quem se candidata com a vaga.',
    about:
      'Recrutamento com perfis, vagas, candidaturas e uma API organizada em módulos. Feito em equipe no curso técnico do SENAC Minas.',
    note: 'Os números que aparecem na tela são ilustrativos.',
    problem: 'Quem procura vaga envia currículo sem saber onde se encaixa.',
    solution: 'O perfil é cruzado com a vaga e mostra o que combina e o que falta.',
    role: 'No histórico do repositório: API em Python, diagrama de classes, login e painel do candidato.',
    roleLink: { url: 'https://github.com/PROJETO-SENAC-MINAS/Talentix/commits?author=ArthurHenrique-eng', label: 'Ver minhas entregas' },
    learned: 'Desenhar as classes antes das telas dá ao time um mapa em comum.',
    next: 'A análise por IA só entra na fila: falta o serviço que processa os pedidos.',
    alt: 'Talentix, tela inicial da plataforma de recrutamento',
    screen: 'A entrada da plataforma de recrutamento.',
    demo: 'talentix',
    says: [
      'Currículo no escuro? Comigo não.',
      'Entrar e criar conta ficam juntos: quem chega não se perde.',
      'Uma API em Python, dividida em módulos, e um time mexendo nela.',
      'O código está aberto, com o histórico de quem fez cada parte.',
    ],
    focus: [[0, 0, 1], [0, 0.2, 2.4], [0.42, 0.13, 1.75], [0, 0, 1]],
    similar: 'uma plataforma como o Talentix',
  },
  {
    id: 'lumora',
    name: 'Lumora App',
    kind: 'Finanças',
    nature: 'proprio',
    live: null,
    code: `${REPO}/LUMORA-APP`,
    langs: ['python', 'sql', 'js'],
    stack: ['Python', 'Flask', 'SQLite', 'JavaScript'],
    about: 'Aplicação web com autenticação, dashboard interativo e análise de dados financeiros.',
    problem: 'Gasto espalhado em extrato e planilha não mostra para onde o dinheiro foi.',
    alt: 'Lumora App, painel financeiro',
    says: [
      'Dinheiro some rápido quando ninguém olha.',
      'O saldo aparece primeiro porque é a pergunta mais comum.',
      'Flask leve, SQLite simples, painel em JavaScript.',
      'O código está aberto. Pode olhar por dentro.',
    ],
    focus: [[0, 0, 1], [0, 0.17, 1.92], [0.5, 0.26, 2], [0, 0, 1]],
    similar: 'um painel financeiro como o Lumora',
  },
  {
    id: 'biblioteca',
    name: 'Biblioteca',
    kind: 'Escolar',
    nature: 'proprio',
    live: null,
    code: `${REPO}/SistemaBiblioteca`,
    langs: ['python', 'sql', 'html', 'js'],
    stack: ['Python', 'MySQL', 'HTML', 'JavaScript'],
    about: 'Controle de acervo, alunos, empréstimos e devoluções para bibliotecas escolares.',
    problem: 'Biblioteca controlada em caderno perde livro e perde prazo.',
    alt: 'Sistema Biblioteca, tela do acervo com dados de exemplo',
    says: [
      'Livro que some costuma estar com alguém. O sistema sabe quem.',
      'Atraso tem lugar próprio na tela, para ninguém precisar procurar.',
      'Python e MySQL cuidam de quem pegou o quê.',
      'O código está aberto. Pode olhar por dentro.',
    ],
    focus: [[0, 0, 1], [0.259, 0.04, 1.35], [0, 0.03, 1.6], [0, 0, 1]],
    similar: 'um sistema de controle como o da Biblioteca',
  },
  {
    id: 'academia-fit',
    name: 'Academia Fit',
    kind: 'Gestão de academias',
    nature: 'proprio',
    live: null,
    code: `${REPO}/Academia_Fit`,
    langs: ['html', 'css', 'js'],
    stack: ['HTML', 'CSS', 'JavaScript'],
    about: 'Alunos, treinos, planos e evolução física reunidos em um sistema de gerenciamento.',
    problem: 'Aluno, treino e plano em lugares diferentes escondem a evolução de quem treina.',
    alt: 'Academia Fit, tela de gerenciamento',
    says: [
      'Eu treino pulando. Conta como cardio?',
      'O convite vem antes de tudo: é uma página para chamar aluno.',
      'HTML, CSS e JavaScript, direto no navegador.',
      'O código está aberto. Pode olhar por dentro.',
    ],
    focus: [[0, 0, 1], [0.18, 0.11, 1.5], [0, 0, 1], [0, 0, 1]],
    similar: 'um sistema como o Academia Fit',
  },
  {
    id: 'estoque',
    name: 'Gestão de Estoque',
    kind: 'Operação',
    nature: 'proprio',
    live: null,
    code: `${REPO}/GESTAO_ESTOQUE`,
    langs: ['html', 'css', 'js'],
    stack: ['HTML', 'CSS', 'JavaScript'],
    about: 'Controle de produtos, lotes, vendas e relatórios em um painel administrativo.',
    problem: 'Sem controle de lote e de saída, o produto vence ou acaba sem aviso.',
    alt: 'Gestão de Estoque, painel administrativo',
    says: [
      'Produto parado também dá prejuízo.',
      'O que vence logo aparece em destaque, antes de virar perda.',
      'HTML, CSS e JavaScript em um painel só.',
      'O código está aberto. Pode olhar por dentro.',
    ],
    focus: [[0, 0, 1], [0, 0.12, 1.93], [0, 0.31, 1.45], [0, 0, 1]],
    similar: 'um painel de estoque',
  },
  {
    id: 'python',
    name: 'Sistema Python',
    kind: 'Desktop',
    nature: 'proprio',
    live: null,
    code: `${REPO}/SISTEMA_PYTHON`,
    langs: ['python'],
    stack: ['Python', 'Tkinter'],
    about: 'Autenticação com validação de credenciais, limite de tentativas e organização modular.',
    problem: 'Login sem limite de tentativas aceita quantos chutes a pessoa quiser.',
    alt: 'Sistema Python, janela de login',
    tall: true,
    says: [
      'Errou demais a senha? Aqui a porta fecha.',
      'Só dois campos e um botão: login não precisa de mais.',
      'Python puro, com Tkinter na janela.',
      'O código está aberto. Pode olhar por dentro.',
    ],
    focus: [[0, 0, 1], [0.083, 0.083, 1.2], [0.143, 0.12, 1.4], [0, 0, 1]],
    similar: 'um sistema de desktop',
  },
];

export const project = (id) => PROJECTS.find((one) => one.id === id);
export const MAIN = PROJECTS.filter((one) => one.main && !one.academic);
export const ACADEMIC = PROJECTS.filter((one) => one.academic);
export const OTHERS = PROJECTS.filter((one) => !one.main);
export const LIVE = PROJECTS.filter((one) => one.live);
export const OPEN = PROJECTS.filter((one) => one.code);

// Imagens de cada projeto: a do cartão, com 1760 px (nítida também em tela de alta densidade) ou 1100 px (celular
// e telas comuns), e a de zoom, com o tamanho original da captura. O zoom só é baixado quando a pessoa amplia.
export const shots = (one) =>
  one.tall
    ? { card: 'assets/img/optimized/python.webp', width: 1260, height: 1500, zoom: 'assets/img/optimized/python.webp' }
    : { card: `assets/img/optimized/${one.id}-1760.webp`, small: `assets/img/optimized/${one.id}-1100.webp`, width: 1760, height: 1100, zoom: `assets/img/optimized/${one.id}-zoom.webp` };

/** As três situações de um projeto, sempre na mesma ordem e com as mesmas palavras. */
export function situation(one) {
  return [
    { id: 'publicacao', on: !!one.live, label: one.live ? 'No ar' : 'Sem versão publicada', icon: 'mundo' },
    { id: 'natureza', on: true, label: one.academic ? 'Acadêmico, em equipe' : NATURE[one.nature], icon: one.nature === 'equipe' ? 'equipe' : 'sobre' },
    { id: 'codigo', on: !!one.code, label: one.code ? 'Código aberto' : 'Código privado', icon: one.code ? 'github' : 'cadeado' },
  ];
}

/** O estudo de caso em linhas curtas, na ordem em que a página mostra. */
export function facts(one) {
  return [
    ['Problema', one.problem],
    ['Solução', one.solution],
    ['Meu papel', one.role],
    ['O que aprendi', one.learned],
    ['Próximo passo', one.next],
  ].filter(([, text]) => text);
}

/** Os capítulos da apresentação do Arthx, montados dos mesmos campos do cartão. */
export function chapters(one) {
  const [open, middle, inside, end] = one.says;
  const focus = one.focus;
  return [
    { id: 'problema', title: 'O problema', text: one.problem, say: open, focus: focus[0] },
    { id: 'solucao', title: 'A solução', text: one.about, say: middle, focus: focus[1] },
    { id: 'dentro', title: 'Por dentro', text: one.role ?? null, stack: one.stack, note: one.learned ?? null, say: inside, focus: focus[2] },
    { id: 'agora', title: 'E agora?', text: one.next ? `Próximo passo: ${one.next}` : null, say: end, focus: focus[3], end: true },
  ];
}
