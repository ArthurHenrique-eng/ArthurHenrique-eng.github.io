// "IA no meu fluxo": como o Arthur trabalha com IA. Os textos descrevem o processo que ele escreveu nos
// próprios prompts e que o histórico deste repositório mostra. Sem ferramenta em destaque, sem conversa
// privada, sem nome de cliente e sem prometer o que ele não faz: ele dirige, revisa e testa, não treina modelo.

/** Dez etapas, na ordem em que acontecem. `me` é o Arthur, `ai` é a IA, `lock` é o que impede o erro de passar. */
export const FLOW = [
  {
    id: 'problema', title: 'Entender o problema',
    me: 'Escrevo o que precisa mudar, para quem e o que não pode mudar.',
    ai: 'Lê o código e o site no ar e aponta o que encontrou, com arquivo e linha.',
    lock: 'Nada começa sem separar fato, hipótese e decisão.',
  },
  {
    id: 'prompt', title: 'Prompt mestre',
    me: 'Escrevo contexto, restrições, ordem das tarefas e critério de aceitação.',
    ai: 'Usa esse texto como contrato durante todo o trabalho.',
    lock: 'O prompt diz o que fazer quando faltar informação: registrar a pendência, nunca inventar.',
  },
  {
    id: 'plano', title: 'Plano',
    me: 'Confiro se o plano cobre tudo e corto o que é enfeite.',
    ai: 'Divide o trabalho em etapas e mostra dependências e riscos.',
    lock: 'Decisão de produto é minha. A IA recomenda, eu decido.',
  },
  {
    id: 'agente', title: 'Implementação por agente',
    me: 'Acompanho as mudanças e respondo só o que depende de mim.',
    ai: 'Escreve código em partes pequenas, dentro da estrutura que já existe.',
    lock: 'Sem framework novo, sem serviço pago e sem apagar trabalho recente.',
  },
  {
    id: 'revisao', title: 'Revisão crítica',
    me: 'Leio o resultado como quem vai manter, não como quem pediu.',
    ai: 'Revisa o próprio código procurando falha, e não elogio.',
    lock: 'Achado sem evidência volta.',
  },
  {
    id: 'testes', title: 'Testes',
    me: 'Defino o comportamento que não pode quebrar.',
    ai: 'Escreve o teste primeiro, vê falhar e só então corrige.',
    lock: 'Teste que quebra não se apaga para passar.',
  },
  {
    id: 'auditoria', title: 'Auditoria independente',
    me: 'Peço uma auditoria separada de quem implementou.',
    ai: 'Procura erro no código e no site publicado, sem supor que está pronto.',
    lock: 'Cada achado traz prova: arquivo, linha ou tela.',
  },
  {
    id: 'correcao', title: 'Correção',
    me: 'Priorizo pelo impacto em quem usa.',
    ai: 'Corrige a causa, não o sintoma, e repete os testes.',
    lock: 'Uma correção não pode quebrar o que já funcionava.',
  },
  {
    id: 'publicacao', title: 'Publicação',
    me: 'Autorizo a publicação.',
    ai: 'Junta as mudanças, atualiza a versão dos arquivos e publica.',
    lock: 'Sem teste passando, não publica.',
  },
  {
    id: 'no-ar', title: 'Conferência no ar',
    me: 'Abro o site no ar e uso como visitante.',
    ai: 'Percorre as páginas publicadas e compara com o que foi pedido.',
    lock: 'O que não deu para verificar vai escrito no relatório.',
  },
];

/** Trechos do pedido que gerou esta versão do site, encurtados. */
export const PROMPT = {
  title: 'Anatomia de um prompt',
  text: 'Trechos do pedido que gerou esta versão do site, encurtados. Escolha uma parte para ver o que ela faz.',
  parts: [
    { id: 'contexto', name: 'Contexto', quote: 'Site estático no GitHub Pages, sem backend próprio. Antes de começar, confira o estado atual do repositório e do site publicado.', why: 'Sem contexto, a IA supõe. Com ele, parte do que existe.' },
    { id: 'restricoes', name: 'Restrições', quote: 'Não adicione framework pesado. Somente modo escuro. O Arthx nunca pode ser o único caminho para acessar conteúdo.', why: 'Diz o que não pode mudar antes de pedir o que deve mudar.' },
    { id: 'lacuna', name: 'Quando faltar dado', quote: 'Nunca invente dado, cliente, depoimento ou métrica. Registre a pendência no relatório final e continue.', why: 'É a trava contra invenção: a lacuna vira pendência, não vira texto bonito.' },
    { id: 'criterio', name: 'Critério de aceitação', quote: 'Nenhum rótulo encostando na borda em 1366×768. Teclado completo, com retorno de foco.', why: 'Dá para medir, então vira teste. "Deixe bonito" não vira.' },
    { id: 'prova', name: 'Prova de entrega', quote: 'Depois de publicar, abra o site no ar e confira de verdade. Corrija e republique se algo falhar.', why: 'O trabalho termina no site no ar, não na última linha de código.' },
  ],
};

/** Um achado real desta auditoria, do número errado ao teste que segura o certo. */
export const AUDIT = {
  title: 'Auditoria com evidência',
  text: 'Um achado de verdade, neste site.',
  steps: [
    ['Achado', 'O painel de tecnologias mostrava 1.810 horas de curso.'],
    ['Prova', 'Os certificados somam 926. Um curso de 200 horas contava inteiro em cada linguagem.'],
    ['Correção', 'O número virou "cursos que somam", com a conta explicada no código.'],
    ['Trava', 'Um teste refaz a soma dos certificados a cada mudança.'],
  ],
};

/** Separar fato, hipótese e decisão, também com um caso daqui. */
export const REASON = {
  title: 'Fato, hipótese e decisão',
  text: 'O Arthx sumia ao sair da cápsula do topo. Misturar as três coisas teria corrigido o lugar errado.',
  steps: [
    ['Fato', 'Ele nasce atrás da cápsula e some por um instante.'],
    ['Hipótese', 'A camada do voo fica abaixo da camada da cápsula. No código: 55 contra 60. Confirmada.'],
    ['Decisão', 'Uma escala única de camadas. No voo, ele passa na frente e não atrapalha clique nenhum.'],
  ],
};

export const LOCKS = [
  ['Não inventar', 'Dado que falta vira pendência no relatório.'],
  ['Não publicar sem testar', 'A suíte inteira roda antes.'],
  ['Não confundir decisão com defeito', 'O que é escolha de produto volta para mim.'],
  ['Conferir no ar', 'Site publicado é diferente de site no computador.'],
  ['Dizer o que faltou', 'O que não foi verificado fica escrito.'],
];

/** Onde isso aparece nos projetos. Cada linha tem de onde foi conferida. */
export const IN_PROJECTS = [
  {
    id: 'portfolio', name: 'Este portfólio',
    text: 'Uma auditoria separada apontou 20 pontos. O que mudou de comportamento ganhou teste.',
    href: 'https://github.com/ArthurHenrique-eng/ArthurHenrique-eng.github.io', link: 'Ver o repositório',
  },
  {
    id: 'churrasplan', name: 'ChurrasPlan',
    text: 'Os commits feitos com apoio de IA estão assinados no histórico. Um teste compara a conta da página com a do servidor, para uma não mudar sem a outra.',
    href: 'https://github.com/ArthurHenrique-eng/ChurrasPlan', link: 'Ver o código',
  },
  {
    id: 'enemtri', name: 'ENEM TRI',
    text: 'A correção de redação usa IA como treino, e a tela avisa que aquela não é a nota oficial do ENEM.',
    go: 'enemtri', link: 'Ver o projeto',
  },
  {
    id: 'talentix', name: 'Talentix',
    text: 'A análise por IA ainda só entra na fila. O cartão do projeto diz isso em vez de prometer o que falta.',
    go: 'talentix', link: 'Ver o projeto',
  },
];
