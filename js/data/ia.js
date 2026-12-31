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
