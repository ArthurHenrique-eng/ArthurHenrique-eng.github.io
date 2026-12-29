// Estúdio de luz suave do Arthx: poucas caixas de luz grandes, para o vinil
// ficar acetinado e os olhos ganharem um reflexo limpo.
import * as THREE from 'three';

export function createStudioEnvironment(renderer) {
  const s = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(10, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 p; void main(){ float h = normalize(p).y;
        vec3 c = mix(vec3(.50,.48,.48), vec3(.66,.69,.74), smoothstep(-.5, .9, h)); gl_FragColor = vec4(c, 1.); }`,
    }));
  s.add(dome);
  const box = (w, h, pos, k, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  box(5.5, 4.0, [-4.5, 5.0, 4.5], 7.0);
  box(2.2, 6.0, [7.0, 1.5, 2.5], 2.6, '#e6eeff');
  box(7.0, 2.0, [0, 5.5, -6.0], 3.2, '#fff4e8');
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.035).texture;
  pm.dispose();
  s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  return tex;
}

export function addStudioLights(scene) {
  const g = new THREE.Group(); g.name = 'EstudioLuzes';
  const key = new THREE.DirectionalLight('#ffffff', 1.7); key.position.set(-2.4, 3.8, 4);
  const rim = new THREE.DirectionalLight('#dfe9ff', 1.1); rim.position.set(2.2, 2.4, -4);
  g.add(key, rim); scene.add(g);
  return { group: g, key, rim };
}

// Sombra de contato suave: um disco em degradê no chão. Mais leve e mais limpa
// do que um mapa de sombra, e não depende da placa de vídeo.
export function addContactShadow(scene, { y = -1.08, radius = 1.22, opacity = .36 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { k: { value: opacity } },
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 p; uniform float k; void main(){ float d = clamp(1. - length(p), 0., 1.); gl_FragColor = vec4(.09, .06, .07, k * d * d * (3. - 2. * d)); }',
  }));
  m.name = 'SombraContato'; m.rotation.x = -Math.PI / 2; m.position.y = y; m.scale.setScalar(radius); m.renderOrder = -1;
  scene.add(m); return m;
}
