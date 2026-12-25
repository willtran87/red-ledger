import {
  AdditiveBlending,
  AmbientLight,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  FogExp2,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SpotLight,
  TubeGeometry,
  Vector3,
} from 'three';
import {
  block, drift, figure, fitLens, halo, lightCone, painted, place, sequence, type Shot, surface, type Textures,
} from '../kit';
import { CUES, decay, lerp, lightningAt, ringAt, smooth, track } from '../timeline';

const DESK = .75;
const RED = new Color(1, .07, .08);

/** Storm light and running water, seen through the office window. */
const WINDOW_FRAGMENT = /* glsl */`
  uniform float time;
  uniform float flash;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec3 color = mix(vec3(0.055, 0.2, 0.25), vec3(0.03, 0.07, 0.09), smoothstep(0.0, 0.9, vUv.y));
    float runs = 0.0;
    for (int i = 0; i < 3; i++) {
      float columns = 34.0 + float(i) * 19.0;
      float id = floor(vUv.x * columns);
      float h = hash(vec2(id, float(i)));
      float head = fract(h * 9.0 - time * (0.09 + h * 0.2));
      float trail = smoothstep(0.24, 0.0, vUv.y - head) * step(head, vUv.y);
      runs += trail * step(0.45, h) * smoothstep(0.5, 0.1, abs(fract(vUv.x * columns) - 0.5));
    }
    color *= 1.0 + runs * 0.9;
    color += vec3(0.7, 0.92, 1.0) * flash * 1.7;
    gl_FragColor = vec4(color * 1.6, 1.0);
  }`;

function telephone(): { group: Group; handset: Group; lens: Mesh<SphereGeometry, MeshBasicMaterial> } {
  const group = new Group();
  const shell = surface(undefined, 0x3b4246);
  const key = surface(undefined, 0xb9bbb2);
  const base = block(group, shell, [.23, .045, .21], [0, .024, 0]);
  base.rotation.x = .12;
  block(group, shell, [.075, .035, .19], [-.075, .055, 0]).rotation.x = .12;
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      const button = block(group, row === 3 && column !== 1 ? surface(undefined, 0x9b1c26) : key, [.022, .011, .017], [.012 + column * .032, .057 - row * .0035, -.055 + row * .029]);
      button.rotation.x = .12;
    }
  }
  const handset = new Group();
  const grip = surface(undefined, 0x454d52);
  block(handset, grip, [.036, .026, .15], [0, .028, 0]);
  block(handset, grip, [.052, .036, .05], [0, .012, -.085]);
  block(handset, grip, [.052, .036, .05], [0, .012, .085]);
  place(group, handset, -.075, .078, 0).rotation.x = .12;
  const lens = place(group, new Mesh(new SphereGeometry(.0095, 10, 8), new MeshBasicMaterial({ color: 0x300507 })), .095, .066, -.082);
  return { group, handset, lens };
}

/** A wall clock stopped short of the time on the form. */
function clockFace(): Mesh<PlaneGeometry, MeshBasicMaterial> {
  return new Mesh(new PlaneGeometry(.46, .46), new MeshBasicMaterial({
    transparent: true,
    map: painted(96, 96, (pen) => {
      pen.translate(48, 48);
      pen.fillStyle = '#14191b'; pen.beginPath(); pen.arc(0, 0, 47, 0, 7); pen.fill();
      pen.fillStyle = '#b9bdb4'; pen.beginPath(); pen.arc(0, 0, 41, 0, 7); pen.fill();
      pen.fillStyle = '#1d2023';
      for (let hour = 0; hour < 12; hour += 1) { pen.rotate(Math.PI / 6); pen.fillRect(-1.5, -38, 3, hour % 3 === 2 ? 9 : 5); }
      const hand = (angle: number, length: number, width: number, color: string): void => {
        pen.save(); pen.rotate(angle); pen.fillStyle = color; pen.fillRect(-width / 2, -length, width, length + 6); pen.restore();
      };
      hand((3 + 18 / 60) / 12 * Math.PI * 2, 21, 5, '#1d2023');
      hand(18 / 60 * Math.PI * 2, 33, 3.4, '#1d2023');
      hand(Math.PI * 1.72, 35, 1.6, '#d9232e');
    }),
    color: 0x4a585c,
  }));
}

export function deskShot(textures: Textures): Shot {
  const scene = new Scene();
  scene.fog = new FogExp2(0x04090b, .1);
  const camera = new PerspectiveCamera(32, 2.39, .02, 60);

  const wall = surface(textures.drywall, 0x69767a);
  const carpet = surface(textures.carpet, 0x788287);
  const metal = surface(textures.steel, 0x5d676c);
  const black = surface(undefined, 0x101416);
  const floor = block(scene, carpet, [16, .1, 16], [0, -.05, -3], 1.6);
  floor.receiveShadow = true;
  block(scene, wall, [16, 3, .1], [0, 1.5, -6.6], 1.6);
  block(scene, wall, [.1, 3, 16], [-4.6, 1.5, -2], 1.6);
  block(scene, surface(textures.acoustic, 0x3c4649), [16, .1, 16], [0, 2.95, -3], 1.2);

  // Window behind the desk: the only other light in the room.
  const glass = place(scene, new Mesh(new PlaneGeometry(4.4, 1.9), new ShaderMaterial({
    uniforms: { time: { value: 0 }, flash: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: WINDOW_FRAGMENT,
  })), 1.3, 1.62, -6.52);
  const slat = surface(undefined, 0x232b2e);
  const blinds = new Group();
  for (let index = 0; index < 26; index += 1) {
    const board = block(blinds, slat, [4.4, .008, .062], [0, .93 - index * .073, 0]);
    board.rotation.x = .5;
    board.castShadow = true;
  }
  place(scene, blinds, 1.3, 1.62, -6.4);
  [-.9, 1.3, 3.5].forEach((x) => block(scene, surface(undefined, 0x20272a), [.09, 2, .12], [x, 1.62, -6.44]));
  const storm = place(scene, new SpotLight(0x86cfe0, 60, 16, .62, .5, 1.1), 2.4, 3.6, -11);
  storm.target.position.set(.4, .2, 0);
  storm.castShadow = true;
  storm.shadow.mapSize.set(1024, 1024);
  storm.shadow.camera.near = 3;
  storm.shadow.camera.far = 16;
  storm.shadow.bias = -.002;
  scene.add(storm.target);
  const shafts = place(scene, new Mesh(new ConeGeometry(2.2, 6.6, 20, 1, true), lightCone(new Color(.3, .72, .82), .05)), 1, 1.5, -3.8);
  shafts.rotation.x = 1.36;

  // Rows of empty cubicles.
  const partition = surface(textures.acoustic, 0x56635f);
  const next = sequence(8);
  for (const [x, z] of [[-3.1, -3.2], [-.7, -3.7], [1.9, -3.4], [-2.2, -5.2], [.8, -5.3], [3.4, -5]] as const) {
    block(scene, partition, [1.9, 1.24, .06], [x, .62, z], 1.2).castShadow = true;
    block(scene, partition, [.06, 1.24, 1.2], [x + .95, .62, z + .6], 1.2).castShadow = true;
    block(scene, metal, [1.7, .05, .7], [x, .74, z + .4]);
    block(scene, black, [.42, .34, .3], [x - .3 + next() * .4, .94, z + .3]).rotation.y = next() - .5;
  }
  for (let index = 0; index < 4; index += 1) {
    const cabinet = place(scene, new Group(), -3.6 + index * .56, 0, -1.7);
    block(cabinet, metal, [.5, 1.32, .6], [0, .66, 0], 1.4).castShadow = true;
    for (let drawer = 0; drawer < 4; drawer += 1) {
      const pulled = index === 2 && drawer === 1 ? .2 : 0;
      block(cabinet, metal, [.45, .29, .03 + pulled], [0, .19 + drawer * .32, .31 + pulled / 2], 1.4);
      block(cabinet, surface(undefined, 0xa5a8a0), [.12, .03, .02], [0, .23 + drawer * .32, .335 + pulled]);
    }
  }
  const clock = place(scene, clockFace(), -1.95, 2.18, -6.53);

  // Seen for the length of one lightning stroke.
  const visitor = place(scene, figure(textures.apparition, 1.86, 0x0b1214), .12, 0, -6);

  // Desk.
  const top = block(scene, surface(textures.steel, 0x6c6256), [1.9, .05, .86], [0, DESK - .025, 0], 1.7);
  top.receiveShadow = true;
  top.castShadow = true;
  block(scene, metal, [.5, .7, .78], [-.66, .35, 0], 1.4).castShadow = true;
  block(scene, metal, [.05, .7, .78], [.92, .35, 0], 1.4).castShadow = true;
  block(scene, black, [1.3, .5, .03], [.2, .42, -.36]);

  const phone = telephone();
  place(scene, phone.group, .42, DESK, .08).rotation.y = -.32;
  phone.group.traverse((node) => { node.castShadow = true; });
  const alarm = place(scene, new PointLight(0xff1e28, 0, 2.4, 1.6), .55, DESK + .14, .06);
  const alarmHalo = place(scene, halo(RED, .5, 0), .5, DESK + .07, .03);

  // Its cord runs over the front edge and ends in the air.
  const cord = new Group();
  const cordMaterial = surface(undefined, 0x8d8f88);
  const over = new CatmullRomCurve3([
    new Vector3(.47, DESK + .012, .16), new Vector3(.6, DESK + .008, .27), new Vector3(.655, DESK + .01, .38), new Vector3(.668, DESK + .004, .428), new Vector3(.67, DESK - .04, .442),
  ]);
  scene.add(new Mesh(new TubeGeometry(over, 28, .0042, 6), cordMaterial));
  const hang = new CatmullRomCurve3([
    new Vector3(0, 0, 0), new Vector3(.004, -.1, .006), new Vector3(-.006, -.2, .002), new Vector3(.01, -.29, .008), new Vector3(0, -.345, .004),
  ]);
  cord.add(new Mesh(new TubeGeometry(hang, 28, .0042, 6), cordMaterial));
  block(cord, surface(undefined, 0xd8e4e4, 0x2a3436), [.026, .05, .018], [0, -.37, .004]);
  block(cord, surface(undefined, 0xc79a38, 0x4a3305), [.019, .018, .0195], [0, -.388, .004]);
  place(scene, cord, .67, DESK - .038, .442);

  // Lamp, papers, and the terminal that has not woken yet.
  const lampHead = place(scene, new Group(), -.12, DESK + .43, -.06);
  const shade = new Mesh(new CylinderGeometry(.035, .1, .13, 14, 1, true), surface(undefined, 0x6d1219));
  (shade.material as { side: number }).side = DoubleSide;
  lampHead.add(shade);
  const bulb = place(lampHead, new Mesh(new SphereGeometry(.03, 10, 8), new MeshBasicMaterial({ color: new Color(4, 2.9, 1.6) })), 0, -.045, 0);
  lampHead.rotation.z = -.22;
  block(scene, black, [.014, .42, .014], [-.27, DESK + .21, -.2]).rotation.z = -.05;
  block(scene, black, [.2, .014, .014], [-.19, DESK + .45, -.14]).rotation.y = -.65;
  block(scene, black, [.15, .02, .15], [-.27, DESK + .01, -.2]);
  const lamp = place(scene, new SpotLight(0xffc27a, 2.6, 3, .86, .55, 1.5), -.11, DESK + .42, -.06);
  lamp.target.position.set(.02, DESK, .06);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(512, 512);
  lamp.shadow.camera.near = .05;
  lamp.shadow.bias = -.002;
  scene.add(lamp.target);
  const bounce = place(scene, new PointLight(0xffa860, .32, 3, 1.6), 0, DESK + .2, .1);
  const pool = place(scene, new Mesh(new ConeGeometry(.42, .4, 24, 1, true), lightCone(new Color(1, .66, .34), .16)), -.06, DESK + .21, 0);
  pool.rotation.z = -.1;
  const sheet = surface(undefined, 0xc9c5b6);
  const pile = sequence(44);
  for (let index = 0; index < 9; index += 1) {
    const page = block(scene, sheet, [.21, .0035, .29], [-.02 + pile() * .02, DESK + .002 + index * .0036, .14 + pile() * .015]);
    page.rotation.y = .16 + (pile() - .5) * .12;
    page.receiveShadow = true;
  }
  const loose = block(scene, sheet, [.21, .002, .29], [.16, DESK + .002, -.2]);
  loose.rotation.y = -.5;
  block(scene, surface(textures.paper, 0xc9c5b6), [.24, .2, .31], [.76, DESK + .1, -.2], .3).castShadow = true;
  const mug = place(scene, new Mesh(new CylinderGeometry(.036, .034, .085, 14), surface(undefined, 0xaeb0a8)), .17, DESK + .043, .29);
  mug.castShadow = true;

  const terminal = place(scene, new Group(), -.62, DESK, -.08);
  terminal.rotation.y = .5;
  const shell = surface(undefined, 0x6d7470);
  block(terminal, shell, [.4, .33, .3], [0, .2, -.06]).castShadow = true;
  block(terminal, shell, [.3, .26, .16], [0, .19, -.26]);
  block(terminal, shell, [.42, .03, .2], [0, .02, .22]);
  const screen = place(terminal, new Mesh(new PlaneGeometry(.31, .23), new MeshBasicMaterial({ color: 0x05090a })), 0, .21, .0925);
  const screenGlow = place(terminal, new PointLight(0x46cfe6, 0, 4, 1.5), 0, .24, .34);
  const screenHalo = place(terminal, halo(new Color(.22, .8, .95), .9, 0), 0, .21, .12);

  // The chair is still turning.
  const chair = place(scene, new Group(), .14, 0, -.95);
  const hide = surface(undefined, 0x2c3336);
  block(chair, hide, [.5, .09, .48], [0, .5, 0]).castShadow = true;
  const back = block(chair, hide, [.48, .7, .08], [0, .93, .24]);
  back.rotation.x = .1;
  back.castShadow = true;
  block(chair, black, [.06, .3, .06], [0, .3, 0]);
  [-.28, .28].forEach((x) => block(chair, hide, [.05, .04, .3], [x, .72, .04]));

  // Dust hanging in the lamp light.
  const motes = new Group();
  const dust = sequence(71);
  const speck = new MeshBasicMaterial({ color: new Color(1, .74, .45), transparent: true, opacity: .5, blending: AdditiveBlending, depthWrite: false });
  const specks = Array.from({ length: 46 }, () => {
    const mote = new Mesh(new PlaneGeometry(.0024, .0024), speck);
    motes.add(mote);
    return { mote, x: (dust() - .5) * .8, y: dust() * .5, z: (dust() - .5) * .7, seed: dust() * 20 };
  });
  place(scene, motes, 0, DESK, 0);
  const under = place(scene, new PointLight(0x6fc3d6, 0, 2.2, 1.4), 1.25, .5, .95);
  const ambient = place(scene, new AmbientLight(0x4f7784, .32));

  const eye = new Vector3();
  const aim = new Vector3();
  return {
    scene,
    camera,
    pose(time, grade, comfort, aspect) {
      const flash = lightningAt(time, comfort.flashes);
      const ringing = ringAt(time);
      const wake = CUES.terminalWake;
      // Down past the phone to the loose plug, then up to the terminal as it wakes.
      const slide = smooth(13, 20, time);
      const fall = smooth(19.9, 21.9, time) * (1 - smooth(23.6, 25.4, time));
      const turn = smooth(23.7, 25.9, time);
      eye.set(lerp(1.5, 1.16, slide) - turn * .62, 1.14 - slide * .06 - fall * .33 - turn * .02, lerp(1.72, 1.36, slide) - turn * .28);
      aim.set(lerp(.18, .4, slide) + fall * .22 - turn * .86, lerp(1.0, .87, slide) - fall * .43 + turn * .06, lerp(-.6, 0, slide) + fall * .3 - turn * .2);
      if (comfort.motion < 1) {
        const stage = time < 20.4 ? 0 : time < 24 ? 1 : 2;
        eye.set([1.3, 1.16, .56][stage], [1.1, .78, 1.05][stage], [1.5, 1.4, 1.1][stage]);
        aim.set([.3, .62, -.45][stage], [.92, .46, .96][stage], [-.3, .3, -.2][stage]);
      }
      camera.position.set(
        eye.x + drift(time, 3) * .012 * comfort.motion, eye.y + drift(time, 4) * .009 * comfort.motion, eye.z,
      );
      fitLens(camera, 30, aspect);
      camera.lookAt(aim.x + drift(time, 5) * .008 * comfort.motion, aim.y, aim.z);

      glass.material.uniforms.time.value = time;
      glass.material.uniforms.flash.value = flash;
      storm.intensity = 60 + flash * 420;
      shafts.material.uniforms.strength.value = .05 + flash * .3;
      ambient.intensity = .32 + flash * .5;
      under.intensity = fall * .75;
      visitor.visible = flash > .09 && time > 19 && time < 21;

      const beat = ringing * (comfort.flashes ? (Math.sin(time * 40) > -.2 ? 1 : .35) : .8);
      phone.lens.material.color.setRGB(.2 + beat * 5, .02 + beat * .35, .025 + beat * .4);
      alarm.intensity = beat * .85;
      alarmHalo.material.uniforms.strength.value = beat * .7;
      phone.handset.position.x = -.075 + ringing * Math.sin(time * 131) * .0016 * comfort.motion;
      phone.handset.rotation.z = ringing * Math.sin(time * 117) * .02 * comfort.motion;
      cord.rotation.z = Math.sin(time * 1.9) * .05 + ringing * Math.sin(time * 60) * .008;
      cord.rotation.x = Math.sin(time * 1.3 + 1) * .03;
      chair.rotation.y = 2.5 + smooth(12, 19, time) * .7 * comfort.motion;
      clock.material.color.setHex(0x4a585c).multiplyScalar(1 + flash * 2.4);

      const catching = time < wake ? 0 : comfort.flashes ? (time < wake + .28 ? (Math.sin(time * 71) > 0 ? .7 : .1) : 1) : smooth(wake, wake + .8, time);
      const dying = 1 - catching * .93;
      screen.material.color.setRGB(.015 + catching * .1, .025 + catching * .75, .03 + catching * .95);
      screenGlow.intensity = catching * 1.1;
      screenHalo.material.uniforms.strength.value = catching * .2;
      lamp.intensity = 2.6 * dying;
      bounce.intensity = .32 * dying;
      bulb.material.color.setRGB(4 * dying, 2.9 * dying, 1.6 * dying);
      pool.material.uniforms.strength.value = .16 * dying;
      speck.opacity = .5 * dying;
      specks.forEach(({ mote, x, y, z, seed }) => {
        mote.position.set(x + Math.sin(time * .17 + seed) * .05, (y + time * .006 + seed) % .5, z + Math.cos(time * .13 + seed) * .04);
        mote.quaternion.copy(camera.quaternion);
      });

      grade.fade = track(time, [[13, .85], [13.9, 0]]);
      grade.exposure = 1.55;
      grade.bloom = .75;
      grade.flash = flash * .02;
      grade.flashColor = [.7, .92, 1];
      grade.shake = decay(time, wake, 6) * .1;
    },
  };
}
