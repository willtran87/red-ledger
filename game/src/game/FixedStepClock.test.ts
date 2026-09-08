import { describe, expect, it } from 'vitest';
import { FixedStepClock } from './FixedStepClock';

describe('FixedStepClock', () => {
  it('preserves fractional time across high-frequency advances', () => {
    const clock = new FixedStepClock(1 / 35);
    let ticks = 0;
    for (let frame = 0; frame < 60; frame += 1) ticks += clock.consume(1 / 60);
    expect(ticks).toBe(35);
  });

  it('combines partial ticks and clears them on reset', () => {
    const clock = new FixedStepClock(1 / 35);
    expect(clock.consume(1 / 70)).toBe(0);
    expect(clock.consume(1 / 70)).toBe(1);
    expect(clock.consume(1 / 70)).toBe(0);
    clock.reset();
    expect(clock.consume(1 / 70)).toBe(0);
  });

  it('rejects invalid input and caps a single runaway advance', () => {
    const clock = new FixedStepClock(1 / 35, 10);
    expect(clock.consume(Number.NaN)).toBe(0);
    expect(clock.consume(-1)).toBe(0);
    expect(clock.consume(60)).toBe(350);
  });
});
