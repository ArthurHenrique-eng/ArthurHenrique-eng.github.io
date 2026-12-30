# Arthur Barbosa: portfólio pessoal

Portfólio de Arthur Henrique de Paula Barbosa, estudante do Técnico em Desenvolvimento de Sistemas, conduzido pelo **Arthx**, um personagem 3D.

**Site:** [arthurhenrique-eng.github.io](https://arthurhenrique-eng.github.io/)

HTML, CSS e JavaScript puros, sem etapa de build. As regras visuais estão em [DESIGN.md](../DESIGN.md), e o conteúdo e o público, em [PRODUCT.md](../PRODUCT.md).

## Rodar no computador

O site usa módulos JavaScript, então precisa de um servidor local. Abrir o arquivo com dois cliques não funciona.

```bash
python3 -m http.server 8080
```

Depois, abra `http://localhost:8080`. No WAMP, basta a pasta estar em `www`.

## Publicar

O GitHub Pages publica a branch `main`. Tudo que entra nela vai ao ar em um ou dois minutos. Se mudar CSS, JavaScript ou o script do início das páginas, rode o comando abaixo com um número novo. Ele troca a versão nas três páginas, para quem já visitou receber os arquivos novos, e refaz os códigos da política de segurança. Sem isso, o navegador bloqueia o script do início.

```bash
node tools/gerar.mjs 20261230-3
```

## Como está organizado

| Pasta | O que tem |
| --- | --- |
| `index.html`, `projetos.html`, `experiencias.html` | Conteúdo completo, legível sem JavaScript |
| `css/base.css` | Fonte, cores, tamanhos, botões e marca-d'água. A cor de destaque inteira mora aqui |
| `css/sistemas.css` | Dynamic Island, menu radial, apresentação, visita guiada, certificados |
| `css/paginas.css` | Seções das páginas |
| `js/main.js` | Liga todos os sistemas |
| `js/core/` | Eventos, preferências, cor, movimento, áudio e navegação |
| `js/ui/` | Dynamic Island, menu radial, apresentação, visita guiada, seções |
| `js/arthx/` | Personalidade, figurinos, gestos e posição do Arthx |
| `arthx-wardrobe/` | Modelo 3D e acessórios do Arthx |
| `assets/arthx/` | Imagens do Arthx para aparelhos sem WebGL |
| `assets/icons/sprite.svg` | Todos os ícones e logotipos, em um arquivo só |
| `vendor/` | GSAP 3.15.1 e Three.js 0.188.0, servidos pelo próprio site |
| `tests/` | Testes de regras e testes no navegador |
| `tools/gerar.mjs` | Gera as páginas a partir de `js/data` e troca a versão dos arquivos antes de publicar |

### Quem faz o quê

- **Personality Engine** (`js/arthx/personality-engine.js`): decide quem o Arthx é. Não conhece a página.
- **Wardrobe Manager**: veste o figurino do estado atual. Baixa cada peça só quando precisa.
- **Animation Manager**: executa um gesto por vez e desfaz o anterior.
- **Controller**: decide onde o Arthx está, faz o pulo entre os lugares e cuida do olhar.
- **Scroll Story** (`js/arthx/scroll-story.js`): liga a rolagem ao Arthx: quando pular, para onde olhar e que gesto fazer. A interação da pessoa sempre tem prioridade.
- **Navigation**: a única lista de destinos. A ilha, o menu radial e a visita guiada usam os mesmos registros.

### Personalidades

São oito: padrão, programador, cientista, casual, estudante, executivo, social e humorística. A prioridade mais forte vence, nesta ordem: escolha da pessoa, navegação, apresentação de projeto, contexto da seção, gesto espontâneo e inatividade.

```js
engine.setContext('human3d');                                      // contexto da seção
engine.setContext('contato', { priority: 'manual', seconds: 3 });  // depois volta ao anterior
engine.clear('manual');
engine.reset();
```

## Mudanças comuns

- **Novo projeto:** copie um `<article class="tile">` em `projetos.html` e troque `data-project`, `data-langs`, textos e imagens. Para ele ter figurino e fala, acrescente um contexto em `CONTEXTS`.
- **Novo certificado:** copie um item da lista em `index.html`. Certificados do IFRS mostram o CPF: **cubra o número antes do primeiro commit**, porque o histórico do Git guarda a imagem original.
- **Novo destino no menu:** acrescente uma linha em `DESTINATIONS`, em `js/core/navigation.js`, com o grupo (`area`) e o ícone (`icon`).
- **Novo ícone:** acrescente um `<symbol id="i-nome">` em `assets/icons/sprite.svg` e use `<svg class="ic"><use href="assets/icons/sprite.svg?v=VERSAO#i-nome"/></svg>`. Um teste acusa ícone que não existe.
- **Nova cor de destaque:** acrescente as quatro linhas dela em `css/base.css`, o botão na ilha e o nome em `js/core/preferences.js`. Um teste confere o contraste.
- **Novo módulo JavaScript:** acrescente o arquivo no `importmap` e no `modulepreload` das três páginas. Assim todos baixam ao mesmo tempo.
- **Topo das páginas:** a regra da transição entre páginas, o script do início e o `importmap` ficam antes do CSS, nessa ordem. Se a regra da transição for para um arquivo CSS, o Chrome troca de página sem animação.
- **Ilha:** o trecho `<header class="island">` é igual nas três páginas. Se mudar em uma, mude nas outras. Um teste confere.

## Testes

Precisam do Node 22 ou mais novo. Os testes no navegador também precisam do Playwright (`npm install --no-save playwright && npx playwright install chromium`).

```bash
node --test "tests/unit/*.test.mjs"
node --test "tests/e2e/*.test.mjs"
```

## Atualizar o Three.js

O site carrega só as partes do Three.js que o Arthx usa. Para trocar a versão, em uma pasta temporária:

```bash
npm install three@0.188.0 esbuild   # troque pela versão nova
cp <pasta do site>/tools/three-arthx.entry.js .
npx esbuild three-arthx.entry.js --bundle --minify --format=esm --target=es2021 --outfile=three-arthx.min.js
```

Copie o resultado para `vendor/three/`. Se o importmap das páginas mudar, a política de segurança (CSP) precisa do novo hash. O teste `paginas.test.mjs` acusa a diferença.

## Desempenho

- O conteúdo aparece antes do personagem. O 3D só começa a baixar depois que a página carregou.
- O desenho para quando o Arthx sai da tela ou a aba fica escondida, e a resolução baixa se o aparelho não acompanhar.
- Com economia de dados ou sem WebGL, o Arthx continua em imagem.

## Segurança e privacidade

O site não tem servidor, login, cookies nem coleta de dados. O que foi considerado:

| Risco | Proteção |
| --- | --- |
| Código de terceiros alterado | Nenhum script vem de fora. A CSP só aceita arquivos do próprio site e o hash do importmap |
| Texto da pessoa virar código | O formulário e o endereço da página só entram como texto. O `mailto:` codifica tudo |
| Ajustes salvos adulterados | Só valores conhecidos são lidos de `localStorage` |
| Página externa controlar a aba | Links externos usam `noopener noreferrer` |
| Dado pessoal em certificado | Tarja antes do primeiro commit |

A CSP fica em uma tag `<meta>`, porque o GitHub Pages não permite cabeçalhos próprios. Por isso o site não consegue proibir que outra página o abra em um quadro.

## Contato

O formulário confere os campos e prepara um link `mailto:` com assunto e mensagem. A pessoa revisa e envia no próprio aplicativo de e-mail. O site não envia nem guarda mensagens.

LinkedIn: [arthurhenrique-eng](https://www.linkedin.com/in/arthurhenrique-eng/).

## Créditos

Fonte Archivo (SIL Open Font License), Three.js (MIT) e GSAP (licença gratuita padrão da GreenSock). Ícones do Lucide (ISC); logotipos do Simple Icons (CC0) e do Devicon (MIT). Os logotipos são marcas dos seus donos e aqui só indicam a tecnologia usada. As referências de linguagem visual foram Eros Ribeiro e Human3D, sem cópia de código ou de imagens.
