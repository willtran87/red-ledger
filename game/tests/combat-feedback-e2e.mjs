import { launchGameBrowser } from './support/game-browser.mjs';
import fs from 'node:fs';

const url = process.env.GAME_URL ?? 'http://127.0.0.1:5400';
fs.mkdirSync('output/combat-feedback', { recursive: true });
const browser = await launchGameBrowser({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
const assert = (condition, message) => { if (!condition) throw new Error(message); };

await page.goto(url, { waitUntil: 'networkidle' });
await page.click('#new-game');
await page.locator('.episode-card').first().click();
await page.locator('#difficulty-actions button').nth(2).click();
await page.click('#begin-episode');
if (await page.locator('#ready-overlay').isVisible()) await page.click('#enter-file');
await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).mode === 'playing');

await page.evaluate(() => {
  window.__impactEvents = [];
  window.addEventListener('weapon-impact', (event) => window.__impactEvents.push(event.detail));
  window.__redLedger.teleportToPickup('weapon', 'twin-bore-riveter');
  window.advanceTime(250);
  window.advanceTime(250);
  window.advanceTime(250);
});
assert(await page.evaluate(() => window.__redLedger.teleportNearActor('returned-mail', 4)), 'Could not stage the twin-bore target');
await page.evaluate(() => window.__redLedger.fire());
const impacts = await page.evaluate(() => window.__impactEvents);
assert(impacts.length === 1, `Twin-bore emitted ${impacts.length} feedback events for one shot`);
assert(impacts[0].kind === 'actor' && impacts[0].hitCount > 0, 'Aggregated twin-bore result lost its actor hits');

await page.evaluate(() => {
  const reduced = document.querySelector('#reduced-effects');
  reduced.checked = true;
  reduced.dispatchEvent(new Event('change', { bubbles: true }));
  window.__redLedger.selectWeapon('staple-driver');
  window.advanceTime(250);
  window.advanceTime(250);
});
assert(await page.evaluate(() => window.__redLedger.teleportNearActor('desk-warden', 4)), 'Could not stage reduced-effects hit feedback');
await page.evaluate(() => window.__redLedger.fire());
assert(await page.locator('#hit-marker').evaluate((element) => element.classList.contains('active')), 'Reduced Effects removed the semantic hit marker');

await page.evaluate(() => {
  const reduced = document.querySelector('#reduced-effects');
  reduced.checked = false;
  reduced.dispatchEvent(new Event('change', { bubbles: true }));
  document.querySelector('#reticle').getAnimations().forEach((animation) => animation.cancel());
  document.querySelector('#game-canvas').getAnimations().forEach((animation) => animation.cancel());
  window.dispatchEvent(new CustomEvent('weapon-impact', { detail: { kind: 'wall' } }));
});
assert(await page.locator('#reticle').evaluate((element) => element.getAnimations().length > 0), 'Wall impact lost its reticle-local flash cue');
assert(await page.locator('#game-canvas').evaluate((element) => element.getAnimations().length === 0), 'Wall impact animated the full WebGL canvas');

const damageFeedback = await page.evaluate(() => {
  const flash = document.querySelector('#damage-flash');
  window.dispatchEvent(new CustomEvent('player-hurt', { detail: { amount: 8, direction: 'left' } }));
  flash.getAnimations().forEach((animation) => animation.pause());
  return {
    severity: flash.dataset.severity,
    opacity: flash.style.getPropertyValue('--damage-opacity'),
    border: flash.style.getPropertyValue('--damage-border'),
    duration: flash.style.animationDuration,
  };
});
assert(JSON.stringify(damageFeedback) === JSON.stringify({ severity: 'routine', opacity: '0.32', border: '8px', duration: '110ms' }),
  `Routine damage obscures too much of the playfield: ${JSON.stringify(damageFeedback)}`);
await page.screenshot({ path: 'output/combat-feedback/routine-damage.png' });
const criticalDamage = await page.evaluate(() => {
  const flash = document.querySelector('#damage-flash');
  flash.getAnimations().forEach((animation) => animation.cancel());
  window.dispatchEvent(new CustomEvent('player-hurt', { detail: { amount: 40, direction: 'right' } }));
  return { severity: flash.dataset.severity, opacity: flash.style.getPropertyValue('--damage-opacity'), duration: flash.style.animationDuration };
});
assert(JSON.stringify(criticalDamage) === JSON.stringify({ severity: 'critical', opacity: '0.68', duration: '170ms' }),
  `Critical damage lost its escalation: ${JSON.stringify(criticalDamage)}`);

await page.evaluate(() => {
  const flashes = document.querySelector('#flash-effects');
  flashes.checked = false;
  flashes.dispatchEvent(new Event('change', { bubbles: true }));
  document.querySelector('#muzzle-flash').getAnimations().forEach((animation) => animation.cancel());
  document.querySelector('#reticle').getAnimations().forEach((animation) => animation.cancel());
  window.dispatchEvent(new CustomEvent('weapon-impact', { detail: { kind: 'wall' } }));
  window.__redLedger.fire();
});
assert(await page.locator('#muzzle-flash').evaluate((element) => element.getAnimations().length === 0), 'Screen Flashes off still animated the muzzle flash');
assert(await page.locator('#reticle').evaluate((element) => element.getAnimations().length === 0), 'Screen Flashes off still animated the wall-impact pulse');
assert(errors.length === 0, `Console errors: ${errors.join(' | ')}`);

console.log('Aggregated and accessible combat feedback E2E passed');
await browser.close();
