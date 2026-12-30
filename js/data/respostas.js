// Arthx Assistente: respostas prontas sobre o que está escrito neste site. Não é um modelo de linguagem.
// Ele compara as palavras da pergunta com os assuntos abaixo, monta a resposta com os mesmos dados que a
// página mostra e, quando não encontra, diz que não sabe. Nada sai do navegador da pessoa.
import { CHANNELS, EMAIL, JOBS, LOOKING, PERSON, PHONE, SCHOOLS } from './pessoa.js';
import { LIVE, OPEN, PROJECTS } from './projetos.js';
import { SCHOOL_NAMES, TOTAL } from './certificados.js';
import { TECHS, TOOLS, gap, hoursLine, proof } from './tecnologias.js';
import { forIntent, mail, whatsapp } from './mensagens.js';
import { capital, inWords, listed } from './resumo.js';

export const plain = (text) =>
  String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9#+.]+/g, ' ').replace(/\.(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();

const go = (id, label) => ({ go: id, label });
const out = (url, label) => ({ url, label });
const say = (label = 'Chamar no WhatsApp', intent) => out(whatsapp(forIntent(intent).message), label);

const names = (list) => listed(list.map((one) => one.name));
const privates = PROJECTS.filter((one) => !one.code);
const inProduct = TECHS.filter((one) => proof(one.id).levels.includes('produto')).map((one) => one.name);

/** Cada assunto: palavras que o identificam (o começo da palavra basta) e a resposta. */
const TOPICS = [
  {
    id: 'oi', words: ['oi', 'ola', 'opa', 'bom dia', 'boa tarde', 'boa noite', 'eai', 'e ai'], weak: true,
    text: 'Oi! Pergunte sobre projetos, tecnologias, formação, vaga ou freelance.',
    links: [go('projetos', 'Ver projetos'), go('sobre', 'Quem é o Arthur')],
  },
  {
    id: 'obrigado', words: ['obrigad', 'valeu', 'agradec', 'vlw'], weak: true,
    text: 'Por nada. Para continuar, o WhatsApp do Arthur é o caminho mais curto.',
    links: [say()],
  },
  {
    id: 'disponibilidade', ask: 'Ele está disponível para estágio ou vaga júnior?',
    words: ['disponi', 'estagi', 'junior', 'vaga', 'contrat', 'emprego', 'recrut', 'entrevist', 'oportunidade', 'horario', 'clt', 'trabalhar com voce', 'trabalhar conosco'],
    text: `Sim. ${LOOKING.short}. Ele fica em ${LOOKING.place}.`,
    links: [out(whatsapp(forIntent('estagio').message), 'Falar de estágio'), out(whatsapp(forIntent('junior').message), 'Falar de vaga júnior'), go('curriculo', 'Ver o currículo')],
  },
  {
    id: 'no-ar', ask: 'Quais projetos estão no ar?',
    words: ['no ar', 'online', 'publicad', 'usar agora', 'testar', 'funcionando', 'quais projeto', 'que projeto', 'projetos', 'portfolio', 'ja fez', 'ja construiu'],
    text: `${capital(inWords(LIVE.length))} estão no ar: ${names(LIVE)}. Ao todo, este site mostra ${inWords(PROJECTS.length)} projetos.`,
    links: [...LIVE.map((one) => out(one.live.url, one.live.action)), go('todos-projetos', 'Todos os projetos')],
  },
  {
    id: 'principal', words: ['principal', 'melhor projeto', 'maior projeto', 'mais importante', 'orgulho'],
    text: `O principal é o ${PROJECTS[0].name}. ${PROJECTS[0].about}`,
    links: [go('human3d', 'Ver o Human3D'), out(PROJECTS[0].live.url, PROJECTS[0].live.action)],
  },
  {
    id: 'tecnologias', ask: 'Com quais tecnologias ele trabalha?',
    words: ['tecnologi', 'linguage', 'stack', 'programa em', 'framework', 'ferramenta', 'sabe usar', 'conhecimento', 'habilidade', 'skills', 'banco de dados', 'back end', 'backend', 'front end', 'frontend', 'full stack', 'fullstack'],
    text: `Em produto no ar: ${listed(inProduct)}. Cada tecnologia mostra o projeto e o curso que servem de prova. No dia a dia: ${listed(TOOLS)}.`,
    links: [go('tecnologias', 'Explorar tecnologias'), go('todos-projetos', 'Filtrar projetos por linguagem')],
  },
  {
    id: 'formacao', ask: 'O que ele estuda?',
    words: ['formacao', 'estud', 'senac', 'escola', 'faculdade', 'graduacao', 'tecnico', 'curso tecnico', 'ensino', 'sesi', 'onde estuda', 'se forma', 'vai formar', 'conclu'],
    text: `${SCHOOLS[0].name} no ${SCHOOLS[0].school}, à noite, ${SCHOOLS[0].when.toLowerCase()}. ${SCHOOLS[1].name} na ${SCHOOLS[1].school}, ${SCHOOLS[1].when.toLowerCase()}.`,
    links: [go('formacao', 'Ver formação'), go('certificados', 'Ver certificados')],
  },
  {
    id: 'certificados', words: ['certificad', 'cursos', 'carga horaria', 'quantas horas', 'diploma', ...Object.values(SCHOOL_NAMES).map(plain)],
    text: `São ${TOTAL.count} certificados e ${TOTAL.hours} horas informadas, de ${listed(Object.values(SCHOOL_NAMES))}. Cada linha abre o documento.`,
    links: [go('certificados', 'Ver certificados')],
  },
  {
    id: 'freelance', ask: 'Como funciona um projeto freelance?',
    words: ['freela', 'orcamento', 'fazer um site', 'criar um site', 'preciso de um', 'quero um', 'site para', 'sistema para', 'contratar para', 'encomend', 'briefing', 'landing', 'loja virtual', 'meu negocio', 'minha empresa', 'aplicativo'],
    text: 'Você conta o que precisa, ele pergunta até entender e envia escopo, prazo e valor por escrito. O trabalho só começa depois disso. O briefing deixa essa primeira conversa pronta.',
    links: [go('briefing', 'Montar o briefing'), say('Falar no WhatsApp', 'freelance')],
  },
  {
    id: 'preco', words: ['preco', 'valor', 'quanto custa', 'quanto cobra', 'cobra', 'barato', 'caro', 'investimento'],
    text: 'Não há tabela de preço no site, e eu não vou inventar uma. O valor depende do escopo e vai por escrito antes de começar.',
    links: [go('briefing', 'Montar o briefing'), say('Perguntar no WhatsApp', 'freelance')],
  },
  {
    id: 'prazo', words: ['prazo', 'quanto tempo', 'demora', 'entrega', 'urgente'],
    text: 'Depende do escopo. O prazo vai na proposta, por escrito, e o trabalho é mostrado em etapas até a entrega.',
    links: [go('briefing', 'Montar o briefing'), go('experiencia', 'Ver como ele trabalha')],
  },
  {
    id: 'ia', ask: 'Como ele usa IA?',
    words: ['ia', 'inteligencia artificial', 'claude', 'chatgpt', 'copilot', 'prompt', 'agente', 'usa ia', 'machine learning'],
    text: 'Como ferramenta de trabalho: ele escreve o pedido, decide, revisa e testa, e a IA lê, propõe e implementa. Ele não treina modelos. São dez etapas, cada uma com a própria trava.',
    links: [go('ia', 'Ver o fluxo com IA')],
  },
  {
    id: 'codigo', words: ['codigo', 'github', 'repositorio', 'open source', 'codigo aberto', 'fonte'],
    text: `Está no GitHub. ${capital(inWords(OPEN.length))} dos ${inWords(PROJECTS.length)} projetos têm código aberto. ${names(privates)} têm código privado.`,
    links: [out(CHANNELS.github.url, 'Abrir o GitHub'), go('todos-projetos', 'Ver cada repositório')],
  },
  {
    id: 'contato', ask: 'Como falo com ele?',
    words: ['contato', 'falar com', 'falo com', 'telefone', 'whatsapp', 'zap', 'e mail', 'email', 'linkedin', 'instagram', 'ligar', 'mensagem', 'chamar'],
    text: `WhatsApp ${PHONE.shown} ou ${EMAIL}. Também dá para copiar tudo no cartão de contato.`,
    links: [say(), out(mail(), 'Escrever e-mail'), go('contato', 'Ver todos os canais')],
  },
  {
    id: 'curriculo', words: ['curriculo', 'cv', 'resumo', 'pdf', 'lattes'],
    text: 'Tem um resumo de 30 segundos para copiar e um currículo de uma página para imprimir ou salvar em PDF. Os dois usam os mesmos dados do site.',
    links: [go('curriculo', 'Abrir o currículo'), go('resumo', 'Copiar o resumo')],
  },
  {
    id: 'experiencia', words: ['experiencia', 'trabalhou', 'trabalha onde', 'emprego atual', 'faleiro', 'jovem aprendiz', 'aprendiz'],
    text: `Em tecnologia, ele trabalha como freelancer. Fora dela, é ${JOBS[0].role} na ${JOBS[0].where} ${JOBS[0].when.toLowerCase()}. Ele busca a primeira oportunidade na área.`,
    links: [go('todas-experiencias', 'Ver o percurso'), go('experiencia', 'Ver o freelance')],
  },
  {
    id: 'equipe', words: ['equipe', 'em time', 'um time', 'em grupo', 'colaborac', 'em conjunto'],
    text: 'Sim. O Talentix foi feito em equipe no curso técnico. No histórico do repositório, as entregas dele são a API em Python, o diagrama de classes, o login e o painel do candidato.',
    links: [go('talentix', 'Ver o Talentix'), out(PROJECTS.find((one) => one.id === 'talentix').roleLink.url, 'Ver as entregas dele')],
  },
  {
    id: 'idiomas', words: ['idioma', 'ingles', 'espanhol', 'fala outra lingua', 'lingua'],
    text: `${PERSON.facts.find(([label]) => label === 'Idiomas')[1]}.`,
    links: [go('sobre', 'Sobre o Arthur')],
  },
  {
    id: 'lugar', words: ['onde mora', 'mora', 'cidade', 'belo horizonte', 'remoto', 'presencial', 'hibrido', 'home office', 'mudar de cidade'],
    text: `Ele mora em ${PERSON.city}. Se a vaga é presencial, híbrida ou remota, combine direto com ele: isso não está escrito no site.`,
    links: [out(whatsapp(forIntent('estagio').message), 'Combinar no WhatsApp')],
  },
  {
    id: 'arthx', ask: 'Quem é o Arthx?',
    words: ['arthx', 'mascote', 'quem e voce', 'bolinha', 'bola vermelha', 'personagem', 'figurino', 'roupa'],
    text: 'Sou eu: o mascote deste portfólio, uma bola vermelha em 3D. Troco de roupa conforme o assunto, abro o mapa do site e respondo perguntas.',
    links: [{ act: 'provador', label: 'Vestir o Arthx' }, { act: 'visita', label: 'Fazer a visita guiada' }],
  },
  {
    id: 'robo', words: ['voce e uma ia', 'voce e ia', 'voce e um robo', 'robo', 'e humano', 'e gente', 'modelo de linguagem', 'como voce funciona', 'como funciona o assistente'],
    text: 'Não sou gente nem modelo de linguagem. Sou um assistente local: comparo a sua pergunta com o que está escrito neste site e respondo com isso. Nada sai do seu navegador.',
    links: [go('ia', 'Ver como ele usa IA de verdade')],
  },
];

/** Um assunto por projeto e por tecnologia, montado dos próprios dados. */
const PROJECT_TOPICS = PROJECTS.map((one) => ({
  id: `projeto:${one.id}`, name: true,
  words: [plain(one.name), one.id.replace('-', ' '), one.id].concat({ human3d: ['human 3d', 'anatomia', 'corpo humano', 'atlas'], churrasplan: ['churras', 'calculadora'], enemtri: ['enem', 'simulado', 'tri'], python: [] }[one.id] ?? []).filter((w) => w !== 'python'),
  text: `${one.about}${one.live ? ` ${one.live.how}` : one.code ? ' O código está aberto.' : ''}`,
  links: [
    one.live && out(one.live.url, one.live.action),
    one.code && out(one.code, 'Ver o código'),
    go(one.id, 'Ver no site'),
    out(whatsapp(`Olá, Arthur! Vi o projeto ${one.name} no seu portfólio e quero conversar sobre ${one.similar}.`), 'Quero algo parecido'),
  ].filter(Boolean),
}));

const ALSO = { js: ['javascript', 'js'], ts: ['typescript', 'ts'], node: ['node.js', 'node', 'nodejs'], three: ['three.js', 'three', 'threejs'], csharp: ['c#', 'csharp', 'c sharp'], postgres: ['postgresql', 'postgres'], sql: ['sql'], java: ['java'], html: ['html'], css: ['css'], react: ['react', 'reactjs'] };
const TECH_TOPICS = TECHS.map((one) => {
  const p = proof(one.id), empty = gap(one.id);
  return {
    id: `tecnologia:${one.id}`, name: true, exact: true,
    words: ALSO[one.id] ?? [plain(one.name)],
    text: empty
      ? `${empty.have.replace(/^Vi /, 'Ele viu ').replace(/^Já usei /, 'Ele já usou ').replaceAll('não tenho', 'não tem')} ${empty.next.replace('o que estudei', 'o que estudou')}`
      : `Sim, em ${p.projects.length === 1 ? 'um projeto' : `${inWords(p.projects.length)} projetos`}: ${names(p.projects)}.${p.courses.length ? ` ${capital(hoursLine(one.id))}.` : ''}`,
    links: [{ tech: one.id, label: `Ver a prova de ${one.name}` }, ...p.projects.slice(0, 2).map((x) => go(x.id, x.name))],
  };
});

const ALL = [...PROJECT_TOPICS, ...TECH_TOPICS, ...TOPICS];

/** Quanto uma pergunta fala de um assunto: frase inteira vale mais que palavra solta, e um nome citado vale mais que tudo. */
function score(question, topic) {
  const padded = ` ${question} `;
  let total = 0;
  for (const word of topic.words) {
    const start = padded.indexOf(` ${word}`);
    if (start < 0) continue;
    if ((topic.exact || word.length <= 3) && padded[start + 1 + word.length] !== ' ') continue;   // "ia" não é "iate", "java" não é "javascript"
    total += word.includes(' ') ? 3 : 2;
  }
  if (!total) return 0;
  return total + (topic.name ? 4 : 0) - (topic.weak ? 1.5 : 0);
}

/** Responde uma pergunta. Fora do que o site diz, admite e oferece um canal com a pergunta já escrita. */
export function answer(question) {
  const q = plain(question);
  if (!q) return null;
  let best = null, top = 0;
  for (const topic of ALL) { const s = score(q, topic); if (s > top) { top = s; best = topic; } }
  if (best) return { id: best.id, text: best.text, links: best.links };
  const ask = String(question).trim().slice(0, 280);
  return {
    id: 'fora', out: true,
    text: 'Isso não está escrito neste site, e eu não invento resposta. Pergunte direto ao Arthur: a mensagem já vai com a sua pergunta.',
    links: [
      out(whatsapp(`Olá, Arthur! Vi seu portfólio e fiquei com uma dúvida: ${ask}`), 'Perguntar no WhatsApp'),
      out(mail({ subject: 'Dúvida pelo portfólio', message: `Olá, Arthur! Vi seu portfólio e fiquei com uma dúvida: ${ask}` }), 'Perguntar por e-mail'),
    ],
  };
}

const ORDER = {
  recrutador: ['disponibilidade', 'tecnologias', 'no-ar', 'formacao', 'ia', 'contato'],
  projeto: ['freelance', 'no-ar', 'contato', 'tecnologias', 'ia', 'arthx'],
  padrao: ['no-ar', 'disponibilidade', 'freelance', 'tecnologias', 'ia', 'formacao', 'contato', 'arthx'],
};
/** As perguntas sugeridas, na ordem que interessa a quem chegou por cada caminho. */
export const suggestions = (path) => (ORDER[path] ?? ORDER.padrao).map((id) => TOPICS.find((t) => t.id === id)).map(({ id, ask }) => ({ id, ask }));
/** As perguntas que a página mostra sem JavaScript, com a mesma resposta do assistente. */
export const FAQ = TOPICS.filter((t) => t.ask).map(({ id, ask, text, links }) => ({ id, ask, text, links }));
