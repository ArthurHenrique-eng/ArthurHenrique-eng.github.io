// Geometria do menu radial. No centro, o Arthx; em volta dele, as quatro opções principais; em órbita, as
// outras, separadas por área, com o nome para fora do disco. O raio é o maior em que tudo cabe com folga.
const TAU = Math.PI * 2;
/** Espaço a mais entre uma área e outra. */
const GAP = (10 * Math.PI) / 180;
/** Medidas do desenho no raio de referência. As telas maiores e menores usam as mesmas proporções. */
const REF = { radius: 296, core: 194, main: { w: 156, h: 58, x: 130, y: 133 } };
/** Menor raio que ainda lê bem, e a folga mínima entre dois elementos. */
const MIN = 236, AIR = 3;

/** Distância do centro do disco ao centro do nome, na direção (c, s), para sobrar `out` entre os dois. */
const reach = (c, s, { w, h }, out) => {
  let near = 0, far = out + w + h;
  for (let i = 0; i < 24; i++) {
    const t = (near + far) / 2, free = Math.hypot(Math.max(0, Math.abs(c * t) - w / 2), Math.max(0, Math.abs(s * t) - h / 2));
    if (free < out) near = t; else far = t;
  }
  return far;
};
const hit = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + AIR && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + AIR;

/**
 * @param {{w:number,h:number}[]} labels tamanho de cada nome da órbita, em ordem horária
 * @param {number[]} sizes quantas opções cada área tem, na mesma ordem. A primeira área fica centrada no topo
 * @param {{width:number,height:number}} box
 * @returns {{fits:boolean, radius:number, disc:number, core:number, step:number, main:{w:number,h:number}, mains:{x:number,y:number}[], arcs:{from:number,to:number}[], points:{a:number,x:number,y:number,lx:number,ly:number}[]}}
 *   posições a partir do centro da tela; lx e ly são o centro do nome a partir do centro do disco.
 *   `mains` vem na ordem: alto à esquerda, alto à direita, baixo à direita, baixo à esquerda
 */
export function orbit(labels, sizes, { width, height }) {
  const step = (TAU - sizes.length * GAP) / labels.length, pad = Math.min(40, Math.max(18, height * 0.034));
  const angles = [], arcs = [];
  let a = -Math.PI / 2 - ((sizes[0] - 1) / 2) * step;
  for (const n of sizes) {
    arcs.push({ from: a, to: a + (n - 1) * step });
    for (let i = 0; i < n; i++, a += step) angles.push(a);
    a += GAP;
  }
  for (let radius = Math.min(400, height / 2, width / 2); radius >= MIN; radius -= 2) {
    const k = radius / REF.radius, disc = Math.round(Math.min(62, Math.max(44, 52 * k))), out = disc / 2 + 9 + 3 * k;
    const points = labels.map((l, i) => {
      const c = Math.cos(angles[i]), s = Math.sin(angles[i]), t = reach(c, s, l, out);
      return { a: angles[i], x: c * radius, y: s * radius, lx: c * t, ly: s * t };
    });
    const boxes = points.flatMap((p, i) => [{ i, x: p.x, y: p.y, w: disc, h: disc }, { i, x: p.x + p.lx, y: p.y + p.ly, w: labels[i].w, h: labels[i].h }]);
    if (boxes.some((b) => Math.abs(b.x) + b.w / 2 > width / 2 - pad || Math.abs(b.y) + b.h / 2 > height / 2 - pad)) continue;
    if (boxes.some((b, i) => boxes.slice(i + 1).some((o) => o.i !== b.i && hit(b, o)))) break;   // daqui para baixo só aperta mais
    const m = REF.main, main = { w: Math.round(m.w * k), h: Math.round(m.h * k) };
    return { fits: true, radius, disc, step, points, arcs, core: Math.round(REF.core * k), k, main, mains: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ({ x: x * m.x * k, y: y * m.y * k })) };
  }
  return { fits: false, points: [], mains: [], arcs: [] };
}

/** Caminho SVG de um arco, com os ângulos em radianos. `back` desenha ao contrário, para texto que ficaria de cabeça para baixo. */
export function arc(radius, from, to, back = false) {
  const at = (angle) => `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`, big = to - from > Math.PI ? 1 : 0;
  return back ? `M${at(to)}A${radius} ${radius} 0 ${big} 0 ${at(from)}` : `M${at(from)}A${radius} ${radius} 0 ${big} 1 ${at(to)}`;
}
