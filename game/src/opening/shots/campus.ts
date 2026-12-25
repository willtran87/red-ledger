import {
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Group,
  InstancedMesh,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  ShaderMaterial,
  Shape,
  ExtrudeGeometry,
  SpotLight,
} from 'three';
import {
  block, drift, fitLens, halo, lightCone, painted, paintSeal, place, sequence, type Shot, surface, type Textures, tiledBox, wetFloor,
} from '../kit';
import { CUES, decay, lightningAt, smooth, track } from '../timeline';

const SKY_FRAGMENT = /* glsl */`
  uniform float time;
  uniform float flash;
  uniform vec2 strike;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float clouds(vec2 p) {
    float sum = 0.0; float scale = 0.5;
    for (int i = 0; i < 5; i++) { sum += noise(p) * scale; p = p * 2.03 + vec2(1.7, -0.6); scale *= 0.5; }
    return sum;
  }
  void main() {
    vec2 p = vUv * vec2(7.0, 3.4);
    p.x += time * 0.035;
    vec2 warp = vec2(clouds(p * 0.7 + time * 0.012), clouds(p * 0.7 + 9.0));
    float mass = clouds(p + warp * 2.2);
    float folds = clouds(p * 2.1 + warp * 3.0 + 4.0);
    float body = smoothstep(0.32, 0.72, mass);
    float edge = smoothstep(0.11, 0.0, abs(mass - 0.5 + (folds - 0.5) * 0.3)) * 0.6;
    float low = exp(-max(0.0, vUv.y - 0.08) * 5.5);
    vec3 color = mix(vec3(0.012, 0.03, 0.038), vec3(0.034, 0.044, 0.05), body);
    color += vec3(0.02, 0.13, 0.16) * low * (1.25 - body * 0.75);
    color += vec3(0.04, 0.062, 0.07) * edge * (0.5 + low);
    float reach = exp(-length((vUv - strike) * vec2(2.4, 1.5)) * 2.6);
    color += vec3(0.62, 0.86, 1.0) * flash * (0.08 + reach * 1.5) * (0.12 + 0.9 * (1.0 - body) + edge * 0.5);
    gl_FragColor = vec4(color, 1.0);
  }`;

const FLOORS = 5;
const BAYS = 15;
const BAY = 3;
const STOREY = 3.7;
const FRONT = -22;

/** One forked stroke, drawn as thin quads from the cloud base to behind the roofline. */
function bolt(): Mesh<BufferGeometry, MeshBasicMaterial> {
  const next = sequence(93);
  const points: number[] = [];
  const limb = (x: number, y: number, end: number, width: number, lean: number): void => {
    let px = x;
    let py = y;
    while (py > end) {
      const nx = px + (next() - .5) * 7 + lean;
      const ny = py - 2.5 - next() * 3.5;
      points.push(px - width, py, 0, px + width, py, 0, nx - width, ny, 0, px + width, py, 0, nx + width, ny, 0, nx - width, ny, 0);
      if (width > .2 && next() > .74) limb(nx, ny, ny - 12 - next() * 14, width * .45, (next() - .5) * 5);
      px = nx;
      py = ny;
    }
  };
  limb(-46, 74, 4, .34, .4);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  return new Mesh(geometry, new MeshBasicMaterial({ color: new Color(5, 6.5, 8), fog: false, transparent: true, blending: AdditiveBlending, side: DoubleSide }));
}

function rain(count: number): LineSegments<BufferGeometry, ShaderMaterial> {
  const next = sequence(17);
  const seeds = new Float32Array(count * 2 * 4);
  for (let index = 0; index < count; index += 1) {
    const x = next(); const y = next(); const z = next(); const speed = .8 + next() * .4;
    seeds.set([x, y, z, speed, x, y, z, -speed], index * 8);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 6), 3));
  geometry.setAttribute('seed', new BufferAttribute(seeds, 4));
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { time: { value: 0 }, flash: { value: 0 }, lamp: { value: [-14.1, 6.6, 9] }, center: { value: [0, 0, 0] } },
    vertexShader: /* glsl */`
      attribute vec4 seed;
      uniform float time;
      uniform float flash;
      uniform vec3 lamp;
      uniform vec3 center;
      varying float vLight;
      void main() {
        float speed = abs(seed.w);
        vec3 box = vec3(34.0, 13.0, 34.0);
        float y = fract(seed.y - time * speed * 1.25);
        vec3 p = vec3((seed.x - 0.5) * box.x, y * box.y, -seed.z * box.z) + vec3(center.x, -0.4, center.z);
        p.x += y * 1.1;
        if (seed.w < 0.0) p += vec3(0.055, 0.62, 0.0) * speed;
        float near = exp(-distance(p, lamp) * 0.42);
        vLight = 0.03 + near * 0.8 + flash * 0.1;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      varying float vLight;
      void main() { gl_FragColor = vec4(vec3(0.62, 0.8, 0.88) * vLight, 1.0); }`,
  });
  const lines = new LineSegments(geometry, material);
  lines.frustumCulled = false;
  return lines;
}

function building(textures: Textures): Group {
  const group = new Group();
  const width = BAYS * BAY;
  const height = FLOORS * STOREY + 1.4;
  const concrete = surface(textures.concrete, 0x8d9896);
  const dark = surface(textures.steel, 0x4b5458);
  block(group, surface(undefined, 0x030506), [width - .6, height - .4, 13], [0, height / 2, -7.3]);

  // Glass holds the cold sky; a few floors keep an exit lamp burning far inside.
  const glass = painted(BAYS * 16, FLOORS * 16, (pen) => {
    const next = sequence(5);
    for (let floor = 0; floor < FLOORS; floor += 1) {
      for (let bay = 0; bay < BAYS; bay += 1) {
        const cold = 16 + next() * 20;
        pen.fillStyle = `rgb(${cold * .35},${cold * .85},${cold})`;
        pen.fillRect(bay * 16, floor * 16, 16, 16);
        pen.fillStyle = `rgba(150,190,200,${.05 + next() * .1})`;
        pen.fillRect(bay * 16 + 2, floor * 16 + 2, 5 + next() * 8, 7);
        if (next() > .55) {
          pen.fillStyle = 'rgba(2,4,5,.8)';
          pen.fillRect(bay * 16, floor * 16, 16, 3 + Math.floor(next() * 9));
        }
      }
    }
    pen.fillStyle = '#7a1018';
    pen.fillRect(16 * 3 + 6, 16 * 3 + 5, 3, 2);
    pen.fillRect(16 * 13 + 9, 16 + 5, 3, 2);
  });
  place(group, new Mesh(new PlaneGeometry(width - .6, FLOORS * STOREY), new MeshBasicMaterial({ map: glass, color: 0x8fa2a8 })), 0, FLOORS * STOREY / 2, -.7);

  const matrix = new Matrix4();
  const bands = new InstancedMesh(tiledBox(width, 1.15, .9), concrete, FLOORS + 1);
  for (let floor = 0; floor <= FLOORS; floor += 1) bands.setMatrixAt(floor, matrix.makeTranslation(0, floor * STOREY + (floor === 0 ? .3 : 0), -.35));
  const piers = new InstancedMesh(tiledBox(.42, height - .6, .7), concrete, BAYS + 1);
  for (let bay = 0; bay <= BAYS; bay += 1) piers.setMatrixAt(bay, matrix.makeTranslation(-width / 2 + bay * BAY, height / 2 - .3, -.3));
  const bars = new InstancedMesh(new PlaneGeometry(.07, FLOORS * STOREY), new MeshBasicMaterial({ color: 0x050708 }), BAYS);
  for (let bay = 0; bay < BAYS; bay += 1) bars.setMatrixAt(bay, matrix.makeTranslation(-width / 2 + (bay + .5) * BAY, FLOORS * STOREY / 2, -.6));
  group.add(bands, piers, bars);
  block(group, concrete, [width + .8, 1.7, 1.5], [0, height - .2, -.3]);
  block(group, surface(undefined, 0x8c1620, 0x120103), [width + .84, .34, 1.52], [0, height - .55, -.3]);

  block(group, dark, [6, 2.6, 5], [-12, height + 1.8, -6]);
  block(group, dark, [3.4, 1.8, 3], [-4, height + 1.4, -7]);
  block(group, dark, [.16, 9, .16], [-13.5, height + 7, -6]);

  // Entrance canopy.
  block(group, surface(undefined, 0x6d1219, 0x0a0001), [8.4, .42, 3.6], [4.5, 3.5, 1.6]);
  [-3.7, 3.7].forEach((x) => block(group, dark, [.18, 3.4, .18], [4.5 + x, 1.7, 3.1]));
  place(group, new Mesh(new PlaneGeometry(6.6, 3), new MeshBasicMaterial({ color: 0x06090a })), 4.5, 1.6, .12);
  return group;
}

/** The only car in the lot. */
function car(): Group {
  const group = new Group();
  const profile = new Shape();
  profile.moveTo(-2.2, .35);
  ([[-2.25, .85], [-1.9, 1], [-1.15, 1.05], [-.55, 1.5], [.75, 1.52], [1.45, 1.08], [2.1, .98], [2.25, .7], [2.2, .35]] as const)
    .forEach(([x, y]) => profile.lineTo(x, y));
  const body = new Mesh(new ExtrudeGeometry(profile, { depth: 1.7, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 1 }), surface(undefined, 0x2b3236));
  place(group, body, 0, 0, -.85);
  const wheel = new CylinderGeometry(.34, .34, .24, 12);
  wheel.rotateX(Math.PI / 2);
  for (const x of [-1.35, 1.4]) for (const z of [-.86, .86]) place(group, new Mesh(wheel, surface(undefined, 0x08090a)), x, .34, z);
  place(group, new Mesh(new PlaneGeometry(1.7, .34), new MeshBasicMaterial({ color: 0x10191c })), .12, 1.27, .94);
  return group;
}

export function campusShot(textures: Textures): Shot {
  const scene = new Scene();
  scene.fog = new FogExp2(0x050c0f, .0115);
  const camera = new PerspectiveCamera(30, 2.39, .1, 400);

  const sky = place(scene, new Mesh(new PlaneGeometry(420, 150), new ShaderMaterial({
    uniforms: { time: { value: 0 }, flash: { value: 0 }, strike: { value: [.36, .34] } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: SKY_FRAGMENT,
  })), 0, 62, -170);
  const lightning = place(scene, bolt(), 0, 0, -150);

  // Too large to be there. Only the second stroke is bright enough to show it.
  const looming = place(scene, new Mesh(new PlaneGeometry(104, 95), new MeshBasicMaterial({
    map: textures.engine, color: 0x04090b, transparent: true, fog: false, depthWrite: false,
  })), -63, 42, -165);
  const heart = place(scene, halo(new Color(1, .05, .06), 20, 0), -63, 41, -160);

  const office = place(scene, building(textures), 7, 0, FRONT);
  const roof = FLOORS * STOREY + 1.4;
  const wing = surface(textures.concrete, 0x272d2e);
  block(scene, wing, [24, 8, 12], [-32, 4, -34]);
  block(scene, wing, [30, 12, 14], [56, 6, -44]);
  block(scene, wing, [60, 6, 10], [-58, 3, -76]);

  const litX = -BAYS * BAY / 2 + 5.5 * BAY;
  const litY = 3 * STOREY + STOREY / 2;
  const lit = place(office, new Mesh(new PlaneGeometry(BAY - .5, STOREY - 1.2), new MeshBasicMaterial({
    map: painted(32, 32, (pen) => {
      pen.fillStyle = '#ffdf9e'; pen.fillRect(0, 0, 32, 32);
      pen.fillStyle = 'rgba(120,70,20,.55)'; for (let y = 0; y < 15; y += 2) pen.fillRect(0, y, 32, 1);
      pen.fillStyle = '#3a2410'; pen.fillRect(15, 0, 1, 32); pen.fillRect(20, 21, 9, 11); pen.fillRect(5, 25, 7, 7);
    }),
    color: new Color(1.5, 1.2, .78),
    fog: false,
  })), litX, litY, -.55);
  const litHalo = place(office, halo(new Color(1, .62, .26), 9, .2), litX, litY, .8);
  const litSpill = place(office, new PointLight(0xffc070, 26, 14), litX, litY, 1.6);

  const sign = place(office, new Mesh(new PlaneGeometry(4.6, 4.6), new MeshBasicMaterial({
    map: painted(64, 64, (pen) => paintSeal(pen, 0, 0, 64, '#ffffff')),
    color: new Color(2.4, .16, .2),
    transparent: true,
    fog: false,
    side: DoubleSide,
  })), 17, roof + 3.2, .4);
  block(office, surface(undefined, 0x14181a), [.2, 2, .2], [15.4, roof + .6, .3]);
  block(office, surface(undefined, 0x14181a), [.2, 2, .2], [18.6, roof + .6, .3]);
  const signHalo = place(office, halo(new Color(1, .06, .08), 20, .3), 17, roof + 3.2, .9);
  const signSpill = place(office, new PointLight(0xff2030, 60, 26), 17, roof + 2, 3);
  const beacon = place(office, halo(new Color(1, .1, .08), 4.6, 1), -13.5, roof + 11.6, -6);

  block(scene, surface(textures.asphalt, 0x30383b), [160, .1, 110], [0, -.06, -18], 3);
  const paint = new MeshBasicMaterial({ color: 0x33393a });
  for (let bay = 0; bay < 12; bay += 1) {
    const line = place(scene, new Mesh(new PlaneGeometry(.13, 5.4), paint), -20 + bay * 3.1, .003, 7.4);
    line.rotation.x = -Math.PI / 2;
  }
  const film = wetFloor(150, 90, { ripple: 1, strength: 2.3, tone: 0xd6e4ea, puddles: .85 });
  place(scene, film.mesh, 0, .012, -14);

  const parked = place(scene, car(), -9.4, 0, 8.2);
  parked.rotation.y = .32;

  const post = surface(textures.steel, 0x1b2124);
  const lampAt = [-15, 6.6, 9] as const;
  for (const [x, z, lamp] of [[lampAt[0], lampAt[2], true], [17, -4, false], [-29, -10, false], [37, -9, false]] as const) {
    place(scene, new Mesh(new CylinderGeometry(.07, .11, 7, 6), post), x, 3.5, z);
    block(scene, post, [1.5, .12, .3], [x + .6, 7, z]);
    if (!lamp) continue;
    place(scene, new Mesh(new PlaneGeometry(.9, .22), new MeshBasicMaterial({ color: new Color(5, 6, 6), side: DoubleSide })), x + .9, 6.92, z).rotation.x = Math.PI / 2;
  }
  const lampColor = new Color(.62, .86, .95);
  const lamp = place(scene, new SpotLight(0xa9d8e6, 260, 30, .74, .8, 1.6), lampAt[0] + .9, 6.9, lampAt[2]);
  lamp.target.position.set(lampAt[0] + 1.1, 0, lampAt[2] - .2);
  scene.add(lamp.target);
  const lampHalo = place(scene, halo(lampColor, 7, .55), lampAt[0] + .9, 6.85, lampAt[2]);
  const coneGeometry = new ConeGeometry(4.4, 6.9, 24, 1, true);
  const cone = place(scene, new Mesh(coneGeometry, lightCone(lampColor, .085)), lampAt[0] + .9, 3.45, lampAt[2]);

  const trees = painted(96, 96, (pen) => {
    const next = sequence(31);
    pen.fillStyle = '#ffffff';
    pen.fillRect(46, 48, 4, 48);
    for (let index = 0; index < 260; index += 1) {
      const angle = next() * Math.PI * 2;
      const reach = Math.sqrt(next()) * 36;
      const size = 3 + next() * 6;
      pen.fillRect(48 + Math.cos(angle) * reach * .95 - size / 2, 40 + Math.sin(angle) * reach - size / 2, size, size * .7);
    }
  });
  const foliage = new MeshBasicMaterial({ map: trees, color: 0x04080a, alphaTest: .5, side: DoubleSide });
  for (const [x, z, size] of [[-19, -17, 9], [-25, -19, 11], [-33, -15, 10], [33, -18, 11], [38, -15, 9], [-14.6, -19.5, 6]] as const) {
    place(scene, new Mesh(new PlaneGeometry(size, size), foliage), x, size / 2 - .1, z);
  }

  const shower = rain(1900);
  scene.add(shower);
  const ambient = place(scene, new AmbientLight(0x6f97a5, .5));
  const moon = place(scene, new DirectionalLight(0x7fa9b8, 1), -34, 30, 34);
  const strikeLight = place(scene, new DirectionalLight(0xcfeaff, 0), -50, 46, 6);

  // The cloud plane, lamp cone, and halos must not be cut by the reflection's near plane test.
  [sky, looming, lightning].forEach((mesh) => { mesh.renderOrder = -1; });
  lightning.renderOrder = 0;
  looming.renderOrder = -1;
  sky.renderOrder = -2;

  return {
    scene,
    camera,
    pose(time, grade, comfort, aspect) {
      const flash = lightningAt(time, comfort.flashes);
      const first = CUES.lightning[0].at;
      const second = CUES.lightning[1].at;
      const push = smooth(-1, 14, time) * comfort.motion + (1 - comfort.motion) * .5;
      camera.position.set(-9 + push * 2.4 + drift(time, 1) * .05 * comfort.motion, 1.5 + push * .2 + drift(time, 2) * .03 * comfort.motion, 38 - push * 11);
      fitLens(camera, 38 - push * 3, aspect);
      camera.lookAt(-1.5 + push * 2, 4.3 + push * 3.1, FRONT);

      sky.material.uniforms.time.value = time;
      sky.material.uniforms.flash.value = flash;
      sky.material.uniforms.strike.value = time < second - .5 ? [.39, .34] : [.31, .36];
      lightning.visible = comfort.flashes && time >= first && time < first + .34;
      lightning.material.opacity = decay(time, first, 7);
      looming.visible = time > second - .2;
      looming.material.opacity = Math.min(1, flash * 1.6);
      heart.material.uniforms.strength.value = looming.visible ? Math.min(1, flash * 1.3) : 0;
      strikeLight.intensity = flash * 3.4;
      strikeLight.position.x = -50;
      ambient.intensity = .5 + flash * .7;
      moon.intensity = 1;

      const hum = .92 + .08 * Math.sin(time * 47) * Math.sin(time * 3.1);
      const stutter = time > 8.2 && time < 8.9 ? (Math.sin(time * 53) > .1 ? 1 : .18) : 1;
      const neon = hum * (comfort.flashes ? stutter : 1);
      sign.material.color.setRGB(2.4 * neon, .16 * neon, .2 * neon);
      signHalo.material.uniforms.strength.value = .3 * neon;
      signSpill.intensity = 60 * neon;
      const blink = smooth(.1, .3, Math.sin(time * 2.4));
      beacon.material.uniforms.strength.value = .15 + blink * 1.1;
      litHalo.material.uniforms.strength.value = .2;
      lit.material.color.setRGB(1.5, 1.2, .78);
      litSpill.intensity = 26;
      lampHalo.material.uniforms.strength.value = .5 + .05 * Math.sin(time * 31);
      cone.material.uniforms.time.value = time;

      shower.material.uniforms.time.value = time;
      shower.material.uniforms.flash.value = flash;
      shower.material.uniforms.center.value = [camera.position.x + 2, 0, camera.position.z - 1.5];
      film.uniforms.time.value = time;

      grade.fade = track(time, [[.5, 1], [3.6, 0]]);
      grade.exposure = 1.5;
      grade.bloom = .85;
      grade.vignette = .55;
      grade.flash = flash * .015;
      grade.flashColor = [.7, .9, 1];
    },
  };
}
