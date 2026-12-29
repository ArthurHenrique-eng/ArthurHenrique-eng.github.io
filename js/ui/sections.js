// Partes interativas das seções: tecnologias, certificados, filtro, copiar e contato.
import { $, $$, el, icon, modal, toast } from '../core/dom.js';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const uses = (node, lang) => (node.dataset.langs ?? '').split(/\s+/).includes(lang);

/** Escolher uma linguagem mostra a prova: projetos, cursos e horas. */
export function initTech({ audio, motion, onProject, onCourse, onPick }) {
  const words = $$('.tech__word'), proof = $('#provas');
  if (!words.length || !proof) return;
  const projects = $$('[data-project]').map(n => ({ node: n, id: n.dataset.project, name: $('h2, h3', n).textContent.trim() }));
  const others = $$('[data-other]').map(n => ({ node: n, href: $('a', n).getAttribute('href'), name: $('.more__name', n).textContent.trim() }));
  const courses = $$('[data-course]').map(n => ({ node: n, name: $('.cert__name', n).textContent.trim(), hours: Number(n.dataset.hours) || 0 }));

  const pick = (word, quiet) => {
    const lang = word.dataset.lang;
    for (const w of words) w.setAttribute('aria-pressed', String(w === word));
    const p = projects.filter(x => uses(x.node, lang)), o = others.filter(x => uses(x.node, lang)), c = courses.filter(x => uses(x.node, lang));
    const total = p.length + o.length, hours = c.reduce((s, x) => s + x.hours, 0);
    const parts = [total && plural(total, 'projeto', 'projetos'), c.length && plural(c.length, 'curso', 'cursos'), hours && `${hours} h de estudo`].filter(Boolean);
    const block = (title, items) => items.length ? el('div', {}, el('h4', {}, title), el('ul', {}, items.map(i => el('li', {}, i)))) : null;
    proof.replaceChildren(...[
      el('h3', {}, `${word.textContent}: ${parts.join(', ')}`),
      block('Projetos', [
        ...p.map(x => el('button', { type: 'button', on: { click: e => onProject(x.id, e.currentTarget) } }, x.name)),
        ...o.map(x => el('a', { href: x.href }, x.name)),
      ]),
      block('Cursos', c.map(x => el('button', { type: 'button', on: { click: e => onCourse($('[data-certificate]', x.node), e.currentTarget) } }, x.name))),
    ].filter(Boolean));
    if (quiet) return;
    audio.play('toque');
    if (!motion.calm) motion.gsap.fromTo(proof, { scaleY: 0.94, scaleX: 1.02 }, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'arthx', transformOrigin: '50% 0', clearProps: 'transform' });
    onPick?.(lang);
  };
  for (const w of words) w.addEventListener('click', () => pick(w));
  pick(words[0], true);
}

/** Janela do certificado. O LinkedIn só abre depois que a imagem carrega. */
export function initCertificates({ audio }) {
  const buttons = $$('[data-certificate]');
  if (!buttons.length) return { open() {} };
  const title = el('h2', { id: 'certTitulo' }), img = el('img', { alt: '', hidden: true }), wait = el('p', {}, 'Carregando certificado…');
  const fail = el('p', { role: 'status', hidden: true }, 'Não foi possível carregar a imagem deste certificado.');
  const note = el('p'), link = el('a', { class: 'btn btn--main', target: '_blank', rel: 'noopener noreferrer' }, 'Abrir no LinkedIn', icon('out'));
  const dialog = el('dialog', { class: 'cert-modal', id: 'certificado', 'aria-labelledby': 'certTitulo' },
    el('div', { class: 'cert-modal__top' }, title, el('button', { class: 'round', type: 'button', 'aria-label': 'Fechar certificado', on: { click: () => dialog.close() } }, icon('close'))),
    el('div', { class: 'cert-modal__view' }, wait, img, fail),
    el('div', { class: 'cert-modal__foot' }, note, link));
  document.body.append(dialog);
  const box = modal(dialog, { onClose: () => { img.removeAttribute('src'); audio.play('fechar'); } });
  const lock = (on, text) => { link.setAttribute('aria-disabled', String(on)); link.tabIndex = on ? -1 : 0; note.textContent = text; };
  const show = state => { wait.hidden = state !== 'wait'; img.hidden = state !== 'ok'; fail.hidden = state !== 'fail'; };
  img.addEventListener('load', () => { show('ok'); lock(false, 'Certificado carregado. Agora você pode abrir a credencial no LinkedIn.'); });
  img.addEventListener('error', () => { if (!img.getAttribute('src')) return; show('fail'); lock(true, 'A imagem não carregou, então o botão do LinkedIn continua bloqueado.'); });
  link.addEventListener('click', e => { if (link.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  const open = (button, from = button) => {
    const d = button.dataset;
    title.textContent = d.title;
    img.alt = `Certificado: ${d.title}`;
    link.href = d.linkedin;
    show('wait');
    lock(true, 'O LinkedIn é liberado depois que a imagem do certificado carregar.');
    box.open(from);
    audio.play('abrir');
    img.src = d.image;
  };
  for (const b of buttons) b.addEventListener('click', () => open(b));
  return { open };
}

/** Filtro por linguagem da página de projetos. */
export function initFilter({ audio, onChange }) {
  const box = $('#filtro'), list = $('#lista'), status = $('#filtroStatus');
  if (!box || !list) return;
  box.hidden = false;
  const tiles = $$('[data-project]', list), buttons = $$('[data-filter]', box);
  const apply = button => {
    const lang = button.dataset.filter;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
    let n = 0;
    for (const t of tiles) { t.hidden = !!lang && !uses(t, lang); if (!t.hidden) n++; }
    status.textContent = lang ? `${button.textContent}: ${plural(n, 'projeto', 'projetos')}` : plural(n, 'projeto', 'projetos');
    audio.play('toque');
    onChange?.();
  };
  for (const b of buttons) b.addEventListener('click', () => apply(b));
}

export function initCopy() {
  for (const b of $$('[data-copy]')) {
    b.hidden = false;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); toast(`${b.dataset.copyLabel} copiado`); } catch { toast(`Copie manualmente: ${b.dataset.copy}`); }
    });
  }
}

/** Monta o endereço mailto. Nada é enviado pelo site. */
export function mailto({ name, email, message }) {
  const subject = `Contato pelo portfólio: ${name.trim()}`;
  const body = `Olá, Arthur!\n\n${message.trim()}\n\nNome: ${name.trim()}${email.trim() ? `\nE-mail: ${email.trim()}` : ''}`;
  return `mailto:arthurhpb7@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function initContact({ onSent }) {
  const form = $('#formContato');
  if (!form) return;
  const name = $('#fNome'), email = $('#fEmail'), message = $('#fMensagem'), status = $('#fStatus');
  form.hidden = false;
  for (const i of [name, email, message]) i.addEventListener('input', () => { i.setCustomValidity(''); status.textContent = ''; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    name.setCustomValidity(name.value.trim().length < 2 ? 'Informe seu nome.' : '');
    message.setCustomValidity(message.value.trim().length < 10 ? 'Escreva uma mensagem com pelo menos 10 caracteres.' : '');
    if (!form.reportValidity()) return;
    const href = mailto({ name: name.value, email: email.value, message: message.value });
    status.replaceChildren('Mensagem preparada. Revise e envie no seu aplicativo de e-mail. Se ele não abrir, ', el('a', { href, id: 'emailPronto' }, 'clique aqui'), '.');
    onSent?.();
    location.href = href;
  });
}
