// One decoded audio buffer is shared across decks. Positions are in seconds.
const speechIndex = __SPEECH_INDEX__;
let voiceBuffer;
function loadVoice(ctx) {
  return (voiceBuffer ??= fetch('__SPEECH_URL__')
    .then((r) => {
      if (!r.ok) throw Error('Missing audio');
      return r.arrayBuffer();
    })
    .then((bytes) => ctx.decodeAudioData(bytes))
    .catch((error) => {
      voiceBuffer = null;
      throw error;
    }));
}
export const cards = [
  ['numbers', 'Numbers', '#a09bed'],
  ['colors', 'Colors', '#e995b0'],
  ['animals', 'Animals', '#f7a755'],
  ['vehicles', 'Vehicles', '#69bfb6'],
].map(([id, name, tint]) => ({ id, name, tint, lesson: true, hint: 'Tap to hear. Swipe to turn.' }));
export const littleGames = [
  ['match', 'Shape Match', '#a69feb', 'Tap the matching shape.'],
  ['snacks', 'Feed Bunny', '#72c387', 'Tap each carrot to feed Bunny.'],
  ['sizes', 'Big & Small', '#eda679', 'Pick the size shown.'],
  ['find', 'Find It', '#72bce9', 'Tap the picture you hear or see.'],
].map(([id, name, tint, hint]) => ({ id, name, tint, hint, lesson: true }));
const speaker =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14"/></svg>';
const chevron = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const backgrounds = ['#dff4e8', '#ffe6d8', '#e7e4ff', '#ffefc4', '#d9eefb', '#ffdeeb'];
function mix(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function startLearning(root, id, getAudio, hear) {
  const deck = decks[id];
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let index = 0,
    voiceToken = 0,
    playing = [],
    nextTimer,
    correct,
    prompt = [],
    done = false;
  root.innerHTML = `
    <div class="lesson-stage ${deck ? 'deck' : 'activity'}">
      <button type="button" class="listen"></button>
      ${
        deck
          ? `<div class="turn">
        <button type="button" aria-label="Previous card">${chevron}</button>
        <span aria-live="polite"></span>
        <button type="button" aria-label="Next card">${chevron}</button></div>`
          : '<div class="choices"></div>'
      }
      <span class="voice-status" role="status"></span>
    </div>`;
  const stage = root.firstElementChild,
    listen = root.querySelector('.listen'),
    choices = root.querySelector('.choices');
  const status = root.querySelector('.voice-status');
  function silence() {
    voiceToken++;
    for (const node of playing) node.stop();
    playing = [];
    listen.classList.remove('speaking');
  }
  async function say(words) {
    silence();
    if (document.hidden) return;
    const token = voiceToken;
    status.textContent = '';
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const buffer = await loadVoice(ctx);
      if (token !== voiceToken) return;
      let when = ctx.currentTime;
      listen.classList.add('speaking');
      for (const word of words) {
        const [start, duration] = speechIndex[word];
        const node = ctx.createBufferSource();
        node.buffer = buffer;
        node.connect(ctx.destination);
        node.start(when, start, duration);
        playing.push(node);
        when += duration;
      }
      playing.at(-1).onended = () => {
        if (token === voiceToken) {
          listen.classList.remove('speaking');
          playing = [];
        }
      };
    } catch {
      if (token === voiceToken) {
        silence();
        status.textContent = 'Audio unavailable. Tap to retry.';
      }
    }
  }
  function speak() {
    listen.setAttribute('aria-label', 'Hear ' + prompt.join(' '));
    say(prompt);
  }
  function card() {
    const word = deck[index];
    prompt = [word];
    listen.setAttribute('aria-label', 'Hear ' + word);
    const art = picture(word);
    const scene =
      id === 'numbers' ? '' : oval(100, 158, 66, 8, '#56527617') + glint(17, 47, 0.65) + glint(181, 122, 0.8);
    listen.innerHTML =
      illustration(scene + art) +
      `<span class="word">${word}</span><span class="hear">${speaker} Hear it</span>`;
    root.querySelector('.turn span').textContent = index + 1 + ' / ' + deck.length;
    stage.style.setProperty(
      '--paper',
      word === 'White' ? '#d2dff4' : id === 'colors' ? '#eef1fa' : backgrounds[index % backgrounds.length],
    );
  }
  function turn(delta) {
    index = (index + delta + deck.length) % deck.length;
    card();
    speak();
  }
  function addChoice(value, art, name = value) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', name);
    b.innerHTML = illustration(art);
    b.onclick = () => {
      if (done || b.classList.contains('eaten')) return;
      if (id === 'snacks') {
        b.classList.add('eaten');
        b.setAttribute('aria-disabled', 'true');
        listen.querySelector('.picture').classList.toggle('munch');
        const count = choices.querySelectorAll('.eaten').length;
        listen.querySelector('.word').textContent = count + ' / ' + choices.children.length;
        prompt = [decks.numbers[count - 1]];
        if (count < choices.children.length) {
          speak();
          return;
        }
      } else if (value !== correct) {
        b.classList.remove('try');
        void b.offsetWidth;
        b.classList.add('try');
        say(['Try again']);
        return;
      }
      b.classList.add('right');
      done = true;
      stage.classList.add('solved');
      listen.querySelector('.word').textContent = 'Well done!';
      prompt = id === 'snacks' ? prompt : ['Well done'];
      speak();
      nextTimer = setTimeout(() => {
        const focused = choices.contains(document.activeElement);
        index++;
        round();
        if (focused) choices.firstElementChild.focus({ preventScroll: true });
        speak();
      }, 1650);
    };
    choices.append(b);
  }
  function round() {
    done = false;
    stage.classList.remove('solved');
    stage.style.setProperty('--paper', backgrounds[index % backgrounds.length]);
    choices.replaceChildren();
    let cue, label;
    if (id === 'snacks') {
      const total = 1 + ((index + 1) % 5);
      cue = picture('Rabbit');
      label = '0 / ' + total;
      prompt = ['Count the carrots'];
      for (let i = 0; i < total; i++) addChoice('Carrot', picture('Carrot'), 'Carrot ' + (i + 1));
    } else if (id === 'sizes') {
      const animal = pick(decks.animals);
      correct = index % 2 ? 'Small' : 'Big';
      label = correct;
      prompt = [correct];
      cue =
        oval(69, 96, 46, 46, index % 2 ? '#fff9' : '#697cd3') +
        oval(151, 119, 23, 23, index % 2 ? '#697cd3' : '#fff9');
      for (const size of mix(['Big', 'Small']))
        addChoice(size, group(100, 90, size === 'Big' ? 1 : 0.45, picture(animal)), size + ' ' + animal);
    } else {
      const pool =
        id === 'match' ? shapesList : [decks.animals, decks.vehicles, decks.colors, decks.numbers][index % 4];
      correct = pick(pool.filter((w) => w !== correct));
      const find = pool === decks.colors || pool === decks.numbers ? 'Find' : 'Find the';
      prompt = [find, correct];
      label = find + ' ' + correct.toLowerCase();
      cue = id === 'match' ? shape(correct, '#45567a') : picture(correct);
      const others = mix(pool.filter((w) => w !== correct)).slice(0, index < 2 ? 1 : 2);
      for (const word of mix([correct, ...others])) addChoice(word, picture(word));
    }
    listen.setAttribute('aria-label', 'Hear ' + prompt.join(' '));
    listen.innerHTML =
      illustration(cue) +
      `<span class="word" aria-live="polite">${label}</span><span class="hear">${speaker}</span>`;
  }
  listen.onclick = hear;
  if (deck) {
    root.querySelector('.turn button:first-child').onclick = () => turn(-1);
    root.querySelector('.turn button:last-child').onclick = () => turn(1);
    let touch,
      swiped = false;
    listen.addEventListener(
      'pointerdown',
      (e) => {
        if (!e.isPrimary) return;
        swiped = false;
        touch = e.clientX;
        listen.setPointerCapture(e.pointerId);
      },
      options,
    );
    listen.addEventListener(
      'pointerup',
      (e) => {
        if (!e.isPrimary || touch === undefined) return;
        const dx = e.clientX - touch;
        touch = undefined;
        if (Math.abs(dx) > 40) {
          swiped = true;
          turn(dx < 0 ? 1 : -1);
        }
      },
      options,
    );
    listen.onclick = (e) => {
      if (!swiped || !e.detail) hear();
      swiped = false;
    };
    root.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          turn(e.key === 'ArrowRight' ? 1 : -1);
        }
      },
      options,
    );
    card();
  } else round();
  listen.focus({ preventScroll: true });
  const hidden = () => {
    if (document.hidden) silence();
  };
  document.addEventListener('visibilitychange', hidden, options);
  window.addEventListener('pagehide', silence, options);
  return {
    speak,
    silence,
    reset() {
      clearTimeout(nextTimer);
      index = 0;
      if (deck) card();
      else round();
      speak();
    },
    stop() {
      clearTimeout(nextTimer);
      controller.abort();
      silence();
      root.replaceChildren();
    },
  };
}
