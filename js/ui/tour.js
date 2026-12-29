// Visita guiada: o Arthx leva a pessoa pela página, no ritmo dela.
import { el } from '../core/dom.js';

const STOPS = [
  { id: 'human3d', text: 'O Human3D é o projeto principal: o corpo humano em 3D, para estudar girando e isolando cada parte.' },
  { id: 'churrasplan', text: 'O ChurrasPlan está no ar. Você diz quantas pessoas vêm, e ele fecha a conta do churrasco.' },
  { id: 'enemtri', text: 'O ENEM TRI também está no ar, com provas oficiais e nota estimada pela TRI.' },
  { id: 'talentix', text: 'O Talentix foi feito em equipe, como projeto integrador do curso técnico.' },
  { id: 'tecnologias', text: 'Escolha uma linguagem para ver onde o Arthur já usou cada uma.' },
  { id: 'contato', text: 'Gostou? É por aqui que você fala com o Arthur.' },
];

export class GuidedTour {
  constructor({ bus, nav, engine, audio, page }) {
    Object.assign(this, { bus, nav, engine, audio, page });
    this.text = el('p', { role: 'status' });
    this.next = el('button', { class: 'btn', type: 'button', on: { click: () => this.go(this.at + 1) } }, 'Próximo');
    this.bar = el('section', { class: 'tour', 'aria-label': 'Visita guiada', hidden: true }, this.text,
      el('div', { class: 'acts' }, el('button', { class: 'btn btn--quiet', type: 'button', on: { click: () => this.stop() } }, 'Parar'), this.next));
    document.body.append(this.bar);
    this.bar.addEventListener('keydown', e => { if (e.key === 'Escape') this.stop(); });
    this.at = -1;
    if (page === 'inicio' && new URLSearchParams(location.search).get('visita') === '1') { history.replaceState(null, '', location.pathname); this.pending = true; }
  }
  get isOn() { return !this.bar.hidden; }

  start() {
    if (this.page !== 'inicio') { location.assign('index.html?visita=1'); return; }
    this.bar.hidden = false;
    this.go(0);
  }
  go(i) {
    if (i >= STOPS.length) return this.stop();
    this.at = i;
    const s = STOPS[i];
    this.text.textContent = s.text;
    this.next.textContent = i === STOPS.length - 1 ? 'Concluir' : 'Próximo';
    this.engine.setContext(s.id, { priority: 'presentation' });
    this.nav.go(s.id);
    const off = this.bus.on('nav:end', () => { off(); if (this.isOn) this.next.focus({ preventScroll: true }); });
  }
  stop() {
    this.bar.hidden = true;
    this.at = -1;
    this.engine.clear('presentation');
    this.audio.play('fechar');
    this.bus.emit('tour:end');
  }
}
