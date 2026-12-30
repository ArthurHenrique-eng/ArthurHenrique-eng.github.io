// Página não encontrada. O GitHub Pages mostra esta página em qualquer endereço errado, inclusive dentro
// de pastas, então os endereços começam na raiz.
import { plainPage } from './base.mjs';

export const erro = (version) => plainPage(version, {
  file: '404.html', id: 'erro', root: '/', noindex: true,
  head: { title: 'Página não encontrada, Arthur Barbosa' },
  main: (k) => `    <main id="conteudo" class="lost" tabindex="-1">
      <img src="/assets/arthx/arthx-humor.webp" width="800" height="800" alt="Arthx de boné de hélice, com cara de quem se perdeu" />
      <h1>Esta página rolou para longe</h1>
      <p>O endereço mudou ou nunca existiu. O Arthx procurou embaixo do pato e também não achou.</p>
      <div class="acts">
        ${k.link('/', 'Ir para o início', { cls: 'btn btn--main' })}
        ${k.link('/projetos.html', 'Ver os projetos', { cls: 'btn btn--quiet' })}
        ${k.link('/index.html#contato', 'Falar com o Arthur', { cls: 'btn btn--quiet' })}
      </div>
    </main>`,
});
