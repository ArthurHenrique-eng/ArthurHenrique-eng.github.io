---
name: Arthur Barbosa
description: Portfólio escuro conduzido pelo Arthx, uma bola vermelha elástica que encosta em tudo e se veste para cada projeto.
colors:
  bg: "#000000"
  surface: "#161619"
  surface-2: "#1f1f23"
  surface-3: "#2a2a30"
  surface-hover: "#3a3a42"
  card-churrasplan: "#1a1a1e"
  island: "#0d0d0f"
  field: "#0b0b0c"
  line: "#2d2d33"
  island-line: "#34343b"
  chip-line: "#3b3b43"
  control: "#797983"
  switch-off: "#55555f"
  text: "#f2f2f4"
  island-link: "#d5d5db"
  muted: "#b0b0b8"
  placeholder: "#9a9aa4"
  word-off: "#86868f"
  white: "#ffffff"
  red: "#e1141f"
  red-hover: "#cc0f1a"
  red-text: "#ff6a6e"
  point: "#ffc83d"
  coral: "#ff7f6e"
  coral-text: "#ff9a8c"
typography:
  hero:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "calc((min(100vw, 2244px) - 2 * var(--gutter) - 18px) / 10.94)"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "-0.045em"
  titulo:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(min(2.75rem, 12.2vw), 7.6vw, 7rem)"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  projeto:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 4.9vw, 5.25rem)"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "-0.035em"
  secao:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.2vw, 4rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  bloco:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.8vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  frase:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 2vw, 1.875rem)"
    fontWeight: 500
    lineHeight: 1.25
  lead:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.45vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.45
  item:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 650
    lineHeight: 1.2
  destaque:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 650
    lineHeight: 1.3
  corpo:
    fontFamily: "Archivo, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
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
  cartao: "clamp(28px, 3.4vw, 52px)"
  pilula: "999px"
  bola: "50%"
spacing:
  gutter: "clamp(20px, 4.4vw, 72px)"
  section: "clamp(120px, 17vw, 260px)"
  deck: "28px"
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
    height: "56px"
  radial-item:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    typography: "{typography.controle}"
    rounded: "{rounded.pilula}"
    height: "48px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.cartao}"
  speech:
    backgroundColor: "{colors.point}"
    textColor: "{colors.bg}"
    typography: "{typography.apoio}"
    rounded: "{rounded.fala}"
---

# Design System: Arthur Barbosa

## Overview

**Estrela-guia: um material elástico só.** O Arthx é uma bola de vinil vermelha, e tudo na página responde como ele: estica, amassa e assenta com a mesma mola. Ele encosta nas coisas. Afasta o nome do Arthur na abertura, senta nas fotos e nos painéis, pula de um projeto para o outro e troca de roupa em cada um.

O palco é preto de verdade. Nada disputa com o personagem, com as telas dos projetos e com os títulos largos. O modo do site é Experience: a pessoa passeia pelo trabalho e sai por um canal de contato.

Referências: a linguagem de movimento de Eros Ribeiro (um personagem que conduz a página) e a clareza da interface do Human3D. Nenhum código, imagem ou elemento desses sites foi copiado.

## Colors

- **Preto `bg`** é o fundo. As superfícies sobem em três degraus de cinza (`surface`, `surface-2`, `surface-3`), sem sombra e sem degradê.
- **Vermelho `red`** é o Arthx e a ação principal. Texto vermelho usa `red-text`, que tem contraste para leitura.
- **Amarelo `point`** é pontual: a fala do Arthx, o contorno do que ele aponta e o anel de foco.
- **Cor de destaque**: a pessoa escolhe entre vermelho, coral, amarelo e branco. Ela muda botões, estado da ilha e links marcados. **O Arthx continua vermelho em todas.**
- Contrastes medidos: texto apagado sobre preto 9,75; botão vermelho 4,86; palavra não escolhida 5,82; borda de campo 4,19.

## Typography

Só a **Archivo** variável, hospedada no site. O eixo de largura (62 a 125) é parte do conceito: título é largo (112 a 118) e pesado, leitura é normal, e um título que entra na tela se alarga uma vez.

- Os tamanhos são variáveis `--t-*` em `css/base.css`. Não crie tamanho solto.
- Título de seção não leva rótulo em cima. O tipo do projeto vem **abaixo** do nome.
- Texto corrido entre 46 e 62 caracteres por linha.

## Layout

- Margem `gutter` e largura máxima de 1560 px. No ultrawide a página fica centralizada.
- A primeira tela é o nome em uma linha, com o Arthx entre as palavras. O tamanho da letra é calculado da largura da janela, e o do Arthx, do tamanho da letra. No celular o nome vira duas linhas, com ele no meio.
- Projetos principais formam uma pilha: cada cartão gruda sob a ilha e o próximo cobre o anterior. No celular e em telas baixas, a pilha vira uma lista comum.
- O Human3D abre a pilha com um cartão próprio (`card--lead`): a tela do corpo em 3D é vertical e ocupa um lado inteiro. Os outros seguem o cartão comum.
- O Talentix fica fora da pilha, inclinado, com o rótulo "Projeto acadêmico integrador".
- **Poleiro** (`.perch`) é o lugar onde o Arthx pousa. `--d` é o diâmetro do corpo, e o palco mede `--d / 0.486`. A base do corpo fica a 78,7% da altura do palco, então sentar em uma borda é `translateY(-77.5%)`. Ele pousa em algo que existe (o cartão de contato, a borda do título), e o acessório precisa caber dentro da margem.
- Quebras: 900 px (cartões em uma coluna), 760 px (ilha compacta), 520 px. Celular deitado mantém duas colunas.

## Elevation & Depth

A profundidade vem de sobreposição e de cor, não de sombra. Só a ilha tem sombra, porque flutua sobre conteúdo claro. Diálogos escurecem a página entre 86% e 96%; o menu radial é o mais escuro, porque os botões ficam soltos sobre a página.

## Shapes

Tudo nasce da bola e da cápsula: pílulas nos controles, 28 px na ilha, até 52 px nos cartões. Sem cantos vivos e sem faixa lateral colorida.

## Components

- **Dynamic Island**: cápsula única no topo de todas as páginas. Quatro estados: normal, contexto (diz a seção), navegando (diz o destino) e aberta (menu e ajustes). Muda de tamanho com GSAP. Ela diz onde a pessoa está, mas nunca troca os atalhos: um botão que muda de destino sob o mouse vira clique errado. O mini Arthx olha em volta, pisca e fica feliz com o mouse ou o toque.
- **Menu radial**: sistema separado, em `<dialog>`. São 19 links de verdade em volta do Arthx. As posições são calculadas pela largura de cada texto, e o cálculo tenta primeiro a forma mais redonda que cabe na tela. Se o círculo não couber, os botões diminuem; se ainda não couber, viram uma lista.
- **Apresentação de projeto**: a tela sai do cartão e vai ao centro, o texto entra em partes, e o Arthx olha para cada parte enquanto o contorno amarelo passa uma vez.
- **Visita guiada**: seis paradas, sempre no ritmo da pessoa.
- **Marca-d'água**: um SVG repetido, com símbolos de código e pequenos Arthx, a 5% de opacidade.
- **Botões**: vermelho para a ação principal de cada bloco, cinza para as outras. Com o mouse, eles amassam.
- **Som**: começa desligado em toda visita. Sons curtos, criados no navegador.

### Movimento

| Nome | Uso |
| --- | --- |
| `--spring` / `arthx` | Rigidez 190, amortecimento 13: corpo do Arthx, botões, títulos, menu radial |
| `--settle` / `assenta` | Mola sem balanço: painéis, ilha, telas dos projetos |

O único momento que toca sozinho é a abertura, uma vez por sessão. O resto responde à rolagem ou à pessoa. Com movimento reduzido, pedido pelo sistema ou pelo botão Animações, os elementos trocam de lugar na hora e nenhum gesto acontece sozinho.

## Do's and Don'ts

### Do:

- Dar ao Arthx um lugar físico: ele encosta em algo ou voa até algo.
- Usar a mola do Arthx em qualquer movimento novo.
- Mostrar a tela real do projeto. Do Human3D, só a tela do corpo em 3D.
- Oferecer o mesmo caminho pela ilha e por links comuns. O personagem nunca é a única navegação.

### Don't:

- Mudar o corpo, o rosto ou o vermelho do Arthx.
- Criar modo claro, degradê decorativo, vidro fosco ou brilho neon.
- Usar rótulos em maiúsculas, numeração de enfeite ou emoji como ícone.
- Tocar som sem a pessoa ligar.
- Escrever dado profissional que o Arthur não informou.
