import {
  AmbientLight,
  Color,
  FogExp2,
  Mesh,
  MeshBasicMaterial,
  type MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
} from 'three';
import {
  block, drift, figure, fitLens, halo, painted, place, sequence, type Shot, surface, type Textures, type TextureName, wetFloor,
} from '../kit';
import { CUES, decay, smooth, track } from '../timeline';

const WIDTH = 2.7;
const HEIGHT = 2.75;
const SPACING = 4.6;
const LAMPS = CUES.lampsOut.length + 1;
const lampZ = (index: number): number => -1.6 - index * SPACING;
const END = lampZ(LAMPS - 1) - 3.2;

/** When a lamp dies. Lamp 0 hangs over the camera and goes last. */
const diesAt = (index: number): number => (index === 0 ? CUES.lastLampOut : CUES.lampsOut[LAMPS - 1 - index]);

function lampLevel(index: number, time: number, flashes: boolean): number {
  const end = diesAt(index);
  if (time >= end) return 0;
  const hum = .95 + .05 * Math.sin(time * 58 + index);
  if (index === 0) {
    const steady = time < CUES.lastLampStutter[0] ? 1 : .72;
    if (!flashes) return steady * (1 - smooth(end - 1.4, end, time));
    const dark = CUES.lastLampStutter.some((at) => time >= at && time < at + .24);
    return dark ? 0 : steady * hum;
  }
  // Each tube stutters once on its way out.
  if (flashes && time > end - .2 && time < end - .11) return .12;
  return hum;
}

export function corridorShot(textures: Textures): Shot {
  const scene = new Scene();
  const fog = new FogExp2(0x020405, .012);
  scene.fog = fog;
  const camera = new PerspectiveCamera(46, 2.39, .05, 90);
  const length = -END + 6;
  const middle = END / 2 + 3;

  const wall = surface(textures.corridorWall, 0xb9c2bf);
  const skirting = surface(undefined, 0x1a1f21);
  block(scene, wall, [.1, HEIGHT, length], [-WIDTH / 2 - .05, HEIGHT / 2, middle], 1.38);
  block(scene, wall, [.1, HEIGHT, length], [WIDTH / 2 + .05, HEIGHT / 2, middle], 1.38);
  [-1, 1].forEach((side) => block(scene, skirting, [.03, .14, length], [side * (WIDTH / 2 - .012), .07, middle]));
  const ceiling = surface(textures.acoustic, 0x7f8a89);
  block(scene, ceiling, [WIDTH, .1, length], [0, HEIGHT + .05, middle], 1.2);
  block(scene, surface(textures.carpet, 0x555f63), [WIDTH, .1, length], [0, -.05, middle], 1.35);
  block(scene, wall, [WIDTH, HEIGHT, .1], [0, HEIGHT / 2, END], 1.38);
  const polish = wetFloor(WIDTH, length, { ripple: 0, strength: .85, tone: 0xcfdada, puddles: .2 });
  place(scene, polish.mesh, 0, .006, middle);

  // Doors, frames, and grid rails give the eye something to count.
  const door = new MeshBasicMaterial().color.setHex(0x8f9896);
  for (let index = 0; index < LAMPS - 1; index += 1) {
    const z = lampZ(index) - SPACING / 2;
    const side = index % 2 === 0 ? -1 : 1;
    const leaf = new Mesh(new PlaneGeometry(1.14, 2.16), surface(textures.doorOffice, door));
    place(scene, leaf, side * (WIDTH / 2 - .006), 1.08, z).rotation.y = -side * Math.PI / 2;
    [-.6, .6].forEach((offset) => block(scene, skirting, [.05, 2.2, .06], [side * (WIDTH / 2 - .02), 1.1, z + offset]));
    block(scene, skirting, [.05, .06, 1.26], [side * (WIDTH / 2 - .02), 2.22, z]);
    block(scene, skirting, [WIDTH, .035, .05], [0, HEIGHT - .01, z]);
  }
  const far = new Mesh(new PlaneGeometry(1.24, 2.3), surface(textures.doorArchive, 0x9aa3a1));
  place(scene, far, 0, 1.15, END + .06);
  const exit = place(scene, new Mesh(new PlaneGeometry(.66, .2), new MeshBasicMaterial({
    map: painted(66, 20, (pen) => {
      pen.fillStyle = '#3a0407'; pen.fillRect(0, 0, 66, 20);
      pen.fillStyle = '#ffffff'; pen.font = 'bold 17px "Courier New", monospace'; pen.textBaseline = 'middle'; pen.fillText('EXIT', 12, 11);
    }),
    color: new Color(2.2, .2, .22),
    fog: false,
  })), 0, 2.5, END + .07);
  const exitHalo = place(scene, halo(new Color(1, .07, .08), 2.6, .5), 0, 2.45, END + .2);

  const lamps = Array.from({ length: LAMPS }, (_unused, index) => {
    const z = lampZ(index);
    block(scene, skirting, [.66, .05, 1.34], [0, HEIGHT - .01, z]);
    const tube = place(scene, new Mesh(new PlaneGeometry(.54, 1.2), new MeshBasicMaterial({ color: 0xffffff, fog: false })), 0, HEIGHT - .04, z);
    tube.rotation.x = Math.PI / 2;
    const light = place(scene, new PointLight(0xdcefe9, 0, 9.5, 1.35), 0, HEIGHT - .3, z);
    const glow = place(scene, halo(new Color(.72, .92, .9), 2.1, 0), 0, HEIGHT - .16, z);
    return { index, tube, light, glow };
  });

  // Emergency lights wake where the tubes died, and show what is standing there.
  const cast: TextureName[] = ['officer', 'warden', 'counsel', 'clerk', 'subrogator'];
  const next = sequence(26);
  const ranks = Array.from({ length: LAMPS - 1 }, (_unused, offset) => {
    const index = offset + 1;
    const z = lampZ(index);
    const light = place(scene, new PointLight(0xff1c24, 0, 7, 1.3), index % 2 ? 1.05 : -1.05, 2.25, z - 1.5);
    const glow = place(scene, halo(new Color(1, .06, .07), 1.7, 0), index % 2 ? 1.18 : -1.18, 2.3, z - 1.5);
    const slots = index % 2 ? [-.82, .06, .84] : [-.42, .5];
    const figures = slots.map((x, slot) => {
      const name = cast[(index * 2 + slot) % cast.length];
      const body = figure(textures[name], 1.86 + next() * .22, 0x3b3f40, true) as Mesh<PlaneGeometry, MeshLambertMaterial>;
      return place(scene, body, x + (next() - .5) * .14, 0, z + .3 + next() * .9);
    });
    return { index, light, glow, figures };
  });

  // The one that is closer every time the last lamp stutters.
  const caller = place(scene, figure(textures.officer, 2.08, 0x20262a, true) as Mesh<PlaneGeometry, MeshLambertMaterial>, .06, 0, -6);
  const ambient = place(scene, new AmbientLight(0x5f7d84, .1));

  return {
    scene,
    camera,
    pose(time, grade, comfort, aspect) {
      const walk = smooth(38.4, 41.9, time);
      const stepping = (1 - smooth(41.2, 41.9, time)) * comfort.motion;
      const retreat = smooth(43.6, 47.2, time) * comfort.motion;
      const bob = Math.sin((time - 39) * Math.PI * 1.75);
      const wide = 1 - Math.min(1, aspect / 2.39);
      camera.position.set(
        bob * .022 * stepping + drift(time, 9) * .02 * comfort.motion,
        1.56 + Math.abs(bob) * .034 * stepping + drift(time, 8) * .012 * comfort.motion,
        2.7 - walk * 2.1 * comfort.motion + retreat * 2.5,
      );
      // Backing away while the lens closes in: the far end grows as the walls hold still.
      fitLens(camera, 47 - retreat * 17 + wide * 6, aspect);
      camera.lookAt(camera.position.x * .4 + drift(time, 10) * .05 * comfort.motion, 1.4, END);
      camera.rotation.z += retreat * .012;

      lamps.forEach(({ index, tube, light, glow }) => {
        const level = lampLevel(index, time, comfort.flashes);
        tube.material.color.setRGB(.02 + level * 2.5, .025 + level * 2.9, .03 + level * 2.8);
        light.intensity = level * 2.9;
        glow.material.uniforms.strength.value = level * .26;
      });
      ranks.forEach(({ index, light, glow, figures }) => {
        const since = time - diesAt(index);
        const wake = smooth(.22, .62, since) * (1 - smooth(CUES.lastLampOut - .06, CUES.lastLampOut, time));
        light.intensity = wake * 1.5;
        glow.material.uniforms.strength.value = wake * .5;
        figures.forEach((body) => { body.visible = since > .2; });
      });
      const [first, second, third] = CUES.lastLampStutter;
      caller.visible = time > first + .12;
      caller.position.z = time < second + .12 ? -4.1 : time < third + .12 ? -1.7 : .95;
      caller.position.x = time < second + .12 ? .34 : time < third + .12 ? -.2 : .1;
      polish.uniforms.time.value = time;
      const gone = time >= CUES.lastLampOut;
      ambient.intensity = gone ? 0 : .1;
      const exitLevel = gone ? 0 : 1;
      exit.visible = !gone;
      exitHalo.material.uniforms.strength.value = .5 * exitLevel;

      grade.exposure = 1.18;
      grade.bloom = .7;
      grade.vignette = .75;
      grade.split = .02 + retreat * .05;
      grade.grain = .05 + retreat * .02;
      grade.fade = gone ? 1 : track(time, [[39, .6], [39.5, 0]]);
      grade.shake = CUES.lampsOut.reduce((sum, at) => sum + decay(time, at, 9) * .16, 0);
    },
  };
}
