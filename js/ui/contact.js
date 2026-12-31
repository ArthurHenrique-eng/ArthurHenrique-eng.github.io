// Contato: a intenção da visita, copiar, salvar na agenda e a mensagem rápida.
// O site não tem servidor. Ele escreve a mensagem e abre o aplicativo da pessoa, que confere e envia por lá.
import { $, $$, el, icon, reveal, toast } from '../core/dom.js';
import { copyText } from '../core/share.js';
import { choices, confirm } from './fields.js';
import { EMAIL, INTENTS, PHONE } from '../data/pessoa.js';
import { GENERAL, fits, forIntent, mail, whatsapp } from '../data/mensagens.js';
import { pitchText } from '../data/resumo.js';

/** O texto da mensagem, com o nome e o e-mail de quem escreveu no fim. */
const letter = ({ name, email = '', message }) => {
  const text = message.trim(), hello = /^ol[áa][,! ]/i.test(text) ? '' : 'Olá, Arthur!\n\n';
  return `${hello}${text}\n\nNome: ${name.trim()}${email.trim() ? `\nE-mail: ${email.trim()}` : ''}`;
};
/** Endereço mailto com assunto e corpo prontos. */
export const mailto = ({ intent = null, ...fields }) => mail({ subject: `${forIntent(intent).subject}: ${fields.name.trim()}`, message: letter(fields) });
export const whatsto = (fields) => whatsapp(letter(fields));

const RULES = {
  name: (v) => (v.trim().length < 2 ? 'Faltou o nome. Duas letras já bastam.' : ''),
  email: (v) => (v.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'Este e-mail parece incompleto. Exemplo: voce@exemplo.com.' : ''),
  message: (v) => (v.trim().length < 10 ? 'A mensagem está curta. Escreva pelo menos 10 letras.' : ''),
};

/** O que cada botão de copiar leva, e o aviso de quando dá certo. */
const COPIES = {
  email: { text: () => EMAIL, done: 'E-mail copiado' },
  telefone: { text: () => PHONE.shown, done: 'Telefone copiado' },
  resumo: { text: pitchText, done: 'Resumo copiado' },
};
/** Copia e responde onde o clique aconteceu. Sem permissão, diz o que fazer. */
export async function copyKind(kind, button, onDone) {
  const one = COPIES[kind];
  if (await copyText(one.text())) {
    if (button) confirm(button);
    toast(one.done);
    onDone?.(kind);
    return true;
  }
  const page = kind === 'resumo' && $('.pitch__rows');
  if (page) { reveal(page); getSelection().selectAllChildren(page); toast('O navegador bloqueou a cópia. Deixei o texto selecionado: copie pelo teclado ou pelo menu.'); }
  else toast(`O navegador bloqueou a cópia. Anote: ${one.text()}`);
  return false;
}

export function initCopies({ onDone }) {
  for (const b of $$('[data-copy]')) { b.hidden = false; b.addEventListener('click', () => copyKind(b.dataset.copy, b, onDone)); }
  for (const a of $$('[data-vcard]')) a.addEventListener('click', () => { toast('Cartão de contato baixado. Abra o arquivo para salvar na agenda.'); onDone?.('vcard'); });
}

/** Estágio, vaga júnior ou freelance: muda a mensagem pronta e a chamada em destaque, sem esconder nada. */
export function initIntent({ bus, visit, audio }) {
  const box = $('#intencao'), form = $('#formContato'), message = $('#fMensagem'), hint = $('#dMensagem');
  if (!box) return null;
  const next = el('p', { class: 'intent__next' });
  const pick = choices('Sobre o que é a conversa?', Object.entries(INTENTS).map(([id, i]) => ({ id, label: i.label })), { value: visit.intent ?? '', onPick: (id) => { audio.play('toque'); visit.setIntent(id); } });
  box.replaceChildren(pick, next);
  box.hidden = false;
  let filled = '';
  const NEXT = {
    freelance: () => ['Quer chegar com tudo pronto? ', el('a', { href: '#briefing', 'data-go': 'briefing' }, 'Monte o briefing em cinco passos'), '.'],
    vaga: () => ['Para a sua ficha: ', el('a', { href: 'curriculo.html', 'data-go': 'curriculo' }, 'abra o currículo'), ' ou ', el('a', { href: '#resumo', 'data-go': 'resumo' }, 'copie o resumo de 30 segundos'), '.'],
  };
  const apply = () => {
    const id = visit.intent, one = INTENTS[id], text = forIntent(id);
    pick.pick(id ?? '');
    box.closest('section')?.toggleAttribute('data-intent', !!id);
    for (const a of $$('[data-channel="whatsapp"]')) a.href = whatsapp(text.message);
    for (const a of $$('[data-channel="email"]')) a.href = mail(text);
    next.replaceChildren(...(one ? NEXT[id === 'freelance' ? 'freelance' : 'vaga']() : ['Escolha para a mensagem já sair começada.']));
    if (!form) return;
    message.placeholder = one?.hint ?? 'Conte sobre a vaga ou o projeto.';
    if (hint) hint.dataset.rest = one ? one.hint : 'Pelo menos 10 letras.';
    if (hint && !message.hasAttribute('aria-invalid')) hint.textContent = hint.dataset.rest;
    if (!message.value.trim() || message.value === filled) message.value = filled = one ? `${one.message}\n\n` : '';   // nunca apaga o que a pessoa escreveu
  };
  bus.on('visit:intent', apply);
  bus.on('visit:path', apply);
  apply();
  return { apply };
}

/** Mensagem rápida, com dois destinos. Erro aparece embaixo do campo, com o jeito de resolver. */
export function initForm({ visit, onDone }) {
  const form = $('#formContato');
  if (!form) return null;
  const fields = { name: $('#fNome'), email: $('#fEmail'), message: $('#fMensagem') }, status = $('#fStatus');
  const hints = Object.fromEntries(Object.entries(fields).map(([k, input]) => { const h = $(`#${input.getAttribute('aria-describedby')}`); h.dataset.rest ??= h.textContent; return [k, h]; }));
  form.hidden = false;
  const check = (key) => {
    const input = fields[key], wrong = RULES[key](input.value);
    if (wrong) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    hints[key].textContent = wrong || hints[key].dataset.rest;
    return !wrong;
  };
  for (const [key, input] of Object.entries(fields)) {
    input.addEventListener('input', () => { status.replaceChildren(); if (input.hasAttribute('aria-invalid')) check(key); });
    input.addEventListener('blur', () => { if (input.value.trim() || input.hasAttribute('aria-invalid')) check(key); });
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const wrong = Object.keys(fields).filter((key) => !check(key));
    if (wrong.length) { status.textContent = wrong.length > 1 ? `Faltam ${wrong.length === 2 ? 'dois' : 'três'} ajustes. O primeiro está em foco.` : 'Falta um ajuste. O campo está em foco.'; fields[wrong[0]].focus(); return; }
    const values = Object.fromEntries(Object.entries(fields).map(([k, input]) => [k, input.value])), byWhats = e.submitter?.value === 'whatsapp';
    const href = byWhats ? whatsto(values) : mailto({ ...values, intent: visit.intent });
    const copied = !fits(href) && await copyText(letter(values));
    const link = el('a', { id: byWhats ? 'whatsPronto' : 'emailPronto', href, target: byWhats ? '_blank' : null, rel: byWhats ? 'noopener noreferrer' : null }, 'abra por aqui');
    status.replaceChildren(`Mensagem pronta. Confira e envie no seu ${byWhats ? 'WhatsApp' : 'aplicativo de e-mail'}. Se ele não abrir, `, link, '.', copied ? ' Como ela é longa, também copiei o texto.' : '');
    onDone?.('mensagem');
    if (byWhats) window.open(href, '_blank', 'noopener'); else location.href = href;
  });
  return { form };
}

/** Janela de compartilhar: serve para o site, para uma seção e para um projeto. */
export function shareMenu({ audio, modal, nativeShare, shareLinks, onDone }) {
  const title = el('h2', { id: 'partilhaTitulo' }), address = el('p', { class: 'share__url' });
  const list = el('div', { class: 'share__list' });
  const dialog = el('dialog', { class: 'sheet-modal', id: 'compartilhar', 'aria-labelledby': 'partilhaTitulo' }, el('div', { class: 'sheet-modal__box' },
    el('div', { class: 'sheet-modal__top' }, title, el('button', { class: 'round', type: 'button', 'aria-label': 'Fechar', on: { click: () => dialog.close() } }, icon('close'))), address, list));
  document.body.append(dialog);
  const box = modal(dialog, { onClose: () => audio.play('fechar') });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  return {
    dialog,
    get isOpen() { return dialog.open; },
    async open(one, from) {
      if (dialog.open || await nativeShare({ title: one.title, url: one.url })) return;
      const links = shareLinks(one);
      title.textContent = `Compartilhar ${one.name ?? 'este site'}`;
      address.textContent = one.url.replace(/^https?:\/\//, '');
      const copy = el('button', { class: 'btn', type: 'button', on: { click: async () => { if (await copyText(one.url)) { confirm(copy); toast('Link copiado'); onDone?.('link'); } else toast(`O navegador bloqueou a cópia. O endereço é ${one.url}`); } } }, icon('link'), el('span', {}, 'Copiar link'));
      const out = (href, glyph, label) => el('a', { class: 'btn btn--quiet', href, target: href.startsWith('mailto:') ? null : '_blank', rel: 'noopener noreferrer' }, icon(glyph), label);
      list.replaceChildren(copy, out(links.whatsapp, 'whatsapp', 'WhatsApp'), out(links.linkedin, 'linkedin', 'LinkedIn'), out(links.email, 'email', 'E-mail'));
      box.open(from);
      audio.play('abrir');
    },
  };
}
export { GENERAL };
