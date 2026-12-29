// Geometria do menu radial: distribui botões de larguras diferentes em volta do
// Arthx, formando um "O", sem encostar um no outro nem sair da tela.
const TAU = Math.PI * 2;
const sep = (a, b) => Math.max(Math.abs(a.x - b.x) - (a.w + b.w) / 2, Math.abs(a.y - b.y) - (a.h + b.h) / 2);

/** Do mais redondo ao mais largo: usa o primeiro em que os botões cabem com folga. */
const SHAPES = [{ wide: 1.08, k: 1 }, { wide: 1.2, k: 0.94 }, { wide: 1.3, k: 0.84 }, { wide: 1.42, k: 2 / 2.7 }];
const EASY = 9;

/**
 * @param {{w:number,h:number}[]} sizes
 * @param {{width:number,height:number,core:number,pad:{top:number,right:number,bottom:number,left:number}}} box
 * @returns {{points:{x:number,y:number}[], gap:number, core:number}} pontos a partir do centro da tela
 */
export function ring(sizes, box) {
  let last;
  for (const shape of SHAPES) { last = lay(sizes, box, shape); if (last.gap >= EASY) return last; }
  return last;
}

function lay(sizes, { width, height, core, pad }, { wide, k }) {
  const n = sizes.length, L = pad.left - width / 2, R = width / 2 - pad.right, T = pad.top - height / 2, B = height / 2 - pad.bottom;
  const hMax = Math.max(...sizes.map(s => s.h)), b = Math.min((B - T) / 2 - hMax / 2, 372), cy = (T + B) / 2;
  const a = Math.min((R - L) / 2 - 30, Math.max(b * wide, core * 0.5 + 120));
  const at = (t, s) => {
    const c = Math.cos(t), z = Math.sin(t);
    const x = Math.sign(c) * Math.abs(c) ** k * a, y = cy + Math.sign(z) * Math.abs(z) ** k * b;
    return { x: Math.min(R - s.w / 2, Math.max(L + s.w / 2, x)), y, w: s.w, h: s.h };
  };
  const t = sizes.map((_, i) => -Math.PI / 2 + (TAU * i) / n);
  let pts = t.map((v, i) => at(v, sizes[i]));
  const step = 0.5 / (a + b);
  for (let round = 0; round < 900; round++) {                     // aproxima as folgas entre vizinhos
    const gaps = pts.map((p, i) => sep(p, pts[(i + 1) % n])), cool = step * (1 - round / 1000);
    for (let i = 1; i < n; i++) t[i] += Math.max(-0.05, Math.min(0.05, (gaps[i] - gaps[i - 1]) * cool));
    pts = t.map((v, i) => at(v, sizes[i]));
  }
  let gap = Infinity;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) gap = Math.min(gap, sep(pts[i], pts[j]));
  // o miolo livre diz de que tamanho o Arthx pode ser
  const room = Math.min(...pts.map(p => Math.hypot(Math.max(0, Math.abs(p.x) - p.w / 2), Math.max(0, Math.abs(p.y) - p.h / 2))));
  return { points: pts.map(({ x, y }) => ({ x, y })), gap, core: Math.min(core, room * 2 - 36) };
}
