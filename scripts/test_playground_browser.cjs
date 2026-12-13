// Run against scripts/preview.py after a full build. Exercise the real offline package.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const url = process.env.DOPOP_PREVIEW_URL || 'http://localhost:8765/';
assert(['localhost', '127.0.0.1'].includes(new URL(url).hostname));

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const p = await context.newPage(),
    errors = [];
  p.setDefaultTimeout(30000);
  p.on('pageerror', (error) => errors.push(error.message));
  await p.addInitScript(() => {
    window.notes = [];
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.notes.push(this.frequency.value);
      return start.apply(this, args);
    };
  });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => navigator.serviceWorker.controller && !document.querySelector('#homePage').inert);
  const oldGames = await p.locator('.game-card:visible').allTextContents();
  assert.equal(oldGames.length, 42);
  await context.setOffline(true);
  await p.locator('.shelf-switch a').last().tap();
  const tiles = p.locator('.toy-shelf button[data-toy]');
  await tiles.first().waitFor();
  assert.equal(await tiles.count(), 12);
  assert.equal(await p.locator('.game-card:visible').count(), 0);
  const toy = p.locator('#playgroundPage'),
    field = toy.locator('canvas');
  const fit = () =>
    p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        (!document.querySelector('#playgroundPage.active') ||
          document.documentElement.scrollHeight <= innerHeight + 1),
    );
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1440, 900],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await p.evaluate((theme) => DoPopTheme.choose(theme), width === 390 ? 'light' : 'dark');
    assert(await fit());
    await tiles.nth(1).click();
    await field.waitFor();
    assert(await fit(), 'Sound Shapes fits ' + width);
    await p.goBack();
    await tiles.first().waitFor();
  }
  for (const tile of await tiles.all()) {
    const name = await tile.textContent();
    await tile.tap();
    await field.waitFor();
    assert.equal(await toy.locator('h1').innerText(), name);
    assert(await fit(), name);
    if (name === 'Sound Shapes') {
      await field.tap();
      assert.equal(await p.evaluate(() => notes.length), 0, 'Sound is opt-in');
      await toy.locator('[data-enable]').tap();
      const before = await p.evaluate(() => notes.length);
      await field.tap();
      await p.keyboard.press('a');
      await p.waitForFunction((n) => notes.length > n, before);
      await toy.locator('[data-volume]').tap();
      assert.equal(await toy.locator('[data-volume]').getAttribute('aria-pressed'), 'false');
    }
    await field.tap();
    await p.keyboard.press('Space');
    await p.mouse.move(90, 180);
    await p.mouse.down();
    await p.mouse.move(230, 440, { steps: 5 });
    await p.mouse.up();
    await p.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    assert(
      await field.evaluate((canvas) =>
        canvas
          .getContext('2d')
          .getImageData(0, 0, canvas.width, canvas.height)
          .data.some((value) => value),
      ),
      name + ' renders',
    );
    await toy.locator('[data-reset]').tap();
    await toy.locator('[data-leave]').tap();
    await tiles.first().waitFor();
  }
  await p.locator('.shelf-switch a').first().tap();
  assert.deepEqual(await p.locator('.game-card:visible').allTextContents(), oldGames);
  await p.locator('.game-card').first().click();
  await p.locator('#wordsPage.active .back-button').click();
  await p.goto(new URL('/#playground/keys', url).href);
  await p.reload();
  await field.waitFor();
  await p.keyboard.press('Escape');
  await tiles.first().waitFor();
  assert.deepEqual(errors, []);
  await browser.close();
  console.log(
    'PASS: offline first launch, 12 Playground toys, gestures, keyboard, sound preference, themes, deep links, original puzzle shelf.',
  );
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
