import './opening.css';
import type { Comfort } from './kit';
import type { OpeningScore, ScoreBuses } from './OpeningScore';
import type { OpeningStage } from './OpeningStage';
import type { ScoreSounds } from './scoreSounds';
import {
  type Caption, CAPTIONS, HANDOFF_START, OPENING_DURATION, SHOT_DESCRIPTIONS, type ShotId, SOUND_CAPTIONS, shotAt, smooth,
} from './timeline';

export interface OpeningAudio extends ScoreBuses {
  readonly context: AudioContext;
}

export interface OpeningHost {
  readonly comfort: Comfort;
  readonly soundCaptions: boolean;
  /** Set on a first visit: browsers allow no sound until the player presses something. */
  readonly waitForPress: boolean;
  /** Called inside a press. Undefined where the browser has no audio. */
  unlockAudio(): OpeningAudio | undefined;
  /** Silences everything while the tab is hidden. */
  holdAudio(hidden: boolean): void;
  /** The picture has begun to dissolve into the menu. */
  handoff(): void;
}

export type OpeningResult = 'finished' | 'skipped' | 'failed';
type OpeningState = 'gate' | 'loading' | 'playing' | 'closing' | 'closed';

/** Moments that show everything each shot can draw, so no shader is compiled mid-shot. */
const WARM_UP: readonly (readonly [ShotId, number])[] = [
  ['campus', 0], ['campus', 6.7], ['desk', 13], ['desk', 25], ['notice', 26], ['notice', 38], ['corridor', 39], ['corridor', 49],
  ['dark', 52], ['dark', 58], ['descent', 59], ['descent', 64], ['descent', 69], ['hush', 71], ['title', 72.6], ['title', 80],
];
/** Preparation may take a while on a slow machine, but it may not stand still for this long. */
const STALL_LIMIT_MS = 15_000;
/** Seconds per frame. Past the first the picture is simplified; if it stays past the second, the menu is better. */
const SLOW_FRAME = .12;
const UNWATCHABLE_FRAME = .22;
const HINT_MS = 2600;
const SKIP_FADE_MS = 420;
const SCORE_LEAD = .08;
/** The picture may drift this far from the sound before it jumps to catch up. */
const SYNC_LIMIT = .15;
/** Keys that work the keyboard or the computer, not the page: turning the sound up must not skip the opening. */
const PASS_THROUGH = /^(?:Shift|Control|Alt|AltGraph|Meta|OS|Fn|FnLock|CapsLock|NumLock|ScrollLock|F\d+|PrintScreen|Power|Sleep|WakeUp|Eject|(?:Audio|Microphone|Media|Brightness|Launch|Browser).*)$/;

const element = (tag: string, className: string, text = ''): HTMLElement => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};
const pause = (milliseconds: number): Promise<void> => new Promise((resolve) => { window.setTimeout(resolve, milliseconds); });

/** A key still held from skipping must not go on to press the menu button that takes focus. */
function ignoreHeldKey(): void {
  const held = new AbortController();
  const options = { capture: true, signal: held.signal };
  window.addEventListener('keyup', () => held.abort(), options);
  window.addEventListener('keydown', (event) => {
    if (!event.repeat) {
      held.abort();
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  }, options);
}

/** Plays the opening over the page, then hands over to the menu. Any failure ends it early and never escapes. */
export class OpeningCinematic {
  private readonly root = element('div', 'opening');
  private readonly canvas = document.createElement('canvas');
  private readonly gate = element('button', 'opening-gate');
  private readonly rule = element('i', 'opening-rule');
  private readonly caption = element('p', 'opening-caption');
  private readonly sound = element('p', 'opening-sound');
  private readonly description = element('p', 'visually-hidden');
  private readonly hint = element('span', 'opening-hint');
  private readonly skipButton = element('button', 'opening-skip', 'Skip');
  private readonly listeners = new AbortController();
  private state: OpeningState = 'closed';
  private settle: (result: OpeningResult) => void = () => undefined;
  private stage?: OpeningStage;
  private sounds?: ScoreSounds;
  private Score?: typeof OpeningScore;
  private score?: OpeningScore;
  private audio?: OpeningAudio;
  private scoreStart = 0;
  private heard = 0;
  private quietFor = 0;
  private time = 0;
  private last = 0;
  private frame = 0;
  private hintUntil = 0;
  private hintTimer = 0;
  private stallTimer = 0;
  private prepared = 0;
  private handedOff = false;
  private slowness = 0;

  constructor(private readonly host: OpeningHost) {
    const touch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const { root, gate, hint } = this;
    root.id = 'opening';
    root.tabIndex = -1;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Opening');
    this.canvas.setAttribute('aria-hidden', 'true');
    for (const button of [gate, this.skipButton]) button.setAttribute('type', 'button');
    gate.append(
      element('strong', '', touch ? 'Tap to begin' : 'Press any key'),
      this.rule,
      element('span', '', 'Best with sound on'),
    );
    hint.textContent = touch ? 'Tap again to skip' : 'Press again to skip';
    for (const live of [this.caption, this.description]) live.setAttribute('aria-live', 'polite');
    this.sound.setAttribute('aria-hidden', 'true');
    this.caption.append(element('span', ''));
    const controls = element('div', 'opening-controls');
    controls.append(hint, this.skipButton);
    root.append(this.canvas, gate, this.sound, this.caption, this.description, controls);
  }

  play(): Promise<OpeningResult> {
    const { signal } = this.listeners;
    document.body.append(this.root);
    this.enter(this.host.waitForPress ? 'gate' : 'loading');
    if (this.host.waitForPress) this.gate.focus({ preventScroll: true });
    else this.begin();
    window.addEventListener('keydown', (event) => this.onKey(event), { capture: true, signal });
    window.addEventListener('keyup', (event) => {
      event.stopImmediatePropagation();
      if (event.key !== 'Tab' && !PASS_THROUGH.test(event.key)) event.preventDefault();
    }, { capture: true, signal });
    window.addEventListener('resize', () => this.fit(), { signal });
    document.addEventListener('visibilitychange', () => {
      this.host.holdAudio(document.hidden);
      this.watchForStall();
      this.startOrFail();
    }, { signal });
    this.root.addEventListener('click', (event) => {
      if (event.target === this.skipButton) this.skip();
      else this.press();
    }, { signal });
    this.root.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'touch') this.reveal(false);
    }, { signal });
    this.canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.close('failed');
    }, { signal });
    this.progress(0);
    this.prepare().catch(() => this.close('failed'));
    return new Promise((resolve) => { this.settle = resolve; });
  }

  /** Any key, tap, or controller button: starts the opening, then asks before skipping it. */
  press(): void {
    if (this.state === 'gate') this.begin();
    else if (this.state === 'playing') {
      if (performance.now() < this.hintUntil) this.skip();
      else this.reveal(true);
    }
  }

  skip(): void { this.close('skipped'); }

  /** Clears the opening away at once, with no handover, when something more urgent needs the screen. */
  cancel(): void { this.finish('failed'); }

  /** Jumps to a time in seconds; the score starts again from there. Also used by tests and while tuning shots. */
  seek(time: number): void {
    this.time = time;
    this.score?.stop(.02);
    this.score = undefined;
  }

  private begin(): void {
    this.audio = this.host.unlockAudio();
    this.enter('loading');
    this.root.focus({ preventScroll: true });
    this.startOrFail();
  }

  private startOrFail(): void { this.start().catch(() => this.close('failed')); }

  private async prepare(): Promise<void> {
    const reel = await import('./reel');
    this.progress(.12);
    const [textures, sounds] = await Promise.all([reel.loadTextures(), reel.renderScoreSounds()]);
    if (this.over) {
      Object.values(textures).forEach((texture) => texture.dispose());
      return;
    }
    this.progress(.4);
    this.sounds = sounds;
    this.Score = reel.OpeningScore;
    const stage = new reel.OpeningStage(this.canvas, textures, this.host.comfort);
    this.stage = stage;
    this.fit();
    for (const [index, [shot, time]] of WARM_UP.entries()) {
      await pause(0);
      if (this.over) return;
      stage.warm(shot, time);
      if (index === 1 && !this.keepsUp(stage, time)) throw new Error('This device cannot draw the opening fast enough');
      this.progress(.4 + .6 * (index + 1) / WARM_UP.length);
    }
    this.root.dataset.ready = '';
    await this.start();
  }

  private keepsUp(stage: OpeningStage, time: number): boolean {
    const cost = (): number => Math.min(stage.cost(time), stage.cost(time));
    if (cost() < SLOW_FRAME) return true;
    stage.simplify();
    this.fit();
    return cost() < UNWATCHABLE_FRAME;
  }

  /** Runs once the player and the picture are ready and the tab is showing, whichever comes last. */
  private async start(): Promise<void> {
    if (this.state !== 'loading' || !('ready' in this.root.dataset) || document.hidden) return;
    this.enter('playing');
    const context = this.audio?.context;
    if (context && context.state !== 'running') await Promise.race([context.resume().catch(() => undefined), pause(500)]);
    if (this.over) return;
    if (context?.state === 'running') this.startScore(context);
    this.reveal(false);
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.step);
  }

  private readonly step = (now: number): void => {
    if (this.over) return;
    this.frame = requestAnimationFrame(this.step);
    try {
      this.advance(Math.max(0, now - this.last) / 1000);
      this.last = now;
      this.stage?.render(Math.min(this.time, OPENING_DURATION - .001));
      this.present();
      if (this.time >= OPENING_DURATION) this.finish('finished');
    } catch {
      this.close('failed');
    }
  };

  /** Frame time drives the picture smoothly; the audio clock gently corrects it. */
  private advance(sinceLast: number): void {
    // A long gap means the tab was hidden, and the sound was held for just as long.
    const elapsed = Math.min(.1, sinceLast);
    this.time += elapsed;
    this.slowness += (elapsed - this.slowness) * .04;
    if (this.slowness > .045) {
      this.slowness = -1;
      if (this.stage?.simplify()) this.fit();
    }
    const context = this.audio?.context;
    if (!context) return;
    if (!this.score) {
      if (context.state === 'running') this.startScore(context);
      return;
    }
    const heard = context.currentTime - this.scoreStart - (context.outputLatency || context.baseLatency || 0);
    const stalled = this.quietFor > 1;
    this.quietFor = heard > this.heard ? 0 : this.quietFor + elapsed;
    this.heard = heard;
    if (this.quietFor > 1) return;
    if (stalled) {
      // The picture went on without the sound, so the score starts again from where the picture is now.
      this.seek(this.time);
      return;
    }
    const gap = heard - this.time;
    this.time += Math.abs(gap) > SYNC_LIMIT ? gap : gap * .06;
  }

  private startScore(context: AudioContext): void {
    if (!this.Score || !this.sounds || !this.audio) return;
    this.score = new this.Score(context, this.audio, this.sounds);
    this.scoreStart = context.currentTime + SCORE_LEAD - this.time;
    this.heard = -Infinity;
    this.score.play(this.scoreStart, this.time);
  }

  private present(): void {
    const { time, root } = this;
    const shot = shotAt(time).id;
    if (root.dataset.shot !== shot) {
      root.dataset.shot = shot;
      this.description.textContent = SHOT_DESCRIPTIONS[shot];
    }
    const showing = CAPTIONS.find(({ at, until }) => time >= at && time < until);
    this.show(this.caption.firstElementChild as HTMLElement, showing);
    this.caption.dataset.kind = showing?.kind ?? '';
    if (this.host.soundCaptions) this.show(this.sound, SOUND_CAPTIONS.find(({ at, until }) => time >= at && time < until));
    if (time >= HANDOFF_START) {
      this.handOff();
      root.style.opacity = String(1 - smooth(HANDOFF_START, OPENING_DURATION, time));
    }
  }

  private show(node: HTMLElement, caption?: Pick<Caption, 'text'>): void {
    const text = caption?.text ?? '';
    if (node.textContent !== text) node.textContent = text;
  }

  private fit(): void {
    if (!this.stage) return;
    const ratio = window.devicePixelRatio || 1;
    const { clientWidth, clientHeight } = this.root;
    // Widescreen on a desktop, squarer as the window narrows so a phone still gets a tall picture.
    const aspect = Math.min(2.39, Math.max(1, clientWidth / clientHeight * 1.5));
    const width = Math.min(clientWidth, clientHeight * aspect);
    const picture = this.stage.resize(width * ratio, width / aspect * ratio);
    this.canvas.style.width = `${picture.width * picture.scale / ratio}px`;
    this.canvas.style.height = `${picture.height * picture.scale / ratio}px`;
    this.root.style.setProperty('--opening-bar', `${Math.max(0, (clientHeight - width / aspect) / 2)}px`);
  }

  private onKey(event: KeyboardEvent): void {
    event.stopImmediatePropagation();
    if (event.key === 'Tab') {
      this.reveal(false);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || PASS_THROUGH.test(event.key)) return;
    event.preventDefault();
    if (event.repeat) return;
    const chosen = document.activeElement === this.skipButton && (event.key === 'Enter' || event.key === ' ');
    if (event.key === 'Escape' || chosen) this.skip();
    else this.press();
  }

  /** Shows the skip control for a moment. When asking, the next press skips. */
  private reveal(asking: boolean): void {
    if (this.state !== 'playing') return;
    if (asking) this.hintUntil = performance.now() + HINT_MS;
    this.root.dataset.controls = performance.now() < this.hintUntil ? 'asking' : 'shown';
    window.clearTimeout(this.hintTimer);
    this.hintTimer = window.setTimeout(() => { delete this.root.dataset.controls; }, HINT_MS);
  }

  private get over(): boolean { return this.state === 'closing' || this.state === 'closed'; }

  private enter(state: OpeningState): void {
    this.state = state;
    this.root.dataset.state = state;
  }

  private progress(amount: number): void {
    this.prepared = amount;
    this.rule.style.setProperty('--opening-ready', String(amount));
    this.watchForStall();
  }

  /** Browsers slow the timers of a hidden tab on purpose, so only visible time counts as standing still. */
  private watchForStall(): void {
    window.clearTimeout(this.stallTimer);
    if (this.prepared < 1 && !document.hidden) this.stallTimer = window.setTimeout(() => this.close('failed'), STALL_LIMIT_MS);
  }

  private handOff(): void {
    if (this.handedOff) return;
    this.handedOff = true;
    this.host.handoff();
  }

  private close(result: OpeningResult): void {
    if (this.over) return;
    this.enter('closing');
    this.root.style.removeProperty('opacity');
    cancelAnimationFrame(this.frame);
    this.score?.stop(SKIP_FADE_MS / 1000);
    this.handOff();
    window.setTimeout(() => this.finish(result), SKIP_FADE_MS);
  }

  private finish(result: OpeningResult): void {
    if (this.state === 'closed') return;
    this.enter('closed');
    cancelAnimationFrame(this.frame);
    window.clearTimeout(this.hintTimer);
    window.clearTimeout(this.stallTimer);
    this.listeners.abort();
    // In a tab left during the fade the sound is still held, and nothing else would release it.
    if (document.hidden) document.addEventListener('visibilitychange', () => this.host.holdAudio(document.hidden), { once: true });
    ignoreHeldKey();
    this.score?.stop(.05);
    this.root.remove();
    try { this.stage?.dispose(); } catch { /* The graphics context is already gone. */ }
    this.settle(result);
  }
}
