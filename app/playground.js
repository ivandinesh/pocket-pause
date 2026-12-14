// The two shelves share Home's utilities. Only an open toy counts as active play.
(() => {
  const home = $('homePage');
  const puzzles = home.querySelector('.game-grid');
  const intro = home.querySelector('.home-intro');
  const original = intro.innerHTML;
  const switcher = document.createElement('nav');
  switcher.className = 'shelf-switch';
  switcher.setAttribute('aria-label', 'Game collections');
  switcher.innerHTML = `
    <a href="./" aria-current="page"><svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5H4v-5a3 3 0 1 0 0-6Z"/></svg>Puzzles</a>
    <a href="#playground"><svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="6" cy="16.5" r="4"/><path d="m12 2 5 8H7Z"/><rect x="14" y="13" width="7" height="7" rx="1.5"/></svg>Playground</a>`;
  const shelf = document.createElement('div');
  shelf.className = 'toy-shelf';
  shelf.hidden = true;
  puzzles.before(switcher, shelf);
  const page = document.createElement('section');
  page.className = 'page';
  page.id = 'playgroundPage';
  page.setAttribute('aria-labelledby', 'toyTitle');
  page.innerHTML = `
    <header>
      <button type="button" aria-label="Back to Playground" data-leave>
        <svg viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
      </button>
      <h1 id="toyTitle"></h1>
      <button type="button" data-volume aria-label="Sound">
        <svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/>
        <path class="loud" d="M16 8q4 4 0 8m3-11q7 7 0 14"/>
        <path class="quiet" d="m16 10 5 5m0-5-5 5"/></svg>
      </button>
    </header>
    <div class="toy-field"><div class="lesson" hidden></div><canvas tabindex="0" aria-describedby="toyHint"></canvas></div>
    <footer><span id="toyHint"></span><button hidden type="button" data-enable>Sound on</button>
      <button type="button" data-reset aria-label="Start over"><svg viewBox="0 0 24 24">
        <path d="M4 10a8.3 8.3 0 1 1 1 7M4 4v6h6"/></svg></button>
    </footer>`;
  $('app').append(page);
  const canvas = page.querySelector('canvas');
  const lesson = page.querySelector('.lesson');
  const volume = page.querySelector('[data-volume]');
  const enable = page.querySelector('[data-enable]');
  let session,
    selected,
    library,
    revision = 0;

  function soundUI() {
    volume.setAttribute('aria-pressed', String(sound));
    enable.hidden = sound || !selected?.musical;
  }
  function toggle() {
    toggleSound(!selected?.lesson);
    if (!sound) session?.silence();
    else session?.speak?.();
    soundUI();
  }
  volume.onclick = enable.onclick = toggle;
  page.querySelector('[data-reset]').onclick = () => session?.reset();
  function leave() {
    if (history.state?.fromPlayground) history.back();
    else navigate('#playground', true);
  }
  page.querySelector('[data-leave]').onclick = leave;
  document.addEventListener('keydown', (e) => {
    if (currentPage === 'playground' && e.key === 'Escape' && !e.repeat) leave();
  });

  function navigate(hash, replace = false) {
    const state = hash.startsWith('#playground/') ? { fromPlayground: true } : null;
    history[replace ? 'replaceState' : 'pushState'](state, '', location.pathname + location.search + hash);
    route();
  }
  switcher.querySelectorAll('a').forEach(
    (link) =>
      (link.onclick = (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (link.hash !== location.hash) navigate(link.hash);
      }),
  );
  $('brandHome').addEventListener('click', () => {
    if (!shelf.hidden) navigate('');
  });

  function displayShelf(play) {
    if (play === !shelf.hidden) return;
    shelf.hidden = !play;
    home.classList.toggle('show-toys', play);
    intro.innerHTML = play
      ? '<h1>playground<span>.</span></h1><p>Tap, swipe, make a little noise.</p>'
      : original;
    intro.querySelector('h1').id = 'homeTitle';
    for (const link of switcher.children) {
      if (Boolean(link.hash) === play) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    window.scrollTo(0, 0);
  }
  function fillShelf() {
    shelf.replaceChildren();
    for (const [title, items] of [
      ['Learning cards', library.cards],
      ['Little games', library.littleGames],
      ['Free play', library.toys],
    ]) {
      const row = document.createElement('section');
      row.className = 'toy-row';
      const heading = document.createElement('h2');
      heading.textContent = title;
      row.append(heading);
      shelf.append(row);
      for (const toy of items) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.toy = toy.id;
        let icon;
        if (toy.lesson) {
          icon = document.createElement('span');
          icon.innerHTML = library.lessonIcon(toy.id);
        } else {
          icon = document.createElement('canvas');
          icon.width = icon.height = 256;

          library.icon(icon, toy.id);
        }
        icon.className = 'toy-icon';
        icon.style.setProperty('--tint', toy.tint);
        icon.setAttribute('aria-hidden', 'true');
        button.append(icon, toy.name);
        button.onclick = () => navigate('#playground/' + toy.id);
        row.append(button);
      }
    }
  }
  async function route() {
    const ticket = ++revision;
    const hash = location.hash;
    const play = /^#playground(?:\/|$)/.test(hash);
    const previous = selected;
    if (session) {
      session.stop();
      session = selected = null;
      showPage('home');
    }
    if (currentPage !== 'home') return;
    displayShelf(play);
    if (!play) return;
    if (!library) {
      shelf.textContent = 'Opening Playground…';
      try {
        const module = await import('__PLAYGROUND_MODULE__');
        if (ticket !== revision) return;
        library = module;
        fillShelf();
      } catch {
        const retry = document.createElement('button');
        retry.textContent = 'Try opening Playground again';
        retry.onclick = route;
        shelf.replaceChildren(retry);
        return;
      }
    }
    selected = [...library.toys, ...library.cards, ...library.littleGames].find(
      (t) => hash === '#playground/' + t.id,
    );
    if (!selected) {
      if (previous) shelf.querySelector('[data-toy="' + previous.id + '"]').focus();
      return;
    }
    $('toyTitle').textContent = selected.name;
    $('toyHint').textContent = selected.hint;
    canvas.setAttribute('aria-label', selected.name + '. Use arrow keys and Space, or letter keys to play.');
    page.dataset.toy = selected.id;
    soundUI();
    showPage('playground');
    lesson.hidden = !selected.lesson;
    canvas.hidden = !!selected.lesson;
    const getAudio = () => {
      if (!sound) return;
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      return audio;
    };
    if (selected.lesson) {
      session = library.startLearning(lesson, selected.id, getAudio, () => {
        if (!sound) toggle();
        else session.speak();
      });
      if (sound) session.speak();
    } else {
      session = library.start(canvas, selected.id, getAudio);
      canvas.focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', route);
  route();
})();
