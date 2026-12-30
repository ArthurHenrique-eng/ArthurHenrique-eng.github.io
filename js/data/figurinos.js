// O provador: as personalidades do Arthx que a pessoa pode experimentar. A roupa é um figurino pronto do
// pacote arthx-wardrobe; a personalidade muda o jeito de se mexer; a expressão, o rosto.
export const OUTFITS = [
  {
    id: 'programador', name: 'Programador', outfit: 'developer', personality: 'programador', expression: 'concentrado',
    text: 'Fala pouco e olha muito para o código. Usa lentes ciano, fones e um terminal do lado.',
    where: 'Aparece em Tecnologias.', say: 'Compilou de primeira. Desconfie.',
  },
  {
    id: 'cientista', name: 'Cientista', outfit: 'scientist', personality: 'cientista', expression: 'curioso',
    text: 'Só acredita no que dá para testar. Veste jaleco e óculos de proteção, com um frasco e um átomo por perto.',
    where: 'Aparece em IA no meu fluxo.', say: 'Hipótese, teste e evidência. Nessa ordem.',
  },
  {
    id: 'chef', name: 'Chef', outfit: 'churrasplan', personality: 'casual', expression: 'feliz',
    text: 'Cuida da brasa e fecha a conta. Avental, chapéu de cozinheiro e espeto na mão invisível.',
    where: 'Aparece no ChurrasPlan.', say: 'Ao ponto ou bem passado?',
  },
  {
    id: 'estudante', name: 'Estudante', outfit: 'student', personality: 'estudante', expression: 'animado',
    text: 'Senta na primeira fila e comemora cada nota. Capelo, estola e diploma.',
    where: 'Aparece em Formação.', say: 'Professor, essa matéria cai na prova?',
  },
  {
    id: 'executivo', name: 'Executivo', outfit: 'executive', personality: 'executivo', expression: 'serio',
    text: 'Concorda devagar e chega no horário. Paletó marinho, gravata e óculos dourados.',
    where: 'Aparece em Experiência.', say: 'Prazo e valor, por escrito.',
  },
  {
    id: 'casual', name: 'Casual', outfit: 'casual', personality: 'casual', expression: 'relaxado',
    text: 'É ele nos dias de folga. Moletom com capuz e uma caneca quente.',
    where: 'Aparece em Sobre mim.', say: 'Café primeiro. Depois a gente refatora.',
  },
  {
    id: 'social', name: 'Social', outfit: 'contact', personality: 'social', expression: 'feliz',
    text: 'Puxa assunto com todo mundo. Gravata-borboleta, uma carta e um balão de conversa.',
    where: 'Aparece em Contato.', say: 'Manda um oi. Eu entrego.',
  },
  {
    id: 'humor', name: 'Humor', outfit: 'humor', personality: 'humoristica', expression: 'engracado',
    text: 'Não leva nada a sério, nem o próprio bigode. Boné de hélice e um pato de borracha.',
    where: 'Aparece quando ninguém espera.', say: 'Explique o erro para o pato. Funciona.',
  },
];
export const outfit = (id) => OUTFITS.find((one) => one.id === id) ?? null;

/** Figurinos de surpresa: não estão no provador, só para quem insiste em cutucar. */
export const RARE = {
  10: { outfit: 'champion', expression: 'feliz', personality: 'social', say: 'Dez cutucadas. Você acaba de me coroar.' },
  25: { outfit: 'birthday', expression: 'animado', personality: 'social', say: 'Vinte e cinco! Isso já é uma festa.' },
  50: { outfit: 'gamer', expression: 'concentrado', personality: 'programador', say: 'Cinquenta. Você zerou o Arthx.' },
};
