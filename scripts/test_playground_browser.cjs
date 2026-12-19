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
    window.voices = [];
    window.voiceStops = 0;
    const play = AudioBufferSourceNode.prototype.start;
    const stop = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (when, start, length) {
      if (this.buffer && length) {
        const rate = this.buffer.sampleRate;
        const samples = this.buffer.getChannelData(0).subarray(start * rate, (start + length) * rate);
        const peak = samples.reduce((n, x) => Math.max(n, Math.abs(x)), 0);
        voices.push({ start, length, peak });
      }
      return play.apply(this, arguments);
    };
    AudioBufferSourceNode.prototype.stop = function (...args) {
      window.voiceStops++;
      return stop.apply(this, args);
    };

    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.notes.push(this.frequency.value);
      return start.apply(this, args);
    };
  });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForFunction(
    () => navigator.serviceWorker.controller && !document.querySelector('#homePage').inert,
  );
  const oldGames = await p.locator('.game-card:visible').allTextContents();
  assert.equal(oldGames.length, 42);
  await context.setOffline(true);
  await p.locator('.shelf-switch a').last().tap();
  const tiles = p.locator('.toy-row:last-child button[data-toy]');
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
  // Speech tests use the real decoded MP3 from the service worker, even with no system voices.
  const extra = require('../games/learn-cards.json');
  const expanded = require('../games/extra-cards.json');
  const originalSizes = Object.fromEntries(Object.entries(extra).map(([k,v])=>[k,Object.keys(v).length]));
  for (const [id, items] of Object.entries(expanded)) {
    if (id === 'colors') Object.assign(extra.colors,items);
    else if (Array.isArray(items)) extra[id].push(...items);
    else extra[id].push(...Object.keys(items).map(key=>['opposites','rhymes'].includes(id)?key.split(' / '):key));
  }
  const activities = { ...require('../games/activities-en.json'), ...require('../games/find-en.json') };
  const timings = {
    ...Object.assign({}, ...['world','things','people','count','minus','words','space'].map(id=>require('../games/more-'+id+'.json'))),
    ...require('../games/playground-en.json'),
    ...require('../games/explore-en.json'),
    ...require('../games/reading-en.json'),
    ...require('../games/vocabulary-en.json'),
    ...require('../games/everyday-en.json'),
    ...require('../games/pairs-en.json'),
    ...require('../games/math-en.json'),
    ...require('../games/phrases-en.json'),
    ...require('../games/daily-en.json'),
    ...activities,
  };
  const openLesson = async (id) => {
    await p.locator('.toy-shelf [data-toy="' + id + '"]').tap();
    await toy.locator('.lesson .listen').waitFor();
  };
  const exitLesson = async () => {
    await toy.locator('[data-leave]').tap();
    await tiles.first().waitFor();
  };
  const assertControlsVisible = async () => {
    assert(await fit());
    assert(
      await toy.locator('.lesson').evaluate((el) => {
        const r = el.getBoundingClientRect();
        return [...el.querySelectorAll('button')].every((b) => {
          const a = b.getBoundingClientRect();
          return (
            a.width >= 44 &&
            a.height >= 44 &&
            a.left >= r.left - 1 &&
            a.top >= r.top - 1 &&
            a.right <= r.right + 1 &&
            a.bottom <= r.bottom + 1
          );
        });
      }),
      'All learning controls fit',
    );
  };
  const verifyVoice = async (word) => {
    assert(timings[word], 'Missing voice for ' + word);
    await p.waitForFunction(
      ([start, length]) => {
        const clip = voices.at(-1);
        return clip && clip.start === start && clip.length === length && clip.peak > 0.02;
      },
      timings[word],
      { timeout: 4000 },
    );
  };
  const listen = toy.locator('.listen');
  const word = listen.locator('.word');
  await openLesson('animals');
  assert.equal(await p.evaluate(() => voices.length), 0, 'Tap to opt in');
  const tonesBefore = await p.evaluate(() => notes.length);
  await listen.tap();
  await verifyVoice('Cat');
  assert.equal(await p.evaluate(() => notes.length), tonesBefore, 'No beep over the voice');
  await p.mouse.move(280, 320);
  await p.mouse.down();
  await p.mouse.move(90, 320, { steps: 5 });
  await p.mouse.up();
  assert.equal(await word.innerText(), 'Dog');
  await verifyVoice('Dog');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('ArrowLeft');
  assert.equal(await word.innerText(), 'Dog');
  await verifyVoice('Dog');
  assert(await p.evaluate(() => voiceStops >= 1));
  await toy.locator('[data-volume]').tap();
  const silentCount = await p.evaluate(() => voices.length);
  await listen.focus();
  await p.keyboard.press('ArrowRight');
  assert.equal(await word.innerText(), 'Rabbit');
  assert.equal(await p.evaluate(() => voices.length), silentCount);
  await toy.locator('[data-reset]').tap();
  await toy.locator('[data-volume]').tap();
  await verifyVoice('Cat');
  await exitLesson();
  for (const [id, count, width, height] of [
    ['numbers', 50, 320, 568],
    ['colors', 50, 1440, 900],
    ['vehicles', 50, 844, 390],
    ['animals', 50, 390, 844],
    ['twowords', 50, 320, 568],
    ['threewords', 50, 568, 320],
    ['food', 50, 390, 844],
    ['feelings', 50, 320, 568],
    ['geometry', 50, 1440, 900],
    ['positions', 50, 568, 320],
    ['letters', 52, 390, 844],
    ['rhymes', 50, 320, 568],
    ['teens', 50, 568, 320],
    ['adding', 50, 320, 568],
    ['weather', 50, 320, 568],
    ['nature', 50, 390, 844],
    ['clothes', 50, 844, 390],
    ['home', 50, 390, 844],
    ['music', 50, 568, 320],
    ['body', 50, 1440, 900],
    ['opposites', 50, 320, 568],
    ['subtract', 50, 568, 320],
  ]) {
    await p.setViewportSize({ width, height });
    await openLesson(id);
    const visited = new Set();
    await assertControlsVisible();
    for (let i = 0; i < count; i++) {
      const label = await word.innerText();
      visited.add(label);
      // Find It picks at random. Check every possible request while visiting the decks.
      if (['animals', 'vehicles', 'food', 'geometry', 'colors', 'numbers'].includes(id) && (id==='numbers'? i<20||label==='Zero': i<originalSizes[id])) {
        const prefix = id === 'colors' || id === 'numbers' ? 'Find ' : 'Find the ';
        assert(activities[prefix + label], 'Missing whole prompt for ' + label);
      }
      if (id === 'twowords' || id === 'threewords') {
        assert.equal(label, extra[id][i]);
        assert.equal(label.split(' ').length, id === 'twowords' ? 2 : 3);
        assert.equal(await listen.getAttribute('aria-label'), 'Hear ' + label);
        await verifyVoice(label);
        await assertControlsVisible();
      } else if (id === 'letters') {
        const letter = String.fromCharCode(65 + (i % 26));
        assert.equal(label, extra.letters[i]);
        assert.deepEqual((await listen.locator('.picture text').allTextContents()).slice(0, 2), [
          letter,
          letter.toLowerCase(),
        ]);
        await verifyVoice(i < 26 ? letter : letter + ' / ' + label);
      } else if (id === 'rhymes' || id === 'opposites') {
        assert.equal(label, extra[id][i].join(' · '));
        await verifyVoice(extra[id][i].join(' / '));
      } else if (id === 'adding' || id === 'subtract') {
        const [a, b] = extra[id][i];
        const subtract = id === 'subtract';
        const total = subtract ? a - b : a + b;
        const sum = a + (subtract ? ' − ' : ' + ') + b;
        assert.equal(label, sum + ' = ?');
        await verifyVoice(sum);
        await toy.locator('.answer').tap();
        const revealed = sum + ' = ' + total;
        if (subtract) assert.equal(await listen.locator('.picture ellipse').count(), total * 2);
        assert.equal(await word.innerText(), revealed);
        await verifyVoice(revealed);
      } else {
        if (id === 'numbers') {
          const n = i === 49 ? 0 : i + 1;
          assert.equal(await listen.locator('.picture text').textContent(), String(n));
          assert.equal(await listen.locator('.picture g').count(), n);
        }
        if (id === 'teens') assert.equal(await listen.locator('.picture ellipse').count(), i + 11);
        await verifyVoice(label);
      }
      if (id === 'colors') {
        const swatch = listen.locator('svg.picture rect').first();
        const original = await swatch.evaluate((el) => getComputedStyle(el).fill);
        await p.evaluate(() => DoPopTheme.choose('dark'));
        assert.equal(
          await swatch.evaluate((el) => getComputedStyle(el).fill),
          original,
          label + ' stays the same in dark mode',
        );
        if (label === 'White') assert.equal(original, 'rgb(255, 255, 255)');
        if (label === 'Black') assert.equal(original, 'rgb(25, 26, 32)');
        await p.evaluate(() => DoPopTheme.choose('light'));
      }
      assert(
        await listen
          .locator('svg.picture')
          .evaluate((svg) => svg.childElementCount > 0 && !/undefined|NaN/.test(svg.innerHTML)),
        label,
      );
      await p.keyboard.press('ArrowRight');
    }
    assert.equal(visited.size, count);
    assert.equal(await word.innerText(), [...visited][0]);
    await toy.getByLabel('Previous card').tap();
    assert.equal(await word.innerText(), [...visited].at(-1));
    await exitLesson();
  }
  assert.equal(extra.daily.length, 50);
  for (const [n, id] of ['dailyone', 'dailytwo', 'daily'].entries()) {
    await openLesson(id);
    const lines = toy.locator('.daily-lines button');
    for (const row of extra.daily) {
      assert.deepEqual(await lines.allTextContents(), row.slice(0, n + 1));
      assert.equal(await toy.locator('#toyHint').innerText(), row[3]);
      await verifyVoice('daily/' + row[n]);
      await assertControlsVisible();
      await p.keyboard.press('ArrowRight');
    }
    await p.setViewportSize({width:568,height:320});
    await assertControlsVisible();
    for (let i = 0; i <= n; i++) {
      await lines.nth(i).tap();
      await verifyVoice('daily/' + extra.daily[0][i]);
    }
    await listen.tap();
    await verifyVoice('daily/' + extra.daily[0][n]);
    await p.setViewportSize({width:320,height:568});
    await exitLesson();
  }
  for (const id of ['match', 'sizes', 'find', 'snacks']) {
    await openLesson(id);
    for (const [width, height] of [
      [320, 568],
      [844, 390],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await assertControlsVisible();
    }
    const buttons = toy.locator('.choices button');
    if (id === 'snacks') {
      await buttons.first().tap();
      await verifyVoice('One');
      assert.equal(await word.innerText(), '1 / 2');
      assert(await buttons.first().isDisabled());
      await buttons.first().tap({ force: true });
      assert.equal(await word.innerText(), '1 / 2');
      await buttons.last().tap();
      await verifyVoice('Two');
    } else {
      const prompt = (await listen.getAttribute('aria-label')).slice('Hear '.length);
      const answer = prompt.split(' ').at(-1);
      await verifyVoice(prompt);
      const right = toy.locator('.choices button[aria-label^="' + answer + '"]');
      await toy.locator('.choices button:not([aria-label^="' + answer + '"])').tap();
      await verifyVoice('Try again');
      await right.tap();
      await verifyVoice('Well done');
    }
    assert.equal(await word.innerText(), 'Well done!');
    await toy.locator('.lesson-stage:not(.solved)').waitFor();
    if (id === 'snacks') assert.equal(await buttons.count(), 3);
    if (id === 'find') {
      // Each request uses a single complete sentence, including food and shapes.
      for (let i = 1; i < 6; i++) {
        const prompt = (await listen.getAttribute('aria-label')).slice('Hear '.length);
        const answer = prompt.split(' ').at(-1);
        await verifyVoice(prompt);
        if (i === 4) assert(extra.food.includes(answer));
        if (i === 5) assert(extra.geometry.includes(answer));
        await toy.locator('.choices button[aria-label="' + answer + '"]').tap();
        await verifyVoice('Well done');
        await toy.locator('.lesson-stage:not(.solved)').waitFor();
      }
    }
    await exitLesson();
  }
  await p.goto(new URL('/#playground/vehicles', url).href);
  await p.reload();
  await listen.waitFor();
  await listen.tap();
  await verifyVoice('Car');
  await exitLesson();
  // Stay within Playground even if fullscreen is unavailable or the browser drops it.
  const enter = p.getByRole('button', {name:'Full screen', exact:true});
  const exit = p.getByRole('button', {name:'Exit full screen', exact:true});
  const pin = p.getByLabel('Two-digit PIN');
  const pinSubmit = p.locator('.play-pin [type=submit]');
  async function submitCode(code) {
    await pin.fill(code);
    await pinSubmit.click();
  }
  await p.setViewportSize({width:320,height:568});
  await enter.click();
  await pin.fill('0');
  assert(await pinSubmit.isDisabled());
  await submitCode('07');
  await exit.waitFor();
  assert.equal(await p.locator('#homeUtilities:visible,.shelf-switch:visible,#brandHome:visible').count(),0);
  await p.evaluate(async () => { if (document.fullscreenElement) await document.exitFullscreen(); });
  await exit.waitFor();
  await p.keyboard.press('Escape');
  await pin.waitFor();
  await p.keyboard.press('Escape');
  await pin.waitFor({state:'hidden'});
  await openLesson('twowords');
  await toy.getByLabel('Next card').tap();
  const currentLabel = await word.innerText();
  await exit.click();
  await submitCode('70');
  assert.match(await p.locator('#playPinError').innerText(),/Incorrect/);
  await p.locator('.play-pin button[type=button]').click();
  assert.equal(await word.innerText(),currentLabel);
  await exitLesson();
  await p.goBack();
  await exit.waitFor();
  await tiles.first().waitFor();
  assert.equal(new URL(p.url()).hash,'#playground');
  await p.reload();
  await exit.waitFor();
  await exit.click();
  await submitCode('07');
  await enter.waitFor();
  assert.equal(await p.evaluate(()=>sessionStorage.getItem('dopop.playground.session')),null);

  // Mobile fallback also works offline inside an activity, without restarting it.
  await p.evaluate(()=>{ document.documentElement.requestFullscreen = undefined; });
  await openLesson('animals');
  await toy.getByLabel('Next card').tap();
  await enter.click();
  await submitCode('00');
  await exit.waitFor();
  assert.equal(await word.innerText(),'Dog');
  await assertControlsVisible();
  await p.setViewportSize({width:568,height:320});
  await assertControlsVisible();
  await exit.click();
  await submitCode('07');
  assert(await pin.isVisible());
  await submitCode('00');
  await enter.waitFor();
  assert.equal(await word.innerText(),'Dog');
  await exitLesson();
  await p.setViewportSize({width:390,height:844});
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
    'PASS: offline first launch, 1,102 spoken cards and 150 Daily Talk prompts, full screen and temporary PIN, 4 little games, 12 Playground toys, gestures, keyboard, sound preference, themes, deep links, original puzzle shelf.',
  );
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
