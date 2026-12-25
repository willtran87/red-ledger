import { sequence } from './sequence';

const RATE = 44_100;
const TAU = Math.PI * 2;
/** Looped noise overlaps its own start by this many seconds, so the loop has no seam. */
export const LOOP_FOLD = .1;

export function makeBuffer(rate: number, seconds: number, channels: number, fill: (time: number, channel: number) => number): AudioBuffer {
  const buffer = new AudioBuffer({ length: Math.ceil(seconds * rate), numberOfChannels: channels, sampleRate: rate });
  for (let channel = 0; channel < channels; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let index = 0; index < data.length; index += 1) data[index] = fill(index / rate, channel);
  }
  return buffer;
}

const buffer = (seconds: number, channels: number, fill: (time: number, channel: number) => number): AudioBuffer => makeBuffer(RATE, seconds, channels, fill);

function noise(seconds: number, seed: number, memory: number): AudioBuffer {
  const next = sequence(seed);
  let held = 0;
  const made = buffer(seconds, 1, () => {
    held = held * memory + (next() * 2 - 1) * (1 - memory);
    return held * (memory ? 5.5 : 1);
  });
  const data = made.getChannelData(0);
  const fold = Math.floor(RATE * LOOP_FOLD);
  for (let index = 0; index < fold; index += 1) {
    const amount = index / fold;
    data[data.length - fold + index] = data[data.length - fold + index] * (1 - amount) + data[index] * amount;
  }
  return made;
}

// Each one-shot is a small physical guess: strikes, partials, and filtered noise.
const hiss = (seed: number) => { const next = sequence(seed); return () => next() * 2 - 1; };
const low = (cutoff: number) => {
  const amount = 1 - Math.exp(-TAU * cutoff / RATE);
  let held = 0;
  return (value: number, scale = 1) => { held += (value - held) * Math.min(1, amount * scale); return held; };
};
const fall = (time: number, speed: number): number => Math.exp(-time * speed);
const strike = (time: number, partials: readonly (readonly [number, number, number])[]): number => (
  partials.reduce((sum, [pitch, level, speed]) => sum + Math.sin(TAU * pitch * time) * level * fall(time, speed), 0)
);

const bell = (time: number): number => {
  const hammer = 1 / 21;
  let sum = 0;
  for (let back = 0; back < 5; back += 1) {
    const hit = Math.floor(time / hammer) - back;
    if (hit < 0) break;
    const age = time - hit * hammer;
    const gong = hit % 2 ? 1 : 1.247;
    sum += strike(age, [[1046 * gong, .3, 15], [2093 * gong * 1.004, .16, 24], [3190 * gong, .1, 34], [5230 * gong, .05, 60]]);
  }
  return sum;
};
const ringNoise = hiss(3);
const ring = (): AudioBuffer => buffer(2.6, 1, (time) => (time < 1.9 ? bell(time) : strike(time - 1.9, [[1046, .3, 5], [1304, .22, 6], [2098, .1, 9]])) * .8 + ringNoise() * .003 * fall(time, 1));
// The last ring is pulled down and cut, as if something had answered.
const ringCut = (): AudioBuffer => buffer(1.3, 1, (time) => {
  const bend = time < .86 ? time : .86 + (time - .86) * (1 - (time - .86) * 1.5);
  return time > 1.05 ? 0 : bell(bend) * .8 * (time > 1.03 ? (1.05 - time) / .02 : 1);
});

const thunder = (seed: number, seconds: number, crack: number): AudioBuffer => {
  const states = [hiss(seed), hiss(seed + 50)];
  const rumble = [low(150), low(150)];
  const deeper = [low(70), low(70)];
  const lobes = sequence(seed + 9);
  const rolls = Array.from({ length: 7 }, (_unused, index) => ({ at: index * seconds * .1 + lobes() * .4, level: .4 + lobes() * .6, width: .3 + lobes() * .5 }));
  return buffer(seconds, 2, (time, channel) => {
    const raw = states[channel]();
    const envelope = rolls.reduce((sum, roll) => sum + roll.level * Math.exp(-(((time - roll.at) / roll.width) ** 2)), 0) * fall(time, 1.7 / seconds * 2.4);
    const body = deeper[channel](rumble[channel](raw, 1 + 5 * fall(time, 5)), 1 + 6 * fall(time, 4)) * 7;
    return Math.tanh(body * envelope * 1.5 + raw * crack * fall(time, 16) * (Math.sin(time * 190) > -.4 ? 1 : .2)) * .8 * Math.min(1, (seconds - time) * 2);
  });
};

const tickNoise = hiss(9);
const keyNoise = hiss(14);
const keyLow = low(3200);
const relayNoise = hiss(21);
const relayLow = low(1900);
const lampNoise = hiss(33);
const breakerNoise = hiss(41);
const breakerLow = low(1500);
const stepNoise = hiss(55);
const stepLow = low(520);
const zapNoise = hiss(61);
const breathNoise = hiss(71);
const breathLow = low(1400);
const breathHigh = low(320);
const drumNoise = hiss(81);
const drumLow = low(420);
const slamNoise = hiss(91);
const slamLow = low(2400);
const cockNoise = hiss(95);
const fallNoise = [hiss(101), hiss(151)];
const fallLow = [low(260), low(260)];
const chunks = sequence(131);
const impacts = Array.from({ length: 26 }, () => ({ at: chunks() ** 1.7 * 2.6, level: .25 + chunks() * .75, side: chunks() }));
const sweep = (time: number, from: number, to: number, speed: number): number => Math.sin(TAU * (to * time + (from - to) * (1 - Math.exp(-time * speed)) / speed));

const RECIPES = {
  white: () => noise(5, 11, 0),
  brown: () => noise(7, 23, .985),
  ring,
  ringCut,
  thunderFar: () => thunder(201, 5.5, 0),
  thunderNear: () => thunder(301, 6, .9),
  tick: () => buffer(.09, 1, (time) => strike(time, [[2650, .5, 130], [4180, .3, 170], [1220, .3, 90]]) + tickNoise() * .35 * fall(time, 420)),
  key: () => buffer(.07, 1, (time) => keyLow(keyNoise()) * fall(time, 110) * 1.5 + strike(time, [[980, .25, 120], [2350, .14, 160]])),
  relay: () => buffer(.5, 1, (time) => relayLow(relayNoise()) * fall(time, 55) * 1.6 + strike(time, [[92, .8, 16], [410, .2, 40], [1730, .12, 60]])),
  thump: () => buffer(1, 1, (time) => sweep(time, 96, 38, 13) * fall(time, 5.5) * Math.min(1, time * 400)),
  heart: () => buffer(.7, 1, (time) => sweep(time, 78, 44, 22) * fall(time, 13) * .9 + (time > .2 ? sweep(time - .2, 66, 40, 22) * fall(time - .2, 14) * .6 : 0)),
  lamp: () => buffer(.7, 1, (time) => (
    lampNoise() * fall(time, 260) * .7 + strike(time, [[1510, .3, 55], [3240, .18, 80], [212, .5, 30]])
    + (time > .045 ? (Math.sin(TAU * 120 * time) + .5 * Math.sin(TAU * 240 * time) + .3 * Math.sin(TAU * 2060 * time)) * .07 * fall(time - .045, 5) : 0)
    + (time > .045 ? lampNoise() * fall(time - .045, 300) * .4 : 0)
  )),
  breaker: () => buffer(1.8, 1, (time) => Math.tanh((
    breakerLow(breakerNoise(), 1 + 3 * fall(time, 40)) * fall(time, 22) * 2.6 + sweep(time, 120, 41, 16) * fall(time, 4.6) * 1.1
    + strike(time, [[187, .4, 9], [311, .26, 11], [523, .2, 14], [1187, .14, 20], [1893, .1, 26]])
  ) * 1.3) * .8),
  step: () => buffer(.3, 1, (time) => stepLow(stepNoise()) * fall(time, 34) * 3 + strike(time, [[88, .5, 40]]) + (time > .05 ? stepNoise() * .05 * fall(time - .05, 70) : 0)),
  zap: () => buffer(.3, 1, (time) => zapNoise() * (Math.sin(TAU * 120 * time) > .3 ? 1 : .12) * fall(time, 15) * .6 + Math.sign(Math.sin(TAU * 120 * time)) * .2 * fall(time, 12)),
  breath: () => buffer(1.5, 1, (time) => {
    const air = breathLow(breathNoise());
    const shape = time < .6 ? Math.sin(time / .6 * Math.PI) ** 1.5 : time > .72 ? Math.sin((time - .72) / .78 * Math.PI) ** .8 * .8 : 0;
    return (air - breathHigh(air)) * shape * 1.4 * (1 + .25 * Math.sin(time * 90));
  }),
  drum: () => buffer(1.3, 1, (time) => Math.tanh((sweep(time, 150, 52, 24) * fall(time, 6) * 1.2 + drumLow(drumNoise()) * fall(time, 26) * 3) * 1.3) * .85),
  slam: () => buffer(2.6, 1, (time) => Math.tanh((
    slamLow(slamNoise(), .25 + 2 * fall(time, 9)) * fall(time, 6) * 2.8 + sweep(time, 170, 34, 11) * fall(time, 2.3) * 1.5
    + strike(time, [[143, .5, 7], [229, .3, 9], [371, .22, 12], [617, .16, 16]])
  ) * 1.4) * .9),
  cock: () => buffer(.5, 1, (time) => (
    (cockNoise() * .5 + strike(time, [[1900, .4, 1], [3100, .3, 1]])) * fall(time, 90)
    + (time > .19 ? (cockNoise() * .8 + strike(time - .19, [[820, .5, 1], [1420, .4, 1], [2750, .3, 1]])) * fall(time - .19, 48) : 0)
  )),
  collapse: () => buffer(4.2, 2, (time, channel) => {
    const raw = fallNoise[channel]();
    const hits = impacts.reduce((sum, { at, level, side }) => (
      time < at ? sum : sum + level * fall(time - at, 13) * (channel ? side : 1 - side) * 1.6
    ), 0);
    return Math.tanh(fallLow[channel](raw, 1 + 7 * fall(time, 2.6)) * (hits * 3.2 + 3 * fall(time, 1.7)) + sweep(time, 90, 24, 2.4) * fall(time, 1.3) * .9) * .85;
  }),
};

export type SoundName = keyof typeof RECIPES;
export type ScoreSounds = Readonly<Record<SoundName, AudioBuffer>>;

/** Renders every sound, letting the page breathe between them. Needs no audio permission. */
export async function renderScoreSounds(): Promise<ScoreSounds> {
  const sounds: Partial<Record<SoundName, AudioBuffer>> = {};
  for (const [name, make] of Object.entries(RECIPES) as [SoundName, () => AudioBuffer][]) {
    sounds[name] = make();
    await new Promise((resolve) => { globalThis.setTimeout(resolve, 0); });
  }
  return sounds as ScoreSounds;
}
