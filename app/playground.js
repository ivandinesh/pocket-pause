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
      <button type="button" hidden data-extra></button>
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

  // Browser fullscreen is optional. Only the in-app Playground boundary uses a PIN.
  const pinKey = 'dopop.playground.session';
  const inPlayground = () => /^#playground(?:\/|$)/.test(location.hash);
  let pin = '', failures = 0, retryAt = 0, ownsScreen = false;
  try {
    const saved = sessionStorage.getItem(pinKey);
    if (inPlayground() && /^[0-9]{2}$/.test(saved)) pin = saved;
    else sessionStorage.removeItem(pinKey);
  } catch { /* Storage restrictions leave the current page usable. */ }

  const root = document.documentElement;
  const header = page.querySelector('header');
  const footer = page.querySelector('footer');
  const reset = page.querySelector('[data-reset]');
  const screenButton = document.createElement('button');
  screenButton.type = 'button';
  screenButton.className = 'play-screen icon-button';
  screenButton.setAttribute('aria-haspopup', 'dialog');
  document.querySelector('.top-actions').append(screenButton);
  const toyScreen = screenButton.cloneNode();
  header.append(toyScreen);
  screenButton.hidden = true;

  const dialog = document.createElement('dialog');
  dialog.className = 'play-pin';
  dialog.setAttribute('aria-labelledby', 'playPinTitle');
  dialog.innerHTML = `
    <form autocomplete="off">
      <h2 id="playPinTitle"></h2>
      <p id="playPinHelp"></p>
      <input inputmode="numeric" pattern="[0-9]{2}" maxlength="2" required autofocus
        aria-label="Two-digit PIN" aria-describedby="playPinHelp playPinError" autocomplete="off">
      <p id="playPinError" role="status"></p>
      <div><button type="button">Cancel</button><button type="submit"></button></div>
    </form>`;
  document.body.append(dialog);
  const entry = dialog.querySelector('input');
  const submit = dialog.querySelector('[type=submit]');
  const error = $('playPinError');

  function updateScreen() {
    root.classList.toggle('play-full', Boolean(pin));
    const label = pin ? 'Exit full screen' : 'Full screen';
    const path = pin
      ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'
      : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6';
    for (const button of [screenButton, toyScreen]) {
      button.title = label;
      button.setAttribute('aria-label', label);
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
    }
    if (pin) header.insertBefore(reset, volume);
    else footer.append(reset);
  }
  updateScreen();
  function askPin() {
    if (dialog.open) return;
    session?.silence();
    $('playPinTitle').textContent = pin ? 'Exit full screen' : 'Full screen';
    $('playPinHelp').textContent = pin
      ? 'Enter the two-digit PIN you chose for this session.'
      : 'Set a two-digit PIN to exit full screen. This keeps play inside Playground, but you can still switch apps.';
    entry.type = pin ? 'password' : 'text';
    entry.value = '';
    error.textContent = '';
    submit.textContent = pin ? 'Exit' : 'Start';
    submit.disabled = true;
    dialog.showModal();
    entry.focus();
  }
  screenButton.onclick = toyScreen.onclick = askPin;
  dialog.querySelector('[type=button]').onclick = () => dialog.close();
  dialog.onclose = () => { entry.value = ''; };
  entry.oninput = () => {
    entry.value = entry.value.replace(/[^0-9]/g, '').slice(0, 2);
    submit.disabled = entry.value.length !== 2;
    error.textContent = '';
  };
  dialog.querySelector('form').onsubmit = (event) => {
    event.preventDefault();
    if (!/^[0-9]{2}$/.test(entry.value)) return;
    const now = Date.now();
    if (pin && (now < retryAt || entry.value !== pin)) {
      if (now >= retryAt && ++failures >= 3) {
        failures = 0;
        retryAt = now + 10000;
      }
      error.textContent = now < retryAt
        ? 'Please wait ' + Math.ceil((retryAt - now) / 1000) + ' seconds.'
        : 'Incorrect PIN. Try again.';
      entry.value = '';
      submit.disabled = true;
      entry.focus();
      return;
    }
    pin = pin ? '' : entry.value;
    failures = retryAt = 0;
    entry.value = '';
    dialog.close();
    try {
      if (pin) sessionStorage.setItem(pinKey, pin);
      else sessionStorage.removeItem(pinKey);
    } catch { /* Keep the PIN in memory only. */ }
    updateScreen();
    if (pin && root.requestFullscreen && !document.fullscreenElement) {
      ownsScreen = true;
      try {
        root.requestFullscreen().catch(() => { ownsScreen = false; });
      } catch { ownsScreen = false; }
    } else if (!pin && ownsScreen && document.fullscreenElement === root) {
      document.exitFullscreen().catch(() => {});
    }
  };
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) ownsScreen = false;
  });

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
    if (e.key !== 'Escape' || e.repeat || dialog.open) return;
    if (pin) {
      // Escape must not also dismiss the dialog it just opened.
      e.preventDefault();
      askPin();
    } else if (currentPage === 'playground') leave();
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
    shelf.hidden = screenButton.hidden = !play;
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
    if (pin && !inPlayground()) {
      // Keep same-document Back inside the shelf. Never trap browser/app exits.
      history.replaceState(null, '', '#playground');
    }
    const hash = location.hash;
    const play = inPlayground();
    if (dialog.open) dialog.close();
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
    const extra=page.querySelector('[data-extra]');
    extra.hidden=true;
    extra.onclick=null;
    extra.removeAttribute('aria-pressed');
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
      if(['mirror','rainbow'].includes(selected.id)){
        extra.hidden=false;
        extra.textContent='Undo';
        extra.onclick=()=>session?.undo();
      }else if(['fireworks','shapes'].includes(selected.id)){
        extra.hidden=false;
        extra.textContent='Calm';
        extra.setAttribute('aria-pressed',String(session.calm));
        extra.onclick=()=>extra.setAttribute('aria-pressed',String(session.toggleCalm()));
      }
      canvas.focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', route);
  route();
})();

// Filter the original tiles so game handlers, keyboard focus and deep links remain intact.
(() => {
  const home = $('homePage'), grid = home.querySelector('.game-grid');
  const bar = document.createElement('div');
  bar.className = 'collection-tools';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Filter puzzles');
  bar.innerHTML = '<button data-list="all">All</button><button data-list="recent">Recent</button><button data-list="favorites">Favorites</button><button data-edit aria-label="Edit favorites" title="Edit favorites">☆</button>';
  const empty = document.createElement('p');
  empty.className = 'collection-empty';
  empty.setAttribute('role','status');
  grid.before(bar,empty);
  const editor = document.createElement('dialog');
  editor.className='shared-dialog favorites-dialog';
  editor.setAttribute('aria-label','Edit favorites');
  editor.innerHTML='<h2>Favorites</h2><p>Choose the games you want to keep handy.</p><div></div><form method="dialog"><button>Done</button></form>';
  home.append(editor);
  const tiles = () => [...grid.querySelectorAll('.game-card')];
  const name = tile => tile.querySelector('.card-copy b').textContent.trim();
  const key = tile => tile.dataset.gameId || name(tile);
  let filter='all', origin=null;
  function read(k){
    try{
      const data=JSON.parse(localStorage.getItem('dopop.'+k));
      if(Array.isArray(data))return [...new Set(data.filter(v=>typeof v==='string'))];
    }catch{}
    return [];
  }
  const sets={recent:read('recent'),favorites:read('favorites')};
  function save(k){
    try{localStorage.setItem('dopop.'+k,JSON.stringify(sets[k]));}catch{}
  }
  function display(){
    let count=0;
    for(const t of tiles()){
      const rank=sets[filter]?.indexOf(key(t));
      t.classList.toggle('filtered-out',rank===-1);
      t.style.order=filter==='recent'?String(rank):'';
      if(rank!==-1)count++;
    }
    for(const b of bar.querySelectorAll('[data-list]'))b.setAttribute('aria-pressed',String(filter===b.dataset.list));
    empty.hidden=!!count;
    empty.textContent=count?'':filter==='recent'?'Your last six games will appear here.':'Tap ☆ to choose your favorites.';
  }
  bar.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.dataset.list){filter=button.dataset.list;display();return;}
    const list=editor.querySelector('div');
    list.replaceChildren();
    for(const tile of tiles()){
      const label=document.createElement('label'), box=document.createElement('input'), id=key(tile);
      box.type='checkbox';box.checked=sets.favorites.includes(id);
      box.onchange=()=>{
        sets.favorites=sets.favorites.filter(item=>item!==id);
        if(box.checked)sets.favorites.push(id);
        save('favorites');display();
      };
      label.append(box,name(tile));list.append(label);
    }
    editor.showModal();
  };
  grid.addEventListener('click',e=>{
    const t=e.target.closest('.game-card');
    if(!t)return;
    origin={tile:t,y:scrollY};
    const id=key(t);
    sets.recent=[id,...sets.recent.filter(item=>item!==id)].slice(0,6);
    save('recent');
  },true);
  new MutationObserver(()=>{
    if(!origin||!home.classList.contains('active')||home.classList.contains('show-toys'))return;
    const {tile,y}=origin;origin=null;
    display();
    tile.focus({preventScroll:true});
    window.scrollTo(0,y);
    const rect=tile.getBoundingClientRect();
    if(rect.top<0||rect.bottom>innerHeight)tile.scrollIntoView({block:'nearest'});
  }).observe(home,{attributes:true,attributeFilter:['class']});
  display();
})();
