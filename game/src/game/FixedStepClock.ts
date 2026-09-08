export class FixedStepClock {
  private remainderSeconds = 0;

  constructor(
    readonly stepSeconds: number,
    readonly maximumAdvanceSeconds = Number.POSITIVE_INFINITY,
  ) {
    if (!Number.isFinite(stepSeconds) || stepSeconds <= 0) {
      throw new RangeError('Fixed-step duration must be a positive finite number');
    }
    if (Number.isNaN(maximumAdvanceSeconds) || maximumAdvanceSeconds <= 0) {
      throw new RangeError('Maximum fixed-step advance must be positive');
    }
  }

  consume(elapsedSeconds: number): number {
    if (!Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) return 0;
    const elapsed = Math.min(elapsedSeconds, this.maximumAdvanceSeconds);
    const available = this.remainderSeconds + elapsed;
    const ticks = Math.floor((available + this.stepSeconds * 1e-9) / this.stepSeconds);
    this.remainderSeconds = Math.max(0, available - ticks * this.stepSeconds);
    return ticks;
  }

  reset(): void {
    this.remainderSeconds = 0;
  }
}
