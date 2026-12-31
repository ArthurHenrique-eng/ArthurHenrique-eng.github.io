// O que o Arthx diz. Frases curtas, uma ideia por vez, com humor leve. A frase muda com a parte do site,
// com a tecnologia ou a cor escolhida e com o motivo da visita. Nenhuma traz dado que não esteja na página.

/** Na abertura, na IA e no contato ele fala ao chegar. Nas outras partes, só quando alguém o cutuca ou guia a visita. */
export const TALKS = ['inicio', 'ia', 'contato'];
/** Ao chegar a cada parte. `recrutador` e `projeto` valem quando a pessoa escolheu um caminho na abertura. */
export const SECTIONS = {
  sobre: { padrao: 'Ele é o da foto. Eu sou a parte redonda.', recrutador: 'O resumo ali embaixo já sai pronto para copiar.', projeto: 'É com ele que você vai conversar.' },
  human3d: { padrao: 'Escolha uma parte do corpo. Eu conto o resto.', recrutador: 'React na tela, Three.js no 3D, PHP e PostgreSQL por trás.', projeto: 'Um sistema deste tamanho também começou com uma conversa.' },
  churrasplan: { padrao: 'Mexa nos números. Eu cuido da brasa.', recrutador: 'Aqui o código está aberto. Pode conferir a conta.', projeto: 'Ferramenta pequena, problema real. Dá para fazer a sua.' },
  enemtri: { padrao: 'Prova é comigo. Responda a questão.', recrutador: 'A parte difícil é explicar a nota. Veja a régua.' },
  talentix: { padrao: 'Seu currículo, por favor.', recrutador: 'Hoje quem é analisado é o Arthur.' },
  ia: { padrao: 'Hipótese, teste e evidência.', recrutador: 'Clique em uma etapa e veja quem decide.' },
  tecnologias: { padrao: 'Escolha uma. Eu mostro a prova.' },
  formacao: { padrao: 'Eu só uso o capelo. Quem estuda é ele.' },
  experiencia: { padrao: 'Primeiro o combinado por escrito. Depois o código.', recrutador: 'Falta a primeira vaga na área. Pode ser a sua.' },
  briefing: { padrao: 'Me conta. Eu organizo.', recrutador: 'É uma vaga? Vá direto para o contato.' },
  contato: { padrao: 'Manda uma mensagem!', recrutador: 'A mensagem de vaga já vai começada.', projeto: 'Se preferir, comece pelo briefing.' },
  duvidas: { padrao: 'Pode perguntar. Eu li o site inteiro.', recrutador: 'Pergunte da vaga, do curso ou do código.', projeto: 'Pergunte como funciona um projeto.' },
  'todos-projetos': { padrao: 'Filtre à vontade. Eu mudo de cartão junto.' },
  'todas-experiencias': { padrao: 'Tudo em ordem, e sem enfeite.' },
};
export const lineFor = (host, path) => SECTIONS[host]?.[path] ?? SECTIONS[host]?.padrao ?? null;

/** Mouse no nome, na abertura. */
export const NAME = [
  'Arthur com H. Eu sou o Arthx, com X.',
  'Ele assina. Eu pulo em cima.',
  'O nome é dele. O vermelho é meu.',
];

/** Cor de destaque escolhida. Ele continua vermelho e comenta. */
export const ACCENT = {
  vermelho: 'Vermelho. Bom gosto, combina comigo.',
  coral: 'Coral é vermelho de férias.',
  amarelo: 'Amarelo? Essa é a cor da minha voz.',
  branco: 'Branco. Discreto, ao contrário de mim.',
};

/** Fundo escolhido. */
export const BACKGROUND = {
  preto: 'Apagou a luz. Eu continuo aceso.',
  branco: 'Luz acesa. Agora me veem de longe.',
};

/** Caminho escolhido na abertura. */
export const PATH = {
  recrutador: 'Vesti o paletó. Resumo e currículo na frente.',
  projeto: 'Boa! Comece pelo briefing, eu ajudo a escrever.',
};
export const PATH_OFF = 'Sem pressa. Fique à vontade.';

/** Tecnologia escolhida. */
export const TECH = {
  python: 'Pouca linha, muita conta.',
  js: 'Eu mesmo sou feito disto.',
  ts: 'Avisa do erro antes de mim.',
  php: 'Corrige prova sem reclamar.',
  sql: 'Pergunte direito e o banco responde.',
  html: 'Sem HTML eu não teria onde pular.',
  css: 'A arte de centralizar uma bola.',
  java: 'Esta ainda mora no caderno dele.',
  node: 'JavaScript que saiu do navegador.',
  csharp: 'Em estudo. Sem prova, sem promessa.',
  react: 'Cuida da tela do Human3D.',
  three: 'É o que me dá três dimensões.',
  fastapi: 'O nome já entrega.',
  flask: 'Leve e redondo. Me identifico.',
  tkinter: 'Janela de verdade, fora do navegador.',
  mysql: 'Guarda a festa e lembra de tudo.',
  postgres: 'O banco do projeto principal.',
  sqlite: 'Um banco inteiro em um arquivo.',
};

/** Cutucadas, em ordem, com {n} no lugar do contador da visita. A última anuncia uma surpresa e só aparece antes de uma. */
export const POKES = [
  { say: 'Opa! Isso faz cócegas.', gesture: 'feliz' },
  { say: 'Sou praticamente só barriga.', gesture: 'inclinar' },
  { say: 'Testando? Gosto de quem testa.', gesture: 'concordar' },
  { say: 'Assim eu fico vermelho. Mais ainda.', gesture: 'vergonha' },
  { say: 'Já são {n}. Estou contando.', gesture: 'surpresa' },
  { say: 'Se é carinho, pode continuar.', gesture: 'piscadela' },
  { say: 'Eu também sei fazer isto.', gesture: 'comemorar' },
  { say: 'Olha o respeito com a mobília.', gesture: 'susto' },
  { say: 'Mais uma e acontece alguma coisa.', gesture: 'concentrar' },
];

/** Depois de uma ação que deu certo. */
export const DONE = {
  email: 'Copiado. Agora é só colar.',
  telefone: 'Copiado. Ele responde mais rápido por lá.',
  resumo: 'Trinta segundos, prontos para colar.',
  link: 'Link copiado. Espalhe a palavra.',
  vcard: 'Salvei. Agora ele está na sua agenda.',
  briefing: 'Briefing pronto! Confira e mande.',
};
