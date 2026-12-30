// Página do currículo: o botão de imprimir só aparece onde o navegador sabe imprimir.
const button = document.getElementById('imprimir');
if (button && window.print) {
  button.hidden = false;
  button.addEventListener('click', () => window.print());
}
