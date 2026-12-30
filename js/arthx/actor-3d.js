// Arthx em 3D: um modelo, um canvas, um laço de desenho. O laço para quando o
// personagem sai da tela, e a resolução baixa se o aparelho não acompanhar.
import * as THREE from 'three';
import { ArthxWardrobe } from '../../arthx-wardrobe/runtime/arthx-wardrobe.js';
import { addStudioLights, createStudioEnvironment } from '../../arthx-wardrobe/runtime/studio.js';

const QUALITY = [2, 1.5, 1.15];

export class Actor3D {
  static async create({ stage, motion }) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    try {
      const arthx = await ArthxWardrobe.load({ baseUrl: 'arthx-wardrobe/', reducedMotion: motion.calm });
      const actor = new Actor3D({ stage, motion, canvas, renderer, arthx });
      await new Promise(r => setTimeout(r));                      // devolve a vez à página antes da parte pesada
      if (renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(actor.scene, actor.camera);   // materiais prontos sem travar a rolagem
      return actor;
    } catch (e) { renderer.dispose(); throw e; }
  }

  constructor({ stage, motion, canvas, renderer, arthx }) {
    Object.assign(this, { stage, motion, canvas, renderer, arthx });
    this.kind = '3d';
    renderer.toneMapping = THREE.NeutralToneMapping;
    const scene = this.scene = new THREE.Scene();
    scene.environment = createStudioEnvironment(renderer);
    scene.environmentIntensity = 0.8;
    addStudioLights(scene);
    scene.add(arthx.object);
    const camera = this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);
    camera.position.set(0, 0.6, 8.8);
    camera.lookAt(0, AIM, 0);
    camera.updateMatrixWorld();
    this.held = false;
    this.free = [0, 0];
    this.tilt = { now: 0, to: 0, v: 0 };
    this.level = 0;
    this.slow = 0;
    this.size = 0;
    this.running = false;
    this.frame = this.frame.bind(this);
    this.setCalm(motion.calm);
    motion.bus.on('motion:change', calm => this.setCalm(calm));
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.run(false); this.onlost?.(); });
  }

  /** Os figurinos também obedecem ao ajuste, mesmo depois de carregados. */
  setCalm(on) {
    this.arthx.reducedMotion = on;
    if (this.arthx.actions.idle) this.arthx.actions.idle.timeScale = on ? 0.35 : 1;
  }

  // ------------------------------------------------------------ figurino
  async setOutfit(outfit, { instant = false } = {}) {
    if (!outfit) { this.arthx.undress(instant ? { instant } : undefined); return; }
    await this.arthx.wearOutfit(outfit, { instant });
  }
  preload(outfit) {
    const o = this.arthx.catalog.outfits[outfit];
    if (o) this.arthx.preload(o.items).catch(() => {});
  }
  canWear(id) { return !this.arthx.conflictsWith(id).length; }
  wear(id) { return this.arthx.wear(id); }
  remove(id) { this.arthx.remove(id); }

  // ----------------------------------------------------------- expressão
  setExpression(name) { this.arthx.setExpression(name); }
  gesture(name) { if (!this.motion.calm) this.arthx.play(name); }
  kick(v) { this.arthx.kick(v); }
  lean(a) { this.tilt.to = this.motion.calm ? 0 : a; }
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
    if (!this.running) this.draw(0);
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

  /** Muitos quadros lentos seguidos: baixa um degrau de resolução. */
  #watch(ms) {
    if (this.motion.calm || document.hidden || ms > 400) return;
    this.slow = Math.max(0, this.slow + (ms > 26 ? 1 : -0.6));
    if (this.slow > 45 && this.level < QUALITY.length - 1) { this.level++; this.slow = 0; this.side = 0; this.resize(this.size); }
  }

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
