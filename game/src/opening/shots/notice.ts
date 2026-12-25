import {
  AmbientLight,
  Color,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  ShaderMaterial,
  Shape,
  ExtrudeGeometry,
  CanvasTexture,
  LinearFilter,
  Path,
} from 'three';
import { block, drift, fitLens, painted, place, type Shot, surface, type Textures } from '../kit';
import { CUES, decay, NOTICE_CLOCK_AFTER_TURN, NOTICE_ROWS, NOTICE_TYPE_RATE, smooth, track } from '../timeline';

const COLUMNS = 40;
const ROWS = 19;
const CELL_WIDTH = 6;
const CELL_HEIGHT = 8;
const SCALE = 2;
const LETTERS = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const TUBE_FRAGMENT = /* glsl */`
  uniform sampler2D page;
  uniform sampler2D watcher;
  uniform float time;
  uniform float presence;
  uniform float lampOn;
  uniform float jolt;
  varying vec2 vUv;
  float hash(float n) { return fract(sin(n * 91.7) * 43758.5453); }
  void main() {
    vec2 centered = vUv - 0.5;
    vec2 uv = 0.5 + centered * (1.0 + dot(centered, centered) * 0.16);
    float tear = jolt * (hash(floor(uv.y * 38.0) + floor(time * 30.0)) - 0.5) * 0.09;
    uv.x += tear;
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    float ink = texture2D(page, uv).r;
    float soft = 0.0;
    for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) soft += texture2D(page, uv + vec2(float(i), float(j)) * 0.0065).r;
    soft /= 25.0;
    float scan = 0.72 + 0.28 * sin(uv.y * 304.0 * 3.14159);
    float roll = smoothstep(0.16, 0.0, abs(fract(uv.y + time * 0.11) - 0.5) - 0.02) * 0.05;
    vec3 phosphor = vec3(0.16, 0.86, 1.0);
    vec3 color = phosphor * (ink * 1.55 * scan + soft * 0.42 + 0.018 + roll * 0.4);
    color *= 1.0 - 0.75 * dot(centered, centered) * 2.0;
    color *= 0.94 + 0.06 * sin(time * 63.0);

    // Something behind the reader, caught in the glass.
    vec2 back = vec2(1.0 - (uv.x - 0.565) / 0.31, (uv.y + 0.16) / 0.92);
    vec4 shape = texture2D(watcher, clamp(back, 0.0, 1.0));
    float held = step(0.0, back.x) * step(back.x, 1.0) * step(0.0, back.y) * step(back.y, 1.0) * shape.a;
    color *= 1.0 - held * presence * 0.72;
    color += shape.rgb * held * presence * vec3(0.05, 0.09, 0.1);
    vec2 face = uv - vec2(0.716, 0.655);
    float eye = exp(-dot(face, face) * vec2(1.0, 1.0).x * 1400.0) * 5.0 + exp(-length(face * vec2(1.2, 1.0)) * 11.0) * 0.55;
    color += vec3(1.0, 0.9, 0.7) * eye * lampOn;

    float sheen = smoothstep(0.62, 0.0, length((vUv - vec2(0.2, 0.92)) * vec2(1.0, 2.2))) * 0.014;
    gl_FragColor = vec4((color + sheen) * inside, 1.0);
  }`;

export function noticeShot(textures: Textures): Shot {
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 2.39, .02, 20);

  const page = document.createElement('canvas');
  page.width = COLUMNS * CELL_WIDTH * SCALE;
  page.height = ROWS * CELL_HEIGHT * SCALE;
  const maybePen = page.getContext('2d');
  if (!maybePen) throw new Error('A 2D canvas is unavailable');
  const pen = maybePen;
  pen.imageSmoothingEnabled = false;
  const pageTexture = new CanvasTexture(page);
  pageTexture.magFilter = LinearFilter;
  pageTexture.minFilter = LinearFilter;
  pageTexture.generateMipmaps = false;
  const letters = textures.letters.image as CanvasImageSource;

  const write = (text: string, column: number, row: number): void => {
    [...text].forEach((letter, index) => {
      const glyph = LETTERS.indexOf(letter);
      if (glyph <= 0) return;
      pen.drawImage(
        letters, (glyph % 16) * CELL_WIDTH, Math.floor(glyph / 16) * CELL_HEIGHT, CELL_WIDTH, CELL_HEIGHT,
        (column + index) * CELL_WIDTH * SCALE, row * CELL_HEIGHT * SCALE, CELL_WIDTH * SCALE, CELL_HEIGHT * SCALE,
      );
    });
  };

  let drawn = '';
  const type = (time: number): void => {
    const turned = time >= CUES.clockTurn;
    const rows = NOTICE_ROWS.map(({ label, value }, index) => {
      const shown = index === NOTICE_ROWS.length - 1 && turned ? NOTICE_CLOCK_AFTER_TURN : value;
      const line = value ? label.padEnd(17) + shown : label;
      const count = Math.max(0, Math.floor((time - CUES.noticeLines[index]) * NOTICE_TYPE_RATE));
      return { line: line.slice(0, count), typing: count > 0 && count < line.length };
    });
    const cursor = Math.floor(time * 2.4) % 2 === 0;
    const state = `${rows.map(({ line }) => line).join('|')}${cursor}${turned}`;
    if (state === drawn) return;
    drawn = state;
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, page.width, page.height);
    let last = 0;
    rows.forEach(({ line }, index) => {
      const row = index === 0 ? 3 : 4 + index * 2;
      write(line, 6, row);
      if (line) last = index;
    });
    if (rows[0].line.length === NOTICE_ROWS[0].label.length) {
      pen.fillStyle = '#fff';
      pen.fillRect(6 * CELL_WIDTH * SCALE, 4.4 * CELL_HEIGHT * SCALE, 28 * CELL_WIDTH * SCALE, 2);
    }
    if (cursor || rows.some(({ typing }) => typing)) {
      const row = last === 0 ? 3 : 4 + last * 2;
      pen.fillStyle = '#fff';
      pen.fillRect((6 + rows[last].line.length) * CELL_WIDTH * SCALE + 3, row * CELL_HEIGHT * SCALE, 9, 14);
    }
    pageTexture.needsUpdate = true;
  };

  const tube = place(scene, new Mesh(new PlaneGeometry(.4, .3), new ShaderMaterial({
    uniforms: {
      page: { value: pageTexture }, watcher: { value: textures.warden }, time: { value: 0 }, presence: { value: 0 }, lampOn: { value: 0 }, jolt: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: TUBE_FRAGMENT,
  })), 0, 0, -.012);

  // Bezel: a thick plate with a rounded opening.
  const rounded = <T extends Path>(path: T, width: number, height: number, radius: number): T => {
    const x = width / 2;
    const y = height / 2;
    path.moveTo(-x + radius, -y);
    path.lineTo(x - radius, -y); path.quadraticCurveTo(x, -y, x, -y + radius);
    path.lineTo(x, y - radius); path.quadraticCurveTo(x, y, x - radius, y);
    path.lineTo(-x + radius, y); path.quadraticCurveTo(-x, y, -x, y - radius);
    path.lineTo(-x, -y + radius); path.quadraticCurveTo(-x, -y, -x + radius, -y);
    return path;
  };
  const plate = rounded(new Shape(), .8, .46, .03);
  plate.holes.push(rounded(new Path(), .375, .28, .03));
  const plastic = surface(undefined, 0x6d7470);
  place(scene, new Mesh(new ExtrudeGeometry(plate, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .012, bevelSegments: 3 }), plastic), 0, 0, -.01);
  const badge = place(scene, new Mesh(new PlaneGeometry(.082, .0145), new MeshBasicMaterial({
    map: painted(164, 29, (label) => {
      label.fillStyle = '#7a1018'; label.fillRect(0, 0, 164, 29);
      label.fillStyle = '#c9c5b6'; label.font = 'bold 17px "Courier New", monospace'; label.textBaseline = 'middle'; label.fillText('CLAIMS INTAKE', 14, 16);
    }, false),
    color: 0x6a7476,
  })), -.135, -.178, .036);
  badge.renderOrder = 1;
  const power = place(scene, new Mesh(new PlaneGeometry(.007, .007), new MeshBasicMaterial({ color: new Color(3, .2, .2) })), .17, -.178, .036);

  const vent = new MeshBasicMaterial({ color: 0x030506 });
  for (let slot = 0; slot < 11; slot += 1) block(scene, vent, [.1, .006, .004], [.275, .13 - slot * .017, .033]);
  for (const x of [-.36, .36]) for (const y of [-.19, .19]) block(scene, vent, [.009, .009, .004], [x, y, .033]);

  const desk = block(scene, surface(textures.steel, 0x50493f), [2, .04, 1.2], [0, -.26, .4], 1.7);
  desk.receiveShadow = true;
  const board = surface(undefined, 0x596062);
  block(scene, board, [.44, .024, .17], [0, -.225, .24]).rotation.x = .1;
  const cap = surface(undefined, 0x9a9d94);
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 14; column += 1) {
      block(scene, cap, [.0235, .012, .026], [-.193 + column * .0285 + row * .004, -.208 - row * .0032, .185 + row * .033]).rotation.x = .1;
    }
  }
  const glow = place(scene, new PointLight(0x43cbe0, .28, 2.4, 1.5), 0, .02, .26);
  const behind = place(scene, new PointLight(0xffe6b8, 0, 3, 1.4), .3, .3, 1);
  place(scene, new AmbientLight(0x36545c, .3));

  return {
    scene,
    camera,
    pose(time, grade, comfort, aspect) {
      type(time);
      const push = (time - 26) / 13 * comfort.motion + (1 - comfort.motion) * .6;
      const late = smooth(35.6, 38.9, time) * comfort.motion;
      camera.position.set(
        -.07 + push * .055 + drift(time, 6) * .004 * comfort.motion,
        .028 - push * .012 + drift(time, 7) * .003 * comfort.motion,
        .74 - push * .1 - late * .055,
      );
      fitLens(camera, 24, aspect, 2);
      camera.lookAt(-.008 + push * .012, -.008, 0);
      camera.rotation.z = -.014 + push * .02;

      const lampAt = CUES.watcherLamp;
      const on = time < lampAt ? 0 : comfort.flashes ? (time < lampAt + .22 ? (time % .11 < .055 ? 1 : .1) : 1) : smooth(lampAt, lampAt + .5, time);
      const { uniforms } = tube.material;
      uniforms.time.value = time;
      uniforms.presence.value = smooth(34.9, 36.9, time);
      uniforms.lampOn.value = on;
      const jolt = decay(time, CUES.clockTurn, 7) + (time < 26.5 ? 1 - smooth(26, 26.5, time) : 0) + (time > 38.6 ? smooth(38.6, 39, time) : 0);
      uniforms.jolt.value = comfort.flashes ? jolt : jolt * .2;
      glow.intensity = .27 + .02 * Math.sin(time * 63);
      behind.intensity = on * .3;
      power.material.color.setRGB(3, .2, .2);

      grade.exposure = 1.35;
      grade.bloom = .6;
      grade.split = .035 + uniforms.jolt.value * .25;
      grade.vignette = .8;
      grade.fade = track(time, [[26, .7], [26.4, 0]]);
    },
  };
}
