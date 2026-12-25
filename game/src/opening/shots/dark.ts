import {
  AdditiveBlending,
  AmbientLight,
  Color,
  DynamicDrawUsage,
  FogExp2,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  ShaderMaterial,
} from 'three';
import { block, drift, fitLens, place, sequence, type Shot, surface, type Textures, wetFloor } from '../kit';
import { CUES, decay, smooth, track } from '../timeline';

const BODY = 2;
/** Height of the lamp face on the standing figure, as a share of its height. */
const FACE = .872;

interface Keeper { readonly x: number; readonly z: number; readonly at: number; readonly size: number }

function crowd(): Keeper[] {
  const next = sequence(64);
  const keepers: Keeper[] = [
    { x: .15, z: -4.2, at: CUES.eyes[0], size: 1 },
    { x: -2.3, z: -5.6, at: CUES.eyes[1], size: 1.03 },
    { x: 2.7, z: -6.3, at: CUES.eyes[2], size: .98 },
    { x: -5, z: -7.8, at: CUES.eyes[3], size: 1 },
    { x: 4.9, z: -8.4, at: CUES.eyes[3] + .12, size: 1.02 },
  ];
  for (let row = 0; row < 30; row += 1) {
    const z = -9.5 - row * 2.5;
    // Wide enough to run past both edges of the widest frame.
    const count = 13 + Math.floor(row * 2.2);
    for (let column = 0; column < count; column += 1) {
      const x = (column - (count - 1) / 2) * 2.45 + (next() - .5) * 1.1;
      keepers.push({ x, z: z + (next() - .5) * 1.4, at: CUES.eyesFlood + row * .05 + Math.abs(x) * .012 + next() * .16, size: .95 + next() * .12 });
    }
  }
  return keepers;
}

/** An office floor with no walls, and staff who switch their faces on. */
export function darkShot(textures: Textures): Shot {
  const scene = new Scene();
  scene.fog = new FogExp2(0x010203, .02);
  const camera = new PerspectiveCamera(34, 2.39, .05, 160);
  const keepers = crowd();

  const ground = surface(textures.carpet, 0x4c5559);
  block(scene, ground, [150, .1, 120], [0, -.05, -40], 2);
  const polish = wetFloor(150, 110, { ripple: 0, strength: 1.1, tone: 0xb9c6c8, puddles: .25 });
  place(scene, polish.mesh, 0, .008, -40);

  const image = textures.warden.image as { width: number; height: number };
  const cut = new PlaneGeometry(BODY * image.width / image.height, BODY);
  cut.translate(0, BODY / 2, 0);
  const power = new InstancedBufferAttribute(new Float32Array(keepers.length), 1);
  power.setUsage(DynamicDrawUsage);
  cut.setAttribute('power', power);
  const alert = { value: 0 };
  const bodies = new InstancedMesh(cut, new ShaderMaterial({
    uniforms: { map: { value: textures.warden }, alert },
    vertexShader: /* glsl */`
      attribute float power;
      varying vec2 vUv;
      varying float vPower;
      varying float vDepth;
      void main() {
        vUv = uv;
        vPower = power;
        vec4 view = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vDepth = -view.z;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D map;
      uniform float alert;
      varying vec2 vUv;
      varying float vPower;
      varying float vDepth;
      void main() {
        vec4 texel = texture2D(map, vUv);
        if (texel.a < 0.5) discard;
        vec2 toFace = (vUv - vec2(0.5, ${FACE})) * vec2(0.8, 1.3);
        float spill = exp(-length(toFace) * 5.2) * 1.5 + 0.05;
        vec3 cold = mix(vec3(1.0, 0.9, 0.72), vec3(1.0, 0.05, 0.06), alert);
        vec3 color = texel.rgb * cold * spill * vPower;
        gl_FragColor = vec4(color * exp(-vDepth * 0.03), 1.0);
      }`,
  }), keepers.length);
  const glowPlane = new PlaneGeometry(1, 1);
  glowPlane.setAttribute('power', power);
  const glows = new InstancedMesh(glowPlane, new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { alert },
    vertexShader: /* glsl */`
      attribute float power;
      varying vec2 vUv;
      varying float vPower;
      varying float vDepth;
      void main() {
        vUv = uv;
        vPower = power;
        vec4 center = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vDepth = -center.z;
        center.z += 0.12;
        center.xy += position.xy * (1.15 + vDepth * 0.012);
        gl_Position = projectionMatrix * center;
      }`,
    fragmentShader: /* glsl */`
      uniform float alert;
      varying vec2 vUv;
      varying float vPower;
      varying float vDepth;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float glow = pow(max(0.0, 1.0 - d), 3.0) * 0.55 + smoothstep(0.17, 0.1, d) * 5.0;
        vec3 color = mix(vec3(1.0, 0.9, 0.72), vec3(1.0, 0.06, 0.07), alert);
        gl_FragColor = vec4(color * glow * vPower * exp(-vDepth * 0.017), 1.0);
      }`,
  }), keepers.length);
  const matrix = new Matrix4();
  keepers.forEach(({ x, z, size }, index) => {
    bodies.setMatrixAt(index, matrix.makeScale(size, size, size).setPosition(x, 0, z));
    glows.setMatrixAt(index, matrix.makeScale(1, 1, 1).setPosition(x, BODY * FACE * size, z + .02));
  });
  bodies.frustumCulled = false;
  glows.frustumCulled = false;
  scene.add(bodies, glows);

  const lights = keepers.slice(0, 5).map(({ x, z }) => place(scene, new PointLight(0xffe2b0, 0, 6.5, 1.4), x, 1.5, z + .8));
  const wash = place(scene, new AmbientLight(0xffe2b0, 0));
  const lid = place(scene, new Mesh(new PlaneGeometry(400, 100), new MeshBasicMaterial({ color: 0x000000, fog: false })), 0, 0, -120);
  lid.renderOrder = -1;
  const warm = new Color(0xffe2b0);
  const red = new Color(0xff1820);

  return {
    scene,
    camera,
    pose(time, grade, comfort, aspect) {
      const values = power.array as Float32Array;
      keepers.forEach(({ at }, index) => {
        const since = time - at;
        const strike = comfort.flashes && since > .05 && since < .11 ? .15 : 1;
        values[index] = since <= 0 ? 0 : strike * (1 + (comfort.flashes ? .8 * Math.exp(-since * 9) : 0)) * Math.min(1, since * 24);
      });
      power.needsUpdate = true;
      const turned = smooth(CUES.eyesRed, CUES.eyesRed + .07, time);
      alert.value = turned;
      lights.forEach((light, index) => {
        light.intensity = values[index] * 1.5;
        light.color.copy(warm).lerp(red, turned);
      });
      const flood = smooth(CUES.eyesFlood, CUES.eyesFlood + 1.7, time);
      wash.intensity = flood * .12;
      wash.color.copy(warm).lerp(red, turned);

      const rise = smooth(55.2, 58.6, time) * comfort.motion;
      const creep = smooth(51.8, 55.4, time) * comfort.motion;
      camera.position.set(
        .1 + drift(time, 12) * .03 * comfort.motion,
        1.62 + rise * 2.5 + drift(time, 13) * .02 * comfort.motion,
        1.6 - creep * .5 + rise * 1.6,
      );
      fitLens(camera, 34 + rise * 9, aspect);
      camera.lookAt(.1, 1.42 - rise * .3, -14 - rise * 6);
      polish.uniforms.time.value = time;

      grade.exposure = 1.25;
      grade.bloom = .9;
      grade.vignette = .7;
      grade.grain = .055;
      grade.shake = decay(time, CUES.eyesRed, 5) * .5 + smooth(58.2, 59, time) * .7;
      grade.fade = track(time, [[52.2, 1], [52.5, 0]]);
      grade.split = .02 + smooth(58.3, 59, time) * .2;
    },
  };
}
