import { describe, expect, it } from 'vitest';
import { CAMPAIGN } from '../data';
import type { CampaignUnlocks, MapPerformance, MapRecord } from './PersistenceSystem';
import {
  activeEffectsPresentation,
  advanceAssistiveGameplayGuidance,
  audioProfilePresentation,
  automapPanDelta,
  boundedReplayEntries,
  credentialMapCue,
  damageFlashPresentation,
  DIFFICULTY_OPTIONS,
  entryBriefingLabels,
  entryFieldOrderPresentation,
  entryObjectiveBriefing,
  entryObjectiveCue,
  formatRangeSetting,
  levelSelectRecordTracks,
  masteryAggregatePresentation,
  masteryPresentation,
  milestoneAwardAnnouncement,
  normalizeInterfacePreferences,
  preferredAnnouncement,
  recommendedOptionSettings,
  resolveReducedMotionSetting,
  resolveEquippedMilestoneSeal,
  resolveScreenShakeSetting,
  runVariantUiLabel,
  shouldPreviewDifficultyOnPointer,
  soundCaptionReplaces,
  trackedIntermissionMastery,
  touchBriefingPadLabels,
  weaponImpactFeedbackDuration,
  weaponImpactLabel,
} from './UIController';
import { deriveMilestones } from './Milestones';

describe('difficulty pointer preview', () => {
  it('ignores stale mouse hover after touch while retaining deliberate desktop hover', () => {
    expect(shouldPreviewDifficultyOnPointer('mouse', 'touch')).toBe(false);
    expect(shouldPreviewDifficultyOnPointer('touch', 'touch')).toBe(false);
    expect(shouldPreviewDifficultyOnPointer('mouse', 'desktop')).toBe(true);
    expect(shouldPreviewDifficultyOnPointer('pen', 'desktop')).toBe(true);
    expect(shouldPreviewDifficultyOnPointer('mouse', 'gamepad')).toBe(false);
  });
});

describe('weapon impact confirmation', () => {
  it('reports only confirmed damage and distinguishes a kill', () => {
    expect(weaponImpactLabel({ damage: 8.6 })).toBe('HIT 9');
    expect(weaponImpactLabel({ damage: 0 })).toBe('HIT');
    expect(weaponImpactLabel({ damage: 30, killed: true })).toBe('CLOSED');
  });

  it('holds ordinary and lethal confirmation long enough to read', () => {
    expect(weaponImpactFeedbackDuration()).toBeGreaterThanOrEqual(400);
    expect(weaponImpactFeedbackDuration(true)).toBeGreaterThan(weaponImpactFeedbackDuration());
  });
});

describe('audio profile guidance', () => {
  it('explains the distinct listening tradeoff of every selectable profile', () => {
    const profiles = ['speakers', 'headphones', 'night', 'mono'] as const;
    const presentations = profiles.map(audioProfilePresentation);
    expect(presentations.map(({ label }) => label)).toEqual(['Speakers', 'Headphones', 'Night', 'Mono']);
    expect(new Set(presentations.map(({ detail }) => detail)).size).toBe(4);
    expect(presentations[0].detail).toContain('Balanced stereo');
    expect(presentations[1].detail).toContain('Full stereo direction');
    expect(presentations[2].detail).toContain('Compressed dynamics');
    expect(presentations[3].detail).toContain('one compatible channel');
  });
});

describe('recommended option recovery', () => {
  it('restores one complete authored baseline across input, interface, display, feedback, and audio', () => {
    const defaults = recommendedOptionSettings(false);
    expect(defaults.input).toEqual({
      mouseSensitivity: 1.2,
      mouseVerticalSensitivity: 1.2,
      controllerSensitivity: 1.2,
      controllerVerticalSensitivity: 1.2,
      touchSensitivity: 1.2,
      touchVerticalSensitivity: 1.2,
      invertY: false,
      controllerDeadzone: .18,
    });
    expect(defaults.presentation).toEqual({
      touchControlSize: 'standard',
      touchControlOpacity: .78,
      touchHandedness: 'right',
      uiTextScale: 'standard',
    });
    expect(defaults).toMatchObject({
      renderScale: 1,
      hudMode: 'classic',
      classicInput: false,
      verticalAutoAim: true,
      controllerVibration: true,
      screenShake: true,
      reducedMotion: false,
      highContrast: false,
      reducedEffects: false,
      flashEffects: true,
      soundCaptions: false,
      audio: { master: .8, music: .65, sfx: .8, muted: false, profile: 'speakers' },
    });
  });

  it('honors an operating-system reduced-motion preference without changing unrelated defaults', () => {
    const normal = recommendedOptionSettings(false);
    const reduced = recommendedOptionSettings(true);
    expect(reduced).toEqual({ ...normal, screenShake: false, reducedMotion: true });
  });
});

describe('credential map redundancy', () => {
  it('assigns a unique glyph and geometry to every critical route credential', () => {
    const cues = ['red', 'yellow', 'cyan'].map((credential) => credentialMapCue(credential as 'red' | 'yellow' | 'cyan'));
    expect(cues.map(({ glyph }) => glyph)).toEqual(['R', 'Y', 'C']);
    expect(new Set(cues.map(({ shape }) => shape))).toEqual(new Set(['square', 'circle', 'diamond']));
    expect(new Set(cues.map(({ color }) => color)).size).toBe(3);
  });
});

describe('assistive announcement priority', () => {
  it('keeps the highest-value message when one frame produces competing feedback', () => {
    const routine = { message: 'Returned Mail closed', priority: 0 };
    const guidance = { message: 'Objective: Close initial exposures', priority: 1 };
    const threshold = { message: 'Escalation. Momentum window extended.', priority: 2 };
    expect(preferredAnnouncement(undefined, routine)).toBe(routine);
    expect(preferredAnnouncement(routine, threshold)).toBe(threshold);
    expect(preferredAnnouncement(threshold, guidance)).toBe(threshold);
  });

  it('allows an equally important later message to describe the latest state', () => {
    const first = { message: 'Controller disconnected', priority: 3 };
    const latest = { message: 'Recovery unavailable', priority: 3 };
    expect(preferredAnnouncement(first, latest)).toBe(latest);
  });
});

describe('sound caption priority', () => {
  const hum = { cue: 'ambient/hvac', priority: 'ambient' } as const;
  const door = { cue: 'world/door-open', priority: 'routine' } as const;
  const shot = { cue: 'weapon/staple-driver/fire', priority: 'important' } as const;
  const hurt = { cue: 'player/hurt', priority: 'important' } as const;
  const windup = { cue: 'attack/rejection-rush/windup', priority: 'critical' } as const;
  const resolve = { cue: 'attack/rejection-rush/resolve', priority: 'critical' } as const;
  const hazard = { cue: 'world/hazard-armed', priority: 'critical' } as const;

  it('shows any sound when no caption is up', () => {
    for (const next of [hum, door, shot, hurt, windup, resolve, hazard]) {
      expect(soundCaptionReplaces(undefined, next)).toBe(true);
    }
  });

  it('keeps a background sound from replacing anything but another background sound', () => {
    for (const showing of [door, shot, hurt, windup, resolve, hazard]) {
      expect(soundCaptionReplaces(showing, hum)).toBe(false);
    }
    expect(soundCaptionReplaces(hum, hum)).toBe(true);
  });

  it('keeps attack and hazard warnings up through less urgent sounds', () => {
    for (const warning of [windup, hazard]) {
      for (const next of [hum, door, shot, hurt, resolve]) {
        expect(soundCaptionReplaces(warning, next)).toBe(false);
      }
      expect(soundCaptionReplaces(warning, windup)).toBe(true);
    }
  });

  it('lets the player see that a finished attack hurt them', () => {
    expect(soundCaptionReplaces(resolve, hurt)).toBe(true);
    expect(soundCaptionReplaces(shot, door)).toBe(true);
  });
});

describe('active timed-effect presentation', () => {
  it('uses a deterministic tactical order with rounded time and progress', () => {
    const effects = activeEffectsPresentation({
      goggles: 12.01,
      forensic: 9.1,
      binder: 30,
      rapid: 18.4,
      hazard: 24.2,
    });

    expect(effects.map(({ key }) => key)).toEqual(['binder', 'hazard', 'rapid', 'forensic', 'goggles']);
    expect(effects.map(({ seconds }) => seconds)).toEqual([30, 25, 19, 10, 13]);
    expect(effects.map(({ progress }) => progress)).toEqual([100, 81, 62, 31, 41]);
  });

  it('marks five seconds and below urgent while omitting nonpositive or invalid effects', () => {
    const effects = activeEffectsPresentation({ binder: 5, hazard: 5.01, rapid: 0, forensic: -1, goggles: Number.NaN });

    expect(effects).toHaveLength(2);
    expect(effects[0]).toMatchObject({ key: 'binder', seconds: 5, urgent: true });
    expect(effects[1]).toMatchObject({ key: 'hazard', seconds: 6, urgent: false });
    expect(activeEffectsPresentation({ rapid: Number.POSITIVE_INFINITY })).toEqual([]);
  });
});

describe('milestone award announcements', () => {
  it('announces each newly earned cosmetic reward once and stays silent for an empty diff', () => {
    const awards = deriveMilestones({
      unlockedEpisodes: ['first-notice'],
      completedEpisodes: [],
      completedMaps: ['E1M1'],
      discoveredSecretMaps: [],
      records: {},
      updatedAt: 1,
    }).filter(({ earned }) => earned);

    expect(milestoneAwardAnnouncement(awards)).toBe(
      'Milestone earned: First Notice. Cosmetic seal: First Notice Seal.',
    );
    expect(milestoneAwardAnnouncement([])).toBe('');
  });
});

describe('equippable milestone seals', () => {
  const milestones = deriveMilestones({
    unlockedEpisodes: ['first-notice'],
    completedEpisodes: [],
    completedMaps: ['E1M1'],
    discoveredSecretMaps: [],
    records: {},
    updatedAt: 1,
  });

  it('accepts only an earned seal and rejects locked, unknown, or malformed settings', () => {
    expect(resolveEquippedMilestoneSeal('first-clear', milestones)).toBe('first-clear');
    expect(resolveEquippedMilestoneSeal('chain-five', milestones)).toBeUndefined();
    expect(resolveEquippedMilestoneSeal('not-a-seal', milestones)).toBeUndefined();
    expect(resolveEquippedMilestoneSeal(42, milestones)).toBeUndefined();
  });
});

describe('difficulty menu truthfulness', () => {
  it('states the exact ammunition-only economy modifier for every response level', () => {
    expect(DIFFICULTY_OPTIONS.map(({ id, detail }) => [id, detail])).toEqual([
      ['orientation', 'Story-focused: 50% more ammo from pickups, fewer and slower threats, and forgiving damage.'],
      ['desk-adjuster', 'Measured: 25% more ammo from pickups, fewer threats, and reduced threat speed and damage.'],
      ['field-adjuster', 'Recommended: standard ammo pickups with the intended threat placements, speed, and damage.'],
      ['catastrophe-team', 'Tactical: hard formations, 90% ammo pickups, and moderately faster, more aggressive threats.'],
      ['binding-authority', 'Expert: hard formations, 75% ammo pickups, and faster, harder-hitting threats without one-hit health cliffs.'],
    ]);
    expect(DIFFICULTY_OPTIONS.every(({ detail }) => !/suppl|recovery/i.test(detail))).toBe(true);
  });
});

describe('damage flash severity', () => {
  it('keeps routine hits readable and reserves strong feedback for heavy damage', () => {
    expect(damageFlashPresentation(8)).toEqual({
      severity: 'routine', opacity: .32, borderWidth: 8, backgroundOpacity: .06, edgeOpacity: .38, duration: 110,
    });
    expect(damageFlashPresentation(18)).toMatchObject({ severity: 'heavy', opacity: .48, duration: 140 });
    expect(damageFlashPresentation(40)).toMatchObject({ severity: 'critical', opacity: .68, duration: 170 });
  });
});

const mapRecord = (overrides: Partial<MapRecord> = {}): MapRecord => ({
  mapId: 'E1M1',
  difficulty: 'field-adjuster',
  runVariant: overrides.runVariant ?? 'fresh-start',
  completions: 3,
  bestTime: 120,
  highScore: 9000,
  bestChain: 8,
  bestKillsPercent: 100,
  bestItemsPercent: 100,
  bestSecretsPercent: 100,
  bestGrade: 'S',
  parBeaten: true,
  masteryProof: {
    mapId: 'E1M1',
    difficulty: 'field-adjuster',
    runVariant: overrides.runVariant ?? 'fresh-start',
    elapsed: 120,
    parSeconds: 180,
    score: 9000,
    bestChain: 8,
    killsPercent: 100,
    itemsPercent: 100,
    secretsPercent: 100,
    grade: 'S',
    achievedAt: 1,
  },
  achievedAt: 1,
  ...overrides,
});

const mapPerformance = (overrides: Partial<MapPerformance> = {}): MapPerformance => ({
  mapId: 'E1M1',
  difficulty: 'field-adjuster',
  runVariant: overrides.runVariant ?? 'fresh-start',
  elapsed: 180,
  parSeconds: 240,
  score: 5000,
  bestChain: 3,
  killsPercent: 72,
  itemsPercent: 64,
  secretsPercent: 0,
  grade: 'B',
  ...overrides,
});

const campaignProgress = (records: CampaignUnlocks['records']): CampaignUnlocks => ({
  unlockedEpisodes: ['first-notice'],
  completedEpisodes: [],
  completedMaps: ['E1M1'],
  discoveredSecretMaps: [],
  records,
  updatedAt: 1,
});

describe('automap pointer panning', () => {
  it('tracks pointer pixels independently of cell scale', () => {
    for (const cellSize of [18, 32, 64]) {
      expect(automapPanDelta(48, cellSize) * cellSize).toBeCloseTo(48, 6);
      expect(automapPanDelta(-27, cellSize) * cellSize).toBeCloseTo(-27, 6);
    }
  });

  it('ignores movement until a rendered map scale is available', () => {
    expect(automapPanDelta(48, 0)).toBe(0);
    expect(automapPanDelta(48, Number.NaN)).toBe(0);
  });
});

describe('session replay library bounds', () => {
  const entry = (id: string, createdAt: number, payload = '') => ({ id, createdAt, payload });

  it('retains the replay currently being added while enforcing the count limit', () => {
    const entries = Array.from({ length: 8 }, (_, index) => entry(`replay-${index}`, index));
    const bounded = boundedReplayEntries(entries, 'replay-0', 6, Number.MAX_SAFE_INTEGER);
    expect(bounded).toHaveLength(6);
    expect(bounded.map((item) => item.id)).toEqual([
      'replay-7', 'replay-6', 'replay-5', 'replay-4', 'replay-3', 'replay-0',
    ]);
  });

  it('evicts optional entries to meet the aggregate byte budget without discarding the protected replay', () => {
    const required = entry('required', 1, 'r'.repeat(40));
    const entries = [required, entry('newest', 3, 'n'.repeat(80)), entry('middle', 2, 'm'.repeat(80))];
    const requiredBytes = JSON.stringify([required]).length * 2;
    expect(boundedReplayEntries(entries, required.id, 6, requiredBytes + 4)).toEqual([required]);
    expect(boundedReplayEntries(entries, undefined, 6, 1).map((item) => item.id)).toEqual(['newest']);
  });
});

describe('persistent mastery presentation', () => {
  it('shows a returning field order only for the exact run-variant record track', () => {
    const fresh = mapRecord({ parBeaten: false, masteryProof: undefined });
    const carry = mapRecord({ runVariant: 'campaign-carry' });
    const progress = campaignProgress({
      'E1M1:field-adjuster:fresh-start': fresh,
      'E1M1:field-adjuster:campaign-carry': carry,
    });

    const freshOrder = entryFieldOrderPresentation('E1M1', progress, 'field-adjuster', 'fresh-start');
    expect(freshOrder).toMatchObject({
      trackLabel: 'Fresh Start',
      complete: false,
    });
    expect(freshOrder?.target).toMatch(/^Priority: Beat par /);
    expect(freshOrder?.summary).toContain('Fresh Start field order.');
    expect(freshOrder?.summary).toContain('Threats 100%');

    const carryOrder = entryFieldOrderPresentation('E1M1', progress, 'field-adjuster', 'campaign-carry');
    expect(carryOrder).toMatchObject({
      trackLabel: 'Campaign Carry',
      target: 'Priority: Beat PB 2:00 or 9000 pts',
      complete: true,
    });
    expect(entryFieldOrderPresentation('E1M1', progress, 'desk-adjuster', 'fresh-start')).toBeUndefined();
  });

  it('keeps a mastered record complete when the current run is imperfect', () => {
    const presentation = masteryPresentation('E1M1', mapRecord(), mapPerformance());

    expect(presentation.complete).toBe(true);
    expect(presentation.target).toBe('Full mastery achieved');
    expect(presentation.metrics).toEqual([
      'Threats 72% / PB 100%',
      'Items 64% / PB 100%',
      'Secrets 0% / PB 100%',
    ]);
  });

  it('does not hide a persistent record gap behind a perfect current tally', () => {
    const presentation = masteryPresentation(
      'E1M1',
      mapRecord({ bestKillsPercent: 55, bestGrade: 'A', masteryProof: undefined }),
      mapPerformance({ killsPercent: 100, itemsPercent: 100, secretsPercent: 100, grade: 'S' }),
    );

    expect(presentation.complete).toBe(false);
    expect(presentation.target).toBe('Retry goal: Close every threat (55%)');
    expect(presentation.metrics[0]).toBe('Threats 100% / PB 55%');
  });

  it('asks for one complete run when personal bests cover every goal without a mastery proof', () => {
    const presentation = masteryPresentation('E1M1', mapRecord({ masteryProof: undefined }));

    expect(presentation.complete).toBe(false);
    expect(presentation.target).toBe('Retry goal: Complete every goal in one run');
  });

  it('keeps Level Select on Fresh Start while retaining carry and legacy tracks', () => {
    const fresh = mapRecord({ runVariant: 'fresh-start' });
    const carry = mapRecord({ runVariant: 'campaign-carry', highScore: 12_000 });
    const legacy = mapRecord({ runVariant: 'legacy-unclassified', highScore: 10_000 });
    const progress = campaignProgress({
      'E1M1:field-adjuster:fresh-start': fresh,
      'E1M1:field-adjuster:campaign-carry': carry,
      'E1M1:field-adjuster:legacy-unclassified': legacy,
    });

    expect(levelSelectRecordTracks(progress, 'E1M1', 'field-adjuster')).toEqual({
      freshStart: fresh,
      campaignCarry: carry,
      legacy,
    });
    expect(masteryAggregatePresentation(progress, 'field-adjuster', 'fresh-start')).toContain('Fresh Start Campaign 1/24 clear');
    expect(masteryAggregatePresentation(progress, 'field-adjuster', 'campaign-carry')).toContain('Campaign Carry Campaign 1/24 clear');
    expect(masteryAggregatePresentation(progress, 'field-adjuster', 'legacy-unclassified')).toContain('Legacy Run (retained) Campaign 1/24 clear');
  });

  it('reports the actual intermission track while making a carry retry target Fresh Start', () => {
    const fresh = mapRecord({
      runVariant: 'fresh-start',
      parBeaten: false,
      masteryProof: undefined,
    });
    const carry = mapRecord({ runVariant: 'campaign-carry' });
    const progress = campaignProgress({
      'E1M1:field-adjuster:fresh-start': fresh,
      'E1M1:field-adjuster:campaign-carry': carry,
    });
    const tracked = trackedIntermissionMastery(
      'E1M1',
      progress,
      'field-adjuster',
      'campaign-carry',
      carry,
      mapPerformance({ runVariant: 'campaign-carry' }),
    );

    expect(tracked.resultLabel).toBe('Campaign Carry');
    expect(tracked.result.complete).toBe(true);
    expect(tracked.retry.complete).toBe(false);
    expect(tracked.retryTarget).toMatch(/^Retry goal: Fresh Start - Beat par /);
    expect(runVariantUiLabel('legacy-unclassified')).toBe('Legacy Run (retained)');
  });
});

describe('reduced motion preference', () => {
  it('uses the operating-system preference until the player chooses explicitly', () => {
    expect(resolveReducedMotionSetting({}, true)).toBe(true);
    expect(resolveReducedMotionSetting({}, false)).toBe(false);
    expect(resolveReducedMotionSetting({ 'reduced-motion': 'false' }, true)).toBe(true);
  });

  it('lets either stored explicit choice override the operating-system preference', () => {
    expect(resolveReducedMotionSetting({ 'reduced-motion': false }, true)).toBe(false);
    expect(resolveReducedMotionSetting({ 'reduced-motion': true }, false)).toBe(true);
  });

  it('defaults screen shake off with reduced-motion preference without overriding an explicit choice', () => {
    expect(resolveScreenShakeSetting({}, true)).toBe(false);
    expect(resolveScreenShakeSetting({}, false)).toBe(true);
    expect(resolveScreenShakeSetting({ 'screen-shake': true }, true)).toBe(true);
    expect(resolveScreenShakeSetting({ 'screen-shake': false }, false)).toBe(false);
  });
});

describe('interface personalization', () => {
  it('formats continuous settings as visible and assistive values', () => {
    expect(formatRangeSetting('sensitivity', 1.2)).toBe('1.2x');
    expect(formatRangeSetting('mouse-vertical-sensitivity', .7)).toBe('0.7x');
    expect(formatRangeSetting('controller-deadzone', .18)).toBe('18%');
    expect(formatRangeSetting('music-volume', .65)).toBe('65%');
  });

  it('keeps valid touch layout and text choices', () => {
    expect(normalizeInterfacePreferences({
      touchControlSize: 'large',
      touchControlOpacity: .62,
      touchHandedness: 'left',
      uiTextScale: 'largest',
    })).toEqual({
      touchControlSize: 'large',
      touchControlOpacity: .62,
      touchHandedness: 'left',
      uiTextScale: 'largest',
    });
  });

  it('bounds opacity and restores robust defaults for corrupt choices', () => {
    expect(normalizeInterfacePreferences({
      touchControlSize: 'huge',
      touchControlOpacity: 0,
      touchHandedness: 'center',
      uiTextScale: 4,
    })).toEqual({
      touchControlSize: 'standard',
      touchControlOpacity: .45,
      touchHandedness: 'right',
      uiTextScale: 'standard',
    });
  });
});

describe('contextual entry briefing', () => {
  it('teaches only the essential actions during initial orientation', () => {
    expect(entryBriefingLabels(true)).toEqual(['MOVE', 'LOOK', 'FIRE', 'USE']);
  });

  it('retains only route-relevant bindings after orientation', () => {
    expect(entryBriefingLabels(false)).toEqual(['USE', 'WEAPON', 'MAP']);
  });

  it('mirrors touch briefing pad names with the configured handedness', () => {
    expect(touchBriefingPadLabels('right')).toEqual({ move: 'Left pad', look: 'Right pad' });
    expect(touchBriefingPadLabels('left')).toEqual({ move: 'Right pad', look: 'Left pad' });
  });

  it('derives an honest objective cue from the current map', () => {
    expect(entryObjectiveCue(CAMPAIGN.maps.E1M1)).toContain('Red credential');
    expect(entryObjectiveCue(CAMPAIGN.maps.E3M8)).toContain('Chief Actuary and Uninsurable');
  });

  it('orders the live immediate objective before the authored route', () => {
    const briefing = entryObjectiveBriefing({
      map: CAMPAIGN.maps.E1M1,
      objective: 'Close initial exposures | 4 left',
    });

    expect(briefing).toContain('First: Close initial exposures | 4 left.');
    expect(briefing).toContain('Then: Secure Red credential');
  });

  it('omits start-of-file directions from a restored in-progress briefing', () => {
    const briefing = entryObjectiveBriefing({
      map: CAMPAIGN.maps.E1M1,
      objective: 'Proceed to the exit',
    }, false);

    expect(briefing).toBe('Current objective: Proceed to the exit.');
    expect(briefing).not.toContain('credential');
  });
});

describe('assistive gameplay guidance', () => {
  const initial = { objective: '', interactionSignature: '' };
  const input = {
    active: true,
    transientMessage: '',
    objective: 'Close initial exposures | 4 left',
    interaction: { signature: 'ready|minimal-terminal|Access', label: 'Access', state: 'ready' as const },
  };

  it('waits through menus, the entry gate, and transient messages before announcing once', () => {
    expect(advanceAssistiveGameplayGuidance({ ...input, active: false }, initial)).toEqual({ state: initial });
    expect(advanceAssistiveGameplayGuidance({ ...input, transientMessage: 'E1M1: First Notice' }, initial)).toEqual({ state: initial });

    const announced = advanceAssistiveGameplayGuidance(input, initial);
    expect(announced.announcement).toBe('Objective: Close initial exposures | 4 left. Action available: Access.');
    expect(advanceAssistiveGameplayGuidance(input, announced.state)).toEqual({ state: announced.state });
  });

  it('holds changed guidance behind transient feedback and rearms a prompt after it clears', () => {
    const baseline = advanceAssistiveGameplayGuidance(input, initial).state;
    const changed = {
      ...input,
      transientMessage: 'Exposure closed',
      objective: 'Recover Red credential',
      interaction: { signature: 'locked|credential-red|Red credential', label: 'Red credential', state: 'locked' as const },
    };

    expect(advanceAssistiveGameplayGuidance(changed, baseline)).toEqual({ state: baseline });
    const announced = advanceAssistiveGameplayGuidance({ ...changed, transientMessage: '' }, baseline);
    expect(announced.announcement).toBe('Objective: Recover Red credential. Blocked: Red credential.');

    const cleared = advanceAssistiveGameplayGuidance({ ...input, interaction: undefined }, announced.state);
    expect(cleared).toEqual({
      state: { objective: input.objective, interactionSignature: '' },
      announcement: 'Objective: Close initial exposures | 4 left.',
    });
    expect(advanceAssistiveGameplayGuidance(input, cleared.state).announcement).toBe('Action available: Access.');
  });
});
