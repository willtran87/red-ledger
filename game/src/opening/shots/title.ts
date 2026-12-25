import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  Euler,
  Scene,
  ShaderMaterial,
  Vector3,
} from 'three';
import { drift, painted, place, sequence, type Shot, type Textures } from '../kit';
import { drawLetters, measureLetters } from '../lettering';
import { CUES, decay, HANDOFF_START, lerp, smooth, track } from '../timeline';

const ART_WIDTH = 320;
const ART_HEIGHT = 200;

/** The adjuster's outline in the title painting, so the camera can move past them. */
const ADJUSTER: readonly (readonly [number, number])[] = [
  [76, 73], [76, 64], [80, 59], [88, 57], [95, 60], [99, 66], [98, 77], [105, 86], [109, 95], [111, 108], [112, 122], [116, 134], [119, 145], [118, 157],
  [122, 162], [122, 176], [127, 186], [128, 200], [115, 200], [114, 186], [111, 178], [104, 180], [103, 201], [50, 201], [51, 178], [45, 170], [42, 158],
  [41, 140], [43, 122], [48, 106], [54, 93], [66, 84], [73, 80],
];

const PAINTING_FRAGMENT = /* glsl */`
  uniform sampler2D art;
  uniform sampler2D depthMap;
  uniform vec4 crop;
  uniform vec2 sway;
  uniform float time;
  uniform float glow;
  uniform float reveal;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float smoke(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 3.0) * 0.3 + noise(p * 4.3 + 7.0) * 0.2; }
  void main() {
    vec2 uv = crop.xy + vUv * crop.zw;
    // Search along the sway so near paint covers far paint instead of smearing.
    float nearest = 0.0;
    for (int i = 0; i <= 8; i++) {
      float layer = 1.0 - float(i) / 8.0;
      if (texture2D(depthMap, uv - sway * layer).r >= layer - 0.0625) { nearest = layer; break; }
    }
    vec2 at = uv - sway * nearest;
    vec3 paint = texture2D(art, at).rgb;
    float red = max(0.0, paint.r - max(paint.g, paint.b) * 1.35);
    float pit = smoothstep(0.34, 0.02, length((at - vec2(0.68, 0.14)) * vec2(1.0, 1.25)));
    float breath = 0.62 + 0.38 * sin(time * 1.55) * sin(time * 0.63 + 1.0) + 0.3 * noise(vec2(time * 2.2, at.x * 14.0));
    vec3 color = paint * (0.92 + reveal * 0.35);
    color += paint * red * pit * breath * glow * 11.0;
    color += vec3(0.5, 0.025, 0.02) * pit * pit * breath * glow * (0.12 + 0.5 * smoke(vec2(at.x * 9.0, at.y * 7.0 - time * 0.35)));
    float haze = smoke(vec2(at.x * 5.0 - time * 0.05, at.y * 6.0 + time * 0.03));
    color += vec3(0.05, 0.085, 0.1) * smoothstep(0.42, 0.85, haze) * (1.0 - nearest) * 0.4 * smoothstep(0.75, 0.1, at.x);
    gl_FragColor = vec4(color, 1.0);
  }`;

const STAMP_FRAGMENT = /* glsl */`
  uniform sampler2D letters;
  uniform float strike;
  uniform float wear;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.7, 289.3))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  void main() {
    vec4 ink = texture2D(letters, vUv);
    float grit = noise(vUv * vec2(150.0, 92.0)) * 0.6 + noise(vUv * vec2(46.0, 28.0)) * 0.4;
    float held = 1.0 - smoothstep(0.7, 0.82, grit) * wear;
    vec3 color = ink.rgb * (1.0 + strike * 2.4);
    gl_FragColor = vec4(color, ink.a * held);
  }`;

export function titleShot(textures: Textures): Shot {
  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 2.39, .01, 20);
  const half = Math.tan(25 * Math.PI / 180);

  const depthMap = painted(ART_WIDTH, ART_HEIGHT, (pen) => {
    // Walls stand nearer at both edges and fall away to nothing at the pit.
    const near = pen.createLinearGradient(0, 0, ART_WIDTH, 0);
    ([[0, 150], [.14, 105], [.33, 52], [.5, 22], [.72, 8], [.87, 60], [1, 130]] as const).forEach(([stop, value]) => near.addColorStop(stop, `rgb(${value},${value},${value})`));
    pen.fillStyle = near;
    pen.fillRect(0, 0, ART_WIDTH, ART_HEIGHT);
    const ground = pen.createLinearGradient(0, 160, 0, ART_HEIGHT);
    ground.addColorStop(0, 'rgba(120,120,120,0)');
    ground.addColorStop(1, 'rgba(150,150,150,.8)');
    pen.fillStyle = ground;
    pen.fillRect(0, 160, ART_WIDTH, 40);
    pen.fillStyle = '#ffffff';
    pen.beginPath();
    ADJUSTER.forEach(([x, y], index) => { if (index) pen.lineTo(x, y); else pen.moveTo(x, y); });
    pen.fill();
  });
  depthMap.colorSpace = '';
  const painting = place(scene, new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      art: { value: textures.title }, depthMap: { value: depthMap }, crop: { value: [0, 0, 1, 1] }, sway: { value: [0, 0] },
      time: { value: 0 }, glow: { value: 1 }, reveal: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: PAINTING_FRAGMENT,
  })), 0, 0, -3);
  painting.frustumCulled = false;
  painting.renderOrder = -10;

  const capital = 150;
  const wide = measureLetters('LEDGER') * capital / 100;
  const letterWidth = Math.ceil(wide + 44);
  const letterHeight = 420;
  const letters = painted(letterWidth, letterHeight, (pen) => {
    for (const [offset, color] of [[7, '#4d0a10'], [5, '#7a1018'], [0, '#fffaf0']] as const) {
      drawLetters(pen, 'RED', 14 + offset, 14 + offset, capital, color);
      drawLetters(pen, 'LEDGER', 14 + offset, 196 + offset, capital, color);
    }
    pen.fillStyle = '#d9232e';
    const rule = 14 + measureLetters('RED') * capital / 100 + 26;
    pen.fillRect(rule, 126, wide + 14 - rule, 13);
    pen.fillRect(rule, 148, wide + 14 - rule, 5);
    pen.fillRect(14, 380, wide, 13);
    pen.fillRect(14, 402, wide, 5);
  }, false);
  const stamp = place(scene, new Mesh(new PlaneGeometry(letterWidth / letterHeight, 1), new ShaderMaterial({
    transparent: true,
    depthTest: false,
    uniforms: { letters: { value: letters }, strike: { value: 0 }, wear: { value: .85 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: STAMP_FRAGMENT,
  })), 0, 0, -1);
  stamp.renderOrder = 5;

  const next = sequence(88);
  const sparks = 130;
  const seeds = new Float32Array(sparks * 4);
  for (let index = 0; index < seeds.length; index += 1) seeds[index] = next();
  const sparkGeometry = new BufferGeometry();
  sparkGeometry.setAttribute('position', new BufferAttribute(new Float32Array(sparks * 3), 3));
  sparkGeometry.setAttribute('seed', new BufferAttribute(seeds, 4));
  const embers = new Points(sparkGeometry, new ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { time: { value: 0 }, spread: { value: 1 }, burst: { value: 0 } },
    vertexShader: /* glsl */`
      attribute vec4 seed;
      uniform float time;
      uniform float spread;
      uniform float burst;
      varying float vHeat;
      void main() {
        float life = fract(seed.x + time * (0.05 + seed.y * 0.09));
        vec3 p = vec3(mix(0.02, 0.36, seed.z) * spread, -0.42 + life * 0.95, -1.0 + seed.w * 0.35);
        p.x += sin(time * (0.5 + seed.y) + seed.z * 20.0) * 0.05 + (seed.z - 0.5) * life * 0.7;
        p.y += burst * (seed.w - 0.3) * 0.1;
        vHeat = sin(life * 3.14159) * (0.4 + 0.6 * abs(sin(time * (3.0 + seed.w * 5.0) + seed.x * 30.0)));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = seed.w > 0.8 ? 3.0 : seed.w > 0.35 ? 2.0 : 1.0;
      }`,
    fragmentShader: 'varying float vHeat; void main() { gl_FragColor = vec4(vec3(2.6, 0.62, 0.2) * vHeat, 1.0); }',
  }));
  embers.frustumCulled = false;
  embers.renderOrder = 2;
  scene.add(embers);

  const sheetCount = 26;
  const paper = new InstancedMesh(new PlaneGeometry(.034, .046), new MeshBasicMaterial({ color: 0x4d5254, side: DoubleSide, depthTest: false }), sheetCount);
  paper.frustumCulled = false;
  paper.renderOrder = 3;
  scene.add(paper);
  const pages = Array.from({ length: sheetCount }, () => ({ x: next(), y: next(), z: next(), rate: .4 + next() * .9, a: next() * 6 }));
  const matrix = new Matrix4();
  const position = new Vector3();
  const quaternion = new Quaternion();
  const euler = new Euler();
  const size = new Vector3();

  return {
    scene,
    camera,
    pose(time, grade, comfort, aspect) {
      const since = time - CUES.titleSlam;
      const settle = smooth(0, 10, since);
      camera.fov = 50;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      const rows = Math.min(192, ART_WIDTH / aspect);
      const columns = rows * aspect;
      const zoom = lerp(.875, .955, settle * comfort.motion + (1 - comfort.motion));
      const left = Math.max(0, Math.min(ART_WIDTH - columns, 138 - columns / 2)) + columns * (1 - zoom) / 2;
      const framed = (aspect > 1.6 ? lerp(58, 50, settle * comfort.motion + (1 - comfort.motion)) : 6) + rows * (1 - zoom) * .4;
      // A tall crop must stop at the foot of the painting, less the two rows the sway can reach past it.
      const top = Math.min(framed, ART_HEIGHT - 2 - rows * zoom);
      const { uniforms } = painting.material;
      uniforms.crop.value = [left / ART_WIDTH, 1 - (top + rows * zoom) / ART_HEIGHT, columns * zoom / ART_WIDTH, rows * zoom / ART_HEIGHT];
      uniforms.sway.value = [
        (lerp(-.016, .014, settle) + drift(time, 31) * .002) * comfort.motion, (lerp(.008, -.004, settle) + drift(time, 32) * .0015) * comfort.motion,
      ];
      uniforms.time.value = time;
      uniforms.glow.value = .8 + decay(time, CUES.titleSlam, 1.2) * 1.6;
      uniforms.reveal.value = decay(time, CUES.titleSlam, 1.6);

      const landed = smooth(0, .07, since);
      const roomy = aspect > 1.6;
      const height = roomy ? half * .98 : Math.min(half * .8, half * aspect * 1.5 * letterHeight / letterWidth);
      const punch = comfort.motion < 1 ? 1 : lerp(1.32, 1, landed) + decay(time, CUES.titleSlam + .07, 16) * -.03;
      const breathe = 1 + settle * .02 * comfort.motion;
      stamp.scale.setScalar(height * punch * breathe);
      stamp.position.set(roomy ? half * aspect * .355 : 0, roomy ? half * .3 : half * -.56, -1);
      stamp.rotation.z = -.018;
      stamp.material.uniforms.strike.value = decay(time, CUES.titleSlam, 7) * (comfort.flashes ? 1 : .3);

      embers.material.uniforms.time.value = time;
      embers.material.uniforms.spread.value = aspect / 2.39 * 1.6;
      embers.material.uniforms.burst.value = decay(time, CUES.titleSlam, 2);
      pages.forEach((page, index) => {
        const fall = ((page.y - time * .035 * page.rate) % 1 + 1) % 1;
        const z = -.7 - page.z * .9;
        matrix.compose(
          position.set((page.x - .5) * 2.3 * half * aspect * -z + Math.sin(time * page.rate + page.a) * .05, (fall - .5) * 2.4 * half * -z, z),
          quaternion.setFromEuler(euler.set(time * page.rate + page.a, time * .7 * page.rate, page.a)),
          size.setScalar(.6 + page.z * .8),
        );
        paper.setMatrixAt(index, matrix);
      });
      paper.instanceMatrix.needsUpdate = true;

      grade.exposure = 1.4;
      grade.bloom = .75;
      grade.vignette = .55;
      grade.flash = decay(time, CUES.titleSlam, 11) * 1.1;
      grade.flashColor = [1, .85, .78];
      grade.shake = decay(time, CUES.titleSlam, 5.5) * 1.5;
      grade.split = .015 + decay(time, CUES.titleSlam, 5) * .5;
      grade.fade = track(time, [[81.7, 0], [HANDOFF_START, 1]]);
    },
  };
}
