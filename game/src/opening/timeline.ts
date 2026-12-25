// One clock drives the picture, the score, and the captions. Every cue both of them share lives here,
// so a lamp can never go out before or after the sound of it going out.

export type ShotId = 'campus' | 'desk' | 'notice' | 'corridor' | 'dark' | 'descent' | 'hush' | 'title';

export interface ShotSpan {
  readonly id: ShotId;
  readonly start: number;
  readonly end: number;
}

export const SHOTS: readonly ShotSpan[] = [
  { id: 'campus', start: 0, end: 13 },
  { id: 'desk', start: 13, end: 26 },
  { id: 'notice', start: 26, end: 39 },
  { id: 'corridor', start: 39, end: 51 },
  { id: 'dark', start: 51, end: 59 },
  { id: 'descent', start: 59, end: 70 },
  { id: 'hush', start: 70, end: 72.6 },
  { id: 'title', start: 72.6, end: 84 },
];

export const OPENING_DURATION = SHOTS[SHOTS.length - 1].end;
/** The title falls to black, and from here the main menu comes up through it. */
export const HANDOFF_START = 83;

export const CUES = {
  lightning: [
    { at: 6.6, power: .75 },
    { at: 10.9, power: 1 },
    { at: 19.5, power: .8 },
  ],
  rings: [
    { at: 14.2, duration: 1.9 },
    { at: 18.1, duration: 1.9 },
    { at: 22, duration: 1.05 },
  ],
  terminalWake: 24.2,
  noticeLines: [27, 28.9, 30.1, 31.3, 32.7, 34.4],
  /** The terminal clock turns from 03:18 to 03:19. */
  clockTurn: 36.2,
  watcherLamp: 37.3,
  /** Corridor lamps die from the far end toward the camera. The last one stutters first. */
  lampsOut: [41.4, 42.7, 43.8, 44.7, 45.4, 46, 46.5, 46.9],
  lastLampStutter: [47.7, 48.6, 49.4],
  lastLampOut: 50.1,
  eyes: [52.6, 54, 54.7, 55.2],
  eyesFlood: 55.6,
  eyesRed: 57.7,
  cards: [
    { at: 63.6, until: 64.35, text: 'EVERY LOSS' },
    { at: 65.4, until: 66.15, text: 'MUST BE' },
    { at: 67.2, until: 68.05, text: 'ADJUSTED' },
  ],
  irisOpen: 68.05,
  titleSlam: 72.6,
} as const;

export interface Caption {
  readonly at: number;
  readonly until: number;
  readonly text: string;
  /** Clock readings are set larger and stand alone. */
  readonly kind: 'line' | 'clock';
}

export const CAPTIONS: readonly Caption[] = [
  { at: 2, until: 5.8, kind: 'line', text: 'Red Ledger Mutual. Regional office.' },
  { at: 7.6, until: 9.1, kind: 'clock', text: '03:17' },
  { at: 9.1, until: 12.6, kind: 'line', text: 'One adjuster on duty.' },
  { at: 20.4, until: 24, kind: 'line', text: 'That line was disconnected eleven years ago.' },
  { at: 39.6, until: 41.4, kind: 'clock', text: '03:19' },
  { at: 57.8, until: 58.9, kind: 'clock', text: '03:20' },
  { at: 70.7, until: 72.5, kind: 'clock', text: '03:21' },
];

/** Shown only when the player has turned sound captions on. */
export const SOUND_CAPTIONS: readonly { readonly at: number; readonly until: number; readonly text: string }[] = [
  { at: .8, until: 3.6, text: 'Heavy rain' },
  { at: 7.4, until: 9.6, text: 'Thunder' },
  { at: 14.2, until: 16.4, text: 'Telephone rings' },
  { at: 18.1, until: 20.2, text: 'Telephone rings' },
  { at: 22, until: 24, text: 'Ringing cuts off' },
  { at: 27, until: 29.4, text: 'Terminal types' },
  { at: 37.3, until: 38.9, text: 'A lamp clicks on behind you' },
  { at: 41.4, until: 44, text: 'Lights fail, one by one' },
  { at: 51.2, until: 52.6, text: 'Silence. Breathing' },
  { at: 52.6, until: 55, text: 'Lamps click on in the dark' },
  { at: 59, until: 61.4, text: 'The floor gives way' },
  { at: 72.6, until: 75, text: 'A stamp comes down' },
];

/** Read once per shot by assistive technology. */
export const SHOT_DESCRIPTIONS: Readonly<Record<ShotId, string>> = {
  campus: 'Night. Rain falls on an office campus. One window is lit.',
  desk: 'An empty desk. A telephone rings. Its cord hangs loose, plugged into nothing.',
  notice: 'A terminal types a first notice of loss. Location: this office. Cause: pending. Staff lost: one. Time of loss: 03:21. Current time: 03:18.',
  corridor: 'A long corridor. The lights go out one by one, coming closer. Figures stand where the light was.',
  dark: 'Darkness. Lamps switch on in place of eyes, hundreds of them, and turn red.',
  descent: 'The floor gives way to a shaft of files and brass machinery. A red eye opens at the bottom. Every loss must be adjusted.',
  hush: '03:21.',
  title: 'Red Ledger.',
};

export const NOTICE_ROWS: readonly { readonly label: string; readonly value: string }[] = [
  { label: 'FIRST NOTICE OF LOSS', value: '' },
  { label: 'LOCATION', value: 'THIS OFFICE' },
  { label: 'CAUSE', value: 'PENDING' },
  { label: 'STAFF LOST', value: '1' },
  { label: 'TIME OF LOSS', value: '03:21' },
  { label: 'CURRENT TIME', value: '03:18' },
];
export const NOTICE_CLOCK_AFTER_TURN = '03:19';
export const NOTICE_TYPE_RATE = 26;

export function shotAt(time: number): ShotSpan {
  return SHOTS.find((shot) => time < shot.end) ?? SHOTS[SHOTS.length - 1];
}

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
export const lerp = (from: number, to: number, amount: number): number => from + (to - from) * amount;
export const smooth = (from: number, to: number, value: number): number => {
  const amount = clamp01((value - from) / (to - from));
  return amount * amount * (3 - 2 * amount);
};
/** Full strength at the cue, then an exponential fall. Zero before it. */
export const decay = (time: number, at: number, rate: number): number => (time < at ? 0 : Math.exp(-(time - at) * rate));

/** Eases through keyed values: [[time, value], ...]. */
export function track(time: number, keys: readonly (readonly [number, number])[]): number {
  if (time <= keys[0][0]) return keys[0][1];
  for (let index = 1; index < keys.length; index += 1) {
    if (time <= keys[index][0]) {
      return lerp(keys[index - 1][1], keys[index][1], smooth(keys[index - 1][0], keys[index][0], time));
    }
  }
  return keys[keys.length - 1][1];
}

/** Lightning is two uneven strokes. With flashes off it becomes a single slow swell. */
export function lightningAt(time: number, flashes = true): number {
  let light = 0;
  for (const { at, power } of CUES.lightning) {
    light += flashes
      ? power * (decay(time, at, 14) * .7 + decay(time, at + .16, 5.5))
      : power * .32 * smooth(at - .1, at + .5, time) * (1 - smooth(at + .5, at + 1.8, time));
  }
  return light;
}

/** 0 to 1 while the phone is sounding. */
export function ringAt(time: number): number {
  for (const ring of CUES.rings) {
    if (time >= ring.at && time < ring.at + ring.duration) return 1;
  }
  return 0;
}
