import { launchGameBrowser } from './support/game-browser.mjs';
import { mkdir } from 'node:fs/promises';

const url = process.env.GAME_URL ?? 'http://127.0.0.1:5400';
const output = 'output/professional-polish';
await mkdir(output, { recursive: true });
const browser = await launchGameBrowser();
const page = await browser.newPage({ viewport: { width: 2560, height: 1600 } });
const errors = [];
page.on('pageerror', error => errors.push(String(error)));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
const step = () => page.evaluate(() => window.advanceTime(650));
const checkHud = async (name) => {
  const layout = await page.evaluate(() => {
    const status = document.querySelector('#status').getBoundingClientRect();
    const boxes = ['health', 'armor', 'ammo', 'portrait', 'keys', 'map-name'].flatMap(id => {
      const node = document.getElementById(id);
      const r = node.getBoundingClientRect();
      return r.width && r.height ? [{ id, x: r.left, y: r.top, right: r.right, bottom: r.bottom }] : [];
    });
    return { left: status.left, right: status.right, top: status.top, bottom: status.bottom, boxes };
  });
  for (const box of layout.boxes) {
    assert(box.x >= layout.left - 1 && box.right <= layout.right + 1 && box.y >= layout.top - 1 && box.bottom <= layout.bottom + 1, `${name}: ${box.id} escapes status bar`);
    for (const other of layout.boxes) {
      if (box.id === other.id) continue;
      assert(Math.min(box.right, other.right) - Math.max(box.x, other.x) <= 1 || Math.min(box.bottom, other.bottom) - Math.max(box.y, other.y) <= 1, `${name}: ${box.id} overlaps ${other.id}`);
    }
  }
};

try {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.click('#new-game');
  await page.locator('.episode-card').first().click();
  await page.locator('#difficulty-actions button').nth(2).click();
  await page.click('#begin-episode');
  await page.click('#enter-file');
  await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).mode === 'playing');
  await page.evaluate(() => window.__redLedger.teleportNearActor('returned-mail', 4));
  await page.evaluate(() => window.advanceTime(60));
  await page.waitForTimeout(120);
  await checkHud('high-resolution');
  await page.screenshot({ path: `${output}/high-resolution.png` });

  await page.evaluate(() => window.__redLedger.setAmmo('staples', 3));
  assert(await page.locator('#ammo').getAttribute('data-condition') === 'low', 'Three shots should warn about low ammo');
  assert(await page.locator('#ammo').getAttribute('data-label') === 'AMMO LOW', 'Ammo warning lacks a text cue');
  await page.screenshot({ path: `${output}/low-ammo.png` });
  await page.evaluate(() => window.__redLedger.setAmmo('staples', 0));
  assert(await page.locator('#ammo').getAttribute('data-label') === 'EMPTY', 'Empty weapon should be explicit');
  await page.evaluate(() => window.__redLedger.setAmmo('staples', 50));

  await page.setViewportSize({ width: 1280, height: 720 });
  await checkHud('desktop');
  await page.screenshot({ path: `${output}/desktop.png` });
  const standardSize = await page.locator('#health').evaluate(node => parseFloat(getComputedStyle(node).fontSize));
  await page.evaluate(() => { document.documentElement.dataset.uiTextScale = 'largest'; });
  await checkHud('desktop-largest-text');
  assert(await page.locator('#health').evaluate(node => parseFloat(getComputedStyle(node).fontSize)) > standardSize, 'Largest text did not enlarge the resource values');
  await page.evaluate(() => { document.documentElement.dataset.uiTextScale = 'standard'; });

  // Carry the acquired launcher into a rebuilt map, then collect its duplicate
  // while the staple driver is equipped. Only the ammo should change.
  await page.evaluate(() => window.__redLedger.loadMap('E1M3'));
  await page.evaluate(() => {
    window.__redLedger.teleportToPickup('weapon', 'catastrophe-launcher');
    const { x, z, yaw } = JSON.parse(window.render_game_to_text()).player;
    window.__redLedger.teleport(x + Math.sin(yaw) * 1.3, z + Math.cos(yaw) * 1.3);
    window.advanceTime(60);
  });
  assert((await state()).runtime.groundCues.rewards > 0, 'Weapon approach has no visible reward cue');
  await page.evaluate(() => {
    window.dispatchEvent(new MouseEvent('mousemove', { movementY: 260 }));
    window.advanceTime(60);
  });
  await page.screenshot({ path: `${output}/reward-ring.png` });
  assert(await page.evaluate(() => window.__redLedger.teleportToPickup('weapon', 'catastrophe-launcher')), 'Could not find launcher');
  await step();
  assert((await state()).player.weapon === 'catastrophe-launcher', 'New launcher should equip');
  await page.evaluate(() => {
    window.__redLedger.loadMap('E1M3');
    window.__redLedger.selectWeapon('staple-driver');
  });
  await step();
  await page.evaluate(() => {
    window.__redLedger.setAmmo('canisters', 0);
    window.__redLedger.teleportToPickup('weapon', 'catastrophe-launcher');
  });
  await step();
  const duplicate = await state();
  assert(duplicate.player.weapon === 'staple-driver', 'Duplicate pickup interrupted selected weapon');
  assert(duplicate.player.ammo.canisters > 0, 'Duplicate pickup failed to supply ammunition');

  await page.evaluate(() => {
    window.__redLedger.selectWeapon('catastrophe-launcher');
    window.__redLedger.selectWeapon('staple-driver');
  });
  await step();
  assert((await state()).player.weapon === 'staple-driver', 'Reversed switch equipped unwanted gun');

  await page.evaluate(() => {
    window.__redLedger.grantPickup('catastrophe-suit');
    window.__redLedger.grantPickup('loss-control-vest');
  });
  assert((await state()).player.armorClass === 'heavy', 'Vest downgraded heavy armor');
  assert(await page.locator('#armor').getAttribute('data-label') === 'HEAVY ARMOR', 'HUD does not explain retained heavy armor');
  await page.evaluate(() => window.__redLedger.loadMap('E1M1'));
  await page.evaluate(() => window.__redLedger.teleportNearActor('returned-mail', 4));
  await page.setViewportSize({ width: 390, height: 844 });
  await checkHud('compact');
  await page.screenshot({ path: `${output}/compact.png` });
  assert(errors.length === 0, `Browser/render errors: ${errors.join(' | ')}`);
  console.log('Professional polish: resource warnings, HUD geometry, duplicate pickups, reverse switching, armor protection, and shader rendering passed.');
} finally { await browser.close(); }
