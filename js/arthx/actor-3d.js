// Arthx em 3D: um modelo, um canvas, um laço de desenho. O laço para quando o
// personagem sai da tela, e a resolução acompanha o que o aparelho aguenta: baixa e volta a subir.
import * as THREE from 'three';
import { ArthxWardrobe } from '../../arthx-wardrobe/runtime/arthx-wardrobe.js';
import { addStudioLights, createStudioEnvironment, loadStudioEnvironment } from '../../arthx-wardrobe/runtime/studio.js';

const QUALITY = [2, 1.5, 1.15];
/** Segundos de quadros rápidos antes de tentar subir um degrau. Cada tentativa que não dá certo dobra a espera. */
const RECOVER = 10;

export class Actor3D {
  static async create({ stage, motion }) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    try {
      const baseUrl = 'arthx-wardrobe/';
      const [arthx, light] = await Promise.all([ArthxWardrobe.load({ baseUrl, reducedMotion: motion.calm }), loadStudioEnvironment({ baseUrl }).catch(() => null)]);
      const actor = new Actor3D({ stage, motion, canvas, renderer, arthx, light });
      await new Promise(r => setTimeout(r));                      // devolve a vez à página antes da parte pesada
      await actor.#warm(actor.scene);
      return actor;
    } catch (e) { renderer.dispose(); throw e; }
  }

  /** `light` é o ambiente pronto. Sem ele, a placa calcula o seu. */
  constructor({ stage, motion, canvas, renderer, arthx, light }) {
    Object.assign(this, { stage, motion, canvas, renderer, arthx });
    this.kind = '3d';
    renderer.toneMapping = THREE.NeutralToneMapping;
    const scene = this.scene = new THREE.Scene();
    scene.environment = light ?? createStudioEnvironment(renderer);
    scene.environmentIntensity = 0.8;
    addStudioLights(scene);
    scene.add(arthx.object);
    const camera = this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);
    camera.position.set(0, 0.6, 8.8);
    camera.lookAt(0, AIM, 0);
    camera.updateMatrixWorld();
    arthx.warm = (piece) => this.#warm(piece);
    this.held = false;
    this.free = [0, 0];
    this.tilt = { now: 0, to: 0, v: 0 };
    this.level = 0;
    this.slow = 0;
    this.fast = 0;
    this.patience = RECOVER;
    this.size = 0;
    this.running = false;
    this.frame = this.frame.bind(this);
    this.setCalm(motion.calm);
    motion.bus.on('motion:change', calm => this.setCalm(calm));
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.run(false); this.onlost?.(); });
  }

  /** Monta os programas de vídeo de um objeto antes de ele aparecer. Nunca falha, e nunca segura a roupa por muito tempo. */
  async #warm(object) {
    const { renderer, camera, scene } = this;
    try {
      if (renderer.extensions.has('KHR_parallel_shader_compile')) await Promise.race([renderer.compileAsync(object, camera, scene), new Promise((r) => { setTimeout(r, 4000); })]);
      else renderer.compile(object, camera, scene);                 // sem montagem em paralelo, melhor travar um pouco agora do que ao vestir
    } catch { /* o desenho monta o que faltar */ }
  }

  /** Os figurinos também obedecem ao ajuste, mesmo depois de carregados. */
  setCalm(on) {
    this.arthx.reducedMotion = on;
    if (this.arthx.actions.idle) this.arthx.actions.idle.timeScale = on ? 0.35 : 1;
  }

  // ------------------------------------------------------------ figurino
  #items(outfit) { return this.arthx.catalog.outfits[outfit]?.items ?? []; }
  async setOutfit(outfit, { instant = false, expression } = {}) {
    if (outfit) await this.arthx.wearOutfit(outfit, { instant, expression }); else this.arthx.undress({ instant, expression });
  }
  /** Baixa as peças e monta os programas de vídeo delas, sem vestir. Vestir depois é só desenhar. */
  prepare(outfit) { return this.arthx.preload(this.#items(outfit)); }
  has(outfit) { return !outfit || this.#items(outfit).every((id) => this.arthx.has(id)); }
  /** Clipe com que o figurino se apresenta, segundo o catálogo. */
  reaction(outfit) { return this.arthx.catalog.outfits[outfit]?.reaction ?? null; }
  canWear(id) { return !this.arthx.conflictsWith(id).length; }
  wear(id) { return this.arthx.wear(id); }
  remove(id) { this.arthx.remove(id); }

  // ----------------------------------------------------------- expressão
  setExpression(name) { this.arthx.setExpression(name); }
  gesture(name) { if (!this.motion.calm) this.arthx.play(name); }
  kick(v) { this.arthx.kick(v); }
  lean(a) { this.tilt.to = this.motion.calm ? 0 : a; }
  /** Meia-volta no ar: 0 é de frente, 0.5 de costas e 1 de frente de novo. */
  turn(k) { this.arthx.object.rotation.y = k * Math.PI * 2; }
  /** look é o ponteiro; hold é um alvo que manda nele até release(), quando o olho volta ao ponteiro. */
  look(x, y) { this.free = [x, y]; if (!this.held) this.arthx.lookAt(x, y); }
  hold(x, y) { this.held = true; this.arthx.lookAt(x, y); }
  release() { this.held = false; this.arthx.lookAt(...this.free); }

  // --------------------------------------------------------------- laço
  resize(px) {
    if (!px) return;
    this.size = px;
    const ratio = Math.min(devicePixelRatio || 1, QUALITY[this.level]);
    const side = Math.round(px * ratio);
    if (side === this.side) return;
    this.side = side;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(side, side, false);
    this.draw(0);                                                 // mudar o tamanho apaga o canvas: desenha já, sem esperar o próximo quadro
  }

  run(on) {
    if (on === this.running) return;
    this.running = on;
    if (on) { this.last = performance.now(); requestAnimationFrame(this.frame); }
  }

  frame(now) {
    if (!this.running) return;
    requestAnimationFrame(this.frame);
    const ms = now - this.last;
    if (this.motion.calm && ms < 45) return;                      // calmo: cerca de 20 quadros por segundo bastam
    this.last = now;
    this.#watch(ms);
    this.draw(Math.min(ms / 1000, 0.1));
  }

  /** Muitos quadros lentos seguidos: baixa um degrau de resolução. Um bom tempo de quadros rápidos: sobe de volta. */
  #watch(ms) {
    if (this.motion.calm || document.hidden || ms > 400) return;
    this.slow = Math.max(0, this.slow + (ms > 26 ? 1 : -0.6));
    this.fast = ms > 22 ? 0 : this.fast + ms / 1000;
    if (this.slow > 45 && this.level < QUALITY.length - 1) {
      if (this.climbed) this.patience = Math.min(160, this.patience * 2);   // subiu e não aguentou: espera mais da próxima vez
      this.#step(1);
    } else if (this.level > 0 && this.fast > this.patience) { this.climbed = true; this.#step(-1); }
  }
  #step(n) { this.level += n; this.slow = this.fast = 0; this.side = 0; this.resize(this.size); }

  draw(dt) {
    const t = this.tilt;
    t.v += (90 * (t.to - t.now) - 17 * t.v) * dt;                 // quase sem balanço: inclina e assenta
    t.now += t.v * dt;
    this.arthx.object.rotation.z = t.now;
    this.arthx.update(dt);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() { this.run(false); this.arthx.dispose(); this.renderer.dispose(); this.canvas.remove(); }
}

// Mesmo enquadramento das imagens de reserva, para a troca de uma pela outra não pular.
const FOV = 26.3, AIM = 0.192;
