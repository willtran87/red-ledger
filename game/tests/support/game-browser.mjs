import { chromium, firefox } from 'playwright';

// Playwright mutes headless Chromium, but headless Firefox and WebKit play through the real speakers.
const silenceSpeakers = () => {
  if (typeof AudioNode === 'undefined') return;
  const connect = AudioNode.prototype.connect;
  const silent = new WeakMap();
  AudioNode.prototype.connect = function (target, ...rest) {
    if (!(target instanceof AudioDestinationNode)) return connect.call(this, target, ...rest);
    if (!silent.has(target)) {
      const gain = this.context.createGain();
      gain.gain.value = 0;
      connect.call(gain, target);
      silent.set(target, gain);
    }
    connect.call(this, silent.get(target), ...rest);
    return target;
  };
};

const simulatePointerLock = () => {
  let held = null;
  const announce = () => setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0);
  Object.defineProperty(Document.prototype, 'pointerLockElement', {
    configurable: true,
    get: () => (held?.isConnected ? held : null),
  });
  Element.prototype.requestPointerLock = function () {
    held = this;
    announce();
    return Promise.resolve();
  };
  Document.prototype.exitPointerLock = () => {
    if (!held) return;
    held = null;
    announce();
  };
};

// The opening covers the menu on a first visit, and every test starts with a fresh profile.
const markOpeningSeen = () => {
  try { localStorage.setItem('red-ledger-opening-v1', '1'); } catch { /* Tests that block storage never see it. */ }
};

// Every page of the browser runs these before the game's own code.
const withInitScripts = (browser, scripts) => {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options) => {
    const context = await newContext(options);
    for (const script of scripts) await context.addInitScript(script);
    return context;
  };
  return browser;
};

export const grantsPointerLock = async (browser) => {
  const page = await browser.newPage();
  try {
    await page.setContent('<button id="target">Capture</button>');
    await page.evaluate(() => {
      const target = document.querySelector('#target');
      window.captured = new Promise((resolve) => {
        document.addEventListener('pointerlockchange', () => resolve(document.pointerLockElement === target));
        document.addEventListener('pointerlockerror', () => resolve(false));
        target.addEventListener('click', () => { void target.requestPointerLock()?.catch(() => resolve(false)); });
      });
    });
    await page.click('#target');
    return await page.evaluate(() => window.captured);
  } finally {
    await page.close();
  }
};

// Pass opening: true to get the opening that a new player would see.
export const launchMuted = async (browserType, { opening = false, ...options } = {}) => {
  const browser = await browserType.launch({ headless: true, ...options });
  return withInitScripts(browser, [
    ...(browserType === chromium ? [] : [silenceSpeakers]),
    ...(opening ? [] : [markOpeningSeen]),
  ]);
};

// The desktop game starts only once it has captured the mouse. Headless Chromium refuses that on some
// machines, so it is simulated there. GAME_BROWSER=firefox runs the same test with real capture.
export const launchGameBrowser = async (options = {}) => {
  if (process.env.GAME_BROWSER === 'firefox') {
    const { args: _chromiumOnly, ...shared } = options;
    const browser = await launchMuted(firefox, shared);
    if (await grantsPointerLock(browser)) return browser;
    await browser.close();
    throw new Error('Headless Firefox did not grant pointer lock, so real mouse capture cannot be tested');
  }
  const browser = await launchMuted(chromium, options);
  if (await grantsPointerLock(browser)) return browser;
  console.log('[browser] Headless Chromium refuses pointer lock on this machine, so it is simulated');
  return withInitScripts(browser, [simulatePointerLock]);
};
