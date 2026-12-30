// O montador de briefing: perguntas, opções e o texto final. Aqui não há tela, só dado e regra, para o teste
// conferir cada texto sem abrir o navegador. Nada disto promete prazo ou preço.
import { SITE } from './pessoa.js';

export const TYPES = [
  { id: 'institucional', label: 'Site institucional', text: 'Apresenta a empresa, os serviços e o contato.' },
  { id: 'landing', label: 'Landing page', text: 'Uma página com um objetivo: vender, captar ou divulgar.' },
  { id: 'sistema', label: 'Sistema web ou painel', text: 'Cadastro, controle e relatório no navegador.' },
  { id: 'api', label: 'API ou back-end', text: 'A parte que guarda, calcula e conversa com outros sistemas.' },
  { id: 'automacao', label: 'Automação com IA', text: 'Uma tarefa repetida que passa a andar com menos trabalho.' },
  { id: 'evolucao', label: 'Manutenção ou evolução', text: 'Um projeto que já existe e precisa melhorar.' },
  { id: 'outro', label: 'Outro', text: 'Não se encaixa em nenhum destes, ou ainda não sei.' },
];

const FEATURES = {
  formulario: 'Formulário de contato', whatsapp: 'Integração com WhatsApp', blog: 'Blog ou notícias', galeria: 'Galeria ou catálogo',
  agenda: 'Agendamento', admin: 'Painel administrativo', busca: 'Aparecer nas buscas do Google', medir: 'Medir visitas',
  pagamentos: 'Pagamentos', login: 'Login e contas', cadastro: 'Cadastros', relatorios: 'Relatórios', permissoes: 'Permissões por perfil',
  cliente: 'Área do cliente', planilha: 'Importar planilha', tarefas: 'Automação de tarefas', integracao: 'Integração com outro sistema',
  documentacao: 'Documentação da API', atendimento: 'Atendimento com IA', documentos: 'Leitura e resumo de documentos',
  correcao: 'Correção de erros', visual: 'Novo visual', desempenho: 'Mais velocidade', seguranca: 'Revisão de segurança',
};
const BY_TYPE = {
  institucional: ['formulario', 'whatsapp', 'galeria', 'blog', 'agenda', 'admin', 'busca', 'medir'],
  landing: ['formulario', 'whatsapp', 'pagamentos', 'agenda', 'busca', 'medir'],
  sistema: ['login', 'cadastro', 'admin', 'relatorios', 'permissoes', 'cliente', 'pagamentos', 'whatsapp', 'planilha', 'tarefas'],
  api: ['login', 'permissoes', 'integracao', 'pagamentos', 'relatorios', 'tarefas', 'documentacao'],
  automacao: ['tarefas', 'atendimento', 'documentos', 'whatsapp', 'planilha', 'integracao', 'relatorios'],
  evolucao: ['correcao', 'visual', 'desempenho', 'seguranca', 'login', 'admin', 'relatorios', 'integracao'],
  outro: ['login', 'cadastro', 'admin', 'relatorios', 'pagamentos', 'whatsapp', 'tarefas', 'cliente'],
};
/** As funcionalidades que fazem sentido para um tipo de projeto. */
export const featuresFor = (type) => (BY_TYPE[type] ?? BY_TYPE.outro).map((id) => ({ id, label: FEATURES[id] }));

export const AUDIENCE = ['Meus clientes', 'Minha equipe', 'Público em geral', 'Só eu', 'Ainda não sei'];

export const DEADLINES = ['Sem pressa', 'Em cerca de um mês', 'Em até três meses', 'Tenho uma data', 'Ainda não sei'];
export const WITH_DATE = 'Tenho uma data';
/** Faixas para começar a conversa. Não são tabela de preço. */
export const BUDGETS = ['Até R$ 1 mil', 'De R$ 1 mil a R$ 3 mil', 'De R$ 3 mil a R$ 8 mil', 'Acima de R$ 8 mil', 'Prefiro conversar', 'Ainda não sei'];

export const REPLY = [
  { id: 'whatsapp', label: 'WhatsApp', field: 'Seu WhatsApp, com DDD', kind: 'tel', auto: 'tel', example: '(31) 90000-0000' },
  { id: 'email', label: 'E-mail', field: 'Seu e-mail', kind: 'email', auto: 'email', example: 'voce@exemplo.com' },
];

export const TERMS = 'Escopo, prazo e valor são combinados por escrito depois da conversa.';

/** Os cinco passos. `outfit` e `say` são do Arthx; `short` é o nome na barra de progresso. */
export const STEPS = [
  { id: 'tipo', short: 'Tipo', title: 'O que você quer construir?', say: 'Escolha o mais parecido. Dá para mudar depois.', outfit: 'developer', expression: 'animado' },
  { id: 'objetivo', short: 'Objetivo', title: 'Para que serve e quem vai usar?', say: 'Me conte o problema. A solução vem depois.', outfit: 'scientist', expression: 'curioso' },
  { id: 'funcoes', short: 'Funções', title: 'O que não pode faltar?', say: 'Hora dos ingredientes. Marque à vontade.', outfit: 'churrasplan', expression: 'feliz', hint: 'Marcar tudo não é promessa de caber tudo: a prioridade sai da conversa.' },
  { id: 'prazo', short: 'Prazo', title: 'Prazo e investimento', say: '"Ainda não sei" também é resposta.', outfit: 'executive', expression: 'serio', hint: 'Os dois são opcionais.' },
  { id: 'contato', short: 'Contato', title: 'Como o Arthur fala com você?', say: 'Último passo. Prometo.', outfit: 'contact', expression: 'feliz', hint: 'Isto só entra na mensagem. Nada é enviado antes de você apertar um dos botões.' },
];

export const EMPTY = {
  type: '', goal: '', audience: [], features: [], extra: '', deadline: '', date: '', budget: '', name: '', reply: 'whatsapp', address: '', note: '',
};

const clean = (text) => String(text ?? '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
const phoneOk = (text) => /^\d{10,13}$/.test(text.replace(/\D/g, ''));
const mailOk = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);

/** O que ainda falta em um passo: o campo e um pedido gentil. Nulo quando dá para seguir. */
export function missing(step, a) {
  if (step === 'tipo' && !a.type) return { field: 'type', text: 'Escolha um tipo para eu saber por onde começar. "Outro" também vale.' };
  if (step === 'objetivo' && clean(a.goal).length < 12) return { field: 'goal', text: 'Escreva uma frase sobre o que o projeto precisa resolver. Pode ser simples.' };
  if (step === 'contato') {
    if (clean(a.name).length < 2) return { field: 'name', text: 'Falta o seu nome, para o Arthur saber com quem fala.' };
    const address = clean(a.address);
    if (!address) return { field: 'address', text: a.reply === 'email' ? 'Falta o e-mail para a resposta chegar.' : 'Falta o número para a resposta chegar.' };
    if (a.reply === 'email' && !mailOk(address)) return { field: 'address', text: 'Este e-mail parece incompleto. Confira se tem @ e o final, como .com.' };
    if (a.reply !== 'email' && !phoneOk(address)) return { field: 'address', text: 'Este número parece incompleto. Use o DDD, como (31) 90000-0000.' };
  }
  return null;
}

export const typeLabel = (id) => TYPES.find((one) => one.id === id)?.label ?? 'Projeto';

const showDate = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : '');

/** As linhas do briefing, só com o que a pessoa respondeu. */
export function lines(a) {
  const features = featuresFor(a.type).filter((f) => a.features.includes(f.id)).map((f) => f.label);
  const date = a.deadline === WITH_DATE && showDate(a.date);
  const reply = REPLY.find((one) => one.id === a.reply) ?? REPLY[0];
  return [
    ['Projeto', typeLabel(a.type)],
    ['Objetivo', clean(a.goal)],
    ['Quem vai usar', a.audience.join(', ')],
    ['Funcionalidades', [...features, clean(a.extra)].filter(Boolean).join(', ')],
    ['Prazo', date ? `Até ${date}` : a.deadline],
    ['Investimento', a.budget],
    ['Observações', clean(a.note)],
    ['Nome', clean(a.name)],
    ['Responder por', clean(a.address) ? `${reply.label}, ${clean(a.address)}` : ''],
  ].filter(([, text]) => text);
}

/** O briefing pronto: assunto de e-mail, texto para a mensagem e o arquivo em Markdown. */
export function build(a, today = new Date()) {
  const rows = lines(a), name = clean(a.name), type = typeLabel(a.type);
  const day = today.toLocaleDateString('pt-BR');
  const about = rows.filter(([label]) => !['Nome', 'Responder por'].includes(label));
  const person = rows.filter(([label]) => ['Nome', 'Responder por'].includes(label));
  const block = (list) => list.map(([label, text]) => `${label}: ${text}`).join('\n');
  return {
    subject: `Briefing: ${type}${name ? `, de ${name}` : ''}`,
    text: ['Olá, Arthur! Montei este briefing no seu portfólio.', block(about), block(person), TERMS].filter(Boolean).join('\n\n'),
    markdown: [
      `# Briefing: ${type}`,
      `Montado em ${day}, em ${SITE}`,
      ...rows.slice(1).map(([label, text]) => `## ${label}\n\n${label === 'Funcionalidades' ? text.split(', ').map((t) => `- ${t}`).join('\n') : text}`),
      `---\n\n${TERMS}`,
    ].join('\n\n') + '\n',
    file: `briefing-${(a.type || 'projeto')}-${today.toISOString().slice(0, 10)}`,
  };
}
