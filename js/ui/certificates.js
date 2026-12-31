// Certificados: a janela com o documento e a busca por instituição, mês e tecnologia.
// Nome, instituição, horas e mês vêm da fonte de dados, não da posição dos elementos na página.
import { $, $$, el, icon, modal } from '../core/dom.js';
import { found, plural } from '../core/find.js';
import { nothing, searchBox } from './fields.js';
import { CERTIFICATES, LINKEDIN_LIST, MONTHS, SCHOOL_NAMES, certificate, sumHours } from '../data/certificados.js';
import { tech } from '../data/tecnologias.js';

/** Depois disso a página para de esperar pela imagem e diz que falhou. */
export const PATIENCE = 12000;

export function pickCertificates({ by = '', month = '', lang = '', query = '' } = {}) {
  return CERTIFICATES.filter((c) => (!by || c.by === by) && (!month || c.month === month) && (!lang || c.langs.includes(lang))
    && found([c.name, c.title, SCHOOL_NAMES[c.by], ...c.langs.map((l) => tech(l)?.name ?? l)].join(' '), query));
}
const load = (n, hours) => `${plural(n, 'certificado', 'certificados')}${hours ? `, ${hours} h` : ''}`;
const monthName = (id) => MONTHS[id] ?? id;

export function initCertificates({ audio, onClose, onFilter }) {
  const title = el('h2', { id: 'certTitulo', tabIndex: -1 }), meta = el('p');
  const img = el('img', { alt: '' });
  const full = el('a', { class: 'cert-modal__img', href: CERTIFICATES[0].image, target: '_blank', rel: 'noopener', 'aria-label': 'Abrir a imagem em tamanho real, em outra aba', hidden: true }, img, el('span', { class: 'show__hint', 'aria-hidden': 'true' }, icon('zoom')));
  const slow = el('p', {}, 'Carregando o certificado…');
  const waiting = el('div', { class: 'cert-modal__wait' }, icon('certificado'), slow, el('i', { 'aria-hidden': 'true' }));
  const fail = el('div', { class: 'cert-modal__fail', hidden: true }, icon('alerta'), el('p', {}, 'A imagem não carregou. Pode ser a conexão. Confira a internet e tente de novo.'), el('button', { class: 'btn btn--quiet btn--small', type: 'button', on: { click: () => fetchImage(true) } }, icon('tentar'), 'Tentar de novo'));
  const status = el('p', { class: 'cert-modal__note', role: 'status' });
  const link = el('a', { class: 'btn btn--main', href: LINKEDIN_LIST, target: '_blank', rel: 'noopener noreferrer' });
  const dialog = el('dialog', { class: 'cert-modal', id: 'certificado', 'aria-labelledby': 'certTitulo' },
    el('div', { class: 'cert-modal__top' }, el('span', { class: 'cert__icon', 'aria-hidden': 'true' }, icon('certificado')), el('div', {}, title, meta), el('button', { class: 'round', type: 'button', 'aria-label': 'Fechar certificado', on: { click: () => dialog.close() } }, icon('close'))),
    el('div', { class: 'cert-modal__view' }, waiting, full, fail),
    el('div', { class: 'cert-modal__foot' }, status, link));
  document.body.append(dialog);

  let one = null, timers = [];
  const box = modal(dialog, {
    onClose: () => {
      const last = one;
      one = null;
      timers.forEach(clearTimeout);
      img.removeAttribute('src');
      $(`[data-certificate="${last?.id}"]`)?.classList.remove('is-open');
      audio.play('fechar');
      if (last) onClose?.($(`[data-certificate="${last.id}"]`));
    },
  });
  const show = (state) => { dialog.dataset.state = state; waiting.hidden = state !== 'wait'; full.hidden = state !== 'ok'; fail.hidden = state !== 'fail'; };
  const gaveUp = () => { timers.forEach(clearTimeout); img.removeAttribute('src'); show('fail'); status.textContent = 'A imagem não carregou. O link do LinkedIn continua funcionando.'; };
  function fetchImage(again = false) {
    timers.forEach(clearTimeout);
    show('wait');
    slow.textContent = 'Carregando o certificado…';
    status.textContent = again ? 'Tentando carregar de novo.' : 'Carregando a imagem do certificado.';
    timers = [
      setTimeout(() => { slow.textContent = status.textContent = 'A conexão está lenta. Ainda estou carregando.'; }, 3500),
      setTimeout(gaveUp, PATIENCE),
    ];
    img.removeAttribute('src');
    full.href = one.image;
    img.src = one.image;
  }
  img.addEventListener('load', () => { if (!one) return; timers.forEach(clearTimeout); show('ok'); status.textContent = 'Clique na imagem para abrir em tamanho real.'; });
  img.addEventListener('error', () => { if (one && img.getAttribute('src')) gaveUp(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  function open(id, from = document.activeElement) {
    const next = certificate(id);
    if (!next || dialog.open) return false;
    one = next;
    $(`[data-certificate="${id}"]`)?.classList.add('is-open');
    title.textContent = one.name;
    meta.textContent = [SCHOOL_NAMES[one.by], one.hours ? `${one.hours} h` : 'carga horária não informada', monthName(one.month).toLowerCase()].join(', ');
    img.alt = `Certificado: ${one.title}`;
    // O link vale desde o início. Quando não existe endereço da credencial, o botão diz que leva à lista.
    link.href = one.linkedin ?? LINKEDIN_LIST;
    link.replaceChildren(icon('linkedin'), one.linkedin ? 'Ver a credencial no LinkedIn' : 'Ver a lista no LinkedIn');
    fetchImage();
    box.open(from);
    title.focus({ preventScroll: true });
    audio.play('abrir');
    return true;
  }
  for (const a of $$('[data-certificate]')) {
    a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); open(a.dataset.certificate, a); });
  }
  return { open, get isOpen() { return dialog.open; }, filter: initFilter({ audio, onFilter }) };
}

function initFilter({ audio, onFilter }) {
  const box = $('#certFiltro'), list = $('#certLista'), more = $('#certTodos');
  if (!box || !list) return null;
  const rows = new Map($$('[data-certificate]', list).map((a) => [a.dataset.certificate, a.closest('li')]));
  const groups = $$('.certs__group', list);
  const langs = [...new Set(CERTIFICATES.flatMap((c) => c.langs))].map(tech).filter(Boolean);
  const none = { by: '', month: '', lang: '', query: '' };
  let choice = { ...none }, all = false;
  const change = (part, sound = true) => { choice = { ...choice, ...part }; apply(); if (sound) audio.play('toque'); };
  const search = searchBox('Buscar certificado', 'Curso, instituição ou tecnologia', (query) => change({ query }, false));
  const select = (key, label, any, items) => {
    const input = el('select', { on: { change: () => change({ [key]: input.value }) } }, el('option', { value: '' }, any), items.map(([value, text]) => el('option', { value }, text)));
    return { key, input, node: el('label', { class: 'tools__order' }, label, input) };
  };
  const selects = [
    select('by', 'Instituição', 'Todas', Object.entries(SCHOOL_NAMES)),
    select('month', 'Mês', 'Todos', [...new Set(CERTIFICATES.map((c) => c.month))].map((m) => [m, monthName(m)])),
    select('lang', 'Tecnologia', 'Todas', langs.map((t) => [t.id, t.name])),
  ];
  list.dataset.ready = '';
  const late = [...rows.values()].filter((r) => r.hasAttribute('data-late')).length;
  more.addEventListener('click', () => {
    const was = more.getBoundingClientRect().top;
    all = !all;
    apply();
    if (!all) scrollBy({ top: more.getBoundingClientRect().top - was, behavior: 'instant' });   // a lista encolhe para cima: o botão continua debaixo do dedo
    audio.play(all ? 'abrir' : 'fechar');
  });
  const status = el('p', { class: 'tools__count', id: 'certStatus', role: 'status' });
  const reset = el('button', { class: 'btn btn--quiet btn--small', type: 'button', hidden: true, on: { click: () => clear() } }, 'Limpar filtros');
  const empty = el('div', { hidden: true, id: 'certVazio' });
  nothing(empty, { title: 'Nenhum certificado combina com isso', text: 'Cada curso é de uma instituição só. Tire um dos filtros ou busque por uma palavra.', onClear: () => clear() });
  list.after(empty);

  function apply() {
    const filtered = Object.values(choice).some((v) => v.trim());
    const shown = pickCertificates(choice), ids = new Set(shown.map((c) => c.id)), few = !filtered && !all;   // procurando, vale a lista inteira
    for (const [id, row] of rows) row.hidden = !ids.has(id) || (few && row.hasAttribute('data-late'));
    for (const g of groups) {
      const here = shown.filter((c) => c.month === g.dataset.month);
      g.hidden = !here.length || (few && g.hasAttribute('data-late'));
      $('.certs__month span', g).textContent = load(here.length, sumHours(here));
    }
    status.textContent = filtered ? load(shown.length, sumHours(shown)) : status.textContent && `Todos os ${rows.size} de volta.`;   // no começo, silêncio; ao limpar, quem ouve a página sabe
    reset.hidden = !filtered;
    more.hidden = filtered;
    more.setAttribute('aria-expanded', String(all));
    more.textContent = all ? `Mostrar só ${rows.size - late} certificados` : `Ver todos os ${rows.size}`;
    empty.hidden = shown.length > 0;
    onFilter?.({ ...choice, count: shown.length });
  }
  function clear() {
    choice = { ...none };
    search.set('');
    for (const s of selects) s.input.value = '';
    apply();
    audio.play('fechar');
    box.open = true;
    search.input.focus({ preventScroll: true });
  }
  box.append(el('div', { class: 'tools__top' }, search, selects.map((s) => s.node)));
  box.after(el('div', { class: 'tools__end' }, status, reset));                                   // com o filtro fechado, o que está ativo continua à vista
  box.hidden = false;
  apply();
  return { set(part) { for (const s of selects) if (part[s.key] !== undefined) s.input.value = part[s.key]; if (part.query !== undefined) search.set(part.query); change(part, false); }, clear };
}
