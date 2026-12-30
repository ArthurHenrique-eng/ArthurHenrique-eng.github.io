// Demonstração do Talentix: marcar habilidades de um perfil inventado e ver a compatibilidade com três vagas
// inventadas. A conta é simples e fica à mostra: cada item obrigatório vale 2, cada desejável vale 1.
import { $$, el, icon } from '../core/dom.js';

export const SKILLS = [
  { id: 'python', name: 'Python' }, { id: 'sql', name: 'SQL' }, { id: 'js', name: 'JavaScript' }, { id: 'web', name: 'HTML e CSS' }, { id: 'git', name: 'Git' },
  { id: 'planilha', name: 'Planilhas' }, { id: 'fala', name: 'Comunicação' }, { id: 'ingles', name: 'Inglês técnico' },
];
/** Vagas que não existem. O nome da empresa já diz isso. */
export const JOBS = [
  { id: 'web', name: 'Estágio em desenvolvimento web', company: 'Agência fictícia', must: ['web', 'js', 'git'], nice: ['ingles', 'fala'] },
  { id: 'dados', name: 'Assistente de dados', company: 'Clínica fictícia', must: ['sql', 'planilha'], nice: ['python', 'ingles'] },
  { id: 'back', name: 'Júnior de back-end', company: 'Loja fictícia', must: ['python', 'sql', 'git'], nice: ['js', 'ingles'] },
];

/** Compatibilidade entre um perfil e uma vaga: porcentagem, o que combina e o que falta. */
export function match(skills, { must, nice }) {
  const all = [...must, ...nice], has = all.filter((s) => skills.includes(s));
  const points = must.filter((s) => has.includes(s)).length * 2 + nice.filter((s) => has.includes(s)).length;
  return { percent: Math.round((points / (must.length * 2 + nice.length)) * 100), has, gaps: all.filter((s) => !skills.includes(s)) };
}
export const ranking = (skills) => JOBS.map((job, i) => ({ ...job, i, ...match(skills, job) })).sort((a, b) => b.percent - a.percent || a.i - b.i);
const nameOf = (id) => SKILLS.find((s) => s.id === id)?.name ?? id;

export function mount(root, { audio, motion, animation, arthx }) {
  let skills = ['web', 'js', 'sql'], open = null;
  const sent = new Set();
  const picks = el('fieldset', { class: 'match__skills' }, el('legend', {}, 'Perfil fictício'), SKILLS.map((s) => el('label', { class: 'choice__one choice__one--many' },
    el('input', { type: 'checkbox', value: s.id, checked: skills.includes(s.id), on: { change: () => { skills = $$('input:checked', picks).map((i) => i.value); audio.play('toque'); draw(true); } } }), el('span', {}, icon('ok'), s.name))));
  const list = el('ul', { class: 'match__jobs' }), status = el('p', { class: 'sr', role: 'status' });
  const rows = new Map(JOBS.map((job) => {
    const percent = el('b'), fill = el('i'), chips = el('p', { class: 'match__chips' }), apply = el('button', { class: 'btn btn--small', type: 'button', on: { click: () => send(job) } }, 'Candidatar o perfil');
    const head = el('button', { class: 'match__head', type: 'button', 'aria-expanded': 'false', on: { click: () => { open = open === job.id ? null : job.id; audio.play('toque'); draw(true); } } }, el('span', {}, el('span', { class: 'match__job' }, job.name), el('small', {}, job.company)), percent);
    const body = el('div', { class: 'match__body', hidden: true }, chips, apply);
    return [job.id, { node: el('li', { 'data-job': job.id }, head, el('span', { class: 'match__bar', 'aria-hidden': 'true' }, fill), body), head, body, percent, fill, chips, apply }];
  }));

  function draw(moving) {
    const order = ranking(skills);
    const focused = document.activeElement, moved = order.some((job, i) => list.children[i] !== rows.get(job.id).node);
    const before = moving && !motion.calm ? new Map([...rows].map(([id, r]) => [id, r.node.getBoundingClientRect().top])) : null;
    for (const job of order) {
      const r = rows.get(job.id), on = open === job.id;
      if (moved) list.append(r.node);
      r.percent.textContent = `${job.percent}%`;
      r.fill.style.transform = `scaleX(${job.percent / 100})`;
      r.head.setAttribute('aria-expanded', String(on));
      r.body.hidden = !on;
      r.chips.replaceChildren(...[
        job.has.length ? el('span', { 'data-has': true }, icon('ok'), `Combina: ${job.has.map(nameOf).join(', ')}`) : null,
        job.gaps.length ? el('span', {}, icon('alvo'), `Falta: ${job.gaps.map((s) => `${nameOf(s)}${job.must.includes(s) ? ' (obrigatório)' : ''}`).join(', ')}`) : el('span', { 'data-has': true }, icon('ok'), 'Nada a evoluir para esta vaga'),
      ].filter(Boolean));
      r.apply.textContent = sent.has(job.id) ? 'Candidatura em análise (simulação)' : 'Candidatar o perfil';
      r.apply.disabled = sent.has(job.id);
    }
    if (moved && focused !== document.activeElement && root.contains(focused)) focused.focus({ preventScroll: true });   // reordenar não pode derrubar o foco
    if (before) for (const [id, r] of rows) { const y = before.get(id) - r.node.getBoundingClientRect().top; if (Math.abs(y) > 1) motion.gsap.fromTo(r.node, { y }, { y: 0, duration: 0.5, ease: 'assenta', clearProps: 'transform' }); }
    clearTimeout(draw.said);
    if (moving) draw.said = setTimeout(() => { status.textContent = order.map((j) => `${j.name}: ${j.percent}%`).join('. '); }, 500);
  }
  function send(job) {
    sent.add(job.id);
    const { percent } = match(skills, job);
    audio.play('feliz');
    animation.play(percent >= 70 ? 'comemorar' : 'inclinar');
    arthx.say(percent >= 70 ? 'Perfil forte. Eu chamaria para a entrevista.' : 'Vai com lacunas mesmo. O sistema mostra quais.', 3.6);
    status.textContent = `Candidatura simulada enviada para ${job.name}.`;
    draw(false);
    rows.get(job.id).head.focus({ preventScroll: true });
  }

  open = ranking(skills)[0].id;
  root.classList.add('match');
  root.append(picks, el('div', { class: 'match__side' }, el('h4', {}, 'Vagas fictícias'), list), el('p', { class: 'demo__note' }, 'Simulação ilustrativa: perfil, vagas e porcentagens são inventados. Obrigatório vale 2 pontos; desejável, 1.'), status);
  draw(false);
  return { get skills() { return [...skills]; } };
}
