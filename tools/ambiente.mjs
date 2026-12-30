// Calcula uma vez a luz do estúdio do Arthx e grava pronta em arthx-wardrobe/web/ambiente.bin.
//   node tools/ambiente.mjs
// No aparelho de quem visita, essa conta travava a página por mais de um segundo em placa simples.
// Refaça quando mudar createStudioEnvironment(), em arthx-wardrobe/runtime/studio.js, ou a versão do Three.js.
// O teste "o 3D nasce com o ambiente de luz pronto" acusa se o arquivo ficar para trás. Precisa do Playwright, o mesmo dos testes.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { lab } from '../tests/e2e/apoio.mjs';

/** Lado de cada face. O Three.js usa 256; com 128 a imagem do Arthx não muda, e o arquivo cai para um terço. */
const SIZE = 128;

const site = await lab();
let levels;
try {
  const page = await site.open('index.html', { gl: true, viewport: { width: 800, height: 600 } });
  levels = await page.evaluate(async (size) => {
    const THREE = await import('three'), { createStudioEnvironment } = await import(new URL('arthx-wardrobe/runtime/studio.js', document.baseURI).href);
    THREE.PMREMGenerator.prototype._setSize = function setSize() { this._cubeSize = size; };   // o gerador não aceita menos de 256 por conta própria
    const renderer = new THREE.WebGLRenderer({ canvas: document.createElement('canvas') }), tex = createStudioEnvironment(renderer), gl = renderer.getContext();
    if (tex.mipmaps[0].width !== size) throw new Error('O gerador do Three.js mudou: confira _setSize em PMREMGenerator.');
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    return tex.mipmaps.map(({ width: n }, level) => Array.from({ length: 6 }, (_, face) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, renderer.properties.get(tex).__webglTexture, level);
      const px = new Float32Array(n * n * 4);
      gl.readPixels(0, 0, n, n, gl.RGBA, gl.FLOAT, px);
      return [...px].filter((_, i) => i % 4 < 3);
    }));
  }, SIZE);
} finally { await site.close(); }

const all = levels.flat(2), low = Math.log2(all.reduce((a, b) => Math.min(a, b))), span = Math.log2(all.reduce((a, b) => Math.max(a, b))) - low;
const head = Buffer.alloc(12);
head.writeUInt16LE(SIZE, 0); head.writeUInt16LE(levels.length, 2); head.writeFloatLE(low, 4); head.writeFloatLE(span, 8);
const parts = [head];
levels.forEach((faces, level) => {
  const n = SIZE >> level;
  for (let channel = 0; channel < 3; channel++) for (let face = 0; face < 6; face++) {
    // O Three.js espelha em x as texturas cúbicas que vêm de arquivo. Aqui vai o espelho: +X trocado com -X, e cada linha ao contrário.
    const from = faces[face < 2 ? 1 - face : face], v = new Uint8Array(n * n), out = Buffer.alloc(n * n);
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
      v[i] = Math.round((Math.log2(from[(y * n + n - 1 - x) * 3 + channel]) - low) / span * 255);
      out[i] = v[i] - ((x ? v[i - 1] : 0) + (y ? v[i - n] : 0) - (x && y ? v[i - n - 1] : 0)) & 255;   // em luz suave quase tudo vira zero, e o gzip encolhe
    }
    parts.push(out);
  }
});
const file = gzipSync(Buffer.concat(parts), { level: 9 });
await writeFile(fileURLToPath(new URL('../arthx-wardrobe/web/ambiente.bin', import.meta.url)), file);
console.log(`arthx-wardrobe/web/ambiente.bin: ${(file.length / 1000).toFixed(1)} KB, ${levels.length} níveis de ${SIZE} a ${SIZE >> levels.length - 1}`);
