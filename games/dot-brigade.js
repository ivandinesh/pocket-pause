// The build combines this controller with the simulation in one deferred module.
export function mountDotBrigade(page, sound) {
  const canvas = page.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw Error('Canvas unavailable');

  const arena = page.querySelector('.brigade-arena');
  const status = page.querySelector('.brigade-status');
  const overlay = page.querySelector('.brigade-overlay');
  const overlayTitle = page.querySelector('.brigade-overlay h2');
  const overlayCopy = page.querySelector('.brigade-overlay p');
  const start = page.querySelector('.brigade-start');
  const volume = page.querySelector('[data-brigade-sound]');
  function soundUI() {
    volume.setAttribute('aria-pressed', String(sound.enabled()));
  }
  volume.onclick = () => {
    sound.toggle();
    soundUI();
  };
  const retry = page.querySelector('[data-brigade-retry]');
  const next = page.querySelector('[data-brigade-next]');
  const medals = page.querySelector('[data-brigade-stars]');

  const levels = page.querySelector('.brigade-levels');
  const levelGrid = levels.querySelector('.brigade-level-grid');
  const levelButton = page.querySelector('[data-brigade-level]');
  const levelNumber = page.querySelector('[data-brigade-level-number]');
  const pauseButton = page.querySelector('[data-brigade-pause]');
  const bossMeter = page.querySelector('.brigade-boss');
  const bossProgress = bossMeter.querySelector('progress');
  const hud = Object.fromEntries(
    ['wave', 'time', 'squad', 'fire', 'score', 'best'].map((name) => [
      name,
      page.querySelector('[data-brigade-' + name + ']'),
    ]),
  );
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let campaign = readCampaign() ?? blankCampaign();
  let round = createRound(unlockedLevel(campaign));
  const paint = createBridgeRenderer(canvas, reducedMotion);
  function draw() {
    paint(round);
  }
  let targetX = round.x;
  let frameId = 0;
  let lastFrame = 0;
  let dragId = null;
  let heldButton = null;
  let displayedPhase = '';
  let announcedGate;
  const keys = new Set();

  function readBest() {
    try {
      const raw = localStorage.getItem(SCORE_KEY);
      if (raw === null) return 0;
      const value = JSON.parse(raw);
      return Number.isInteger(value) && value >= 0 && value <= 10000 ? value : null;
    } catch {
      return null;
    }
  }

  function setText(element, value) {
    const text = String(value);
    if (element.textContent !== text) element.textContent = text;
  }

  function readCampaign() {
    try {
      const raw = localStorage.getItem(CAMPAIGN_KEY);
      if (raw === null) return blankCampaign();
      const value = JSON.parse(raw);
      return validCampaign(value) ? value : null;
    } catch {
      return null;
    }
  }

  function mergeCampaign(other) {
    for (const [index, record] of other.records.entries()) {
      if (record) campaign = recordResult(campaign, index, record.score, record.stars);
    }
  }

  function showBest() {
    const legacy = round.levelIndex === 0 ? (readBest() ?? 0) : 0;
    const record = campaign.records[round.levelIndex];
    setText(hud.best, Math.max(record?.score ?? 0, legacy));
    setText(levelNumber, 'Level ' + (round.levelIndex + 1));
  }

  function saveResult(index, score, stars) {
    campaign = recordResult(campaign, index, score, stars);
    showBest();

    function persist() {
      if (document.documentElement.dataset.dopopRestoringSaves) return;
      const stored = readCampaign();
      if (stored) {
        mergeCampaign(stored);
        try {
          localStorage.setItem(CAMPAIGN_KEY, JSON.stringify(campaign));
        } catch {
          // The current session still keeps the unlock and score.
        }
      }
      if (index === 0) {
        const oldBest = readBest();
        if (oldBest !== null && score > oldBest) {
          try {
            localStorage.setItem(SCORE_KEY, JSON.stringify(score));
          } catch {
            // The campaign record retains the score if it was saved.
          }
        }
      }
      showBest();
    }

    if (navigator.locks) navigator.locks.request(SCORE_KEY, persist).catch(() => {});
    else persist();
  }

  function resize() {
    const rect = arena.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    draw();
  }

  function refreshHud() {
    const gates = round.level.gates.length;
    setText(hud.wave, round.boss ? 'Boss' : Math.min(gates, round.wave + 1) + ' / ' + gates);
    setText(hud.time, Math.ceil(round.level.time - round.elapsed) + 's');
    setText(hud.squad, round.squad);
    setText(
      hud.squad.parentElement.querySelector('dt'),
      round.peak >= round.level.goal ? 'Squad ★' : 'Squad · ' + round.level.goal,
    );
    setText(hud.score, round.score);
    setText(hud.fire, round.boost ? 'Rapid' : 'Normal');
    hud.fire.classList.toggle('boosted', round.boost);
    bossMeter.hidden = !round.boss || round.boss.hp === 0;
    if (round.boss) {
      bossProgress.max = round.level.boss.health;
      bossProgress.value = round.boss.hp;
    }
  }

  function clearInput() {
    keys.clear();
    dragId = null;
    heldButton = null;
    targetX = round.x;
  }

  function describePhase() {
    if (displayedPhase === round.phase) return;
    displayedPhase = round.phase;
    const { phase, level, levelIndex, score } = round;
    overlay.hidden = phase === 'running';
    overlay.dataset.phase = phase;
    start.hidden = phase !== 'ready' && phase !== 'paused';
    start.textContent = phase === 'paused' ? 'Resume' : 'Start run';
    retry.hidden = phase !== 'lost' && phase !== 'won';
    next.hidden = phase !== 'won' || levelIndex + 1 === BRIGADE_LEVELS.length;
    medals.hidden = phase !== 'won';
    pauseButton.disabled = phase !== 'running';

    switch (phase) {
      case 'ready':
        overlayTitle.textContent = levelIndex === 0 ? 'Build your squad' : level.name;
        overlayCopy.textContent = level.hint;
        break;
      case 'paused':
        overlayTitle.textContent = 'Ready when you are';
        overlayCopy.textContent = 'Drag to steer. Your squad fires automatically.';
        break;
      case 'won':
      case 'lost': {
        const stars = earnedStars(round);
        overlayTitle.textContent =
          phase === 'won' ? (next.hidden ? 'Campaign cleared' : 'Level cleared') : 'Round over';
        overlayCopy.textContent = stars
          ? score + ' points · Peak squad ' + round.peak + ' / ' + level.goal
          : round.loss + ' ' + score + ' points.';
        sound.beep(stars ? 880 : 155, 0.25);
        if (stars) {
          medals.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
          medals.setAttribute('aria-label', stars + ' of 3 stars earned');
        }
        if (page.classList.contains('active')) (next.hidden ? retry : next).focus({ preventScroll: true });
        saveResult(levelIndex, score, stars);
        break;
      }
    }
    if (phase !== 'running') status.textContent = overlayTitle.textContent;
  }

  function isPlayable() {
    return page.classList.contains('active') && !document.hidden && !document.querySelector('dialog[open]');
  }

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    clearInput();
  }

  function pause(pinFocus = false) {
    if (round.phase !== 'running') return;
    pauseRound(round);
    stop();
    describePhase();
    if (pinFocus) arena.focus({ preventScroll: true });
    draw();
  }

  function tick(now) {
    frameId = 0;
    if (!isPlayable()) {
      pause();
      return;
    }
    let remaining = Math.min((now - lastFrame) / 1000, 0.15);
    lastFrame = now;
    const direction =
      Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft')) || heldButton?.direction || 0;
    const aim = direction ? (direction < 0 ? 0 : BOARD.width) : targetX;
    const { wave, hitsTaken, score } = round;
    const wasBoss = !!round.boss,
      attacks = round.boss?.attacks;
    while (remaining > 0 && round.phase === 'running') {
      const step = Math.min(remaining, 1 / 60);
      advance(round, step, aim);
      remaining -= step;
    }
    if ((direction > 0 && round.x >= targetX) || (direction < 0 && round.x <= targetX)) targetX = round.x;
    const gate = round.gates[0];
    if (gate && gate !== announcedGate && gate.y > 55) {
      announcedGate = gate;
      status.textContent = 'Left ' + gateLabel(gate.values[0]) + ', right ' + gateLabel(gate.values[1]);
    }
    if (round.hitsTaken > hitsTaken) {
      status.textContent = round.squad + ' runners left';
      sound.beep(148, 0.16);
    } else if (round.wave !== wave) {
      status.textContent = round.squad + ' runners. ' + (round.boost ? 'Rapid fire.' : '');
      sound.beep(670, 0.14);
    } else if (!wasBoss && round.boss) {
      status.textContent = 'Boss incoming. Dodge red lanes.';
      sound.beep(210, 0.24);
    } else if (round.boss?.attacks !== attacks) {
      status.textContent =
        'Dodge to ' +
        ['left', 'center', 'right'].filter((_, i) => !round.boss.lanes.includes(i)).join(' or ');
      sound.beep(360, 0.12);
    } else if (round.score !== score) sound.beep(410, 0.04);
    refreshHud();
    describePhase();
    draw();
    if (round.phase === 'running') frameId = requestAnimationFrame(tick);
    else stop();
  }

  function begin() {
    if (!isPlayable() || !['ready', 'paused', 'running'].includes(round.phase)) return false;
    if (round.phase !== 'running') {
      const first = round.phase === 'ready';
      startRound(round);
      globalThis.DOPopTelemetry?.play?.('dotBrigade');
      status.textContent = first ? 'Run started' : 'Run resumed';
      lastFrame = performance.now();
      frameId = requestAnimationFrame(tick);
      describePhase();
    }
    return true;
  }

  function pointAt(event) {
    const rect = arena.getBoundingClientRect();
    const y = ((event.clientY - rect.top) * BOARD.height) / rect.height;
    const x = ((event.clientX - rect.left) * BOARD.width) / rect.width;
    targetX = 180 + (x - 180) / bridgeScale(y);
  }

  arena.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button') || !begin()) return;
    arena.focus({ preventScroll: true });
    dragId = event.pointerId;
    arena.setPointerCapture(event.pointerId);
    pointAt(event);
  });
  arena.addEventListener('pointermove', (event) => {
    if (event.pointerId === dragId) pointAt(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    arena.addEventListener(type, (event) => {
      if (dragId === event.pointerId) dragId = null;
    });
  }

  page.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape' && round.phase === 'running') {
      event.preventDefault();
      pause(true);
      return;
    }
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (event.repeat && round.phase !== 'running') return;
    if (!begin()) return;
    event.preventDefault();
    if (!event.repeat) targetX = round.x + (event.key === 'ArrowLeft' ? -28 : 28);
    keys.add(event.key);
  });
  page.addEventListener('keyup', (event) => keys.delete(event.key));

  for (const button of page.querySelectorAll('[data-brigade-direction]')) {
    const direction = Number(button.dataset.brigadeDirection);
    button.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0 || !begin()) return;
      heldButton = { id: event.pointerId, direction };
      targetX = round.x + direction * 26;
      button.setPointerCapture(event.pointerId);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, (event) => {
        if (heldButton?.id === event.pointerId) heldButton = null;
      });
    }
    button.addEventListener('click', (event) => {
      if (!event.detail && begin()) targetX = round.x + direction * 36;
    });
  }

  function loadLevel(index) {
    if (index > unlockedLevel(campaign)) return;
    stop();
    round = createRound(index);
    displayedPhase = '';

    targetX = round.x;
    showBest();
    refreshHud();
    describePhase();
    draw();
    arena.focus({ preventScroll: true });
  }

  start.addEventListener('click', () => {
    arena.focus({ preventScroll: true });
    begin();
  });
  retry.addEventListener('click', () => {
    loadLevel(round.levelIndex);
    begin();
  });
  next.addEventListener('click', () => loadLevel(round.levelIndex + 1));

  function openLevels() {
    pause();
    const last = unlockedLevel(campaign);
    const cleared = BRIGADE_LEVELS.filter((_, index) => campaign.records[index]?.stars).length;
    levels.querySelector('[data-brigade-cleared]').textContent =
      cleared + ' of ' + BRIGADE_LEVELS.length + ' cleared';
    levelGrid.replaceChildren();
    for (const [index, level] of BRIGADE_LEVELS.entries()) {
      const stars = campaign.records[index]?.stars ?? 0;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'brigade-button';
      button.textContent = String(index + 1);
      button.disabled = index > last;
      button.setAttribute(
        'aria-label',
        'Level ' +
          (index + 1) +
          ', ' +
          level.name +
          (button.disabled ? ', locked' : ', ' + stars + ' of 3 stars'),
      );
      if (index === round.levelIndex) button.setAttribute('aria-current', 'true');
      const badge = document.createElement('span');
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = button.disabled ? '—' : '★'.repeat(stars) + '☆'.repeat(3 - stars);
      button.append(badge);
      button.addEventListener('click', () => {
        levels.close();
        if (round.levelIndex !== index) loadLevel(index);
        arena.focus({ preventScroll: true });
      });
      levelGrid.append(button);
    }
    levels.showModal();
    levelGrid.children[round.levelIndex].focus({ preventScroll: true });
  }

  levelButton.disabled = false;
  levelButton.addEventListener('click', openLevels);

  pauseButton.addEventListener('click', () => pause(true));
  page.querySelector('.back-button').addEventListener('click', () => pause());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('blur', () => pause());
  window.addEventListener('pagehide', () => pause());
  window.addEventListener('storage', (event) => {
    if (event.key === CAMPAIGN_KEY) {
      const fresh = readCampaign();
      if (fresh) mergeCampaign(fresh);
    }
    if (event.key === SCORE_KEY || event.key === CAMPAIGN_KEY) showBest();
  });
  document.addEventListener('dopop-theme-change', draw);
  new ResizeObserver(resize).observe(arena);
  new MutationObserver(() => {
    if (!page.classList.contains('active')) pause();
    else {
      showBest();
      soundUI();
    }
  }).observe(page, { attributes: true, attributeFilter: ['class'] });

  soundUI();
  resize();
  refreshHud();
  showBest();
  describePhase();
}
