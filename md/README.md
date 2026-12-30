# Arthur Barbosa: portfólio pessoal

Portfólio de Arthur Henrique de Paula Barbosa, estudante do Técnico em Desenvolvimento de Sistemas, conduzido pelo **Arthx**, um personagem 3D.

**Site:** [arthurhenrique-eng.github.io](https://arthurhenrique-eng.github.io/)

HTML, CSS e JavaScript puros. As páginas são geradas de uma fonte única de dados e versionadas prontas: o que está no repositório é o que vai ao ar. As regras visuais estão em [DESIGN.md](../DESIGN.md), e o conteúdo e o público, em [PRODUCT.md](../PRODUCT.md).

## Rodar no computador

O site usa módulos JavaScript, então precisa de um servidor local. Abrir o arquivo com dois cliques não funciona.

```bash
python3 -m http.server 8080
```

Depois, abra `http://localhost:8080`. No WAMP, basta a pasta estar em `www`.

## Publicar

O GitHub Pages publica a branch `main`. Tudo que entra nela vai ao ar em um ou dois minutos. Antes, rode com um número novo:

```bash
node tools/gerar.mjs 20261230-4   # refaz as páginas e troca a versão dos arquivos
node tools/pdf.mjs                # refaz o currículo em PDF
```

A versão nova faz quem já visitou receber os arquivos novos. O gerador também refaz os códigos da política de segurança; sem eles, o navegador bloqueia o script do início. Se um texto ou dado mudou e a versão não, rode `node tools/gerar.mjs` sem número.

**Não edite o HTML à mão.** Um teste compara cada página com o que os dados geram e acusa a diferença.

## Como está organizado

| Pasta | O que tem |
| --- | --- |
| `js/data/` | **Fonte única de dados**: pessoa, projetos, tecnologias, certificados, destinos, falas, visita, IA, briefing, respostas, percurso e mensagens. Sem nada de tela |
| `tools/site/` | Modelos das páginas. Leem `js/data/` e escrevem o HTML |
| `tools/gerar.mjs` | Gera as páginas, o `sitemap.xml` e o manifesto, e troca a versão |
| `tools/pdf.mjs` | Gera o currículo em PDF a partir de `curriculo.html` |
| `tools/imagens.mjs` | Gera os ícones e a imagem de compartilhamento |
| `tools/ambiente.mjs` | Calcula a luz do estúdio do Arthx e grava em `arthx-wardrobe/web/ambiente.bin` |
| `index.html`, `projetos.html`, `experiencias.html`, `curriculo.html`, `404.html` | Páginas prontas, legíveis sem JavaScript |
| `css/base.css` | Fonte, variáveis, botões e marca-d'água. A cor de destaque inteira mora aqui |
| `css/sistemas.css` | Dynamic Island, menu radial, apresentação, visita, certificados, busca, provador |
| `css/paginas.css` | Seções das páginas |
| `css/partes.css` | Campos, demonstrações, fluxo de IA, briefing e assistente |
| `css/folha.css` | Currículo (tela e impressão) e página de erro |
| `js/main.js` | Liga todos os sistemas. Cada um inicia isolado: se um falhar, os outros continuam |
| `js/core/` | Eventos, preferências, cor, movimento, áudio, navegação, visitante, busca e compartilhamento |
| `js/ui/` | Ilha, menu radial, apresentação, visita, busca, briefing, assistente, tecnologias, certificados, contato |
| `js/demos/` | As quatro demonstrações. Só baixam quando o cartão chega perto |
| `js/arthx/` | Personalidade, figurinos, gestos e posição do Arthx |
| `arthx-wardrobe/` | Modelo 3D e acessórios do Arthx |
| `assets/arthx/` | Imagens do Arthx para aparelhos sem WebGL |
| `assets/icons/sprite.svg` | Todos os ícones e logotipos, em um arquivo só |
| `vendor/` | GSAP 3.15.1 e Three.js 0.188.0, servidos pelo próprio site |
| `tests/` | Testes de dados e regras (`unit`) e testes no navegador (`e2e`) |

De onde cada lugar tira os dados: a home, as páginas internas, o painel de tecnologias, a apresentação, a busca, o assistente, o currículo e o briefing leem os mesmos arquivos de `js/data/`. Mudou lá, mudou em todos.

### Quem faz o quê

- **Personality Engine** (`js/arthx/personality-engine.js`): decide quem o Arthx é. Não conhece a página.
- **Wardrobe Manager**: veste o figurino do estado atual. Baixa cada peça só quando precisa.
- **Animation Manager**: executa um gesto por vez e desfaz o anterior.
- **Controller**: decide onde o Arthx está, faz o pulo entre os lugares e cuida do olhar.
- **Scroll Story** (`js/arthx/scroll-story.js`): liga a rolagem ao Arthx: quando pular, para onde olhar e que gesto fazer. A interação da pessoa sempre tem prioridade.
- **Navigation** (`js/core/navigation.js`): leva até a parte, cuida do foco e do histórico. Os destinos ficam em `js/data/destinos.js`, e a ilha, o menu radial, a busca e a visita usam os mesmos registros.
- **Visit** (`js/core/visit.js`): guarda o caminho (recrutador ou projeto) e a intenção de contato, só durante a visita.
- **Boot** (`js/core/boot.js`): inicia cada sistema isolado e registra o que falhou em `data-failed`, no elemento `<html>`.

### Personalidades

São oito: padrão, programador, cientista, casual, estudante, executivo, social e humorística. A prioridade mais forte vence, nesta ordem: escolha da pessoa, navegação, apresentação de projeto, contexto da seção, gesto espontâneo e inatividade.

```js
engine.setContext('human3d');                                      // contexto da seção
engine.setContext('contato', { priority: 'manual', seconds: 3 });  // depois volta ao anterior
engine.clear('manual');
engine.reset();
```

## Mudanças comuns

- **Novo projeto:** acrescente um registro em `js/data/projetos.js` e três capturas em `assets/img/optimized/`: `id-zoom.webp` (o tamanho original), `id-1760.webp` e `id-1100.webp` (reduções dela, com 1760 e 1100 px de largura). Para ele ter figurino e fala próprios, acrescente um contexto em `CONTEXTS` (`js/arthx/personality-engine.js`) e uma linha em `js/data/falas.js`. Depois rode o gerador.
- **Novo certificado:** acrescente uma linha em `js/data/certificados.js` e a imagem em `assets/img/certificados/`. As contas de quantidade e de horas se refazem sozinhas. Certificados do IFRS mostram o CPF: **cubra o número antes do primeiro commit**, porque o histórico do Git guarda a imagem original.
- **Link de credencial do LinkedIn:** preencha `linkedin` no certificado. O botão passa a dizer que abre a credencial.
- **Nova tecnologia, resposta do assistente, etapa da IA ou pergunta do briefing:** `tecnologias.js`, `respostas.js`, `ia.js` e `briefing.js`, em `js/data/`.
- **Novo destino no menu:** acrescente uma linha em `js/data/destinos.js`, com o grupo (`area`), o ícone e a dica.
- **Novo ícone:** acrescente um `<symbol id="i-nome">` em `assets/icons/sprite.svg` e use `<svg class="ic"><use href="assets/icons/sprite.svg?v=VERSAO#i-nome"/></svg>`. Um teste acusa ícone que não existe.
- **Nova cor de destaque:** acrescente as quatro linhas dela em `css/base.css`, o botão na ilha e o nome em `js/core/preferences.js`. Um teste confere o contraste.
- **Novo módulo JavaScript:** só importe. O gerador descobre os arquivos pelo grafo de importações e atualiza o `importmap` e os pedidos antecipados.
- **Topo das páginas:** a regra da transição entre páginas, o script do início e o `importmap` ficam antes do CSS, nessa ordem. Se a regra da transição for para um arquivo CSS, o Chrome troca de página sem animação.
- **Ilha, rodapé e cabeça das páginas:** ficam em `tools/site/base.mjs`, uma vez só.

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

Copie o resultado para `vendor/three/` e rode `node tools/ambiente.mjs`, porque a luz do estúdio é gravada no formato desta versão. Se o importmap das páginas mudar, a política de segurança (CSP) precisa do novo hash. O teste `paginas.test.mjs` acusa a diferença.

## Desempenho

- O conteúdo aparece antes do personagem. O 3D só começa a baixar depois que a página carregou, e os módulos são pedidos no fim da página, com prioridade baixa.
- As capturas e a foto vêm em duas larguras, e o navegador baixa a menor que ainda fica nítida naquela tela. A apresentação abre com a menor e troca pela nítida quando ela chega.
- A captura escondida pela demonstração só baixa quando a pessoa vai na direção do botão. A roupa da próxima parte baixa a uma tela de distância.
- A luz do estúdio vem pronta, em um arquivo de 38 KB, e cada peça de roupa só é vestida depois que a placa de vídeo já montou o que precisa para desenhá-la. Calcular tudo na hora travava a página por 2 segundos em um computador simples. Se o arquivo não abrir, o aparelho calcula a luz sozinho.
- O desenho para quando o Arthx sai da tela ou a aba fica escondida, e a resolução baixa se o aparelho não acompanhar.
- Com economia de dados, sem WebGL ou com movimento reduzido, o Arthx continua em imagem e nada de 3D é baixado.
- Não há service worker, de propósito: ele poderia prender o visitante em uma versão velha do site.

## Segurança e privacidade

O site não tem servidor, login, cookies nem coleta de dados. O que foi considerado:

| Risco | Proteção |
| --- | --- |
| Código de terceiros alterado | Nenhum script vem de fora. A CSP só aceita arquivos do próprio site e o hash do importmap |
| Texto da pessoa virar código | O formulário e o endereço da página só entram como texto. O `mailto:` codifica tudo |
| Ajustes salvos adulterados | Só valores conhecidos são lidos de `localStorage` |
| Página externa controlar a aba | Links externos usam `noopener noreferrer` |
| Dado pessoal em certificado | Tarja antes do primeiro commit |
| Dado do visitante guardado | O briefing guarda só as escolhas, e só nesta visita. Nome, contato, endereço e mensagem não ficam guardados |

A CSP fica em uma tag `<meta>`, porque o GitHub Pages não permite cabeçalhos próprios. Por isso o site não consegue proibir que outra página o abra em um quadro.

## Contato

O formulário e o montador de briefing conferem os campos e preparam a mensagem para WhatsApp ou e-mail. A pessoa revisa e envia no próprio aplicativo. O site não envia nem guarda mensagens.

LinkedIn: [arthurhenrique-eng](https://www.linkedin.com/in/arthurhenrique-eng/).

## Créditos

Fonte Archivo (SIL Open Font License), Three.js (MIT) e GSAP (licença gratuita padrão da GreenSock). Ícones do Lucide (ISC); logotipos do Simple Icons (CC0) e do Devicon (MIT). Os logotipos são marcas dos seus donos e aqui só indicam a tecnologia usada. As referências de linguagem visual foram Eros Ribeiro e Human3D, sem cópia de código ou de imagens.
