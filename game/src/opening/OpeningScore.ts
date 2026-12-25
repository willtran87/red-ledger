import { CUES, NOTICE_ROWS, NOTICE_TYPE_RATE, OPENING_DURATION } from './timeline';
import { LOOP_FOLD, makeBuffer, type ScoreSounds, type SoundName } from './scoreSounds';
import { sequence } from './sequence';

export interface ScoreBuses {
  readonly music: AudioNode;
  readonly effects: AudioNode;
}

type Envelope = readonly (readonly [number, number])[];

interface VoiceOptions {
  readonly type?: OscillatorType;
  readonly at: number;
  readonly until: number;
  readonly pitch: number;
  /** Pitch keys as [time, hertz], glided exponentially. */
  readonly glide?: Envelope;
  readonly level: Envelope;
  readonly lowpass?: Envelope;
  readonly detune?: number;
  readonly pan?: number;
  readonly hall?: number;
}

interface PlayOptions {
  readonly at: number;
  readonly level: number;
  readonly rate?: number;
  readonly pan?: number;
  readonly hall?: number;
  readonly room?: number;
  readonly lowpass?: number;
}

/** Beat of the fall. The three title cards land four beats apart. */
const BEAT = .45;
const FIRST_BEAT = CUES.cards[0].at - BEAT * 10;
const D1 = 36.71;
const semitones = (steps: number): number => 2 ** (steps / 12);

/**
 * The opening's music and sound, synthesized on the browser's audio clock.
 * Three sections pass through their own gates so the score can stop dead at a cut.
 */
export class OpeningScore {
  private readonly output: GainNode;
  private readonly effects: GainNode;
  private readonly gates: readonly GainNode[];
  private readonly effectGates: readonly GainNode[];
  private readonly hall: ConvolverNode;
  private readonly room: ConvolverNode;
  private readonly drive: WaveShaperNode;
  private readonly sources: AudioScheduledSourceNode[] = [];
  private start = 0;
  private from = 0;
  private section = 0;
  private stopped = false;

  constructor(private readonly context: BaseAudioContext, buses: ScoreBuses, private readonly sounds: ScoreSounds) {
    this.output = context.createGain();
    this.effects = context.createGain();
    this.output.connect(buses.music);
    this.effects.connect(buses.effects);
    this.output.gain.value = .92;
    this.effects.gain.value = .8;
    this.gates = [0, 1, 2].map(() => this.gain(1, this.output));
    this.effectGates = [0, 1, 2].map(() => this.gain(1, this.effects));
    this.hall = this.reverb(4.6, 2.3, .55);
    this.room = this.reverb(.7, 5, .3);
    this.drive = context.createWaveShaper();
    this.drive.curve = Float32Array.from({ length: 1025 }, (_unused, index) => Math.tanh((index / 512 - 1) * 2.6) / Math.tanh(2.6));
  }

  /** Schedules everything against the audio clock. `at` is the clock time of the first frame; `from` joins partway in. */
  play(at: number, from = 0): void {
    this.start = at;
    this.from = from;
    this.sectionOne();
    this.sectionTwo();
    this.sectionThree();
  }

  stop(fade = .35): void {
    if (this.stopped) return;
    this.stopped = true;
    const now = this.context.currentTime;
    for (const node of [this.output, this.effects]) {
      node.gain.cancelScheduledValues(now);
      node.gain.setValueAtTime(node.gain.value, now);
      node.gain.linearRampToValueAtTime(0, now + fade);
    }
    this.sources.forEach((source) => { try { source.stop(now + fade + .02); } catch { /* It had already finished. */ } });
    globalThis.setTimeout(() => {
      this.output.disconnect();
      this.effects.disconnect();
    }, (fade + .1) * 1000);
  }

  // 03:17 to the end of the corridor.
  private sectionOne(): void {
    this.section = 0;
    const [first, second, third] = CUES.lightning;

    this.bed('white', 0, 13.1, [[0, 0], [3, .1], [12.9, .125], [13.1, 0]], 'bandpass', 2600, .35, .15);
    this.bed('white', 0, 13.1, [[0, 0], [3, .035], [13, .04], [13.1, 0]], 'highpass', 6200, .5, -.2);
    this.bed('brown', 0, 13.2, [[0, 0], [2.5, .3], [13, .32], [13.2, 0]], 'lowpass', 240, .7);
    this.bed('white', 12.9, 39.1, [[12.9, 0], [13.2, .05], [25.5, .05], [27, .026], [38.6, .03], [39, 0]], 'lowpass', 620, .6);
    this.sound('thunderFar', { at: first.at + .75, level: .75, hall: .25 });
    this.sound('thunderNear', { at: second.at + .12, level: .95, hall: .4 });
    this.sound('thunderFar', { at: third.at + .5, level: .6, rate: .8, lowpass: 420 });

    // Two notes a semitone apart hold the whole first act together.
    this.voice({ type: 'sawtooth', at: 2, until: 39, pitch: D1, level: [[2, 0], [9, .17], [24, .14], [34, .2], [38.8, .24], [39, 0]], lowpass: [[2, 90], [12, 170], [26, 120], [38, 300]], pan: -.2 });
    this.voice({ type: 'sawtooth', at: 2, until: 39, pitch: D1 * 2, detune: 7, level: [[2, 0], [9, .08], [24, .07], [38.8, .12], [39, 0]], lowpass: [[2, 120], [12, 260], [26, 170], [38, 420]], pan: .25, hall: .2 });
    this.voice({ type: 'sawtooth', at: 10.7, until: 15, pitch: D1 * semitones(1), level: [[10.7, 0], [11.4, .22], [15, 0]], lowpass: [[10.7, 90], [11.4, 420], [15, 90]], hall: .4 });
    this.voice({ at: 10.8, until: 14.5, pitch: 55, glide: [[10.8, 62], [14.4, 27]], level: [[10.8, 0], [10.95, .5], [14.5, 0]] });
    this.motif([[2.7, 0], [4.1, 3], [5.5, 1], [8.9, 0], [10.2, -4]], .15);

    // The desk.
    for (const [index, ring] of CUES.rings.entries()) {
      const cut = index === CUES.rings.length - 1;
      this.sound(cut ? 'ringCut' : 'ring', { at: ring.at, level: .62, room: .5, hall: .06, pan: .12 });
    }
    for (let tick = 13.5; tick < 24; tick += 1) this.sound('tick', { at: tick, level: .085, room: .7, pan: -.35 });
    this.voice({ type: 'sawtooth', at: 19.4, until: 24.4, pitch: D1 * 4 * semitones(1), level: [[19.4, 0], [21.6, .032], [24, .05], [24.4, 0]], lowpass: [[19.4, 300], [24, 900]], detune: -9, hall: .6, pan: .4 });
    this.sound('relay', { at: CUES.terminalWake, level: .5, room: .4, pan: -.2 });
    this.voice({ type: 'sawtooth', at: CUES.terminalWake, until: 39, pitch: 60, level: [[24.2, 0], [24.5, .035], [38.9, .035], [39, 0]], lowpass: [[24.2, 500], [39, 500]] });
    this.voice({ at: CUES.terminalWake, until: 26, pitch: 300, glide: [[24.2, 240], [25.4, 3900]], level: [[24.2, 0], [24.3, .02], [26, 0]], pan: -.2 });

    // The notice types itself.
    const jitter = sequence(77);
    CUES.noticeLines.forEach((at, row) => {
      const { label, value } = NOTICE_ROWS[row];
      const line = value ? label.padEnd(17) + value : label;
      [...line].forEach((letter, index) => {
        if (letter === ' ') return;
        this.sound('key', { at: at + index / NOTICE_TYPE_RATE, level: .13 + jitter() * .06, rate: .85 + jitter() * .35, room: .25, pan: (index / line.length - .5) * .5 });
      });
      const settled = at + line.length / NOTICE_TYPE_RATE;
      this.sound('thump', { at: settled, level: .2 + row * .07, hall: .3 });
    });
    for (let tick = 0; tick < 12; tick += 1) this.sound('tick', { at: 27.2 + tick, level: .12 + tick * .018, room: .4 });
    for (let tick = 0; tick < 7; tick += 1) this.sound('tick', { at: 37.7 + tick * .18, level: .3, room: .3, rate: 1.1 });
    [0, 1, 6, 7].forEach((step, index) => this.voice({
      type: 'sawtooth', at: 32.6, until: 39, pitch: D1 * 8 * semitones(step), detune: index * 5 - 8, pan: index / 2 - .75,
      level: [[32.6, 0], [36, .013], [38.7, .05], [39, 0]], lowpass: [[32.6, 500], [36, 900], [38.9, 3200]], hall: .4,
    }));
    this.sound('relay', { at: CUES.clockTurn, level: .55, room: .3, hall: .2 });
    this.sound('thump', { at: CUES.clockTurn, level: .8, hall: .3 });
    this.sound('lamp', { at: CUES.watcherLamp, level: .85, room: .4, hall: .3, pan: .35 });
    this.shriek(CUES.watcherLamp + .02, 39, .085);

    // The corridor: the buzz thins as the tubes die.
    const alive = CUES.lampsOut.map((at, index): [number, number] => [at, .05 * (1 - (index + 1) / 11)]);
    const buzz: [number, number][] = [[39, 0], [39.15, .05]];
    alive.forEach(([at, level], index) => buzz.push([at - .01, index ? alive[index - 1][1] : .05], [at, level]));
    CUES.lastLampStutter.forEach((at) => buzz.push([at, .016], [at + .01, .002], [at + .23, .002], [at + .24, .02]));
    buzz.push([50.09, .02], [50.1, 0]);
    this.voice({ type: 'sawtooth', at: 39, until: 50.2, pitch: 120, level: buzz, lowpass: [[39, 2600], [50, 1400]] });
    this.voice({ type: 'square', at: 39, until: 50.2, pitch: 240.7, level: buzz.map(([at, level]) => [at, level * .28] as const), lowpass: [[39, 5200], [50, 2600]] });
    for (let step = 0; step < 5; step += 1) this.sound('step', { at: 39.3 + step * .571, level: .3 - step * .02, room: .5, hall: .12, pan: step % 2 ? .1 : -.1, rate: step % 2 ? 1.06 : 1 });
    CUES.lampsOut.forEach((at, index) => {
      const near = index / (CUES.lampsOut.length - 1);
      this.sound('breaker', { at, level: .4 + near * .55, hall: .55 - near * .3, lowpass: 700 + near * near * 7000, rate: .92 + near * .1 });
    });
    this.voice({ type: 'sawtooth', at: 41.4, until: 50.1, pitch: D1, level: [[41.4, 0], [45, .16], [50, .3], [50.1, 0]], lowpass: [[41.4, 90], [50, 520]] });
    for (let layer = 0; layer < 5; layer += 1) {
      const low = D1 * 2 * semitones(layer * 5 + (layer % 2));
      this.voice({
        type: 'sawtooth', at: 43.4, until: 50.1, pitch: low, glide: [[43.4, low], [50.05, low * semitones(13)]], detune: layer * 6 - 12, pan: layer / 2 - 1,
        level: [[43.4, 0], [46.5, .018], [49.9, .055], [50.1, 0]], lowpass: [[43.4, 260], [47, 900], [50, 4200]], hall: .25,
      });
    }
    let beat = 43.8;
    while (beat < 49.9) {
      this.sound('heart', { at: beat, level: .34 + (beat - 43.8) * .06 });
      beat += Math.max(.42, .92 - (beat - 43.8) * .09);
    }
    CUES.lastLampStutter.forEach((at, index) => {
      this.sound('zap', { at, level: .4, room: .5 });
      this.shriek(at + .24, at + .8, .035 + index * .025);
      this.sound('thump', { at: at + .24, level: .6 + index * .2, hall: .2 });
    });
    this.sound('breaker', { at: CUES.lastLampOut - .01, level: 1, hall: .12 });
    this.close(0, CUES.lastLampOut + .5, .5);
  }

  // The dark, and the fall out of it.
  private sectionTwo(): void {
    this.section = 1;
    this.sound('breath', { at: 51.3, level: .34, room: .35 });
    this.sound('heart', { at: 51.5, level: .4 });
    this.sound('heart', { at: 52.3, level: .4 });
    CUES.eyes.forEach((at, index) => this.sound('lamp', { at, level: .8, hall: .5, pan: [0, -.4, .45, -.75][index], rate: 1 - index * .03 }));
    this.sound('lamp', { at: CUES.eyes[3] + .12, level: .7, hall: .5, pan: .75 });
    const spread = sequence(12);
    for (let row = 0; row < 34; row += 1) {
      const far = row / 34;
      this.sound('lamp', { at: CUES.eyesFlood + row * .05 + spread() * .03, level: .62 * (1 - far * .75), hall: .35 + far * .5, pan: spread() * 1.8 - .9, rate: .9 + spread() * .25, lowpass: 9000 - far * 6500 });
    }
    // A choir that is really a building: open fifths, then the same semitone.
    [[0, -.6], [7, .6], [12, -.3], [13, .3], [19, 0], [24, -.8], [25, .8]].forEach(([step, pan], index) => this.voice({
      type: 'sawtooth', at: 54, until: 59.1, pitch: D1 * 2 * semitones(step), detune: index * 4 - 12, pan,
      level: [[54, 0], [55.6, .01], [57.6, .045], [58.9, .07], [59.1, 0]], lowpass: [[54, 200], [57.6, 1300], [59, 2600]], hall: .7,
    }));
    this.voice({ at: 52.6, until: 59, pitch: D1, level: [[52.6, 0], [55, .16], [58.9, .42], [59, 0]] });
    this.sound('breaker', { at: CUES.eyesRed, level: 1, hall: .6, rate: .7 });
    this.braam(CUES.eyesRed, 1.5, .5, [0, 12, 13]);
    this.bed('brown', 57.7, 60.2, [[57.7, 0], [59, 1], [60.2, 0]], 'lowpass', 300, .8);

    this.sound('collapse', { at: 58.92, level: 1, hall: .35 });
    this.bed('white', 59, 70, [[59, 0], [61.8, .16], [63.6, .18], [66.6, .06], [68, .05], [69.9, .22], [70, 0]], 'bandpass', 500, .8, 0, [[59, 260], [61.8, 1500], [63.6, 1700], [66.6, 620], [69.9, 2400]]);
    const pattern = [0, 0, 1, 0, 0, 3, 1, 0];
    for (let step = 0; FIRST_BEAT + step * BEAT / 4 < 69.9; step += 1) {
      const at = FIRST_BEAT + step * BEAT / 4;
      if (at < 59.2) continue;
      const swell = Math.min(1, (at - 58) / 6);
      const pitch = D1 * 2 * semitones(pattern[step % 8]);
      this.voice({
        type: 'sawtooth', at, until: at + .12, pitch, level: [[at, 0], [at + .008, .13 * swell], [at + .11, .015], [at + .12, 0]],
        lowpass: [[at, 500 + swell * 1900], [at + .1, 260]], pan: step % 2 ? .3 : -.3, hall: .08,
      });
      if (step % 4 === 0) this.sound('drum', { at, level: (step % 8 === 0 ? .62 : .4) * swell, hall: .16 });
      if (step % 16 === 14) this.sound('drum', { at, level: .32 * swell, rate: 1.35, hall: .16 });
    }
    CUES.cards.forEach(({ at }, index) => {
      this.braam(at, 1.55, .82 + index * .09, [[0, 12, 19, 24], [0, 12, 15, 24], [1, 13, 20, 25]][index]);
      this.sound('slam', { at, level: .9, hall: .35 });
    });
    for (let layer = 0; layer < 6; layer += 1) {
      const low = D1 * 4 * semitones([0, 3, 7, 12, 13, 19][layer]);
      this.voice({
        type: 'sawtooth', at: CUES.irisOpen, until: 70, pitch: low, glide: [[68.05, low], [69.98, low * semitones(12)]], detune: layer * 7 - 18, pan: layer / 2.5 - 1,
        level: [[68.05, 0], [68.4, .035], [69.95, .1], [70, 0]], lowpass: [[68.05, 700], [70, 7000]], hall: .3,
      });
    }
    this.close(1, 70, .05);
  }

  // 03:21, and the stamp.
  private sectionThree(): void {
    this.section = 2;
    this.sound('tick', { at: 70.75, level: .34, room: .25 });
    this.sound('tick', { at: 71.5, level: .3, room: .25, rate: .94 });
    this.sound('cock', { at: 72, level: .42, room: .35 });
    const slam = CUES.titleSlam;
    this.sound('slam', { at: slam, level: 1.15, hall: .6 });
    this.sound('drum', { at: slam, level: 1, rate: .7, hall: .5 });
    this.sound('thunderNear', { at: slam + .05, level: .6, hall: .3 });
    this.voice({ at: slam, until: slam + 3.6, pitch: 60, glide: [[slam, 74], [slam + 3.4, 26]], level: [[slam, 0], [slam + .012, .75], [slam + 3.6, 0]] });
    this.braam(slam, 4.2, 1, [0, 12, 19, 24, 27]);
    this.motif([[74.9, 0], [76.1, 3], [77.3, 1], [79.1, 0]], .13);
    [[75, 12], [76.2, 15], [77.4, 13], [79.2, 12]].forEach(([at, step], index, notes) => {
      const end = index === notes.length - 1 ? 83.6 : notes[index + 1][0] + .5;
      [0, 7].forEach((stack) => this.voice({
        type: 'sawtooth', at, until: end, pitch: D1 * semitones(step + stack * (index === 2 ? 0 : 1)), detune: stack - 4, pan: stack ? .35 : -.35,
        level: [[at, 0], [at + .35, .075], [end - .6, .06], [end, 0]], lowpass: [[at, 260], [at + .6, 720], [end, 220]], hall: .45,
      }));
    });
    this.voice({ type: 'sawtooth', at: 74, until: OPENING_DURATION, pitch: D1, level: [[74, 0], [76, .15], [81, .13], [84, 0]], lowpass: [[74, 160], [79, 240], [84, 90]] });
    this.bed('brown', 73, 84, [[73, 0], [74.5, .16], [81, .14], [84, 0]], 'lowpass', 190, .7);
  }

  private motif(notes: readonly (readonly [number, number])[], level: number): void {
    for (const [at, step] of notes) {
      const pitch = D1 * 8 * semitones(step);
      [[1, 1, 3.4], [2.01, .32, 1.9], [3.02, .12, 1.1], [5.4, .05, .5]].forEach(([ratio, share, length]) => this.voice({
        at, until: at + length, pitch: pitch * ratio, level: [[at, 0], [at + .006, level * share], [at + .16, level * share * .5], [at + length, 0]], hall: .9, pan: step / 12,
      }));
    }
  }

  /** Brass the size of a loading bay. */
  private braam(at: number, length: number, level: number, steps: readonly number[]): void {
    const { context } = this;
    const body = context.createBiquadFilter();
    body.type = 'lowpass';
    body.Q.value = .8;
    this.keys(body.frequency, [[at, 160], [at + .07, 2300], [at + length * .4, 760], [at + length, 120]]);
    const swell = this.gain(0);
    this.keys(swell.gain, [[at, 0], [at + .02, level * .8], [at + length * .35, level * .55], [at + length, 0]]);
    const shaper = context.createWaveShaper();
    shaper.curve = this.drive.curve;
    body.connect(shaper).connect(swell);
    swell.connect(this.gates[this.section]);
    swell.connect(this.gain(.45, this.hallInput()));
    steps.forEach((step, index) => {
      for (const detune of [-11, 9]) {
        const tone = context.createOscillator();
        tone.type = 'sawtooth';
        tone.frequency.value = D1 * semitones(step);
        tone.detune.value = detune + index * 3;
        tone.connect(this.gain(.19 / Math.sqrt(index + 1), body));
        this.run(tone, at, at + length + .02);
      }
    });
  }

  private shriek(at: number, until: number, level: number): void {
    [0, 1, 2.4, 6].forEach((step, index) => this.voice({
      type: 'sawtooth', at, until, pitch: 1174.7 * semitones(step), glide: [[at, 1174.7 * semitones(step - .6)], [until, 1174.7 * semitones(step + .5)]], detune: index * 11, pan: index / 1.5 - 1,
      level: [[at, 0], [at + .015, level], [at + (until - at) * .5, level * .55], [until, 0]], lowpass: [[at, 5200], [until, 2600]], hall: .35,
    }));
  }

  private voice(options: VoiceOptions): void {
    if (options.until <= this.from) return;
    const { context } = this;
    const tone = context.createOscillator();
    tone.type = options.type ?? 'sine';
    tone.frequency.value = options.pitch;
    if (options.glide) this.keys(tone.frequency, options.glide, true);
    tone.detune.value = options.detune ?? 0;
    const level = this.gain(0);
    this.keys(level.gain, options.level);
    let last: AudioNode = tone;
    if (options.lowpass) {
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      this.keys(filter.frequency, options.lowpass, true);
      last = tone.connect(filter);
    }
    last.connect(level);
    this.route(level, this.gates[this.section], options.pan ?? 0, options.hall ?? 0, 0);
    this.run(tone, options.at, options.until + .02);
  }

  private sound(name: SoundName, options: PlayOptions): void {
    if (options.at < this.from) return;
    const source = this.context.createBufferSource();
    source.buffer = this.sounds[name];
    source.playbackRate.value = options.rate ?? 1;
    const level = this.gain(options.level);
    if (options.lowpass) {
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = options.lowpass;
      source.connect(filter).connect(level);
    } else source.connect(level);
    this.route(level, this.effectGates[this.section], options.pan ?? 0, options.hall ?? 0, options.room ?? 0);
    this.run(source, options.at);
  }

  private bed(
    name: 'white' | 'brown', at: number, until: number, level: Envelope, type: BiquadFilterType, frequency: number, q: number, pan = 0, sweep?: Envelope,
  ): void {
    const source = this.context.createBufferSource();
    source.buffer = this.sounds[name];
    source.loop = true;
    source.loopStart = LOOP_FOLD;
    source.loopEnd = this.sounds[name].duration;
    const filter = this.context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    if (sweep) this.keys(filter.frequency, sweep, true);
    const gain = this.gain(0);
    this.keys(gain.gain, level);
    source.connect(filter).connect(gain);
    this.route(gain, this.effectGates[this.section], pan, 0, 0);
    this.run(source, at, until + .02);
  }

  private route(node: AudioNode, gate: AudioNode, pan: number, hall: number, room: number): void {
    let last = node;
    if (Math.abs(pan) > .01 && typeof this.context.createStereoPanner === 'function') {
      const panner = this.context.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      last = node.connect(panner);
    }
    last.connect(gate);
    if (hall > 0) last.connect(this.gain(hall, this.hallInput()));
    if (room > 0) last.connect(this.gain(room, this.roomInput()));
  }

  private readonly wet = new Map<string, GainNode>();
  private hallInput(): AudioNode { return this.wetInput('hall', this.hall, this.gates); }
  private roomInput(): AudioNode { return this.wetInput('room', this.room, this.effectGates); }
  /** Each section feeds its own reverb, so a hard cut takes the tail with it. */
  private wetInput(name: string, template: ConvolverNode, gates: readonly GainNode[]): AudioNode {
    const key = `${name}${this.section}`;
    let input = this.wet.get(key);
    if (!input) {
      input = this.gain(1);
      const convolver = this.context.createConvolver();
      convolver.normalize = false;
      convolver.buffer = template.buffer;
      input.connect(convolver).connect(gates[this.section]);
      this.wet.set(key, input);
    }
    return input;
  }

  private close(section: number, at: number, over: number): void {
    for (const gate of [this.gates[section], this.effectGates[section]]) {
      gate.gain.setValueAtTime(1, this.when(at - over));
      gate.gain.linearRampToValueAtTime(0, this.when(at));
    }
  }

  private run(source: AudioScheduledSourceNode, at: number, until?: number): void {
    if (until !== undefined && until <= this.from) return;
    source.start(this.when(at));
    if (until !== undefined) source.stop(this.when(until));
    this.sources.push(source);
  }

  /** Audio clocks reject times before zero, which a late join would otherwise ask for. */
  private when(at: number): number { return Math.max(0, this.start + at); }

  private gain(value: number, target?: AudioNode): GainNode {
    const node = this.context.createGain();
    node.gain.value = value;
    if (target) node.connect(target);
    return node;
  }

  private keys(param: AudioParam, envelope: Envelope, exponential = false): void {
    envelope.forEach(([at, value], index) => {
      const when = this.when(at);
      if (index === 0) param.setValueAtTime(value, when);
      else if (exponential) param.exponentialRampToValueAtTime(Math.max(.001, value), when);
      else param.linearRampToValueAtTime(value, when);
    });
  }

  private reverb(seconds: number, falloff: number, level: number): ConvolverNode {
    const convolver = this.context.createConvolver();
    const states = [sequence(501), sequence(907)];
    const held = [0, 0];
    convolver.normalize = false;
    const buffer = makeBuffer(this.context.sampleRate, seconds, 2, (time, channel) => {
      const share = time / seconds;
      const damping = .25 + share * .68;
      held[channel] = held[channel] * damping + (states[channel]() * 2 - 1) * (1 - damping);
      return held[channel] * Math.exp(-share * falloff * 2.6) * Math.min(1, time * 90) * (1 - share);
    });
    // Match the energy of the tail to a fixed level at any sample rate.
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      const energy = Math.sqrt(data.reduce((sum, value) => sum + value * value, 0));
      for (let index = 0; index < data.length; index += 1) data[index] *= level / energy;
    }
    convolver.buffer = buffer;
    return convolver;
  }
}
