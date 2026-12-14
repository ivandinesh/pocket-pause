// Render in bridge space, with the touch plane at y=450 and the vanishing point above the canvas.
function bridgeScale(y) {
  return 0.64 + (0.36 * y) / BOARD.squadY;
}
function project(x, y) {
  return 180 + (x - 180) * bridgeScale(y);
}

function brigadeArtist(ctx) {
  function box(x, y, w, h, r, fill, edge, width = 1) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function oval(x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function poly(points, fill) {
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function fade(y, h, ...colors) {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v));
    return grad;
  }
  function label(text, x, y, size, fill = 'white', border = '') {
    ctx.font = '900 ' + size + 'px system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    if (border) {
      ctx.lineWidth = size * 0.19;
      ctx.strokeStyle = border;
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }
  return { box, oval, poly, fade, label };
}

// Bake shaded helmets, boots, armor and articulated limbs once for each stride.
function brigadeSprite(kind, step) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = kind === 'boss' ? 480 : 144;
  const c = tile.getContext('2d', { willReadFrequently: false });
  const { box, oval, poly, fade } = brigadeArtist(c);
  c.scale(tile.width / 64, tile.height / 64);
  c.translate(32, 32);
  const friend = kind === 'runner' || kind === 'captain',
    boss = kind === 'boss',
    heavy = kind === 'guard';
  const [light, mid, shadow, outline] = friend
    ? ['#8beaff', '#267dff', '#2343bd', '#112f77']
    : heavy
      ? ['#fdbdff', '#ad62df', '#632e98', '#412668']
      : ['#ffb188', '#ff4945', '#c91f44', '#792344'];
  const gold = fade(-20, 17, '#ffffb3', '#ffc32c', '#e57a0d');
  const shell = fade(-23, 28, light, mid, mid, shadow);
  const body = fade(-2, 22, light, mid, shadow);
  const stride = step === 0 ? 0 : step === 1 ? 1 : -1;
  const dark = '#14254b';
  for (const s of [-1, 1]) {
    const foot = s * stride;
    box(s * 7 - 4.5, 10 + foot * 3, 9, 13, 4, outline, dark, 1.3);
    box(s * 7 - 5, 16 + foot * 3, 10, 7, 3, shadow, outline, 1.6);
    box(s * 7 - 4, 17 + foot * 3, 8, 2, 1, mid);
    if (friend) {
      box(s * 15 - 4, -16 - foot * 3, 8, 25, 3, dark, outline, 1);
      box(s * 15 - 3, -15 - foot * 3, 6, 6, 2, '#64f8ff');
      box(s * 15 - 3, -8 - foot * 3, 6, 5, 1, '#7899cb');
    }
    const arm = boss ? 12 : 7;
    const ax = s * (boss ? 23 : 16),
      ay = 6 - foot * 4;
    box(ax - arm * 0.68, ay - 7, arm * 1.36, 17, 5, body, outline, 1.7);
    box(ax - arm * 0.66, ay + 3, arm * 1.32, 8, 3, dark, outline, 1);
    box(ax - arm * 0.52, ay + 3, arm * 1.04, 3, 1, friend ? '#7ceaff' : '#ffb260');
  }
  box(-13, -3, 26, 21, 7, body, outline, 1.8);
  box(-9, 2, 18, 13, 4, outline, dark, 1);
  box(-7, 4, 14, 9, 2, friend ? '#4587ff' : '#8c2443');
  if (friend) {
    poly([-5, 10, 0, 5, 5, 10, 5, 13, 0, 9, -5, 13], kind === 'captain' ? '#ffde56' : 'white');
  } else {
    oval(0, 8, 4, 4, '#ffb234');
    oval(0, 7, 2.4, 2.4, '#fff7ad');
  }
  for (const s of [-1, 1]) box(s * 16 - 3, -12, 6, 11, 3, shadow, outline, 1.2);
  box(-17, -23, 34, 28, friend ? 13 : 9, shell, outline, 2);
  if (friend) {
    // Back of the helmet, a raised visor rim and a colored command stripe.
    box(-16, -9, 32, 8, 4, outline);
    box(-12, -7, 24, 3, 1.5, '#4572be');
    box(-3.2, -23, 6.4, 15, 2, kind === 'captain' ? gold : '#e9fbff');
    oval(-9, -16, 3.8, 2.1, '#ffffffaa');
    if (kind === 'captain') {
      poly([-10, -27, 0, -23, 10, -27, 10, -23, 0, -19, -10, -23], '#ffc132');
      oval(0, -24, 2.8, 2.8, '#fff799');
    }
  } else {
    box(-14, -14, 28, 15, 6, dark, outline, 1.4);
    for (const s of [-1, 1]) {
      poly([s * 11, -11, s * 2, -7, s * 3, -4, s * 9, -4, s * 11, -6], heavy ? '#87ffff' : '#ffd656');
      poly([s * 10, -10, s * 4, -7, s * 9, -7], 'white');
    }
    box(-7, -20, 14, 3, 1.5, light);
    if (heavy || boss) {
      poly([-16, -21, -8, -16, 0, -23, 8, -16, 16, -21, 14, -14, 0, -10, -14, -14], gold);
      for (const s of [-1, 1]) poly([s * 12, -20, s * 24, -26, s * 20, -13, s * 13, -11], gold);
    }
    if (boss) {
      poly([-9, -20, -12, -30, -4, -26, 0, -32, 4, -26, 12, -30, 9, -20], gold);
      oval(0, -24, 2.2, 2.2, '#ff3866');
    }
  }
  return tile;
}

function createBridgeRenderer(canvas, reduced) {
  const c = canvas.getContext('2d');
  const { box, oval, poly, fade, label } = brigadeArtist(c);
  const sprites = Object.fromEntries(
    ['runner', 'captain', 'drone', 'guard', 'boss'].map((kind) => [
      kind,
      [0, 1, 2].map((step) => brigadeSprite(kind, step)),
    ]),
  );
  function stripe(x, w, top, bottom, color) {
    poly(
      [
        project(x, top),
        top,
        project(x + w, top),
        top,
        project(x + w, bottom),
        bottom,
        project(x, bottom),
        bottom,
      ],
      color,
    );
  }
  function bridge(scroll, dark) {
    c.fillStyle = dark
      ? fade(0, 560, '#194762', '#106080', '#142f58')
      : fade(0, 560, '#7be8eb', '#28bfdc', '#219bcf');
    c.fillRect(0, 0, 360, 560);
    for (let i = 0; i < 60; i++) {
      const y = ((i * 67 + scroll * 0.67) % 610) - 25,
        x = (i * 41) % 105;
      const side = i % 2 ? x : 360 - x;
      oval(side, y, 5 + (i % 13), 1 + (i % 3) * 0.45, '#ffffff50');
      if (i % 5 === 1) oval(side + 6, y - 4, 6, 1, '#ffffff99');
    }
    // Marker floats in the water, with a foam wake.
    for (let i = 0; i < 4; i++) {
      const y = ((scroll + 155 * i + 53) % 620) - 25,
        x = i % 2 ? 25 : 335;
      oval(x, y + 5, 14, 5, '#ffffff66');
      oval(x, y + 4, 10, 4, '#123b6e55');
      box(x - 6, y - 12, 12, 16, 5, '#ec4743');
      box(x - 6, y - 7, 12, 5, 1, 'white');
      oval(x, y - 11, 6, 3, '#ff9b61');
    }
    stripe(16, 328, -1, 562, '#123c683d');
    stripe(24, 312, -1, 562, '#28577b');
    stripe(36, 288, -1, 562, dark ? fade(0, 560, '#576e8f', '#374965') : fade(0, 560, '#f3e7d2', '#e1d0b6'));
    for (let y = (scroll % 64) - 64; y < 560; y += 64) {
      stripe(36, 288, y, y + 1.6, '#29376321');
      stripe(36, 288, y + 2, y + 3, '#ffffff50');
      for (const x of [133, 225]) stripe(x, 2.6, y + 12, y + 43, '#ffffffa8');
      for (const x of [24, 324]) {
        stripe(x, 12, y, y + 64, '#fff9e8');
        stripe(x, 12, y, y + 32, '#fa6e57');
        stripe(x + 1.5, 2, y, y + 64, '#ffffff85');
        stripe(x + 9, 3, y, y + 64, '#182a542c');
      }
    }
    stripe(36, 7, -1, 562, '#3b466329');
    stripe(317, 7, -1, 562, '#3b466329');
    for (const x of [49, 309]) stripe(x, 2, -1, 562, '#ffffffc0');
  }
  function character(kind, x, y, size, time, phase, flash = false) {
    const px = project(x, y),
      s = size * bridgeScale(y);
    const step = reduced.matches || !time ? 0 : Math.sin(time * 17 + phase) > 0 ? 1 : 2;
    const lift = step ? Math.abs(Math.cos(time * 17 + phase)) * s * 0.064 : 0;
    oval(px + s * 0.135, y + s * 0.32, s * 0.38, s * 0.14, '#27345636');
    oval(px, y + s * 0.32, s * 0.27, s * 0.09, '#19284a44');
    c.drawImage(sprites[kind][step], px - s / 2, y - s / 2 - lift, s, s);
    if (flash && !reduced.matches) oval(px, y - s * 0.12, s * 0.22, s * 0.2, '#ffffff3b');
  }
  function gates(r, gate) {
    const y = gate.y;
    if (y < 0 || y > BOARD.squadY) return;
    for (const i of [0, 1]) {
      const v = gate.values[i],
        x = project(i ? 250 : 110, y);
      const chosen = Number(r.x >= 180) === i;
      const [bright, base, edge] =
        v === 'Boost'
          ? ['#ffe579', '#ffa419', '#a4540d']
          : v === '×2'
            ? ['#9b95ff', '#6654ef', '#4126a5']
            : v < 0
              ? ['#ff8b67', '#ff404c', '#ad173a']
              : ['#55f9bb', '#0abe92', '#007c72'];
      c.save();
      c.translate(x, y);
      c.scale(bridgeScale(y), bridgeScale(y));
      oval(0, 4, 65, 6, '#27345642');
      box(-64, -56, 128, 56, 6, fade(-56, 56, bright, base, base + '88'), edge, 2);
      box(-60, -53, 120, 4, 2, '#ffffff96');
      for (const side of [-1, 1]) {
        box(side * 64 - 4, -58, 8, 60, 2, base, edge, 2);
        box(side * 64 - 6, -60, 12, 9, 2, bright, edge, 1);
        box(side * 64 - 7, -3, 14, 7, 2, edge);
      }
      if (chosen) box(-59, -51, 118, 46, 4, '#ffffff0d', 'white', 2.4);
      if (gate.flash[i] > r.elapsed && !reduced.matches) box(-59, -51, 118, 46, 4, '#ffffff50');
      label(gateLabel(v), 0, -28, v === 'Boost' ? 25 : 33, 'white', edge);
      if (gate.chargeable[i] && v < GATE_CAP) {
        box(-39, -73, 78, 18, 8, edge);
        label('HIT  +1', 0, -64, 12);
      }
      if (chosen) poly([-9, 7, 9, 7, 0, 15], edge);
      c.restore();
    }
  }
  function warning(r) {
    const b = r.boss;
    const left = b.strike - (r.elapsed - r.level.bossAt);
    for (const lane of b.lanes) {
      const x = LANES[lane];
      stripe(x - 46, 92, 134, 560, '#ff224951');
      for (let y = 145; y < 560; y += 34) {
        poly(
          [
            project(x - 46, y),
            y,
            project(x + 46, y - 20),
            y - 20,
            project(x + 46, y - 8),
            y - 8,
            project(x - 46, y + 12),
            y + 12,
          ],
          '#f01e3f33',
        );
      }
      stripe(x - 46, 3, 134, 560, '#ff3648');
      stripe(x + 43, 3, 134, 560, '#ff3648');
      const px = project(x, 340);
      oval(px, 340, 19, 19, '#cf1936');
      label('!', px, 340, 25);
      box(px - 28, 368, 56, 6, 3, '#6c1d3c');
      box(px - 28, 368, 56 * clamp(left / (1.35 - 0.038 * r.levelIndex), 0, 1), 6, 3, 'white');
    }
  }
  function squad(r, time) {
    const count = r.squad;
    if (!count) return;
    const cols = Math.ceil(Math.sqrt(count * 1.7));
    const size = Math.max(15, Math.min(43, 160 / cols, 103 / Math.ceil(count / cols)));
    const width = Math.min(118, (cols - 1) * size * 0.73);

    for (let i = 1; i < count; i++) {
      const row = Math.floor((i - 1) / cols);
      const center = clamp(reduced.matches ? r.x : r.trail[row], 50 + width / 2, 310 - width / 2);
      const n = Math.min(cols, count - 1 - row * cols);
      const dx =
        ((((i - 1) % cols) - (n - 1) / 2) * width) / Math.max(1, cols - 1) + (row % 2 ? size * 0.15 : 0);
      character('runner', center + dx, BOARD.squadY + 25 + row * size * 0.7, size, time, i * 1.2);
    }
    const x = project(r.x, BOARD.squadY);
    oval(x, BOARD.squadY + 8, 17, 8, '#ffcf3d');
    character('captain', r.x, BOARD.squadY, count < 7 ? 52 : 42, time, 0);
    if (r.grace > 0) oval(x, BOARD.squadY, 20, 20, '#ff5b605e');
    if (r.phase === 'ready') return;
    if (r.gates[0]?.y > 390) return;
    box(x - 22, 394, 44, 25, 12, '#1554d2', '#ffffff', 2);
    label(count, x, 406, 16);
  }
  function effects(r) {
    for (const f of r.effects) {
      const t = (r.elapsed - f.at) / 0.72,
        x = project(f.x, f.y);
      c.globalAlpha = clamp((1 - t) * 2, 0, 1);
      if (f.kind === 'slam') stripe(f.x - 45, 90, 128, 560, '#ff35377a');
      if (!reduced.matches)
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4,
            d = 7 + t * 36;
          oval(
            x + d * Math.cos(a),
            f.y + d * Math.sin(a) + t * t * 18,
            3 * (1 - t),
            3 * (1 - t),
            i % 2 ? '#ffb633' : 'white',
          );
        }
      if (f.text)
        label(
          f.text,
          x,
          f.y - 43 - (reduced.matches ? 0 : t * 36),
          19,
          'white',
          f.kind === 'hit' ? '#bc2148' : '#09845e',
        );
      c.globalAlpha = 1;
    }
  }
  return (r) => {
    c.setTransform(canvas.width / 360, 0, 0, canvas.height / 560, 0, 0);
    const time = reduced.matches ? 0 : r.elapsed;
    bridge(Math.min(time, r.level.bossAt) * r.speed, document.documentElement.dataset.theme === 'dark');

    for (const s of r.shots) {
      const x = project(s.x, s.y);
      box(x - 2.8, s.y - 6, 5.6, 16, 3, r.boost ? '#ff9728' : '#2475ff');
      box(x - 1.6, s.y - 6, 3.2, 10, 2, r.boost ? '#ffff9a' : '#d0fbff');
    }
    if (r.boss) warning(r);
    for (let i = r.enemies.length - 1; i >= 0; i--) {
      const e = r.enemies[i];
      if (e.y < -24 || !e.hp) continue;
      character(e.armored ? 'guard' : 'drone', e.x, e.y, e.armored ? 43 : 36, time, i, e.hit > r.elapsed);
    }
    if (r.boss?.hp > 0) {
      const b = r.boss;
      character('boss', b.x, b.y, 161, time, 0, b.hit > r.elapsed && !reduced.matches);
    }
    for (const gate of r.gates) gates(r, gate);
    // Keep the leader and the gate decision line visually distinct.
    if (r.phase === 'running' && !r.boss) {
      for (const x of [51, 309]) poly([x, 443, x + (x < 180 ? 14 : -14), 450, x, 457], '#ffffffdc');
    }
    squad(r, time);
    effects(r);
  };
}
