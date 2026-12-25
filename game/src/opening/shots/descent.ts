import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  FogExp2,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Scene,
  ShaderMaterial,
  Shape,
  ExtrudeGeometry,
  Vector2,
  Vector3,
} from 'three';
import {
  block, drift, fitLens, halo, place, sequence, type Shot, surface, type Textures, type TextureName, tiledBox, tiledPlane,
} from '../kit';
import { clamp01, CUES, decay, lerp, smooth, track } from '../timeline';

const START = 59;
const END = 70;
const HALF = 11;
const STRATUM = 34;

/** Metres fallen since the floor gave way, integrated once from an authored speed curve. */
const FALL = (() => {
  const rate = 60;
  const distances = [0];
  for (let frame = 1; frame <= (END - START) * rate; frame += 1) {
    const speed = track(START + frame / rate, [[59, 0], [59.5, 3], [61.8, 46], [63.4, 46], [66.4, 15], [68, 6], [70, 11]]);
    distances.push(distances[frame - 1] + speed / rate);
  }
  return (time: number): number => {
    const position = clamp01((time - START) / (END - START)) * (distances.length - 1);
    const frame = Math.min(distances.length - 2, Math.floor(position));
    return lerp(distances[frame], distances[frame + 1], position - frame);
  };
})();
const FLOOR_OF_FALL = 3 - FALL(END);
const EYE_Y = FLOOR_OF_FALL - 9.5;

const CORE_FRAGMENT = /* glsl */`
  uniform float time;
  uniform float open;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    vec2 ring = vec2(cos(a), sin(a));
    float fibre = noise(ring * 9.0 + r * 1.4 - time * 0.3) * 0.6 + noise(ring * 24.0 + r * 3.0) * 0.4;
    float cells = noise(p * 7.0 + time * 0.8);
    float pupil = smoothstep(0.2 + open * 0.06, 0.3 + open * 0.1, r);
    vec3 color = mix(vec3(0.5, 0.012, 0.02), vec3(2.6, 0.24, 0.12), pow(fibre, 1.6)) * (0.5 + cells * 0.7);
    color += vec3(3.4, 0.9, 0.35) * exp(-abs(r - 0.34 - open * 0.08) * 15.0) * (0.5 + 0.5 * fibre);
    color *= pupil * 0.98 + 0.02;
    color += vec3(5.0, 2.4, 1.5) * exp(-r * 15.0) * smoothstep(0.55, 1.0, open);
    color *= smoothstep(1.0, 0.86, r);
    gl_FragColor = vec4(color * (0.6 + open * 1.1), 1.0);
  }`;

const STRATA: readonly { readonly wall: TextureName; readonly tint: number; readonly lamp: number }[] = [
  { wall: 'drywall', tint: 0x6f7d80, lamp: 0x9fd6e2 },
  { wall: 'archive', tint: 0x7d7360, lamp: 0xe2c48a },
  { wall: 'paper', tint: 0x9a948a, lamp: 0xd8d4c4 },
  { wall: 'vault', tint: 0xa08a62, lamp: 0xe8a94a },
  { wall: 'brass', tint: 0xb59a68, lamp: 0xffa53a },
  { wall: 'brass', tint: 0xa07c58, lamp: 0xff6a3a },
  { wall: 'vault', tint: 0x8d5b48, lamp: 0xff3a2e },
  { wall: 'wax', tint: 0x7c4a48, lamp: 0xff2028 },
  { wall: 'wax', tint: 0x6a3a38, lamp: 0xff2028 },
];

export function descentShot(textures: Textures): Shot {
  const scene = new Scene();
  const fog = new FogExp2(0x07090b, .02);
  scene.fog = fog;
  const camera = new PerspectiveCamera(62, 2.39, .1, 260);
  const next = sequence(303);
  const depth = 3 - EYE_Y;

  // Four walls, cut through everything the company was built on.
  for (let index = 0; index * STRATUM < depth + 20; index += 1) {
    const { wall, tint } = STRATA[Math.min(STRATA.length - 1, index)];
    const material = surface(textures[wall], tint);
    const y = -index * STRATUM - STRATUM / 2;
    for (let side = 0; side < 4; side += 1) {
      const panel = new Mesh(tiledPlane(HALF * 2, STRATUM, 3.2), material);
      const angle = side * Math.PI / 2;
      place(scene, panel, Math.sin(angle) * HALF, y, Math.cos(angle) * HALF).rotation.y = angle + Math.PI;
    }
  }

  const matrix = new Matrix4();
  const position = new Vector3();
  const rotation = new Quaternion();
  const angles = new Euler();
  const scale = new Vector3(1, 1, 1);
  const instance = (mesh: InstancedMesh, index: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1): void => {
    mesh.setMatrixAt(index, matrix.compose(position.set(x, y, z), rotation.setFromEuler(angles.set(rx, ry, rz)), scale.set(sx, sy, sz)));
  };

  // Slab edges and shelves projecting from the walls.
  const slabs = new InstancedMesh(tiledBox(HALF * 2, .5, 2.2, 2.4), surface(textures.concrete, 0x717a7a), 4 * 18);
  let slabIndex = 0;
  for (let level = 0; level < 18; level += 1) {
    for (let side = 0; side < 4; side += 1) {
      const angle = side * Math.PI / 2;
      const reach = HALF - .4 - next() * .9;
      instance(slabs, slabIndex, Math.sin(angle) * reach, -3 - level * 5.6, Math.cos(angle) * reach, 0, angle, (next() - .5) * .02);
      slabIndex += 1;
    }
  }
  scene.add(slabs);
  const drawers = new InstancedMesh(tiledBox(1.5, 1.05, 2, 1.5), surface(textures.steel, 0x8b979b), 420);
  for (let index = 0; index < 420; index += 1) {
    const angle = Math.floor(next() * 4) * Math.PI / 2;
    const along = (next() - .5) * HALF * 1.9;
    const out = HALF - next() * next() * 2.6;
    instance(
      drawers, index, Math.sin(angle) * out + Math.cos(angle) * along, -8 - next() * (depth - 40), Math.cos(angle) * out - Math.sin(angle) * along,
      0, angle, 0, .7 + next() * .9, .6 + next() * 1.4, .6 + next() * .9,
    );
  }
  scene.add(drawers);
  const stacks = new InstancedMesh(tiledBox(1.6, 5, 1.6, 1.4), surface(textures.bone, 0xa9a596), 90);
  for (let index = 0; index < 90; index += 1) {
    const angle = Math.floor(next() * 4) * Math.PI / 2;
    const along = (next() - .5) * HALF * 1.8;
    instance(
      stacks, index, Math.sin(angle) * (HALF - 1.2) + Math.cos(angle) * along, -44 - next() * (depth - 90), Math.cos(angle) * (HALF - 1.2) - Math.sin(angle) * along,
      (next() - .5) * .16, angle, (next() - .5) * .16, .8 + next() * .7, .5 + next(), .8 + next() * .7,
    );
  }
  scene.add(stacks);

  // Catwalks: near misses on the way down. They stay clear of the axis so the eye is always in view.
  const iron = surface(textures.vault, 0x9c8657);
  const rail = surface(undefined, 0x54452a);
  for (let index = 0; index < 13; index += 1) {
    const bridge = place(scene, new Group(), 0, -24 - index * 15.5 - next() * 5, 0);
    bridge.rotation.y = next() * Math.PI;
    const aside = (index % 2 ? 1 : -1) * (3.6 + next() * 3);
    block(bridge, iron, [HALF * 2.9, .3, 1.5], [0, 0, aside], 1.8);
    [-.7, .7].forEach((edge) => {
      block(bridge, rail, [HALF * 2.9, .08, .08], [0, 1.05, aside + edge]);
      for (let postIndex = -6; postIndex <= 6; postIndex += 1) block(bridge, rail, [.07, 1, .07], [postIndex * 2.1, .55, aside + edge]);
    });
  }

  // Red conduits run the whole way down.
  const conduit = surface(textures.wax, 0xc9343c, 0x240305);
  for (let index = 0; index < 11; index += 1) {
    const angle = next() * Math.PI * 2;
    const radius = HALF - .9 - next() * 1.2;
    const wide = .13 + next() * .24;
    const pipe = new Mesh(new CylinderGeometry(wide, wide, depth - 30, 7, 1, true), conduit);
    place(scene, pipe, Math.max(-HALF + .5, Math.min(HALF - .5, Math.cos(angle) * radius * 1.25)), -30 - (depth - 30) / 2, Math.max(-HALF + .5, Math.min(HALF - .5, Math.sin(angle) * radius * 1.25)));
  }
  STRATA.forEach(({ lamp }, index) => {
    for (let count = 0; count < 5; count += 1) {
      const angle = Math.floor(next() * 4) * Math.PI / 2;
      const along = (next() - .5) * HALF * 1.6;
      place(
        scene, halo(new Color(lamp), 3.2 + next() * 2, .55),
        Math.sin(angle) * (HALF - .8) + Math.cos(angle) * along, -index * STRATUM - 5 - next() * 26, Math.cos(angle) * (HALF - .8) - Math.sin(angle) * along,
      );
    }
  });

  // The engine: brass dials, turning against each other, around a shuttered eye.
  const engine = place(scene, new Group(), 0, EYE_Y, 0);
  const brass = surface(textures.brass, 0xd8b878, 0x120a02);
  const gilt = surface(undefined, 0xc79a48, 0x140b02);
  const steel = surface(textures.vault, 0x8e7c58);
  const dials = [
    { inner: 3.5, outer: 4.5, y: .5, teeth: 24, turn: .34 },
    { inner: 4.8, outer: 6.1, y: 1.1, teeth: 32, turn: -.22 },
    { inner: 6.5, outer: 8, y: 2, teeth: 44, turn: .15 },
    { inner: 8.4, outer: 10.4, y: 3.2, teeth: 56, turn: -.1 },
    { inner: 10.8, outer: 14, y: 4.8, teeth: 64, turn: .06 },
  ].map(({ inner, outer, y, teeth, turn }, index) => {
    const dial = place(engine, new Group(), 0, y, 0);
    const profile = [new Vector2(inner, -.4), new Vector2(inner, .16), new Vector2(inner + .16, .26), new Vector2(outer - .16, .26), new Vector2(outer, .16), new Vector2(outer, -.4)];
    const body = new LatheGeometry(profile, 72);
    const uv = body.getAttribute('uv');
    for (let vertex = 0; vertex < uv.count; vertex += 1) uv.setXY(vertex, uv.getX(vertex) * Math.round(inner * 1.7), uv.getY(vertex) * 1.2);
    const face = new Mesh(body, index % 2 ? steel : brass);
    (face.material as MeshLambertMaterial).side = DoubleSide;
    dial.add(face);
    const cog = new InstancedMesh(new BoxGeometry(.2, .34, .5), gilt, teeth);
    for (let tooth = 0; tooth < teeth; tooth += 1) {
      const angle = tooth / teeth * Math.PI * 2;
      const long = tooth % 4 === 0 ? 1.5 : 1;
      instance(cog, tooth, Math.sin(angle) * (outer - .3), .3, Math.cos(angle) * (outer - .3), 0, angle, 0, 1, 1, long);
    }
    dial.add(cog);
    for (let spoke = 0; spoke < 3 + index; spoke += 1) {
      const angle = spoke / (3 + index) * Math.PI * 2;
      const arm = block(dial, gilt, [.34, .22, outer - inner + .8], [Math.sin(angle) * (inner + outer) / 2, .3, Math.cos(angle) * (inner + outer) / 2]);
      arm.rotation.y = angle;
    }
    return { dial, turn };
  });
  const core = place(engine, new Mesh(new PlaneGeometry(7.4, 7.4), new ShaderMaterial({
    uniforms: { time: { value: 0 }, open: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: CORE_FRAGMENT,
  })), 0, -.5, 0);
  core.rotation.x = -Math.PI / 2;

  // Shutter blades hinge at the inner dial, like a camera's.
  const leaf = new Shape();
  leaf.moveTo(0, 0);
  leaf.quadraticCurveTo(-2.2, -.4, -3.75, -2.35);
  leaf.quadraticCurveTo(-3.0, -3.0, -2.2, -3.3);
  leaf.quadraticCurveTo(-1.4, -1.6, .95, -1.25);
  leaf.lineTo(0, 0);
  const bladeGeometry = new ExtrudeGeometry(leaf, { depth: .03, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 1 });
  bladeGeometry.rotateX(Math.PI / 2);
  const bladeMaterial = surface(textures.steel, 0x8f8468, 0x0a0502);
  const blades = Array.from({ length: 9 }, (_unused, index) => {
    const angle = index / 9 * Math.PI * 2;
    const holder = place(engine, new Group(), Math.cos(angle) * 3.62, .02 + index * .012, Math.sin(angle) * 3.62);
    holder.rotation.y = -angle;
    const blade = new Mesh(bladeGeometry, bladeMaterial);
    holder.add(blade);
    return blade;
  });
  const coreHalo = place(engine, halo(new Color(1, .1, .07), 26, .2), 0, 1.6, 0);
  const coreLight = place(engine, new PointLight(0xff2a20, 60, 60, 1.25), 0, 5, 0);
  const rim = place(engine, new PointLight(0xffb45a, 70, 26, 1.5), 7, 9, -5);

  // The floor that was there a moment ago, and everything that stood on it.
  const rubble = new InstancedMesh(tiledBox(2.6, .34, 2.1, 1.3), surface(textures.carpet, 0x9aa5a9), 44);
  const wreck = new InstancedMesh(tiledBox(.62, 1.35, .7, 1.4), surface(textures.steel, 0xa8b4b8), 16);
  const debris = Array.from({ length: 60 }, () => ({
    x: (next() - .5) * 17, z: (next() - .5) * 15, ahead: 2.5 + next() * 15, spin: (next() - .5) * 2.6, tilt: (next() - .5) * 2.2, phase: next() * 6, size: .5 + next() * .9,
  }));
  rubble.frustumCulled = false;
  wreck.frustumCulled = false;
  scene.add(rubble, wreck);

  const sheets = 620;
  const paper = new InstancedMesh(new PlaneGeometry(.36, .5), new MeshLambertMaterial({ color: 0xcfcabb, side: DoubleSide, emissive: 0x0d0d0c }), sheets);
  paper.frustumCulled = false;
  const pages = Array.from({ length: sheets }, () => {
    const angle = next() * Math.PI * 2;
    const radius = 1.4 + Math.sqrt(next()) * 9;
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, y: next() * 70, lift: 2 + next() * 5, a: next() * 6, b: next() * 6, rate: .6 + next() * 2.2 };
  });
  scene.add(paper);

  const key = place(scene, new PointLight(0xb9dbe2, 60, 70, 1.3), 0, 0, 0);
  const ember = place(scene, new PointLight(0xff3020, 0, 70, 1.2), 0, 0, 0);
  const ambient = place(scene, new AmbientLight(0x6f8288, .3));
  const cold = new Color(0x0a1519);
  const hot = new Color(0x230304);
  scene.add(new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ visible: false })));

  return {
    scene,
    camera,
    pose(time, grade, comfort, aspect) {
      const calm = comfort.motion < 1;
      const fallen = calm ? depth - 58 + (time - START) * 3.6 : FALL(time);
      const y = 3 - fallen;
      const deep = clamp01(fallen / (depth - 20));
      const open = smooth(CUES.irisOpen, 69.7, time);
      const sway = 1 - deep * .75;
      camera.position.set(drift(time * 1.4, 21) * 1.3 * sway * comfort.motion, y, drift(time * 1.4, 22) * 1.3 * sway * comfort.motion);
      const roll = (time - START) * .1 * comfort.motion + smooth(59, 62.5, time) * .5 * comfort.motion;
      camera.up.set(Math.sin(roll), 0, -Math.cos(roll));
      const tipping = (1 - smooth(59, 60.1, time)) * comfort.motion;
      camera.lookAt(0, y - 20, -tipping * 26);
      fitLens(camera, 66 - deep * 18, aspect, 1.9);

      fog.color.copy(cold).lerp(hot, smooth(.25, .95, deep));
      fog.density = lerp(.017, .0155, deep);
      key.position.set(3, y - 7, -2);
      key.intensity = lerp(210, 40, deep);
      ember.position.set(0, y - 42, 0);
      ember.intensity = smooth(.12, .7, deep) * 190;
      ambient.intensity = lerp(1.05, .35, deep);

      const { uniforms } = core.material;
      uniforms.time.value = time;
      uniforms.open.value = open;
      const swing = lerp(.02, 1.02, smooth(CUES.irisOpen, CUES.irisOpen + 1.1, time)) + Math.sin(time * 1.7) * .012;
      blades.forEach((blade) => { blade.rotation.y = -swing; });
      dials.forEach(({ dial, turn }) => { dial.rotation.y = (time - START) * turn * (1 + open * 3); });
      coreHalo.material.uniforms.strength.value = .16 + open * .5;
      coreLight.intensity = 60 + open * 420;
      rim.intensity = 70;

      debris.forEach(({ x, z, ahead, spin, tilt, phase, size }, index) => {
        const lead = ahead + smooth(59.2, 62.6, time) * (18 + ahead * 2.4);
        const loose = smooth(59, 60.4, time);
        const mesh = index < 44 ? rubble : wreck;
        instance(
          mesh, index < 44 ? index : index - 44, x * (1 - loose * .12), y - lead - 1, z * (1 - loose * .12),
          tilt * loose * (time - START) + phase * .02, phase, spin * loose * (time - START), size, size, size,
        );
      });
      rubble.instanceMatrix.needsUpdate = true;
      wreck.instanceMatrix.needsUpdate = true;
      rubble.visible = time < 63.4 && !calm;
      wreck.visible = rubble.visible;

      pages.forEach((page, index) => {
        const drop = ((page.y + time * page.lift + fallen) % 70 + 70) % 70;
        instance(
          paper, index, page.x + Math.sin(time * page.rate + page.a) * .7, y - 66 + drop, page.z + Math.cos(time * page.rate + page.b) * .7,
          page.a + time * page.rate * 1.3, page.b + time * page.rate, page.a * 2,
        );
      });
      paper.instanceMatrix.needsUpdate = true;

      const card = CUES.cards.findIndex(({ at, until }) => time >= at && time < until);
      grade.card = card;
      grade.exposure = 1.25;
      grade.bloom = .8 + open * .5;
      grade.vignette = .75 - open * .3;
      grade.split = .03 + smooth(60, 62, time) * (1 - smooth(63.5, 66, time)) * .24 + open * .16;
      grade.shake = (1 - smooth(59, 61, time)) * .9 + smooth(60, 62, time) * (1 - smooth(63, 65, time)) * .32 + open * .55
        + CUES.cards.reduce((sum, { at }) => sum + decay(time, at, 7) * .8, 0);
      grade.flash = smooth(68.6, 69.95, time) ** 2 * 1.5;
      grade.flashColor = [1, .13, .09];
      grade.fade = track(time, [[59, .5], [59.3, 0]]);
    },
  };
}
