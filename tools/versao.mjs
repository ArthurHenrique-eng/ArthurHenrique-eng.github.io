// Troca a versão dos arquivos em todas as páginas. É o mesmo gerador, com o nome que a documentação já usava.
// Uso, sempre que mudar CSS ou JavaScript:  node tools/versao.mjs 20261230-2
if (!process.argv[2]) { console.error('Diga a versão nova. Exemplo: node tools/versao.mjs 20261230-2'); process.exit(1); }
await import('./gerar.mjs');
