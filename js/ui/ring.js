// Geometria do menu radial: discos com espaço igual em um círculo de verdade, e
// cada nome para fora do seu disco. O raio é o maior em que tudo cabe na tela.
const TAU = Math.PI * 2;
/** Distância do centro do disco ao centro do nome, na direção (c, s), para sobrar `out` entre os dois. */
const reach = (c, s, { w, h }, out) => {
  let near = 0, far = out + w + h;
  for (let i = 0; i < 24; i++) {
    const t = (near + far) / 2, free = Math.hypot(Math.max(0, Math.abs(c * t) - w / 2), Math.max(0, Math.abs(s * t) - h / 2));
    if (free < out) near = t; else far = t;
  }
  return far;
};
const hit = (a, b, air) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + air && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + air;

/** Menor círculo que ainda lê bem, e a folga mínima entre dois elementos. */
export const MIN = 178, AIR = 3;

/**
 * @param {{w:number,h:number}[]} labels tamanho de cada nome
 * @param {{width:number,height:number,pad:number,lead?:number,max?:number}} box `lead` diz quantas opções vêm antes do topo
 * @returns {{fits:boolean, radius:number, disc:number, core:number, step:number, points:{a:number,x:number,y:number,lx:number,ly:number}[]}}
 *   posições a partir do centro da tela; lx e ly são o centro do nome a partir do centro do disco
 */
export function ring(labels, { width, height, pad, lead = 0, max = 380 }) {
  const step = TAU / labels.length;
  for (let radius = Math.min(max, height / 2, width / 2); radius >= MIN; radius -= 2) {
    const disc = Math.round(Math.min(60, Math.max(44, radius * 0.165))), gap = Math.round(disc * 0.2) + 2;
    const points = labels.map((l, i) => {
      const a = -Math.PI / 2 + (i - lead) * step, c = Math.cos(a), s = Math.sin(a), t = reach(c, s, l, disc / 2 + gap);
      return { a, x: c * radius, y: s * radius, lx: c * t, ly: s * t };
    });
    const boxes = points.flatMap((p, i) => [{ i, x: p.x, y: p.y, w: disc, h: disc }, { i, x: p.x + p.lx, y: p.y + p.ly, w: labels[i].w, h: labels[i].h }]);
    if (boxes.some(b => Math.abs(b.x) + b.w / 2 > width / 2 - pad || Math.abs(b.y) + b.h / 2 > height / 2 - pad)) continue;
    if (boxes.some((b, i) => boxes.slice(i + 1).some(o => o.i !== b.i && hit(b, o, AIR)))) return { fits: false, points: [] };   // daqui para baixo só aperta mais
    return { fits: true, radius, disc, step, points, core: Math.min(290, (radius - disc / 2) * 0.72) };
  }
  return { fits: false, points: [] };
}

/** Caminho SVG de um arco, com os ângulos em radianos. */
export function arc(radius, from, to) {
  const at = a => `${(Math.cos(a) * radius).toFixed(1)} ${(Math.sin(a) * radius).toFixed(1)}`;
  return `M${at(from)}A${radius} ${radius} 0 ${to - from > Math.PI ? 1 : 0} 1 ${at(to)}`;
}
