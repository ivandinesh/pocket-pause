const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const url = process.env.DOPOP_PREVIEW_URL || 'http://localhost:8765/';
assert(['localhost', '127.0.0.1'].includes(new URL(url).hostname));
const scoreKey = 'pocketpause.v1.dotBrigade.best';
const campaignKey = 'pocketpause.v1.dotBrigade.campaign';

async function checkDesktop(browser) {
  const context = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await context.addInitScript(() => {
    const key = 'pocketpause.v1.dotBrigade.best';
    if (localStorage.getItem(key) === null) localStorage.setItem(key, '317');
  });
  await page.goto(url);
  const game = page.locator('#dotBrigadePage');
  const card = page.getByRole('button', {name: /Dot Brigade/});
  await card.click();
  await game.getByRole('heading', {name: 'Build your squad'}).waitFor();
  const time = game.locator('[data-brigade-time]');
  const arena = game.locator('.brigade-arena');
  const levelControl = game.locator('[data-brigade-level]');
  const levels = game.getByRole('dialog', {name: 'Levels'});
  assert.equal(await game.locator('[data-brigade-best]').innerText(), '317');
  await levelControl.click();
  await levels.waitFor();
  assert.equal(await levels.locator('.brigade-level-grid button').count(), 12);
  assert(await levels.getByRole('button', {name: /^Level 2, Crosswind, locked$/}).isDisabled());
  await levels.getByRole('button', {name: 'Close levels'}).click();
  await arena.focus();
  await page.clock.install();

  assert.equal(await time.innerText(), '60s');
  await page.keyboard.press('ArrowLeft');
  await page.clock.runFor(1300);
  assert(Number.parseInt(await time.innerText(), 10) < 60);
  await page.keyboard.press('Escape');
  await game.getByRole('heading', {name: 'Ready when you are'}).waitFor();
  const pausedTime = await time.innerText();
  await page.clock.runFor(2200);
  assert.equal(await time.innerText(), pausedTime);

  const bounds = await arena.boundingBox();
  const aim = x => page.mouse.move(bounds.x + x / 360 * bounds.width, bounds.y + bounds.height * 0.72);
  const leftDoor = game.locator('[data-brigade-door="recruits"]');
  const rightDoor = game.locator('[data-brigade-door="weapons"]');
  const squad = game.locator('[data-brigade-squad]');
  const weapon = game.locator('[data-brigade-weapon]');
  assert.equal(await leftDoor.innerText(), '4');
  assert.equal(await rightDoor.innerText(), '5');
  await aim(54);
  await page.mouse.down();
  await page.clock.runFor(1350);
  const points = Number(await leftDoor.innerText());
  assert(0 < points && points < 4);
  await page.clock.runFor(950);
  await leftDoor.waitFor({state: 'hidden'});
  assert.equal(await squad.innerText(), '1');
  await aim(96);
  await page.clock.runFor(2200);
  assert.equal(await squad.innerText(), '3');
  assert.equal(await rightDoor.innerText(), '5');

  await aim(306);
  await page.clock.runFor(2350);
  await rightDoor.waitFor({state: 'hidden'});
  assert(!await weapon.isVisible());
  await aim(264);
  await page.clock.runFor(2300);
  assert.equal(await weapon.innerText(), 'Spread I');
  assert(await game.getByText('Supply chain +50').isVisible());

  await aim(180);
  await page.clock.runFor(3200);
  assert(Number(await game.locator('[data-brigade-score]').innerText()) > 0);
  assert(!await game.getByRole('heading', {name: 'Ready when you are'}).isVisible());
  await page.mouse.up();

  await page.clock.runFor(42000);
  await game.getByRole('heading', {name: 'Level cleared'}).waitFor({timeout: 3000});
  await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.records[0]?.stars >= 2, campaignKey);
  const best = await page.evaluate(key => localStorage.getItem(key), scoreKey);
  assert(Number(best) >= 317);
  const backup = await page.evaluate(() => DoPopSaveSafety.validate({
    app: 'dopop', version: 1, entries: DoPopSaveSafety.snapshot(localStorage),
  }));
  assert(backup.some(([key, value]) => key === scoreKey && value === best));
  assert(backup.some(([key, value]) => key === campaignKey && JSON.parse(value).records[0].stars >= 2));
  await game.getByRole('button', {name: 'Next level'}).click();
  await game.getByRole('heading', {name: 'Crosswind'}).waitFor();
  assert.equal(await time.innerText(), '38s');
  assert.equal(await game.locator('[data-brigade-wave]').innerText(), '1 / 2');
  await page.goto(new URL('/?game=dotBrigade', url).href);
  await game.getByRole('heading', {name: 'Crosswind'}).waitFor();
  await levelControl.click();
  await levels.getByRole('button', {name: /^Level 1, First Contact, [23] of 3 stars$/}).click();
  await game.getByRole('heading', {name: 'Build your squad'}).waitFor();
  assert.equal(await time.innerText(), '60s');
  assert.equal(await game.locator('[data-brigade-best]').innerText(), best);
  assert.deepEqual(errors, []);
  await context.close();
}

async function checkOfflineTouch(browser) {
  const context = await browser.newContext({
    viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, colorScheme: 'dark',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.waitForFunction(() => document.querySelector('#offlineStatus')?.textContent.includes('Ready for offline'));
  await context.setOffline(true);
  await page.goto(new URL('/games/dot-brigade', url).href);

  const game = page.locator('#dotBrigadePage');
  await game.getByRole('heading', {name: 'Build your squad'}).waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  const bounds = await game.locator('.brigade-arena').boundingBox();
  assert(bounds.x >= 0 && bounds.x + bounds.width <= 390);
  await page.touchscreen.tap(bounds.x + bounds.width * 0.75, bounds.y + bounds.height * 0.72);
  await game.getByRole('button', {name: 'Pause', exact: true}).tap();
  await game.getByRole('heading', {name: 'Ready when you are'}).waitFor();
  await game.getByRole('button', {name: 'Move left', exact: true}).tap();
  assert(!await game.getByRole('heading', {name: 'Ready when you are'}).isVisible());
  assert.deepEqual(errors, []);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.BROWSER_EXECUTABLE ? {executablePath: process.env.BROWSER_EXECUTABLE} : {}),
  });
  try {
    await checkDesktop(browser);
    await checkOfflineTouch(browser);
    console.log('PASS: Dot Brigade keyboard/touch input, pause, door catches and relay, level clear and unlock, old scores, campaign backups, replay, and offline play.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
