---
name: Arthur Barbosa
description: Portfólio de fundo preto ou branco, à escolha de quem visita, conduzido pelo Arthx, uma bola vermelha elástica que encosta em tudo e se veste para cada projeto.
colors:
  bg: "#000000"
  trough: "#0b0b0c"
  well: "#0c0c0e"
  island: "#0d0d0f"
  surface: "#161619"
  surface-1: "#1a1a1e"
  surface-2: "#1f1f23"
  surface-3: "#2a2a30"
  line: "#2d2d33"
  rim: "#34343b"
  seam: "#45454f"
  control: "#797983"
  dim: "#92929c"
  faint: "#9a9aa4"
  muted: "#b0b0b8"
  soft: "#d5d5db"
  text: "#f2f2f4"
  paper: "#fbfcfe"
  white: "#ffffff"
  red: "#e1141f"
  red-hover: "#c70f19"
  red-text: "#ff5a60"
  coral: "#ff8a65"
  coral-hover: "#ffa081"
  coral-text: "#ffa585"
  yellow: "#ffc83d"
  yellow-hover: "#ffd66e"
  silver: "#f2f2f4"
  voice: "#ffc83d"
  light-bg: "#ffffff"
  light-surface: "#f8f8fa"
  light-surface-2: "#ececf0"
  light-line: "#dfdfe5"
  light-text: "#17171a"
  light-muted: "#52525c"
  light-red-text: "#b80f19"
  light-coral: "#c4401b"
  light-coral-text: "#a83413"
  light-yellow: "#946a00"
  light-yellow-text: "#7a5700"
  light-graphite: "#232327"
typography:
  hero:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "min((min(100vw, 1760px) - 2 * var(--gutter) - 18px) / 15.4, 12.5svh)"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "-0.045em"
  titulo:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(min(2.625rem, 11.8vw), 3.4vw, 4rem)"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  projeto:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2rem, 2.6vw, 2.875rem)"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "-0.035em"
  secao:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 2.1vw, 2.375rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  bloco:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.45vw, 1.625rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  frase:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.1875rem, 1.25vw, 1.375rem)"
    fontWeight: 500
    lineHeight: 1.25
  lead:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.2vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.45
  item:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 650
    lineHeight: 1.2
  destaque:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 650
    lineHeight: 1.3
  corpo:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  controle:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 650
    lineHeight: 1.2
  apoio:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.3
  rotulo:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 550
    lineHeight: 1.3
  nota:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 550
    lineHeight: 1.2
rounded:
  linha: "12px"
  campo: "16px"
  fala: "20px"
  tela: "clamp(14px, 1.6vw, 24px)"
  ilha: "28px"
  cartao: "clamp(24px, 1.9vw, 32px)"
  janela: "clamp(26px, 2.6vw, 40px)"
  pilula: "999px"
  bola: "50%"
spacing:
  gutter: "clamp(20px, 4.4vw, 72px)"
  section: "clamp(80px, 6.6vw, 120px)"
  wide: "clamp(1060px, 60vw, 1280px)"
  touch: "44px"
components:
  button-main:
    backgroundColor: "{colors.red}"
    textColor: "{colors.white}"
    typography: "{typography.controle}"
    rounded: "{rounded.pilula}"
    height: "48px"
  button-main-hover:
    backgroundColor: "{colors.red-hover}"
  button-quiet:
    backgroundColor: "{colors.surface-3}"
    textColor: "{colors.text}"
    typography: "{typography.controle}"
    rounded: "{rounded.pilula}"
    height: "48px"
  island:
    backgroundColor: "{colors.island}"
    textColor: "{colors.text}"
    rounded: "{rounded.ilha}"
    height: "52px"
  radial-item:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    typography: "{typography.rotulo}"
    rounded: "{rounded.bola}"
    size: "52px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.cartao}"
  speech:
    backgroundColor: "{colors.voice}"
    textColor: "{colors.bg}"
    typography: "{typography.apoio}"
    rounded: "{rounded.fala}"
---

# Design System: Arthur Barbosa

## Overview

**Estrela-guia: um material elástico só.** O Arthx é uma bola de vinil vermelha, e tudo na página responde como ele: estica, amassa e assenta com a mesma mola. Ele encosta nas coisas. Afasta o nome do Arthur na abertura, senta nas fotos e nos nomes dos projetos, pula de um para o outro e troca de roupa em cada um.

**O palco é preto ou branco, e quem escolhe é a pessoa.** O preto é o padrão. O branco é um tema claro completo. **Decisão do Arthur (30/12/2026)**, que substitui a regra antiga "somente modo escuro": não volte o site para um fundo só.

**Menos coisa visível, mesma capacidade (30/12/2026).** Cada tela tem um protagonista. O detalhe fica a um clique, em um bloco que abre por mouse e por teclado. Antes de mostrar mais uma coisa na primeira vista, veja se ela repete o que já está ali. O modo do site é Experience: a pessoa passeia pelo trabalho e sai por um canal de contato.

**O recrutador vem primeiro.** Em dez segundos, sem descobrir nada, dá para ler o nome, o que o Arthur faz, os projetos e como falar com ele. A brincadeira fica em volta desse caminho, nunca na frente dele.

Referências: a linguagem de movimento de Eros Ribeiro (um personagem que conduz a página) e a clareza da interface do Human3D. Nenhum código, imagem ou elemento desses sites foi copiado.

## Colors

- **Fundo (`--bg`)**: preto ou branco, em `data-fundo` no `<html>`. A escolha fica no painel da ilha, no grupo "Fundo", separado de "Cor de destaque". Ela é aplicada antes do primeiro desenho, por um trecho curto no topo do HTML, e fica salva junto com os outros ajustes. A impressão do currículo não muda com o fundo.
- **No preto**, as superfícies sobem em degraus de cinza (`surface`, `surface-1`, `surface-2`, `surface-3`), sem sombra e sem degradê.
- **No branco**, a página é branca, o cartão é quase branco com um fio de borda e uma sombra macia, e o texto é grafite. Atrás de uma janela, o véu escurece a página. Não é inversão: cada variável tem o seu valor. As capturas dos projetos são as mesmas; só a moldura muda. `well` e `trough` são o fundo de campos e demonstrações, mais fundos que o cartão.
- **Vermelho `red`** é o Arthx e a cor de destaque de fábrica.
- **Cor de destaque (`--accent`)**: a pessoa escolhe entre vermelho, coral, amarelo e branco na ilha ou na busca. No fundo branco, coral e amarelo ficam mais escuros para dar leitura, e "Branco" vira "Grafite", porque sumiria. A escolha fica salva no navegador e vale para todas as páginas. **O Arthx continua vermelho em todas**, e comenta a escolha.
- **Voz (`--voice`)** é o amarelo do balão de fala do Arthx e do sinal de fala da visita. Ele não muda com a cor de destaque, nunca marca estado e nunca pinta uma superfície grande.
- **Áreas do mapa (`--area-*`)** aparecem só nos arcos do menu radial, sempre em quatro cores diferentes entre si, seja qual for a cor de destaque.

Nenhum componente escreve cor direto: todos leem as variáveis de `css/base.css`.

| Variável | Uso |
| --- | --- |
| `--accent` | Preenchimento: botão principal, item escolhido, progresso da leitura |
| `--accent-ink` | Texto e ícone em cima de `--accent` |
| `--accent-text` | A cor como texto, ícone ou linha: tipo do projeto, seção atual, ícones de formação e certificados |
| `--accent-hover` | Botão principal com o mouse |
| `--accent-soft` | Fundo tingido: opção escolhida, linha com o mouse, botão cinza com o mouse |
| `--accent-line` | Contorno do que está escolhido ou apontado |
| `--focus` | Anel de foco do teclado |

Os títulos e o texto corrido ficam neutros em todas as cores.

Contrastes calculados, no fundo preto:

| Cor | Texto sobre o botão | Cor como texto no preto | Cor como texto no fundo tingido |
| --- | --- | --- | --- |
| Vermelho | 4,86 | 6,88 | 5,28 |
| Coral | 9,08 | 10,97 | 7,02 |
| Amarelo | 13,58 | 13,58 | 7,92 |
| Branco | 18,78 | 18,78 | 9,98 |

E no fundo branco:

| Cor | Texto sobre o botão | Cor como texto no branco | Cor como texto no fundo tingido |
| --- | --- | --- | --- |
| Vermelho | 4,86 | 6,73 | 5,48 |
| Coral | 5,13 | 6,63 | 5,51 |
| Amarelo | 4,86 | 6,58 | 5,55 |
| Grafite | 15,66 | 15,66 | 12,43 |

O texto apagado tem 9,75 sobre o preto e 7,72 sobre o branco. A borda dos campos tem 4,88 e 4,62. Um teste refaz as contas nos dois fundos.

## Typography

Só a **Archivo** variável, hospedada no site. O eixo de largura (62 a 125) é parte do conceito: título é largo (112 a 118) e pesado, leitura é normal.

- **Título não muda (30/12/2026).** Ele tem uma fonte, um peso, uma largura e uma quebra de linha, do primeiro desenho ao fim da visita. Nenhuma animação mexe em família, largura, peso ou espaço de letra de texto visível. `tests/e2e/titulos.test.mjs` confere.

- Os tamanhos são variáveis `--t-*` em `css/base.css`. Não crie tamanho solto. O menor é 13 px.
- Título de seção não leva rótulo em cima. O tipo do projeto vem **abaixo** do nome.
- Texto corrido entre 46 e 62 caracteres por linha.
- Quando um trecho responde ao mouse, o que muda é cor e deslocamento. Largura da letra e espaço interno não animam em listas.

## Layout

- Margem `gutter` e conteúdo `--wide`: 60% da janela, com mínimo de 1060 e máximo de 1280 px. Em 1366 px o conteúdo ocupa perto de 78% da tela.
- **O site é desenhado para o zoom de 100%.** Os tamanhos usam `clamp()` com mínimo e máximo, conferidos de 320 a 2560 px. Não use `zoom` nem `transform: scale()` na página para corrigir tamanho.
- A primeira tela é o nome em uma linha, com o Arthx entre as palavras. O nome, o que vem embaixo dele e os três números têm o mesmo centro e a mesma largura (`--bloco`). Embaixo ficam a descrição curta, a disponibilidade em uma linha e só os dois caminhos ("Sou recrutador" e "Quero um projeto"). Os três números aparecem no pé da tela e mostram que há mais abaixo. Entre a cápsula e o nome há sempre espaço para a fala, e escolher um caminho não tira o nome do lugar. No celular o nome vira duas linhas, com ele no meio, e a fala sai por cima da primeira palavra.
- **Projetos principais** formam uma pilha de quatro cartões, com o Talentix entre eles: cada cartão gruda sob a ilha e o próximo cobre o anterior. No celular e em telas baixas, a pilha vira uma lista comum. Todos têm a mesma reserva de espaço para o Arthx, sentado no nome.
- Em cada cartão, a primeira vista tem nome, o tipo do projeto na cor de destaque, uma frase, um estado, as tecnologias, a **demonstração**, uma ação principal e o botão "Ver com o Arthx". O estudo de caso e a captura do sistema ficam em "Problema e solução", recolhido. Em 1366×768 o cartão cabe inteiro na janela.
- **Formação** tem o título e o capelo à esquerda, parados enquanto a lista passa, e os cursos um embaixo do outro, em linha do tempo vertical. **Pedido do Arthur (31/12/2026):** não ponha os cursos lado a lado.
- **Poleiro** (`.perch`) é o lugar onde o Arthx pousa. `--d` é o diâmetro do corpo, e o palco mede `--d / 0.486`. A base do corpo fica a 78,7% da altura do palco, então sentar em uma borda é `translateY(-77.5%)`. Ele pousa em algo que existe, e o acessório precisa caber dentro da margem.
- O balão nunca cobre texto, botão, a cápsula ou o painel aberto, e a janela nunca o corta. Perto da cápsula ou do alto da janela ele desce até 28 px; se nem assim couber, o Arthx guarda a frase por 6 segundos e fala quando houver espaço. A caixa tem a largura da frase. Um teste mede isso em todas as partes, na abertura, na apresentação, no provador e no briefing.
- **Teste em janela, não em tela.** As barras do navegador tiram uns 135 px do notebook e uns 180 px do celular. Além dos sete tamanhos de tela, os testes usam 1366×633, 1292×673, 390×664 e 320×568, a menor tela em que tudo tem de caber.
- Quebras: 900 px (cartões em uma coluna), 760 px (ilha compacta), 520 px. Celular deitado mantém duas colunas.

## Elevation & Depth

No preto, a profundidade vem de sobreposição e de cor, e só a ilha tem sombra (`--shadow-island`), porque flutua sobre conteúdo claro. No branco, o cartão também tem um fio de borda e uma sombra macia (`--shadow-card`). As camadas têm nome e ordem (`--z-*`): no voo, o Arthx passa na frente da cápsula. O menu radial escurece a página por inteiro, porque os botões ficam soltos sobre ela.

O fundo tem três camadas discretas: a cor, a marca-d'água de símbolos e a mesma marca-d'água um pouco mais clara em volta do ponteiro. Os desenhos têm cerca de 56 px, com 92 px de um ao outro, para que o ponteiro sempre acenda vários (**pedido do Arthur, 31/12/2026**). No toque e com movimento reduzido, só as duas primeiras.

## Shapes

Tudo nasce da bola e da cápsula: pílulas nos controles, 28 px na ilha, até 32 px nos cartões e 40 px nas janelas. Os raios são variáveis `--r-*`. Sem cantos vivos e sem faixa lateral colorida.

## Components

- **Dynamic Island**: cápsula única no topo de todas as páginas. Quatro estados: normal, contexto (diz a seção), navegando (diz o destino) e aberta. Ela diz onde a pessoa está, mas nunca troca os atalhos: um botão que muda de destino sob o mouse vira clique errado. O **painel é enxuto**: fundo, cor de destaque, som, animações, visita, provador, compartilhar e poucos atalhos. O mapa completo fica no menu radial. O volume só aparece no celular quando o som está ligado. A linha embaixo da cápsula é o progresso da leitura.
- **Menu radial**: `<dialog>` com o Arthx no centro, olhando para o destino apontado e reagindo a ele. Quatro destinos principais (Projetos, Human3D, Sobre mim e Contato) ficam grandes perto dele; os outros, menores, no anel. São os 19 destinos de antes, mais "IA no meu fluxo" e "Montar briefing". No teclado, os principais vêm primeiro. Se o círculo não couber (celular e tablet em pé), vira um painel com os mesmos grupos. A dica e a fala do centro não encostam em disco, rótulo ou nome de categoria: em janela baixa a folga encolhe, e o nome de baixo sai enquanto ele fala.
- **Estados do menu**: onde a pessoa está fica com fundo tingido e contorno; o apontado fica cheio e recebe a linha do Arthx; os outros apagam um pouco. A dica do destino aparece em texto e faz parte do nome de cada link.
- **Caminhos do visitante**: um interruptor de dois lados. O caminho muda a ordem e a ênfase das chamadas, as falas do Arthx e a mensagem de contato. Nunca esconde conteúdo.
- **Faixa de prova**: três números (sistemas no ar, projetos e horas de certificado), cada um com link para a origem. Sem cartão, sem frase e sem Arthx. O número que sobe é desenho; o texto lido é sempre o valor certo.
- **Bloco recolhido**: `<details>` com um título que diz o que abre. Guarda o resumo de 30 segundos, o estudo de caso, os filtros, o formulário, o telefone e o assistente. Um link que aponta para dentro dele abre o bloco. Quem escolhe "Sou recrutador" vê o resumo aberto.
- **Compartilhar** fica no painel, no rodapé e no fim da apresentação. Não volte com ele para cada cartão.
- **Demonstrações**: Human3D (esqueleto e ficha), ChurrasPlan (conta com as regras do sistema), ENEM TRI (questão própria e régua) e Talentix (perfil × vaga, com dados fictícios identificados). Cada uma diz o que é simplificado.
- **IA no meu fluxo**: dez etapas em linha, com o que o Arthur faz, o que a IA faz e a trava. **Decisão do Arthur (30/12/2026):** a parte é só isso: título, frase, etapas e cartão da etapa. Não traga de volta a anatomia do prompt, a auditoria, a separação entre fato, hipótese e decisão, nem as listas que vinham depois.
- **Tecnologias**: chips de escolha única (botões de rádio, com marca visível), em grupos, e ao lado só o que o chip não diz: projetos, cursos e próximo passo. Busca e níveis ficam em "Filtrar". As horas são dos cursos, e o texto diz isso.
- **Formação e percurso**: linha do tempo com aro aberto para o que está em andamento e cheio para o concluído. Dado que o Arthur não informou não aparece.
- **Certificados**: os 6 mais novos e "Ver todos os 14". Busca e filtros ficam em "Filtrar". Cada linha é um link para a imagem, que funciona sem JavaScript. Na janela, o botão do LinkedIn fica livre desde o início e diz se abre a credencial ou a lista. A imagem tem espera visível, limite de 12 segundos e "Tentar de novo".
- **Apresentação "Ver com o Arthx"**: capítulos por projeto, no ritmo da pessoa. O primeiro Tab revela tudo, a troca de projeto mantém o foco, e o fim depende do caminho de quem visita.
- **Visita guiada**: da abertura ao contato, com "Parada n de N", Anterior e Próximo. O foco fica na barra, e navegar por fora encerra a visita com aviso.
- **Busca (Ctrl ou Cmd + K)**: seções, projetos, tecnologias, certificados e ações na mesma lista.
- **Montador de briefing**: cinco passos, prévia que dá para editar e quatro saídas (WhatsApp, e-mail, copiar e baixar). Sem preço automático.
- **Arthx Assistente**: respostas prontas, tiradas dos dados do site, com link para a prova. A página diz que não é um modelo de linguagem.
- **Provador**: os oito figurinos com nome e descrição. Ao sair, ele volta à roupa da parte.
- **Estados vazios, de espera, de erro e de sucesso** usam o Arthx pequeno, uma frase útil e a próxima ação.
- **Botões**: cor de destaque para a ação principal de cada bloco, cinza para as outras. Com o mouse, eles amassam. Desabilitado perde o preenchimento.
- **Som**: começa desligado em toda visita, mesmo para quem ligou antes; só o volume fica guardado. Sons curtos, criados no navegador. Se o navegador recusar, uma frase explica.

### Movimento

| Nome | Uso |
| --- | --- |
| `--spring` / `arthx` | Rigidez 190, amortecimento 13: corpo do Arthx, botões, menu radial |
| `--settle` / `assenta` | Mola sem balanço: painéis, ilha, telas dos projetos |
| `--d-toque`, `--d-cor`, `--d-assenta`, `--d-mola` | Durações: 80, 200, 500 e 600 ms |

**Rolagem.** O Arthx pousa em cada seção enquanto a pessoa lê, já vestido, e olha para o que importa. A roupa da próxima parte é baixada a uma tela de distância, menos para quem pediu economia de dados. Acima de 1500 px por segundo ele espera a rolagem acalmar e pula uma vez só. Menu aberto, apresentação, certificado e navegação por link sempre ganham da rolagem.

**A pessoa não sai do lugar.** As partes interativas mudam a altura da página enquanto o site sobe, uns 2000 px no celular. Toda mudança dessas passa por `inPlace` (`js/core/dom.js`): o que está no meio da janela continua no mesmo ponto. Recarregar ou voltar de outra página devolve a pessoa ao bloco em que ela estava, não à altura em pixels.

**Voo.** Ele nunca passa atrás da cápsula nem some. Quando o poleiro sobe para trás dela, ele encolhe por cima e entra.

**Repouso.** Parado, ele só respira e pisca, sem tremer. Ao abrir a página, os olhos já são do mouse: a olhada para o conteúdo é só para quem chega rolando. O olhar ignora movimentos pequenos do mouse, e os gestos espontâneos têm de 10 a 24 segundos entre um e outro. Depois de um tempo sem uso ele cochila onde estiver, com a roupa da parte, e acorda no primeiro movimento.

**Falas.** O balão aparece sozinho só na abertura, na IA e no contato, uma vez por visita. Nas outras partes ele acompanha calado, com metade do tamanho de antes (`--d-apoio`), e só fala quando a pessoa interage. Mudam com o caminho, a tecnologia e a cor escolhida.

**O centro nunca fica vazio.** O Arthx da abertura chega em três tempos: uma versão de 96 px dentro do CSS, a imagem e o 3D. Cada um entra no lugar do anterior sem deixar um quadro sem ele, também em aparelho lento.

**Uma cena por seção.** Cada parte tem um momento próprio, e só um. O único que toca sozinho é a abertura, uma vez por sessão. O resto responde à rolagem ou à pessoa. Comemoração só ao concluir o briefing, copiar o contato e achar uma surpresa.

**Movimento reduzido.** Pedido pelo sistema ou pelo botão Animações, vale também no CSS puro. Os elementos trocam de lugar na hora, nenhum gesto acontece sozinho e nada de 3D é baixado até a pessoa ligar. A escolha da pessoa vale mais que a do sistema na próxima visita.

## Do's and Don'ts

### Do:

- Dar ao Arthx um lugar físico: ele encosta em algo ou voa até algo.
- Usar a mola do Arthx em qualquer movimento novo.
- Mostrar a tela real do projeto, inteira. Do Human3D, só a tela do corpo em 3D.
- Oferecer o mesmo caminho pela ilha e por links comuns. O personagem nunca é a única navegação.
- Dizer, na própria demonstração, o que é ilustrativo.
- Conferir toda tela nova nos dois fundos e nas quatro cores.

### Don't:

- Mudar o corpo, o rosto ou o vermelho do Arthx, nem quando a cor de destaque muda.
- Usar o amarelo da voz para marcar foco, seleção ou estado, ou para pintar uma superfície grande.
- Tirar um dos dois fundos, ou escrever uma cor que só funciona em um deles.
- Animar a letra de um título.
- Usar degradê decorativo, vidro fosco ou brilho neon.
- Usar rótulos em maiúsculas, numeração de enfeite, cartão dentro de cartão ou emoji como ícone.
- Tocar som sem a pessoa ligar.
- Criar atalho de uma letra só: ele briga com o leitor de tela.
- Escrever dado profissional que o Arthur não informou.
