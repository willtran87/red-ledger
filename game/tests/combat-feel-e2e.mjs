import { launchGameBrowser } from './support/game-browser.mjs';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const url = process.env.GAME_URL ?? 'http://127.0.0.1:5400';
const output = new URL('../output/combat-feel/', import.meta.url);
await mkdir(output, { recursive: true });
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const browser = await launchGameBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const consoleErrors = [];
page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });

await page.goto(url);
await page.waitForFunction(() => typeof window.render_game_to_text === 'function');
await page.locator('#menu:not([hidden]) #new-game').waitFor({ state: 'visible' });
await page.click('#new-game');
await page.locator('.episode-card:not(:disabled)').first().click();
await page.locator('#difficulty-actions button').nth(2).click();
await page.click('#begin-episode');

let state = JSON.parse(await page.evaluate(() => window.render_game_to_text()));
const frozenAt = state.tally.elapsed;
assert(state.mode === 'paused', 'Desktop entry did not freeze before pointer capture');
assert(await page.locator('#ready-overlay').isVisible(), 'Desktop entry overlay is not visible');
assert(await page.locator('#ready-overlay').getAttribute('data-input') === 'desktop', 'Entry briefing did not select desktop guidance');
const briefing = await page.locator('#entry-controls').innerText();
for (const action of ['MOVE', 'LOOK', 'FIRE', 'USE']) {
  assert(briefing.includes(action), `Entry briefing omits ${action}`);
}
for (const deferred of ['WEAPON', 'MAP']) assert(!briefing.includes(deferred), `Initial orientation is cluttered by ${deferred}`);
assert(briefing.includes('W') && briefing.includes('Mouse 1'), 'Entry briefing does not expose the active movement/fire bindings');
assert((await page.locator('#entry-objective').innerText()).includes('Red credential'), 'Initial orientation has no contextual objective');
assert(await page.locator('#ready-overlay').getAttribute('data-briefing') === 'orientation', 'Fresh E1M1 did not use initial orientation');
assert(await page.locator('#entry-field-order').isHidden(), 'Fresh E1M1 onboarding was overloaded with a returning-player field order');
await page.waitForTimeout(250);
state = JSON.parse(await page.evaluate(() => window.render_game_to_text()));
assert(state.tally.elapsed === frozenAt, 'Simulation advanced behind the entry overlay');
await page.screenshot({ path: fileURLToPath(new URL('ready.png', output)) });

const ammoBeforeEntry = state.player.ammo.staples;
await page.click('#enter-file');
await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).mode === 'playing');
await page.waitForTimeout(80);
state = JSON.parse(await page.evaluate(() => window.render_game_to_text()));
assert(state.mode === 'playing', 'Enter File did not resume gameplay');
assert(state.player.ammo.staples === ammoBeforeEntry, 'Pointer capture spent ammunition');
assert(await page.locator('#reticle').isVisible(), 'Persistent reticle is not visible');
assert((await page.locator('#objective').textContent())?.trim().length > 0, 'Objective cue is empty');
assert(await page.locator('#reticle').getAttribute('data-weapon') === 'staple-driver', 'Reticle does not identify the equipped weapon');

assert(await page.evaluate(() => window.__redLedger.teleportNearActor('returned-mail', 3)), 'Could not stage weapon feedback target');
await page.evaluate(() => window.advanceTime(60));
state = JSON.parse(await page.evaluate(() => window.render_game_to_text()));
const damageTarget = state.visibleActors.find((actor) => actor.id === 'returned-mail');
assert(damageTarget, 'Centered starter target is not visible before real-input fire');
const damageAmmoBefore = state.player.ammo.staples;
// The marker lasts under a second, so record its changes: a slow machine can miss it between two checks.
await page.evaluate(() => {
  const marker = document.querySelector('#hit-marker');
  window.__hitMarkerChanges = [];
  new MutationObserver(() => {
    window.__hitMarkerChanges.push({ label: marker.dataset.label ?? null, at: performance.now() });
  }).observe(marker, { attributes: true, attributeFilter: ['data-label'] });
});
await page.mouse.down({ button: 'left' });
await page.waitForTimeout(55);
await page.mouse.up({ button: 'left' });
await page.evaluate(() => window.advanceTime(35));
state = JSON.parse(await page.evaluate(() => window.render_game_to_text()));
const damagedTarget = state.visibleActors.find((actor) => actor.id === 'returned-mail');
assert(state.player.ammo.staples === damageAmmoBefore - 1, 'Real mouse fire did not consume one staple');
assert(damagedTarget && damagedTarget.health < damageTarget.health,
  'A centered real-input shot consumed ammunition without damaging its target');
const confirmedDamage = Math.round(damageTarget.health - damagedTarget.health);
await page.waitForFunction(() => window.__hitMarkerChanges.at(-1)?.label === null);
const [hitShown, hitCleared] = await page.evaluate(() => window.__hitMarkerChanges);
assert(hitShown.label === `HIT ${confirmedDamage}`,
  `A damaging real-input shot did not report the health actually removed: ${hitShown.label}`);
assert(hitCleared.at - hitShown.at >= 220, 'Ordinary hit confirmation vanished before it could be read');
const missFeedback = await page.evaluate(() => {
  const marker = document.querySelector('#hit-marker');
  const impact = (detail) => window.dispatchEvent(new CustomEvent('weapon-impact', { detail }));
  impact({ kind: 'actor', damage: 7 });
  const beforeMiss = marker.dataset.label;
  impact({ kind: 'wall' });
  return { beforeMiss, afterMiss: marker.dataset.label ?? null, active: marker.classList.contains('active') };
});
assert(missFeedback.beforeMiss === 'HIT 7' && missFeedback.afterMiss === null && !missFeedback.active,
  'A miss left stale damage confirmation on screen');
const killLabel = await page.evaluate(() => {
  if (!window.__redLedger.teleportNearActor('returned-mail', 3)) throw new Error('Could not recenter moving kill target');
  for (let shot = 0; shot < 6; shot += 1) window.__redLedger.fire();
  return document.querySelector('#hit-marker').dataset.label;
});
state = JSON.parse(await page.evaluate(() => window.render_game_to_text()));
assert(state.visibleCorpses.some((actor) => actor.id === 'returned-mail'), 'Repeated centered shots did not kill the starter target');
assert(state.tally.kills === 1 && state.momentum.chain === 1, 'The shooting kill did not update tally and momentum');
assert(killLabel === 'CLOSED', 'A lethal hit did not show distinct closure feedback');
await page.screenshot({ path: fileURLToPath(new URL('weapon-kill.png', output)) });

await page.evaluate(() => window.__redLedger.loadMap('E1M1'));
// Aim and fire in one step, so the target cannot walk out from under the reticle in between.
const distantShot = await page.evaluate(() => {
  if (!window.__redLedger.teleportNearActor('returned-mail', 18)) return null;
  window.__redLedger.setVerticalAutoAim(false);
  window.advanceTime(35);
  const before = window.render_game_to_text();
  window.__redLedger.fire();
  return { before, after: window.render_game_to_text(), label: document.querySelector('#hit-marker').dataset.label };
});
assert(distantShot, 'Could not stage distant shooting target');
state = JSON.parse(distantShot.before);
const distantTarget = state.visibleActors.find((actor) => actor.id === 'returned-mail');
assert(distantTarget?.distance >= 12, `Distant shooting target was only ${distantTarget?.distance ?? 'not'} units away`);
assert(Math.abs(state.player.pitch) > .02, 'Distant shooting target did not exercise nonzero camera pitch');
const distantHealthBefore = distantTarget.health;
state = JSON.parse(distantShot.after);
const distantTargetAfter = state.visibleActors.find((actor) => actor.id === 'returned-mail');
assert(distantTargetAfter && distantTargetAfter.health < distantHealthBefore,
  'A distant enemy centered under the reticle was not hit with vertical auto-aim disabled');
assert(distantShot.label?.startsWith('HIT '),
  'A confirmed distant hit did not produce damage feedback');
await page.screenshot({ path: fileURLToPath(new URL('weapon-distant-hit.png', output)) });

await page.evaluate(() => {
  window.__redLedger.setVerticalAutoAim(true);
  window.__redLedger.loadMap('E1M1');
});
assert(await page.evaluate(() => window.__redLedger.teleportNearActor('returned-mail', 3)), 'Could not restage weapon feedback target');
await page.evaluate(() => window.advanceTime(60));
const reticleGapBeforeFire = await page.locator('#reticle').evaluate((element) => Number.parseFloat(element.style.getPropertyValue('--reticle-gap')));
const fireFeedback = await page.evaluate(() => {
  window.__redLedger.fire();
  window.advanceTime(35);
  return {
    reticleGap: Number.parseFloat(document.querySelector('#reticle').style.getPropertyValue('--reticle-gap')),
    authoredMuzzle: document.querySelector('#muzzle-flash').style.backgroundImage.includes('particle-weapon-feedback'),
    hitMarkerActive: document.querySelector('#hit-marker').classList.contains('active'),
  };
});
assert(fireFeedback.reticleGap > reticleGapBeforeFire + .5, 'Reticle did not communicate weapon recoil/spread after firing');
assert(fireFeedback.authoredMuzzle, 'Muzzle feedback did not select an authored effect');
assert(fireFeedback.hitMarkerActive, 'Actor hit did not activate the hit marker');
await page.screenshot({ path: fileURLToPath(new URL('weapon-fire.png', output)) });

await page.evaluate(() => {
  const setting = document.querySelector('#reduced-motion');
  setting.checked = true;
  setting.dispatchEvent(new Event('change', { bubbles: true }));
  window.advanceTime(260);
});
// The static muzzle cue lasts 180 ms, so fire and read it in one step.
const reducedMotionFeedback = await page.evaluate(() => {
  const muzzle = document.querySelector('#muzzle-flash');
  const reticle = document.querySelector('#reticle');
  const ammo = () => JSON.parse(window.render_game_to_text()).player.ammo.staples;
  const reticleGap = () => Number.parseFloat(reticle.style.getPropertyValue('--reticle-gap'));
  muzzle.getAnimations().forEach((animation) => animation.cancel());
  reticle.getAnimations().forEach((animation) => animation.cancel());
  const before = { ammo: ammo(), reticleGap: reticleGap() };
  window.dispatchEvent(new CustomEvent('weapon-impact', { detail: { kind: 'wall' } }));
  window.__redLedger.fire();
  window.advanceTime(35);
  return {
    muzzleAnimations: muzzle.getAnimations().length,
    reticleAnimations: reticle.getAnimations().length,
    muzzleOpacity: Number.parseFloat(muzzle.style.opacity),
    reticleShift: Math.abs(reticleGap() - before.reticleGap),
    spent: before.ammo - ammo(),
  };
});
assert(reducedMotionFeedback.reticleShift < .05, 'Reduced Motion did not suppress reticle recoil animation');
assert(reducedMotionFeedback.spent === 1, 'Reduced Motion feedback check did not actually fire the ready weapon');
assert(reducedMotionFeedback.muzzleAnimations === 0, 'Reduced Motion still animated the muzzle flash');
assert(reducedMotionFeedback.reticleAnimations === 0, 'Reduced Motion still animated the wall-impact reticle');
assert(reducedMotionFeedback.muzzleOpacity === 1, 'Reduced Motion removed the static muzzle cue');
await page.evaluate(() => {
  const setting = document.querySelector('#reduced-motion');
  setting.checked = false;
  setting.dispatchEvent(new Event('change', { bubbles: true }));
});

assert(await page.evaluate(() => window.__redLedger.teleportToDoor('red')), 'Could not stage credential door');
await page.evaluate(() => window.advanceTime(60));
assert(await page.locator('#context-prompt').isVisible(), 'Context prompt did not appear at a door');
assert(await page.locator('#context-prompt').evaluate((element) => element.classList.contains('locked')), 'Credential prompt is not visibly locked');
await page.screenshot({ path: fileURLToPath(new URL('context.png', output)) });

const openingRoster = ['returned-mail', 'desk-warden', 'ember-clerk'];
// Momentum counts down in real time, so read the result of a kill in the same step.
const defeatNextOpeningActor = async () => page.evaluate((actorIds) => {
  if (!actorIds.some((actorId) => window.__redLedger.defeatActor(actorId))) return null;
  window.advanceTime(30);
  const streak = document.querySelector('#combat-streak');
  return {
    ...JSON.parse(window.render_game_to_text()),
    streak: { visible: !streak.hidden, tier: streak.dataset.tier, name: streak.getAttribute('aria-label') },
  };
}, openingRoster);
// Any later message replaces the announcer's text, so keep every one.
await page.evaluate(() => {
  const announcer = document.querySelector('#announcer');
  window.__announcements = [];
  new MutationObserver(() => window.__announcements.push(announcer.textContent))
    .observe(announcer, { childList: true, characterData: true, subtree: true });
});
const waitForMomentumAnnouncement = async (label, seconds) => {
  const handle = await page.waitForFunction(({ expectedLabel, expectedSeconds }) => window.__announcements
    .find((text) => text.includes(expectedLabel) && text.includes(`${expectedSeconds} seconds`)), { expectedLabel: label, expectedSeconds: seconds });
  return handle.jsonValue();
};
assert(await defeatNextOpeningActor(), 'Could not stage the first momentum kill');
state = await defeatNextOpeningActor();
assert(state, 'Could not stage a two-kill momentum chain');
assert(state.momentum.chain === 2 && state.momentum.score > 0, 'Momentum chain did not score consecutive kills');
assert(state.momentum.presentation.tier === 'chain' && state.momentum.presentation.windowSeconds === 4,
  'Base momentum did not expose its deterministic four-second window');
assert(state.streak.visible, 'Momentum HUD did not appear');
await page.screenshot({ path: fileURLToPath(new URL('momentum.png', output)) });

state = await defeatNextOpeningActor();
assert(state, 'Could not stage the escalation threshold');
const escalationAnnouncement = await waitForMomentumAnnouncement('Escalation', 4.75);
assert(state.momentum.chain === 3 && state.momentum.presentation.tier === 'escalation',
  'Three-kill chain did not enter Escalation');
assert(state.momentum.presentation.windowSeconds === 4.75 && state.momentum.timer > 4.5,
  'Escalation did not earn its 4.75-second tactical window');
assert(state.momentum.presentation.handlingMultiplier === .94 && state.momentum.presentation.benefit === 'Handling +6%',
  'Escalation did not expose its mechanical handling reward');
assert(escalationAnnouncement.includes('Escalation') && escalationAnnouncement.includes('4.75 seconds'),
  'Escalation threshold was not announced accessibly');
assert(state.streak.tier === 'escalation',
  'Momentum HUD did not expose the Escalation visual tier');
assert(state.streak.name.includes('Escalation'),
  'Momentum HUD accessible name omitted the active tier');
await page.screenshot({ path: fileURLToPath(new URL('momentum-escalation.png', output)) });

for (let chain = 4; chain <= 5; chain += 1) {
  state = await defeatNextOpeningActor();
  assert(state, `Could not stage momentum chain x${chain}`);
}
const redlineAnnouncement = await waitForMomentumAnnouncement('Redline', 5.5);
assert(state.momentum.chain === 5 && state.momentum.presentation.tier === 'redline'
  && state.momentum.presentation.windowSeconds === 5.5,
  'Five-kill chain did not enter Redline with its earned window');
assert(redlineAnnouncement.includes('Redline') && redlineAnnouncement.includes('5.5 seconds'),
  'Redline threshold was not announced accessibly');
assert(state.streak.tier === 'redline',
  'Momentum HUD did not expose the Redline visual tier');

for (let chain = 6; chain <= 8; chain += 1) {
  state = await defeatNextOpeningActor();
  assert(state, `Could not stage momentum chain x${chain}`);
}
const authorityRushAnnouncement = await waitForMomentumAnnouncement('Authority Rush', 6.25);
assert(state.momentum.chain === 8 && state.momentum.presentation.tier === 'authority-rush'
  && state.momentum.presentation.windowSeconds === 6.25,
  'Eight-kill chain did not enter Authority Rush with its earned window');
assert(authorityRushAnnouncement.includes('Authority Rush') && authorityRushAnnouncement.includes('6.25 seconds'),
  'Authority Rush threshold was not announced accessibly');
assert(state.streak.tier === 'authority-rush',
  'Momentum HUD did not expose the Authority Rush visual tier');
await page.waitForTimeout(180);
await page.screenshot({ path: fileURLToPath(new URL('momentum-authority-rush.png', output)) });

// A fresh kill restarts the window; measure all of it in one step so no real time is lost.
const rushWindow = await page.evaluate((actorIds) => {
  if (!actorIds.some((actorId) => window.__redLedger.defeatActor(actorId))) return null;
  const momentum = () => JSON.parse(window.render_game_to_text()).momentum;
  for (let tick = 0; tick < 16; tick += 1) window.advanceTime(250);
  const afterBaseWindow = momentum();
  for (let tick = 0; tick < 12; tick += 1) window.advanceTime(250);
  return { afterBaseWindow, afterFullWindow: momentum() };
}, openingRoster);
assert(rushWindow, 'Could not stage a fresh Authority Rush window');
assert(rushWindow.afterBaseWindow.chain === 9, 'Authority Rush expired at the base four-second momentum window');
assert(rushWindow.afterFullWindow.chain === 0 && rushWindow.afterFullWindow.timer === 0,
  'Momentum did not expire cleanly after its earned window');
assert(await page.locator('#combat-streak').isHidden(), 'Expired momentum HUD remained visible');

assert(state.tally.totalKills >= 20 && state.tally.totalKills <= 30,
  `Opening map fell outside the polished 20-30 enemy budget (${state.tally.totalKills})`);
await page.evaluate(() => window.__redLedger.loadMap('E1M1'));
let cappedPickupStayed = false;
for (let attempt = 0; attempt < 8; attempt += 1) {
  assert(await page.evaluate(() => window.__redLedger.teleportToPickup('pickup', 'staples-large')), 'Ran out of staple reserves before testing the cap');
  const before = JSON.parse(await page.evaluate(() => window.render_game_to_text()));
  await page.evaluate(() => window.advanceTime(60));
  const after = JSON.parse(await page.evaluate(() => window.render_game_to_text()));
  if (before.player.ammo.staples === 200) {
    cappedPickupStayed = after.player.ammo.staples === 200 && after.tally.items === before.tally.items
      && await page.evaluate(() => window.__redLedger.teleportToPickup('pickup', 'staples-large'));
    break;
  }
}
assert(cappedPickupStayed, 'A capped ammunition pickup was consumed instead of remaining available');
assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(' | ')}`);
await browser.close();
console.log('Combat feel, contextual guidance, and momentum E2E passed.');
