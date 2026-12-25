import { describe, expect, it } from 'vitest';
import { drawLetters } from './lettering';
import {
  CAPTIONS, CUES, HANDOFF_START, lightningAt, NOTICE_CLOCK_AFTER_TURN, NOTICE_ROWS, NOTICE_TYPE_RATE, OPENING_DURATION,
  SHOT_DESCRIPTIONS, SHOTS, type ShotId, shotAt, SOUND_CAPTIONS,
} from './timeline';

const span = (id: ShotId) => SHOTS.find((shot) => shot.id === id)!;
const within = (id: ShotId, ...times: number[]) => times.forEach((time) => {
  expect(time, `${id} cue at ${time}`).toBeGreaterThanOrEqual(span(id).start);
  expect(time, `${id} cue at ${time}`).toBeLessThan(span(id).end);
});

describe('opening timeline', () => {
  it('cuts from shot to shot without a gap', () => {
    expect(SHOTS[0].start).toBe(0);
    SHOTS.slice(1).forEach((shot, index) => expect(shot.start).toBe(SHOTS[index].end));
    expect(shotAt(0).id).toBe('campus');
    expect(shotAt(OPENING_DURATION + 5).id).toBe('title');
    expect(HANDOFF_START).toBeLessThan(OPENING_DURATION);
    SHOTS.forEach(({ id }) => expect(SHOT_DESCRIPTIONS[id]).toBeTruthy());
  });

  it('keeps every cue inside the shot that shows it', () => {
    within('campus', CUES.lightning[0].at, CUES.lightning[1].at);
    within('desk', CUES.lightning[2].at, CUES.terminalWake, ...CUES.rings.map(({ at, duration }) => at + duration));
    within('notice', ...CUES.noticeLines, CUES.clockTurn, CUES.watcherLamp);
    within('corridor', ...CUES.lampsOut, ...CUES.lastLampStutter, CUES.lastLampOut);
    within('dark', ...CUES.eyes, CUES.eyesFlood, CUES.eyesRed);
    within('descent', ...CUES.cards.flatMap(({ at, until }) => [at, until]), CUES.irisOpen);
    expect(CUES.titleSlam).toBe(span('title').start);
  });

  it('finishes typing each line of the notice before the next one starts', () => {
    expect(CUES.noticeLines).toHaveLength(NOTICE_ROWS.length);
    NOTICE_ROWS.forEach(({ label, value }, row) => {
      const letters = value ? 17 + value.length : label.length;
      expect(CUES.noticeLines[row] + letters / NOTICE_TYPE_RATE).toBeLessThan(CUES.noticeLines[row + 1] ?? CUES.clockTurn);
    });
  });

  it('counts down to the loss without ever running backwards', () => {
    const value = (label: string) => NOTICE_ROWS.find((row) => row.label === label)!.value;
    const readings = [
      ...CAPTIONS.filter(({ kind }) => kind === 'clock').map(({ at, text }) => ({ at, text })),
      { at: CUES.noticeLines[5], text: value('CURRENT TIME') },
      { at: CUES.clockTurn, text: NOTICE_CLOCK_AFTER_TURN },
    ].sort((left, right) => left.at - right.at).map(({ text }) => text);
    expect(readings).toEqual([...readings].sort());
    expect(readings[0]).toBe('03:17');
    expect(readings[readings.length - 1]).toBe(value('TIME OF LOSS'));
  });

  it('never shows two captions at once', () => {
    for (const captions of [CAPTIONS, SOUND_CAPTIONS]) {
      captions.forEach(({ at, until }, index) => {
        expect(until).toBeGreaterThan(at);
        expect(until).toBeLessThanOrEqual(captions[index + 1]?.at ?? OPENING_DURATION);
      });
    }
  });

  it('turns lightning into a dim swell when flashes are off', () => {
    let brightest = 0;
    let steepest = 0;
    for (let time = 0; time < 26; time += 1 / 60) {
      brightest = Math.max(brightest, lightningAt(time, false));
      steepest = Math.max(steepest, Math.abs(lightningAt(time + 1 / 60, false) - lightningAt(time, false)));
    }
    expect(brightest).toBeLessThan(.35);
    expect(steepest).toBeLessThan(.02);
    expect(lightningAt(CUES.lightning[1].at)).toBeGreaterThan(.6);
  });

  it('can draw every letter on the title cards', () => {
    const pen = new Proxy({}, { get: () => () => undefined, set: () => true }) as CanvasRenderingContext2D;
    for (const text of [...CUES.cards.map((card) => card.text), 'RED LEDGER']) {
      expect(() => drawLetters(pen, text, 0, 0, 100, '#fff')).not.toThrow();
    }
  });
});
