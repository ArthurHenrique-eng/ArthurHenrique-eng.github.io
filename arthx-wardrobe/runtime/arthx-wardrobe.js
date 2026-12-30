// Arthx · guarda-roupa em Three.js
//
//   import { ArthxWardrobe } from './runtime/arthx-wardrobe.js';
//   const arthx = await ArthxWardrobe.load({ baseUrl: './arthx-wardrobe/' });
//   scene.add(arthx.object);
//   arthx.wearOutfit('scientist');
//   // a cada quadro: arthx.update(delta);
//
// As peças ficam presas nas âncoras do personagem, então herdam rotação,
// inclinação, flutuação e elasticidade sem nenhum cálculo extra.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const { clamp, lerp, damp } = THREE.MathUtils;
const ease = {
  out: t => 1 - (1 - t) ** 3,
  in: t => t * t,
  inOut: t => t * t * (3 - 2 * t),
  back: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2,
};

// Ordem de entrada: primeiro o que fica por baixo.
const LAYER = { body: 0, neck: 1, chest: 1, back: 1, ears: 2, head: 2, eyefx: 2, lip: 3, eyes: 3, side_l: 4, side_r: 4, orbit: 5 };

// Quanto de cada olho [E, D] fica aberto em cada expressão, e o deslocamento
// vertical do centro. Serve para os símbolos digitais acompanharem a pálpebra.
const EYE_OPEN = {
  piscar: [0, 0], feliz: [0, 0], concentrado: [.68, .68], curioso: [1.08, .86], serio: [.66, .66], animado: [1.08, 1.08],
  relaxado: [.6, .6], engracado: [1.1, 0], sonolento: [.34, .34], surpreso: [1.12, 1.12], piscadela: [0, 1.02],
};
const EYE_SHIFT = { concentrado: -.033, serio: -.063, relaxado: -.083, sonolento: -.135, curioso: .012, animado: .012, surpreso: .016 };

// ------------------------------------------------------------ transições
// Cada função recebe o progresso t (0 = fora, 1 = vestido) e o sentido.
const ENTER = {
  glasses: { time: .55, run(it, t) {
    const k = ease.out(t);
    it.holder.position.set(0, .16 * (1 - k), .62 * (1 - k));
    it.holder.rotation.x = -.35 * (1 - k);
    it.fade = clamp(t * 1.9, 0, 1);
  } },
  hat: { time: .8, run(it, t, dir, w) {
    const hit = .56;
    if (dir < 0) {
      const k = ease.in(1 - t);
      it.holder.position.y = 1.1 * k; it.holder.rotation.z = .5 * k; it.fade = clamp(t * 1.6, 0, 1);
      return;
    }
    const drop = clamp(t / hit, 0, 1), b = clamp((t - hit) / (1 - hit), 0, 1);
    it.holder.position.y = 1.7 * (1 - drop * drop) + .085 * Math.sin(Math.PI * clamp(b * 1.5, 0, 1)) * (1 - b * .4);
    it.holder.rotation.z = .16 * (1 - drop) + .05 * Math.sin(b * 9) * (1 - b);
    it.fade = clamp(t * 4, 0, 1);
    if (t >= hit && !it.hit) { it.hit = true; w.kick(-.11); }
  } },
  garment: { time: 1.0, run(it, t) {
    it.cut = lerp(it.box.min.y - .03, it.box.max.y + .05, ease.inOut(t));
    it.holder.scale.setScalar(1 + .05 * (1 - ease.out(t)));
    it.edge = 1 - clamp((t - .85) / .15, 0, 1);
  } },
  neck: { time: .6, run(it, t) {
    const k = ease.out(t);
    it.holder.position.set(0, .05 * (1 - k), .30 * (1 - k));
    it.holder.scale.setScalar(1 + .10 * (1 - k));
    it.fade = clamp(t * 1.8, 0, 1);
  } },
  mustache: { time: .75, run(it, t) {
    const k = clamp(t / .55, 0, 1), w = clamp((t - .35) / .65, 0, 1);
    it.holder.scale.set(Math.max(ease.back(k), .001), Math.max(ease.out(k), .001), Math.max(ease.out(k), .001));
    it.holder.rotation.z = .20 * Math.sin(w * Math.PI * 4) * (1 - w);
    it.holder.position.z = .05 * (1 - ease.out(k));
  } },
  headset: { time: .8, run(it, t, dir, w) {
    const k = ease.out(clamp(t / .8, 0, 1));
    it.holder.position.y = .55 * (1 - k);
    it.fade = clamp(t * 2.2, 0, 1);
    const s = clamp((t - .15) / .65, 0, 1), c = 1 - ease.inOut(s);
    for (const p of it.parts) if (p.enter) p.offset.copy(p.enter).multiplyScalar(c);
    if (dir > 0 && t >= .8 && !it.hit) { it.hit = true; w.kick(.07); }
  } },
  back: { time: .65, run(it, t, dir, w) {
    const k = ease.out(clamp(t / .8, 0, 1));
    it.holder.scale.setScalar(1 + .16 * (1 - k));
    it.holder.position.set(0, .10 * (1 - k), -.10 * (1 - k));
    it.fade = clamp(t * 1.8, 0, 1);
    if (dir > 0 && t >= .8 && !it.hit) { it.hit = true; w.kick(-.04); }
  } },
  eyes: { time: .4, run(it, t) {
    it.power = t < .35 ? (Math.sin(t * 60) > 0 ? .8 : .15) : 1;       // liga como uma telinha
    it.fade = clamp(t * 2.5, 0, 1) * it.power;
  } },
  float: { time: .6, run(it, t) {
    const k = ease.back(t);
    it.holder.scale.setScalar(Math.max(k, .001));
    it.holder.position.y = -.45 * (1 - ease.out(t));
    it.holder.rotation.y = 1.6 * (1 - ease.out(t)) * (it.anchorX > 0 ? 1 : -1);
    it.fade = clamp(t * 2, 0, 1);
  } },
  orbit: { time: .9, run(it, t) {
    const k = ease.out(t);
    it.holder.scale.setScalar(lerp(1.35, 1, k));
    it.holder.rotation.y = -1.4 * (1 - k);
    it.fade = clamp(t * 1.6, 0, 1);
  } },
};

// Um só trecho de shader cuida do esmaecer (pontilhado, sem problema de ordem
// de transparência) e da roupa que aparece de baixo para cima.
function patch(material, u) {
  const m = material.clone();
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uAxInv; varying float vAxY;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvAxY = ( uAxInv * modelMatrix * vec4( transformed, 1. ) ).y;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uAxFade, uAxCut, uAxEdge; varying float vAxY;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if ( uAxFade < .999 && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) >= uAxFade ) discard;
        if ( vAxY > uAxCut ) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3( .55, .85, 1. ) * uAxEdge * smoothstep( .07, 0., uAxCut - vAxY );`);
  };
  m.customProgramCacheKey = () => 'arthx-wardrobe';
  return m;
}

export class ArthxWardrobe extends EventTarget {
  /**
   * @param {object} o
   * @param {string} o.baseUrl   pasta arthx-wardrobe/ (com barra no fim)
   * @param {boolean} [o.compressed]  usa os modelos leves de web/ (padrão); false usa os originais
   * @param {GLTFLoader} [o.loader]  carregador próprio
   * @param {boolean} [o.reducedMotion]  padrão: preferência do sistema
   * @param {number} [o.keep]  quantas peças ficam guardadas na memória; as paradas há mais tempo saem primeiro
   */
  static async load({ baseUrl = './', compressed = true, loader = new GLTFLoader(), reducedMotion, keep } = {}) {
    const url = p => new URL(p, new URL(baseUrl, document.baseURI)).href;
    const res = await fetch(url('configuration/wardrobe-catalog.json'));
    if (!res.ok) throw new Error(`Catálogo não encontrado (${res.status})`);
    const catalog = await res.json();
    if (compressed && !loader.meshoptDecoder) {
      try {
        const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');
        if (!MeshoptDecoder.supported) throw new Error('sem WebAssembly');
        await MeshoptDecoder.ready;
        loader.setMeshoptDecoder(MeshoptDecoder);
      } catch (e) { compressed = false; console.warn('Arthx: modelos leves indisponíveis, usando os originais.', e); }
    }
    const model = info => url((compressed && info.web) || info.file);
    const gltf = await loader.loadAsync(model(catalog.character));
    return new ArthxWardrobe({ catalog, gltf, loader, model, reducedMotion, keep });
  }

  constructor({ catalog, gltf, loader, model, reducedMotion, keep = 24 }) {
    super();
    this.catalog = catalog; this.loader = loader; this.model = model; this.keep = keep;
    this.reducedMotion = reducedMotion ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.object = gltf.scene; this.object.name = 'ArthxScene';
    this.nodes = {}; this.object.traverse(o => { if (o.name) this.nodes[o.name] ??= o; });
    this.rig = { motion: this.nodes.Rig_Motion, look: this.nodes.Rig_Look, squash: this.nodes.Rig_Squash };
    this.clipScale = this.rig.squash.scale.clone();               // escala que veio da animação, sem a mola

    this.mixer = new THREE.AnimationMixer(this.object);
    this.actions = {};
    for (const c of gltf.animations) this.actions[c.name] = this.mixer.clipAction(c);
    for (const [n, a] of Object.entries(this.actions)) if (n !== 'idle') { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
    this.mixer.addEventListener('finished', e => {
      this.actions.idle?.reset().play().crossFadeFrom(e.action, .25, false);
      this.dispatchEvent(new CustomEvent('clipend', { detail: e.action.getClip().name }));
    });
    this.actions.idle?.setEffectiveWeight(REST).play();
    if (this.reducedMotion && this.actions.idle) this.actions.idle.timeScale = .35;

    this.faces = []; this.glints = [];
    this.object.traverse(o => {
      if (o.morphTargetInfluences) this.faces.push(o);
      if (o.isMesh && o.material.name === 'AX_glint') this.glints.push(o);
    });
    this.expressions = Object.keys(this.faces[0].morphTargetDictionary);
    this.weights = Object.fromEntries(this.expressions.map(n => [n, 0]));
    this.expression = 'neutro';
    this.blink = { t: 0, next: 2.5, value: 0 };
    this.look = { x: 0, y: 0, cx: 0, cy: 0 };
    this.spring = { x: 0, v: 0 };
    this.items = new Map(); this.leaving = new Set(); this.cache = new Map();
    this.outfit = null; this.time = 0; this._job = 0; this._react = null; this._want = [];
    /** Chamada com cada peça nova. A peça só conta como pronta quando ela resolve: é a hora de montar os programas de vídeo. */
    this.warm = null;
  }

  // ---------------------------------------------------------- expressão
  setExpression(name = 'neutro') {
    if (name !== 'neutro' && !(name in this.weights)) throw new Error(`Expressão desconhecida: ${name}`);
    this.expression = name;
  }

  wink() { const back = this.expression; this.setExpression('piscadela'); setTimeout(() => { if (this.expression === 'piscadela') this.setExpression(back); }, 650); }

  /** Toca um clipe do corpo: hop, nod, shake ou celebrate. */
  play(name) {
    const a = this.actions[name];
    if (!a) throw new Error(`Animação desconhecida: ${name}`);
    for (const [n, b] of Object.entries(this.actions)) if (b !== a && n !== 'idle' && b.isRunning()) b.fadeOut(.12);
    this.actions.idle?.fadeOut(.15);
    a.reset().setEffectiveWeight(1).fadeIn(.1).play();
  }

  /** Olha para um ponto da tela: x e y entre -1 e 1. */
  lookAt(x, y) { this.look.x = clamp(x, -1, 1); this.look.y = clamp(y, -1, 1); }

  /** Impulso de elasticidade: negativo achata, positivo estica. */
  kick(v) { if (!this.reducedMotion) this.spring.v += v * 22; }

  // -------------------------------------------------------------- peças
  /** Peças vestidas que impedem `id` de entrar, segundo o catálogo. */
  conflictsWith(id) {
    const a = this.catalog.accessories, me = a[id];
    if (!me) throw new Error(`Peça desconhecida: ${id}`);
    return [...this.items.keys()].filter(o => o !== id && ArthxWardrobe.conflict(this.catalog, id, o));
  }

  static conflict(catalog, a, b) {
    const A = catalog.accessories[a], B = catalog.accessories[b];
    return A.slot === B.slot || A.conflicts.includes(b) || B.conflicts.includes(a)
      || catalog.rules.slotConflicts.some(({ slots: [x, y] }) => (A.slot === x && B.slot === y) || (A.slot === y && B.slot === x));
  }

  async preload(ids) { await Promise.all(ids.map(i => this._fetch(i))); }

  _fetch(id) {
    if (!this.catalog.accessories[id]) return Promise.reject(new Error(`Peça desconhecida: ${id}`));
    let p = this.cache.get(id);
    if (p) this.cache.delete(id);                                  // volta para o fim da fila: foi a última usada
    else {
      p = this.loader.loadAsync(this.model(this.catalog.accessories[id])).then(async g => {
        const item = this._prepare(id, g.scene);
        await this.warm?.(item.holder);
        p.item = item; this._trim();
        return item;
      });
      p.catch(() => this.cache.delete(id));
    }
    this.cache.set(id, p);
    return p;
  }

  /** Verdadeiro quando a peça já está na memória e aquecida, pronta para vestir na hora. */
  has(id) { return Boolean(this.cache.get(id)?.item); }

  /** Solta as peças paradas há mais tempo quando passam do limite. Nunca mexe no que está vestido, saindo ou sendo esperado. */
  _trim() {
    for (const [id, p] of this.cache) {
      if (this.cache.size <= this.keep) return;
      if (!p.item || this.items.has(id) || this.leaving.has(p.item) || this._want.includes(id)) continue;
      this.cache.delete(id);
      free(p.item.holder);
    }
  }

  _prepare(id, scene) {
    const info = this.catalog.accessories[id];
    const u = { uAxFade: { value: 0 }, uAxCut: { value: 1e3 }, uAxEdge: { value: 0 }, uAxInv: { value: new THREE.Matrix4() } };
    const holder = new THREE.Group(); holder.name = `Vestido_${id}`;
    holder.add(...scene.children);
    const mats = new Map(), parts = [];
    holder.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder);
    holder.traverse(o => {
      if (o.isMesh) {
        if (!mats.has(o.material)) mats.set(o.material, patch(o.material, u));
        o.material = mats.get(o.material);
        o.frustumCulled = false;
        o.castShadow = !o.material.transparent;
      }
      const { motion, enter } = o.userData;
      if (motion || enter) parts.push({
        node: o, motion, enter: enter ? new THREE.Vector3(...enter) : null, offset: new THREE.Vector3(),
        pos: o.position.clone(), quat: o.quaternion.clone(), rx: 0, rz: 0, vx: 0, vz: 0,
      });
    });
    const anchor = this.nodes[info.anchor];
    return { id, info, holder, parts, box, u, mats: [...mats.values()], anchor, anchorX: anchor.position.x,
      t: 0, dir: 0, delay: 0, fade: 1, cut: 1e3, edge: 0, power: 1, hit: false };
  }

  /** Veste uma peça. Peças em conflito saem antes, com a própria animação. */
  async wear(id, { delay = 0, instant = false } = {}) {
    const it = await this._fetch(id);
    for (const o of this.conflictsWith(id)) this.remove(o);
    if (this.items.has(id)) return it;
    this.leaving.delete(it);
    this.items.set(id, it);
    it.anchor.add(it.holder);
    Object.assign(it, { dir: 1, delay, hit: false });
    if (instant) { it.t = 1; it.delay = 0; }
    this._pose(it);
    this.dispatchEvent(new CustomEvent('change', { detail: { id, worn: true } }));
    return it;
  }

  remove(id, { instant = false } = {}) {
    const it = this.items.get(id);
    if (!it) return;
    this.items.delete(id);
    it.dir = -1; it.delay = 0;
    if (instant) { it.t = 0; it.holder.removeFromParent(); it.dir = 0; } else this.leaving.add(it);
    this.dispatchEvent(new CustomEvent('change', { detail: { id, worn: false } }));
  }

  toggle(id) { return this.items.has(id) ? this.remove(id) : this.wear(id); }
  wearing() { return [...this.items.keys()]; }

  /** Troca o figurino inteiro. Peças em comum ficam onde estão. */
  async wearOutfit(name, { without = [], instant = false, react = true, expression } = {}) {
    const o = this.catalog.outfits[name];
    if (!o) throw new Error(`Figurino desconhecido: ${name}`);
    const job = ++this._job, want = this._want = o.items.filter(i => !without.includes(i));
    await this.preload(want);
    if (job !== this._job) return false;                          // outro pedido chegou depois
    for (const i of this.wearing()) if (!want.includes(i)) this.remove(i, { instant });
    const wait = this.leaving.size && !instant ? .28 : 0;
    const order = want.filter(i => !this.items.has(i)).sort((a, b) => LAYER[this.catalog.accessories[a].slot] - LAYER[this.catalog.accessories[b].slot]);
    this.outfit = name;
    this.setExpression(expression ?? o.expression);                // quem usa o pacote pode mandar no rosto
    await Promise.all(order.map((id, k) => this.wear(id, { delay: wait + k * .14, instant })));
    this._react = react && !instant && !this.reducedMotion ? o.reaction ?? null : null;   // toca quando tudo assentar
    this.dispatchEvent(new CustomEvent('outfit', { detail: name }));
    return true;
  }

  /** Tira tudo e volta ao Arthx original. */
  undress(o) { this._job++; this._want = []; this._react = null; for (const i of this.wearing()) this.remove(i, o); this.outfit = null; this.setExpression(o?.expression ?? 'neutro'); this.dispatchEvent(new CustomEvent('outfit', { detail: null })); }

  /** Figurino de um contexto do site: programacao, human3d, contato... */
  wearContext(key, o) {
    const c = this.catalog.contexts[key];
    if (!c) throw new Error(`Contexto desconhecido: ${key}`);
    return this.wearOutfit(c.outfit, o);
  }

  // --------------------------------------------------------------- quadro
  update(dt) {
    dt = Math.min(dt, .1); this.time += dt;
    const { look, squash } = this.rig;
    // O mixer só escreve no osso quando o valor muda. Zerar o osso antes, como era feito,
    // fazia o corpo piscar entre a pose de repouso e a pose neutra: era o tremor.
    squash.scale.copy(this.clipScale);
    this.mixer.update(dt);
    this.clipScale.copy(squash.scale);

    const L = this.look;
    L.cx = damp(L.cx, L.x, 6, dt); L.cy = damp(L.cy, L.y, 6, dt);
    look.rotation.set(-L.cy * .26, L.cx * .42, 0);

    const s = this.spring;                                        // elasticidade
    for (let n = Math.ceil(dt * 120), h = dt / n; n > 0; n--) { s.v += (-190 * s.x - 13 * s.v) * h; s.x += s.v * h; }   // passos curtos: estável mesmo com poucos quadros por segundo
    if (Math.abs(s.x) > 1e-4) { const h = 1 + clamp(s.x, -.2, .2), w = 1 / Math.sqrt(h); squash.scale.multiply(new THREE.Vector3(w, h, w)); }

    this._face(dt);
    for (const it of this.items.values()) this._step(it, dt);
    for (const it of this.leaving) this._step(it, dt);
    if (this._react && !this.leaving.size && [...this.items.values()].every(i => !i.dir)) { const c = this._react; this._react = null; this.play(c); }
    this.object.updateMatrixWorld(true);
    for (const it of [...this.items.values(), ...this.leaving]) {
      this._parts(it, dt);
      if (it.dir) it.u.uAxInv.value.copy(it.anchor.matrixWorld).invert();
    }
  }

  _face(dt) {
    const b = this.blink;
    b.t += dt;
    if (b.t > b.next) { b.t = 0; b.next = 2.2 + Math.random() * 3.4; }
    b.value = b.t < .17 ? Math.sin(Math.PI * b.t / .17) : 0;
    let sum = 0;
    for (const n of this.expressions) {
      this.weights[n] = damp(this.weights[n], n === this.expression ? 1 : 0, 13, dt);
      if (this.weights[n] < .001) this.weights[n] = 0;
      sum += this.weights[n];
    }
    let l = 1 - sum, r = 1 - sum, dy = 0;
    for (const n of this.expressions) { const w = this.weights[n]; l += w * EYE_OPEN[n][0]; r += w * EYE_OPEN[n][1]; dy += w * (EYE_SHIFT[n] ?? 0); }
    this.eyeOpen = [Math.max(l, 0) * (1 - b.value), Math.max(r, 0) * (1 - b.value)]; this.eyeShift = dy;
    for (const m of this.faces) {
      const mouth = m.name.startsWith('Mouth') || m.parent?.name === 'Mouth', d = m.morphTargetDictionary, k = mouth ? 0 : b.value;
      for (const n of this.expressions) m.morphTargetInfluences[d[n]] = this.weights[n] * (1 - k);
      m.morphTargetInfluences[d.piscar] += k;
    }
    let fx = false;
    for (const i of this.items.values()) if (i.info.slot === 'eyefx' && i.t > .2) fx = true;
    for (const g of this.glints) g.visible = !fx;
  }

  _step(it, dt) {
    if (!it.dir) return;
    if (it.delay > 0) { it.delay -= dt; it.holder.visible = it.t > 0; return; }
    const time = this.reducedMotion ? .25 : ENTER[it.info.enter].time;
    it.t = clamp(it.t + it.dir * dt / (it.dir > 0 ? time : time * .55), 0, 1);
    this._pose(it);
    if (it.dir > 0 && it.t === 1) it.dir = 0;
    if (it.dir < 0 && it.t === 0) { it.dir = 0; it.holder.removeFromParent(); this.leaving.delete(it); }
  }

  _pose(it) {
    const h = it.holder;
    h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.scale.set(1, 1, 1);
    it.fade = 1; it.cut = 1e3; it.edge = 0; it.power = 1;
    for (const p of it.parts) p.offset.set(0, 0, 0);
    if (it.t < 1) {
      if (this.reducedMotion) it.fade = it.t; else ENTER[it.info.enter].run(it, it.t, it.dir, this);
      if (it.dir < 0 && it.info.enter !== 'garment') it.fade = Math.min(it.fade, ease.out(it.t));
    }
    h.visible = it.t > 0;
    it.u.uAxFade.value = it.fade; it.u.uAxCut.value = it.cut; it.u.uAxEdge.value = it.edge;
  }

  // Partes móveis, descritas no próprio GLB em userData.motion.
  _parts(it, dt) {
    const calm = this.reducedMotion ? 0 : 1;
    for (const p of it.parts) {
      const m = p.motion, n = p.node;
      n.position.copy(p.pos).add(p.offset);
      if (!m) continue;
      const t = this.time * (m.speed ?? 1) + (m.phase ?? 0);
      if (m.type === 'bob') n.position.y += calm * m.amp * Math.sin(t);
      else if (m.type === 'spin') n.quaternion.copy(p.quat).multiply(Q.setFromAxisAngle(AXIS[m.axis ?? 'y'], calm ? (m.swing ? m.swing * Math.sin(t) : t) : m.phase ?? 0));
      else if (m.type === 'lean') n.quaternion.copy(p.quat).multiply(Q.setFromEuler(E.set(calm * m.amp * Math.sin(t * .8), 0, calm * m.amp * Math.sin(t))));
      else if (m.type === 'blink') n.visible = !calm || Math.sin(t) > -.2;
      else if (m.type === 'orbit') {                              // gira em volta do corpo e de si mesma
        Q.setFromAxisAngle(AXIS.y, calm * this.time * m.speed);
        n.position.applyQuaternion(Q);
        n.quaternion.copy(Q).multiply(p.quat).multiply(Q2.setFromAxisAngle(AXIS.y, calm * (this.time * m.self + m.phase)));
      } else if (m.type === 'eye') {
        const o = this.eyeOpen[m.side === 'L' ? 0 : 1];
        n.scale.y = Math.max(o, .02); n.visible = o > .12; n.position.y += this.eyeShift;
      } else if (m.type === 'sway') {
        // pêndulo: tende à gravidade no espaço do pai e reage à aceleração
        n.parent.getWorldQuaternion(Q).invert(); n.getWorldPosition(P);
        p.last ??= P.clone(); p.vel ??= new THREE.Vector3();
        const vel = P.clone().sub(p.last).divideScalar(Math.max(dt, 1e-3)), acc = vel.clone().sub(p.vel).divideScalar(Math.max(dt, 1e-3));
        p.last.copy(P); p.vel.copy(vel);
        acc.clampLength(0, 30);
        const g = new THREE.Vector3(0, -9.8, 0).addScaledVector(acc, -.35 * calm).applyQuaternion(Q).normalize(), max = m.max ?? .35;
        const step = Math.min(dt, .033);
        for (const [k, vk, target] of [['rx', 'vx', Math.asin(clamp(-g.z, -1, 1))], ['rz', 'vz', Math.asin(clamp(g.x, -1, 1))]]) {
          p[vk] += (130 * (clamp(target, -max, max) - p[k]) - 7 * p[vk]) * step;
          p[k] += p[vk] * step;
          if (Math.abs(p[k]) > max) { p[k] = Math.sign(p[k]) * max; p[vk] *= -.2; }
        }
        n.quaternion.copy(p.quat).multiply(Q.setFromEuler(E.set(p.rx, 0, p.rz)));
      }
    }
  }

  dispose() {
    this.mixer.stopAllAction();
    this.object.removeFromParent();
    free(this.object);
    for (const p of this.cache.values()) p.then(i => free(i.holder)).catch(() => {});
  }
}

/** Devolve à placa de vídeo o que um modelo ocupava. */
function free(root) {
  root.traverse(o => {
    o.geometry?.dispose();
    for (const m of [].concat(o.material ?? [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); }
  });
}

/** Parte da animação de repouso que aparece: só uma respiração, sem balançar o corpo. */
const REST = .5;
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Euler();
const AXIS = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
