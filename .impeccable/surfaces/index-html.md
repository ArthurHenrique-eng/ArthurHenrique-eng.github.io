---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["projetos.html"]
---

# Surface brief: index.html (+ projetos.html)

Scope: portfólio pessoal, modo Experience com conversão (vaga e orçamento). Público: recrutadores técnicos (estágio/júnior) e clientes de freelance. Prova: 2 sistemas no ar, 6 repositórios, 14 certificados, Técnico SENAC (até jul. 2027). Nada inventado: sem preços, prazos, clientes, métricas ou datas que não estejam nos certificados.

Histórico: a direção "parede de vidro" (challenger glazier) foi construída e rejeitada pelo usuário ("bagunça"). Na segunda rodada ele viu as primeiras telas renderizadas das três alternativas e escolheu a direção sorteada (assigned): Grafo de commits.

## Direction contract

THESIS: A trajetória de Arthur contada como um histórico git: a linha main atravessa a página, cursos são commits, linguagens são ramos coloridos que fazem merge nos projetos no ar. Recusa o "dark mode com neon/terminal" e a grade de cards iguais; o git aparece como diagrama impresso claro, não como fantasia de terminal.

OWN-WORLD: Fundo cinza-claro frio (#f4f5f6), superfícies brancas com borda fina (#dfe2e6), tinta #15171c, texto secundário #5a616b. Cor só nos ramos, uma por linguagem: Python #2f55d4, SQL #0b6e8c, JavaScript #d99a00, PHP #7b3fb8, HTML #c24e17, CSS #bb2f6c, Java #8a5a2b, Node.js #2f7a2d. Bricolage Grotesque para títulos e texto; JetBrains Mono só para dados (refs, datas, horas). Nós redondos, linhas de 3px, cantos 10–12px nas superfícies.

STORY: Em uma tela o visitante vê quem é Arthur, o que ele pôs no ar e de onde isso veio; abre ChurrasPlan/ENEM TRI e o GitHub; faz "checkout" de uma linguagem e vê quais projetos e cursos ficam nela; confere cursos (certificados) e trajetória; pede orçamento pelo WhatsApp ou chama para vaga.

FIRST VIEWPORT: Barra superior com AH + nome, links e "Pedir orçamento". Esquerda: linha main vertical com nó, nome "Arthur Henrique" grande, lede, ações "Ver projetos no ar" e "Código no GitHub", linha de status "HEAD → main · aberto a estágio, júnior e freelance". Direita: um git log com grafo: ramos python/sql/js fazendo merge em "ChurrasPlan está no ar" (com print), php em "ENEM TRI está no ar", e commits de cursos em seus ramos.

FORM: direção sorteada (assigned, item 5 da minha lista), seed:7c786ddfc671d2e4. Interação assinatura: barra "checkout" fixa sobre projetos e cursos; escolher uma linguagem acende os itens daquele ramo e esmaece o resto, com contagem e horas. Movimento: na abertura a main e os ramos se desenham uma vez; ao rolar, a main da página se preenche até onde você está e os nós das seções acendem; linhas entram com um leve fade. Reduced motion: tudo desenhado, sem transições.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
