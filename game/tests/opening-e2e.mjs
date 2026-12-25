import fs from 'node:fs';
import { launchGameBrowser } from './support/game-browser.mjs';

const url = process.env.GAME_URL ?? 'http://127.0.0.1:5400';
// Unlike the other tests this one needs the graphics card: without one the game goes straight to the menu.
const browser = await launchGameBrowser({
  opening: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])],
});
const assert = (condition, message) => { if (!condition) throw new Error(message); };
fs.mkdirSync('output/opening', { recursive: true });

const SEEN = 'red-ledger-opening-v1';
const errors = [];
const open = async (label, options = {}, prepare = async () => undefined) => {
  const context = await browser.newContext({ viewport: { width: 640, height: 400 }, ...options });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`${label}: ${String(error)}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`${label}: ${message.text()}`); });
  await prepare(page);
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.render_game_to_text === 'function');
  return page;
};
const playing = (page) => page.waitForSelector('#opening[data-shot]', { state: 'attached', timeout: 60_000 });
const gone = (page) => page.waitForSelector('#opening', { state: 'detached' });
const status = (page) => page.evaluate((key) => ({
  opening: document.querySelector('#opening')?.dataset.state,
  inert: document.querySelector('#game-shell').inert,
  focus: document.activeElement?.id || document.activeElement?.className,
  seen: localStorage.getItem(key),
  screen: document.querySelector('.screen.active')?.id,
  audio: JSON.parse(window.render_game_to_text()).audio,
}), SEEN);

const firstVisit = async () => {
  const page = await open('first visit');
  let now = await status(page);
  assert(now.opening === 'gate' && now.inert && now.focus === 'opening-gate', `A first visit did not wait for a key: ${JSON.stringify(now)}`);
  assert(await page.locator('.opening-gate').textContent() === 'Press any keyBest with sound on', 'The first screen did not say how to start');
  await page.screenshot({ path: 'output/opening/gate.png' });

  await page.keyboard.press('g');
  await playing(page);
  now = await status(page);
  assert(now.audio.contextState === 'running' && !now.audio.track, `The opening shared the speakers with menu music: ${JSON.stringify(now.audio)}`);
  await page.waitForFunction(() => document.querySelector('.opening-caption').textContent === 'Red Ledger Mutual. Regional office.');
  await page.screenshot({ path: 'output/opening/campus.png' });

  await page.keyboard.press('g');
  now = await status(page);
  assert(now.opening === 'playing', 'One key press skipped the opening without asking');
  assert(await page.locator('#opening').getAttribute('data-controls') === 'asking', 'The skip prompt did not appear');
  // Held down, the skipping key repeats after the menu has taken focus.
  await page.keyboard.down('Enter');
  await gone(page);
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  now = await status(page);
  assert(!now.inert && now.screen === 'menu' && now.focus === 'new-game' && now.seen === '1', `Skipping did not return the menu: ${JSON.stringify(now)}`);
  assert(now.audio.track === 'menu', 'Menu music did not follow the opening');

  await page.reload();
  await page.waitForFunction(() => typeof window.render_game_to_text === 'function');
  assert(await page.locator('#opening').count() === 0, 'The opening played again on the second visit');

  await page.click('#opening-button');
  await playing(page);
  await page.evaluate(() => window.__redLedger.seekOpening(71));
  await page.waitForFunction(() => document.querySelector('.opening-caption').textContent === '03:21');
  await page.evaluate(() => window.__redLedger.seekOpening(82.6));
  await gone(page);
  now = await status(page);
  assert(now.focus === 'opening-button' && now.audio.track === 'menu', `The opening did not end on the menu: ${JSON.stringify(now)}`);
  await page.click('#new-game');
  assert((await status(page)).screen === 'episode-menu', 'The menu did not respond after the opening');
  await page.context().close();
};

const calmAndTouch = async () => {
  const page = await open('phone', { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  assert((await page.locator('.opening-gate').textContent()).startsWith('Tap to begin'), 'A phone was told to press a key');
  await page.touchscreen.tap(195, 380);
  await playing(page);
  const frame = await page.locator('#opening canvas').boundingBox();
  assert(frame.width >= 390 && Math.abs(frame.width - frame.height) < 12, `The phone picture was not square: ${JSON.stringify(frame)}`);
  await page.touchscreen.tap(195, 380);
  await page.waitForSelector('#opening[data-controls="asking"]');
  const skip = await page.locator('.opening-skip').boundingBox();
  assert(skip.height >= 44 && skip.width >= 44, `The skip button was too small to tap: ${JSON.stringify(skip)}`);
  await page.locator('.opening-skip').tap();
  await gone(page);
  await page.context().close();
};

const failures = async () => {
  const blocked = await open('blocked download', {}, (page) => page.route('**/opening/reel*', (route) => route.abort()));
  await gone(blocked);
  let now = await status(blocked);
  assert(now.screen === 'menu' && !now.inert && now.focus === 'new-game', `A failed opening did not leave the menu usable: ${JSON.stringify(now)}`);
  assert(await blocked.locator('#opening-button').isDisabled(), 'A failed opening was still offered');
  await blocked.context().close();

  const crashed = await open('crash');
  await crashed.evaluate(() => window.__redLedger.failRuntime());
  await crashed.waitForSelector('#fatal-error.active');
  now = await status(crashed);
  assert(!now.opening && !now.inert && now.focus === 'fatal-reload', `The opening hid the error screen: ${JSON.stringify(now)}`);
  await Promise.all([crashed.waitForEvent('load'), crashed.keyboard.press('Enter')]);
  await crashed.context().close();

  const escaped = await open('escape');
  await escaped.keyboard.press('Escape');
  await gone(escaped);
  assert((await status(escaped)).seen === '1', 'Escape at the first screen was not remembered');
  await escaped.context().close();
};

// Joins the score just before the fall ends, so this also covers starting partway through.
const score = async () => {
  const page = await open('score');
  const levels = await page.evaluate(async () => {
    const [{ OpeningScore }, { renderScoreSounds }] = await Promise.all([
      import('/src/opening/OpeningScore.ts'), import('/src/opening/scoreSounds.ts'),
    ]);
    const from = 69;
    const context = new OfflineAudioContext(2, 44_100 * 5, 44_100);
    new OpeningScore(context, { music: context.destination, effects: context.destination }, await renderScoreSounds()).play(-from, from);
    const sound = (await context.startRendering()).getChannelData(0);
    const loudest = (start, end) => sound.slice((start - from) * 44_100, (end - from) * 44_100).reduce((most, value) => Math.max(most, Math.abs(value)), 0);
    return { fall: loudest(69.2, 69.9), silence: loudest(70.1, 70.7), slam: loudest(72.6, 73) };
  });
  assert(levels.fall > .2 && levels.slam > .5, `The score was missing: ${JSON.stringify(levels)}`);
  assert(levels.silence < .001, `The silence before the title was not silent: ${JSON.stringify(levels)}`);
  await page.context().close();
};

try {
  await Promise.all([firstVisit(), calmAndTouch(), failures(), score()]);
  const unexpected = errors.filter((error) => !/^blocked download: .*(?:ERR_FAILED|Failed to load)|^crash: .*Injected runtime frame failure/.test(error));
  assert(!unexpected.length, `Browser errors: ${unexpected.join('\n')}`);
  console.log('Opening e2e passed');
} finally {
  await browser.close();
}
