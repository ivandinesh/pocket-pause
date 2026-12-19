// Only decode the pack being used. The offline worker caches the MP3s.
const speechPacks = __SPEECH_PACKS__;
let activeVoice;
function loadVoice(ctx, url) {
  if (activeVoice?.url === url) return activeVoice.buffer;
  const buffer = fetch(url)
    .then((r) => {
      if (!r.ok) throw Error('Missing audio');
      return r.arrayBuffer();
    })
    .then((bytes) => ctx.decodeAudioData(bytes))
    .catch((error) => {
      if (activeVoice?.buffer === buffer) activeVoice = null;
      throw error;
    });
  activeVoice = { url, buffer };
  return buffer;
}
export const cards = [
  ['dailyone', 'Daily · 1 word', '#8dcbbc', 'Name what you see.'],
  ['dailytwo', 'Daily · 2 words', '#f4a680', 'Add a word to the first line.'],
  ['daily', 'Daily · 3 words', '#67b4e5', 'Pick a word, then add one more.'],
  ['numbers', 'Numbers', '#a09bed', 'Can you count the apples?'],
  ['colors', 'Colors', '#e995b0', 'Find this color near you.'],
  ['animals', 'Animals', '#f7a755', 'What sound might it make?'],
  ['vehicles', 'Vehicles', '#69bfb6', 'Where can it travel?'],
  ['twowords', 'Two words', '#f4a680', 'Listen, then say both words together.'],
  ['threewords', 'Three words', '#8dcbbc', 'Listen, then say the whole phrase.'],
  ['food', 'Food', '#ee9e90', 'How might it taste?'],
  ['feelings', 'Feelings', '#f6b860', 'Can you make this face?'],
  ['geometry', 'Shapes', '#929add', 'Find this shape in the room.'],
  ['positions', 'Where?', '#83c8ad', 'Put a toy in the same place.'],
  ['letters', 'Alphabet', '#d49acc', 'Spot this letter in a book.'],
  ['rhymes', 'Rhymes', '#efb15d', 'Say both words together.'],
  ['teens', '11 to 60', '#94b6ed', 'Count in groups of ten.'],
  ['adding', 'Adding', '#73bfaf', 'Count both groups together.'],
  ['weather', 'Weather', '#87c9eb', 'What is it like outside?'],
  ['nature', 'Nature', '#8bce8d', 'Where could you see this?'],
  ['clothes', 'Clothes', '#da93b0', 'Where do you wear this?'],
  ['home', 'At home', '#ecaa63', 'Can you find one at home?'],
  ['music', 'Music', '#d796bc', 'Pretend to play it.'],
  ['body', 'My body', '#89bcdd', 'Point to yours.'],
  ['opposites', 'Opposites', '#98b0e1', 'Can you act out both?'],
  ['subtract', 'Subtract', '#97c6ae', 'Count the dots left over.'],
].map(([id, name, tint, hint]) => ({ id, name, tint, hint, lesson: true }));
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
  const depth = { dailyone: 1, dailytwo: 2, daily: 3 }[id];
  const deck = depth ? moreCards.daily : decks[id] || moreCards[id];
  const controller = new AbortController();
  const options = { signal: controller.signal };

  let index = 0,
    voiceToken = 0,
    playing,
    nextTimer,
    correct,
    prompt,
    done = false;
  root.innerHTML = `
    <div class="lesson-stage ${deck ? 'deck' : 'activity'}">
      <button type="button" class="listen"></button>
      ${depth ? '<div class="daily-lines" role="group" aria-label="Tap a line to hear it"></div>' : ''}
      ${
        deck
          ? `<div class="turn">
        <button type="button" aria-label="Previous card">${chevron}</button>
        <span aria-live="polite"></span>
        ${id === 'adding' || id === 'subtract' ? '<button type="button" class="answer">Show answer</button>' : ''}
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
    if (playing) {
      // A quick fade avoids a click when a swipe cuts through a spoken word.
      const { source, gain } = playing;
      const now = source.context.currentTime;
      gain.setValueAtTime(1, now);
      gain.linearRampToValueAtTime(0, now + 0.012);
      source.stop(now + 0.012);
      playing = null;
    }
    listen.classList.remove('speaking');
  }
  async function say(key) {
    silence();
    if (document.hidden) return;
    const token = voiceToken;
    status.textContent = '';
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const url = Object.keys(speechPacks).find((url) => Object.hasOwn(speechPacks[url], key));
      if (!url) throw Error('Missing prompt');
      const buffer = await loadVoice(ctx, url);
      if (token !== voiceToken) return;
      const [start, duration] = speechPacks[url][key];
      const source = ctx.createBufferSource();
      const volume = ctx.createGain();
      source.buffer = buffer;
      source.connect(volume).connect(ctx.destination);
      source.start(ctx.currentTime, start, duration);
      playing = { source, gain: volume.gain };
      listen.classList.add('speaking');
      source.onended = () => {
        if (token === voiceToken) {
          listen.classList.remove('speaking');
          playing = null;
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
    if (!deck) listen.setAttribute('aria-label', 'Hear ' + prompt);
    say(prompt);
  }
  const answer = root.querySelector('.answer');
  const lines = root.querySelector('.daily-lines');
  if (depth) {
    stage.classList.add('daily-deck');
    for (let i = 0; i < depth; i++) {
      const line = document.createElement('button');
      line.type = 'button';
      line.onclick = () => {
        prompt = 'daily/' + deck[index][i];
        hear();
      };
      lines.append(line);
    }
  }
  function card(revealed = false) {
    const {
      label,
      art,
      key = label,
      spoken = label,
    } = decks[id] ? { label: deck[index], art: picture(deck[index]) } : extraCard(depth ? 'daily' : id, index, revealed, depth - 1);
    if (depth) {
      Array.from(lines.children).forEach((line, i) => {
        line.textContent = deck[index][i];
      });
      root.closest('#playgroundPage').querySelector('#toyHint').textContent = deck[index][3];
    }
    prompt = key;
    stage.classList.toggle('long-label', label.length > 10);
    listen.setAttribute('aria-label', 'Hear ' + spoken);
    const scene =
      id === 'numbers' || !decks[id]
        ? ''
        : oval(100, 158, 66, 8, '#56527617') + glint(17, 47, 0.65) + glint(181, 122, 0.8);
    listen.innerHTML =
      illustration(scene + art) +
      (depth ? '' : `<span class="word">${label}</span><span class="hear">${speaker} Hear it</span>`);
    root.querySelector('.turn span').textContent = index + 1 + ' / ' + deck.length;
    stage.style.setProperty(
      '--paper',
      label === 'White' ? '#d2dff4' : id === 'colors' ? '#eef1fa' : backgrounds[index % backgrounds.length],
    );
    if (answer) {
      answer.setAttribute('aria-expanded', String(revealed));
      answer.textContent = revealed ? 'Hide answer' : 'Show answer';
    }
  }
  if (answer)
    answer.onclick = () => {
      card(answer.getAttribute('aria-expanded') !== 'true');
      speak();
    };
  // Opening a deck still shows its first card. Save only intentional movement.
  const resumeKey='dopop.cards.'+id;
  const extra=root.closest('#playgroundPage').querySelector('[data-extra]');
  let simple=false;
  function bookmark(){
    extra.hidden=true;
    try{
      if(index===0)localStorage.removeItem(resumeKey);
      else localStorage.setItem(resumeKey,String(index));
    }catch{}
  }
  if(deck){
    let last;
    try{last=Number(localStorage.getItem(resumeKey));}catch{}
    if(Number.isInteger(last)&&last>0&&last<deck.length){
      extra.hidden=false;
      extra.textContent='Continue · '+(last+1);
      extra.onclick=()=>{index=last;bookmark();card();speak();listen.focus({preventScroll:true});};
    }
  }else if(['find','match','snacks'].includes(id)){
    extra.hidden=false;
    extra.textContent='Easy';
    extra.setAttribute('aria-pressed','false');
    extra.onclick=()=>{
      simple=!simple;
      extra.setAttribute('aria-pressed',String(simple));
      clearTimeout(nextTimer);round();speak();
    };
  }
  function turn(delta) {
    index = (index + delta + deck.length) % deck.length;
    bookmark();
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
        prompt = decks.numbers[count - 1];
        if (count < choices.children.length) {
          speak();
          return;
        }
      } else if (value !== correct) {
        b.classList.remove('try');
        void b.offsetWidth;
        b.classList.add('try');
        say('Try again');
        return;
      }
      b.classList.add('right');
      done = true;
      stage.classList.add('solved');
      listen.querySelector('.word').textContent = 'Well done!';
      prompt = id === 'snacks' ? prompt : 'Well done';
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
      const total = 1 + ((index + 1) % (simple ? 3 : 5));
      cue = picture('Rabbit');
      label = '0 / ' + total;
      prompt = 'Count the carrots';
      for (let i = 0; i < total; i++) addChoice('Carrot', picture('Carrot'), 'Carrot ' + (i + 1));
    } else if (id === 'sizes') {
      const animal = pick(decks.animals);
      correct = index % 2 ? 'Small' : 'Big';
      label = correct;
      prompt = correct;
      cue =
        oval(69, 96, 46, 46, index % 2 ? '#fff9' : '#697cd3') +
        oval(151, 119, 23, 23, index % 2 ? '#697cd3' : '#fff9');
      for (const size of mix(['Big', 'Small']))
        addChoice(size, group(100, 90, size === 'Big' ? 1 : 0.45, picture(animal)), size + ' ' + animal);
    } else {
      const pool = id === 'match' ? shapesList : findPools[index % findPools.length];
      correct = pick(pool.filter((w) => w !== correct));
      const find = pool === findPools[2] || pool === findPools[3] ? 'Find' : 'Find the';
      prompt = find + ' ' + correct;
      label = find + ' ' + correct.toLowerCase();
      const draw = pool === findPools[5] ? geometryArt : pool === findPools[4] ? wordArt : picture;
      cue = id === 'match' ? shape(correct, '#45567a') : draw(correct);
      const others = mix(pool.filter((w) => w !== correct)).slice(0, simple || index < 2 ? 1 : 2);
      for (const word of mix([correct, ...others])) addChoice(word, draw(word));
    }
    listen.setAttribute('aria-label', 'Hear ' + prompt);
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
      if (!swiped || !e.detail) {
        if (depth) prompt = 'daily/' + deck[index][depth - 1];
        hear();
      }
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
      if (deck) bookmark();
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
