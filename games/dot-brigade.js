// The build combines this controller with the simulation in one deferred module.
export function mountDotBrigade(page) {
  const canvas = page.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw Error('Canvas unavailable');

  const arena = page.querySelector('.brigade-arena');
  const status = page.querySelector('.brigade-status');
  const overlay = page.querySelector('.brigade-overlay');
  const overlayTitle = page.querySelector('.brigade-overlay h2');
  const overlayCopy = page.querySelector('.brigade-overlay p');
  const weaponLabel = page.querySelector('[data-brigade-weapon]');
  const retry = page.querySelector('[data-brigade-retry]');
  const next = page.querySelector('[data-brigade-next]');
  const medals = page.querySelector('[data-brigade-stars]');
  const relay = page.querySelector('.brigade-relay');
  const levels = page.querySelector('.brigade-levels');
  const levelGrid = levels.querySelector('.brigade-level-grid');
  const levelButton = page.querySelector('[data-brigade-level]');
  const levelNumber = page.querySelector('[data-brigade-level-number]');
  const pauseButton = page.querySelector('[data-brigade-pause]');
  const bossMeter = page.querySelector('.brigade-boss');
  const bossProgress = bossMeter.querySelector('progress');
  const hud = Object.fromEntries(['wave', 'time', 'squad', 'shields', 'score', 'best']
    .map(name => [name, page.querySelector('[data-brigade-' + name + ']')]));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let campaign = readCampaign() ?? blankCampaign();
  let round = createRound(unlockedLevel(campaign));
  const doors = round.doors.map(({kind, x}) => {
    const element = page.querySelector('[data-brigade-door="' + kind + '"]');
    element.style.left = x / BOARD.width * 100 + '%';
    element.style.top = DOOR.y / BOARD.height * 100 + '%';
    element.style.width = 2 * DOOR.halfWidth / BOARD.width * 100 + '%';
    element.style.height = 2 * DOOR.halfHeight / BOARD.height * 100 + '%';
    return {element, counter: element.querySelector('strong'), label: kind === 'recruits' ? 'Recruit' : 'Weapon'};
  });
  let targetX = round.x;
  let frameId = 0;
  let lastFrame = 0;
  let dragId = null;
  let heldButton = null;
  let displayedPhase = '';
  let previousShields = round.shields;
  const keys = new Set();
  let palette;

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
    const legacy = round.levelIndex === 0 ? readBest() ?? 0 : 0;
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

  function box(x, y, width, height, radius, fill, outline) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fillStyle = fill;
    context.fill();
    if (outline) {
      context.strokeStyle = outline;
      context.lineWidth = 1.5;
      context.stroke();
    }
  }

  function dot(x, y, radius, fill) {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill();
  }

  function drawDrop(door) {
    const {x, y} = door.pickup;
    const recruits = door.kind === 'recruits';
    const ctx = context;
    const color = recruits ? palette.mint : palette.blue;
    ctx.beginPath();
    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.moveTo(x, y + 13);
    ctx.lineTo(door.catchX, BOARD.squadY);
    ctx.stroke();
    ctx.setLineDash([]);
    box(door.catchX - 17, BOARD.squadY - 15, 34, 30, 9, 'transparent', palette.edge);
    box(x - 13, y - 12, 26, 24, 8, color, palette.edge);
    if (recruits) {
      ctx.fillStyle = palette.mark;
      ctx.font = '700 13px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+2', x, y + 0.5);
    } else {
      ctx.beginPath();
      ctx.strokeStyle = palette.mark;
      ctx.lineWidth = 2;
      for (const offset of [-6, 0, 6]) {
        ctx.moveTo(x, y + 5);
        ctx.lineTo(x + offset, y - 5);
      }
      ctx.stroke();
    }
  }

  function draw() {
    const ctx = context;
    const {width, height, squadY} = BOARD;
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.setLineDash([2, 7]);
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(12, squadY + 20);
    ctx.lineTo(width - 12, squadY + 20);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const shot of round.shots) {
      box(shot.x - 2, shot.y - 5, 4, 10, 2, palette.shot);
    }
    for (const pulse of round.pulses) {
      box(pulse.x - 4, pulse.y - 7, 8, 14, 4, palette.peach, palette.edge);
    }
    for (const enemy of round.enemies) {
      const {x, y, radius, armored} = enemy;
      box(x - radius, y - radius + 2, radius * 2, radius * 2 - 4, 7,
        armored ? palette.peach : palette.lilac, palette.edge);
      for (const offset of [-4, 4]) dot(x + offset, y, 1.6, palette.mark);
      if (armored) {
        for (let pip = 0; pip < enemy.hp; pip++) dot(x - 6 + pip * 4, y + 7, 1, palette.mark);
      }
    }
    if (round.boss && round.boss.hp > 0) {
      const {x, y, rx, ry} = round.boss;
      for (const offset of [-rx + 4, rx - 4]) {
        box(x + offset - 10, y - 14, 20, 29, 7, palette.peach, palette.edge);
      }
      box(x - rx + 6, y - ry, 2 * rx - 12, 2 * ry, 14, palette.lilac, palette.edge);
      box(x - 19, y - 5, 38, 11, 5, palette.mint, palette.edge);
      for (const offset of [-10, 0, 10]) dot(x + offset, y, 1.9, palette.mark);
    }

    for (const door of round.doors) if (door.pickup) drawDrop(door);

    for (let i = 0; i < round.squad; i++) {
      const offset = squadOffset(i, round.squad);
      const x = round.x + offset;
      const y = squadY + Math.abs(offset) * 0.13;
      box(x - 8, y - 5, 16, 16, 6, offset === 0 ? palette.blue : palette.mint, palette.edge);
      box(x - 5.5, y - 13, 11, 10, 4, palette.blue, palette.edge);
      box(x + 5, y - 14, 4, 15, 2, palette.edge);
      dot(x - 1, y - 8, 1.5, palette.mark);
      if (offset === 0 && round.spread) {
        box(x - 9, y - 14, 4, 15, 2, palette.edge);
      }
    }

    if (round.grace > 0 && round.phase === 'running' && !reducedMotion.matches) {
      ctx.beginPath();
      ctx.strokeStyle = palette.shot;
      ctx.lineWidth = 2;
      ctx.ellipse(round.x, squadY, squadOffset(round.squad - 1, round.squad) + 16, 19, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function resize() {
    const rect = arena.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    draw();
  }

  function updatePalette() {
    const styles = getComputedStyle(page);
    const names = ['blue', 'lilac', 'mint', 'peach', 'edge', 'mark', 'shot', 'line'];
    palette = Object.fromEntries(names.map(name => [name, styles.getPropertyValue('--brigade-' + name).trim()]));
    draw();
  }

  function refreshHud() {
    const waves = round.level.waves.length;
    setText(hud.wave, round.wave < waves ? round.wave + 1 + ' / ' + waves : 'Boss');
    setText(hud.time, Math.ceil(round.level.time - round.elapsed) + 's');
    setText(hud.squad, round.squad);
    setText(hud.shields, round.shields);
    setText(hud.score, round.score);
    weaponLabel.hidden = !round.spread;
    setText(weaponLabel, round.spread === 2 ? 'Spread II' : 'Spread I');
    for (const [index, door] of round.doors.entries()) {
      const {element, counter, label} = doors[index];
      if (door.pickup && !element.hidden) {
        status.textContent = label + ' drop falling on the ' + (index ? 'right' : 'left');
      }
      element.hidden = door.points === 0;
      if (door.points > 0 && counter.textContent !== String(door.points)) {
        setText(counter, door.points);
        element.setAttribute('aria-label', label + ' door, ' + door.points + ' points left');
      }
    }
    bossMeter.hidden = !round.boss || round.boss.hp === 0;
    if (round.boss) {
      if (bossProgress.max !== round.boss.maxHp) bossProgress.max = round.boss.maxHp;
      if (bossProgress.value !== round.boss.hp) bossProgress.value = round.boss.hp;
    }
    relay.hidden = !round.relayUntil || round.elapsed > round.relayUntil;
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
    const {phase, level, levelIndex, score} = round;
    overlay.hidden = phase === 'running';
    retry.hidden = phase !== 'lost' && phase !== 'won';
    next.hidden = phase !== 'won' || levelIndex + 1 === BRIGADE_LEVELS.length;
    medals.hidden = phase !== 'won';
    pauseButton.disabled = phase !== 'running';

    switch (phase) {
      case 'ready':
        overlayTitle.textContent = levelIndex === 0 ? 'Build your squad' : level.name;
        overlayCopy.textContent = 'Move to start. ' + level.hint;
        break;
      case 'paused':
        overlayTitle.textContent = 'Ready when you are';
        overlayCopy.textContent = 'Move again to continue.';
        break;
      case 'won':
      case 'lost': {
        const stars = earnedStars(round);
        overlayTitle.textContent = phase === 'won'
          ? (next.hidden ? 'Campaign cleared' : 'Level cleared') : 'Round over';
        overlayCopy.textContent = score + ' points · ' + level.name;
        if (stars) {
          medals.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
          medals.setAttribute('aria-label', stars + ' of 3 stars earned');
        }
        if (page.classList.contains('active')) (next.hidden ? retry : next).focus({preventScroll: true});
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
    if (pinFocus) arena.focus({preventScroll: true});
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
    const direction = (Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))) || heldButton?.direction || 0;
    const aim = direction ? (direction < 0 ? 0 : BOARD.width) : targetX;
    const {wave, squad, spread, relayUntil} = round;
    while (remaining > 0 && round.phase === 'running') {
      const step = Math.min(remaining, 1 / 60);
      advance(round, step, aim);
      remaining -= step;
    }
    if ((direction > 0 && round.x >= targetX) || (direction < 0 && round.x <= targetX)) targetX = round.x;
    if (round.wave !== wave && round.boss) status.textContent = 'Boss incoming';
    if (round.shields < previousShields) status.textContent = round.shields + ' shields left';
    previousShields = round.shields;
    refreshHud();
    if (round.squad > squad) status.textContent = 'Two recruits joined';
    if (round.spread > spread) status.textContent = 'Spread blaster upgraded';
    if (round.relayUntil > relayUntil) status.textContent = 'Supply chain. 50 bonus points.';
    describePhase();
    draw();
    if (round.phase === 'running') frameId = requestAnimationFrame(tick);
    else stop();
  }

  function begin() {
    if (!isPlayable() || !['ready', 'paused', 'running'].includes(round.phase)) return false;
    globalThis.DOPopTelemetry?.play?.('dotBrigade');
    if (round.phase !== 'running') {
      const first = round.phase === 'ready';
      startRound(round);
      status.textContent = first ? 'Wave one started' : 'Round resumed';
      lastFrame = performance.now();
      frameId = requestAnimationFrame(tick);
      describePhase();
    }
    return true;
  }

  function pointAt(event) {
    const rect = arena.getBoundingClientRect();
    targetX = (event.clientX - rect.left) * BOARD.width / rect.width;
  }

  arena.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button') || !begin()) return;
    arena.focus({preventScroll: true});
    dragId = event.pointerId;
    arena.setPointerCapture(event.pointerId);
    pointAt(event);
  });
  arena.addEventListener('pointermove', event => {
    if (event.pointerId === dragId) pointAt(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    arena.addEventListener(type, event => {
      if (dragId === event.pointerId) dragId = null;
    });
  }

  page.addEventListener('keydown', event => {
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
  page.addEventListener('keyup', event => keys.delete(event.key));

  for (const button of page.querySelectorAll('[data-brigade-direction]')) {
    const direction = Number(button.dataset.brigadeDirection);
    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !begin()) return;
      heldButton = {id: event.pointerId, direction};
      targetX = round.x + direction * 26;
      button.setPointerCapture(event.pointerId);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, event => {
        if (heldButton?.id === event.pointerId) heldButton = null;
      });
    }
    button.addEventListener('click', event => {
      if (!event.detail && begin()) targetX = round.x + direction * 36;
    });
  }

  function loadLevel(index) {
    if (index > unlockedLevel(campaign)) return;
    stop();
    round = createRound(index);
    displayedPhase = '';
    previousShields = round.shields;
    targetX = round.x;
    showBest();
    refreshHud();
    describePhase();
    draw();
    arena.focus({preventScroll: true});
  }

  retry.addEventListener('click', () => loadLevel(round.levelIndex));
  next.addEventListener('click', () => loadLevel(round.levelIndex + 1));

  function openLevels() {
    pause();
    const last = unlockedLevel(campaign);
    const cleared = BRIGADE_LEVELS.filter((_, index) => campaign.records[index]?.stars).length;
    levels.querySelector('[data-brigade-cleared]').textContent = cleared + ' of ' + BRIGADE_LEVELS.length + ' cleared';
    levelGrid.replaceChildren();
    for (const [index, level] of BRIGADE_LEVELS.entries()) {
      const stars = campaign.records[index]?.stars ?? 0;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'brigade-button';
      button.textContent = String(index + 1);
      button.disabled = index > last;
      button.setAttribute('aria-label', 'Level ' + (index + 1) + ', ' + level.name +
        (button.disabled ? ', locked' : ', ' + stars + ' of 3 stars'));
      if (index === round.levelIndex) button.setAttribute('aria-current', 'true');
      const badge = document.createElement('span');
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = button.disabled ? '—' : '★'.repeat(stars) + '☆'.repeat(3 - stars);
      button.append(badge);
      button.addEventListener('click', () => {
        levels.close();
        if (round.levelIndex !== index) loadLevel(index);
        arena.focus({preventScroll: true});
      });
      levelGrid.append(button);
    }
    levels.showModal();
    levelGrid.children[round.levelIndex].focus({preventScroll: true});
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
  window.addEventListener('storage', event => {
    if (event.key === CAMPAIGN_KEY) {
      const fresh = readCampaign();
      if (fresh) mergeCampaign(fresh);
    }
    if (event.key === SCORE_KEY || event.key === CAMPAIGN_KEY) showBest();
  });
  document.addEventListener('dopop-theme-change', updatePalette);
  new ResizeObserver(resize).observe(arena);
  new MutationObserver(() => {
    if (!page.classList.contains('active')) pause();
    else showBest();
  }).observe(page, {attributes: true, attributeFilter: ['class']});

  updatePalette();
  resize();
  refreshHud();
  showBest();
  describePhase();
}
