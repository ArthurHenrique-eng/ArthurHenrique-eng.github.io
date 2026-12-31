# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Recrutadores técnicos e tech leads** (principalmente desenvolvedores) avaliando Arthur para vagas de estágio ou júnior. Querem ver rapidamente projetos no ar, código no GitHub, stack, formação e cursos, e então chamar para uma conversa.
- **Clientes de freelance** que querem contratar um site ou sistema web. Precisam ver resultados reais, entender como o trabalho acontece e saber como pedir orçamento.

Os dois públicos precisam sair impressionados tecnicamente e virar contato (vaga ou trabalho).

## Product Purpose

Portfólio pessoal de Arthur Barbosa, desenvolvedor full stack em formação (Belo Horizonte, MG). Mostra o que ele já construiu e publicou, o que estudou e como trabalha, para gerar convites para estágio/júnior e pedidos de orçamento de freelance. Sucesso = contato por e-mail, WhatsApp ou LinkedIn.

## Positioning

Um técnico em formação com três sistemas próprios no ar (Human3D, o principal, ChurrasPlan e ENEM TRI), sete projetos com código aberto no GitHub e 14 certificados somando 926 horas declaradas de cursos. A prova é o trabalho publicado, não adjetivos. O segundo diferencial é saber dirigir IA: escrever o pedido, revisar, testar e conferir no ar, dito com honestidade.

## Operating Context

- Visitado a partir do LinkedIn, GitHub, currículo e indicações; muitas vezes no celular.
- Recrutadores clicam para os sites ao vivo e para os repositórios.
- Hospedado no GitHub Pages. O que está no repositório é o que vai ao ar: não há build na publicação.

## Capabilities and Constraints

- Site estático: HTML, CSS e JavaScript puros, publicado pelo GitHub Pages a partir da branch `main`. Sem servidor próprio e sem serviço pago.
- **Fonte única de dados** em `js/data/`. As páginas, o currículo, a busca, o assistente e o briefing leem dali. As páginas são geradas por `node tools/gerar.mjs` e versionadas; não edite o HTML à mão.
- Páginas: `index.html` (principal), `projetos.html` (os nove projetos, com busca e filtros), `experiencias.html` (experiência completa e linha do percurso), `curriculo.html` (currículo imprimível, com PDF) e `404.html`.
- O site é conduzido pelo Arthx, mascote 3D do Arthur. Sem WebGL, ele aparece em imagem; sem JavaScript, o conteúdo e os links continuam.
- Comportamentos a preservar: Dynamic Island em todas as páginas, menu radial, apresentação dos projetos, visita guiada, demonstrações, provador, busca (Ctrl ou Cmd + K), assistente de perguntas, montador de briefing, modal de certificados, cópia do e-mail, navegação por teclado, metadados de SEO/OG.
- **Fundo preto ou branco**: quem visita escolhe no painel da ilha, separado da cor de destaque. O preto é o padrão. Decisão do Arthur em 30/12/2026, no lugar da regra antiga de só ter modo escuro. Vale em todas as páginas e fica salva no navegador.
- **Primeira vista limpa** (Arthur, 30/12/2026): cada parte mostra o principal, e o detalhe abre em um clique. Recolher não é remover.
- **IA no meu fluxo** mostra só o fluxo de dez etapas (Arthur, 30/12/2026).
- **Caminhos do visitante**: "Sou recrutador" e "Quero um projeto" mudam ordem, ênfase, falas e mensagens de contato. Nunca escondem conteúdo.
- **Mensagens prontas**: todo botão de contato abre o canal com uma mensagem coerente com a origem (vaga, projeto parecido, orçamento, currículo). Nada é enviado sozinho.
- **Briefing**: gerado no navegador. Nome, contato, endereço e mensagem livre não ficam guardados.
- O assistente é local: compara a pergunta com os dados do site. Não é um modelo de linguagem, e a página diz isso.
- Som sempre desligado até a pessoa ligar.
- Freelance: orçamento por conversa. Nenhum preço ou prazo fixo é publicado.

## Brand Commitments

- Nome de exibição: **Arthur Barbosa** (nome completo: Arthur Henrique de Paula Barbosa). Usuário nas redes: ArthurHenrique-eng.
- **Arthx**: esfera vermelha aprovada pelo Arthur. Corpo, rosto e vermelho não mudam.
- Monograma **AH** como ícone (favicon), com a bola vermelha do Arthx no lugar do quadrado azul antigo. O desenho antigo do "AH" e o logo "AB" estão descartados.
- Idioma do site: português do Brasil.

## Evidence on Hand

- Human3D: atlas de anatomia humana em 3D (React, TypeScript, Three.js, PHP, PostgreSQL), no ar em https://human3d.pages.dev. O repositório é privado. No site aparece só a tela do corpo em 3D, e nada sobre planos pagos.
- Projetos no ar: ChurrasPlan (https://churrasplan.vercel.app — Python, FastAPI, MySQL, JavaScript; planejamento de churrascos com quantidades, orçamento e divisão de custos) e ENEM TRI (https://enemtri.onrender.com — PHP; simulados com provas oficiais do INEP, cartão-resposta digital e estimativa pela TRI). Prints em `assets/img/optimized/`.
- Projetos no GitHub: Talentix (projeto acadêmico em equipe, org PROJETO-SENAC-MINAS), Academia Fit, Lumora App, Sistema Biblioteca, Sistema Python, Gestão de Estoque. Links em `projetos.html`; prints em `assets/img/optimized/`, marcas em `DOCS/marca-*.webp`.
- Experiência: desenvolvedor freelance (seção de tecnologia e página completa) e Jovem Aprendiz na Faleiro desde novembro de 2026 (só na página completa). Não há outros detalhes informados.
- Formação: Técnico em Desenvolvimento de Sistemas, SENAC Minas, Contagem/MG, noturno, em andamento até jul/2027. Ensino Fundamental e Médio na Escola SESI Alvimar Carneiro de Rezende, concluído em dez/2025.
- 14 certificados (Fundação Bradesco, IFMG, Cisco Networking Academy, IFRS) com imagens em `assets/img/certificados/`.
- Ferramentas: HTML, CSS, JavaScript, TypeScript, Python, PHP, C#, SQL, MySQL, PostgreSQL, SQLite, Java, React, Three.js, FastAPI, Flask, Node.js, Git e GitHub, VS Code, Visual Studio 2022. A prova de cada uma está em `js/data/tecnologias.js`.
- Idiomas: português nativo, inglês e espanhol intermediários.
- Foto: `assets/img/optimized/arthur.webp`.
- Contato: arthurhpb7@gmail.com, WhatsApp/telefone (31) 98969-5319, LinkedIn /in/arthurhenrique-eng, GitHub ArthurHenrique-eng, Instagram a.henriquexx7, Currículo Lattes.
- Não existem: depoimentos, clientes de freelance anteriores, métricas de uso dos sistemas, preços. Não inventar.

## Product Principles

1. Mostrar o trabalho funcionando antes de descrevê-lo.
2. Cada afirmação aponta para uma prova clicável (site no ar, repositório, certificado).
3. Dois caminhos claros de contato: vaga e freelance.
4. Honestidade de nível: em formação, com entregas reais, sem exagero. Curso não vira experiência, e as horas são sempre "informadas".
5. O Arthx encanta e guia, mas nunca é o único caminho até um conteúdo.

## Accessibility & Inclusion

Navegável por teclado e por leitor de tela, contraste AA nas quatro cores de destaque e nos dois fundos, alvos de toque de 44 px, `prefers-reduced-motion` respeitado de ponta a ponta e texto de pelo menos 13 px. Sem JavaScript, sem WebGL e sem GSAP, o conteúdo essencial continua completo.
