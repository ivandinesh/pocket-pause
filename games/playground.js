// Original drawings and synthesized sounds. Icons use the same painters as the toys.
const blue = '#4f78ec',
  mint = '#39bc93',
  gold = '#ffbd3e',
  pink = '#fa6285';
const violet = '#9265e9',
  sky = '#37b8ec',
  orange = '#ff884b',
  ink = '#24345b';
const colors = [pink, orange, gold, mint, sky, blue, violet];
export const toys = [
  ['balloons', 'Balloon Pop', 'Tap the balloons as they float by.', sky],
  ['shapes', 'Sound Shapes', 'Tap anywhere or press a letter.', violet, true],
  ['wrap', 'Bubble Wrap', 'Swipe over the bubbles. Pop them all!', mint],
  ['rainbow', 'Rainbow Ink', 'Draw with one finger or many.', pink],
  ['fireworks', 'Fireworks', 'Tap the sky to set off sparks.', violet],
  ['pond', 'Fish Pond', 'Tap to feed the fish.', sky],
  ['balls', 'Bouncy Balls', 'Tap to add a ball. Swipe to throw it.', orange],
  ['garden', 'Tiny Garden', 'Tap to grow flowers.', mint],
  ['keys', 'Xylophone', 'Glide across the bars or press 1–8.', gold, true],
  ['mirror', 'Kaleidoscope', 'Draw a pattern from the center.', violet],
  ['bunny', 'Peekaboo', 'Find the bunny and tap its nose.', pink],
  ['stars', 'Star Trails', 'Connect the stars or make new ones.', blue],
].map(([id, name, hint, tint, musical]) => ({ id, name, hint, tint, musical }));

const tau = Math.PI * 2;
const rand = (low, high) => low + Math.random() * (high - low);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function painter(canvas) {
  const c = canvas.getContext('2d');
  function at(x, y, r, angle, paint) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(r, r);
    paint();
    c.restore();
  }
  function dot(x, y, r, color, h = r, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, r, h, angle, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function line(x, y, u, v, width, color) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  function star(x, y, r, color, n = 4, spin = 0) {
    c.beginPath();
    for (let i = 0; i < 2 * n; i++) {
      const a = (i * Math.PI) / n + spin - Math.PI / 2,
        d = i % 2 ? r * (n === 4 ? 0.34 : 0.53) : r;
      c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function ball(x, y, r, color) {
    dot(x, y, r, color);
    dot(x, y + 0.13 * r, 0.88 * r, '#24345b15');
    dot(x - 0.3 * r, y - 0.38 * r, 0.28 * r, '#ffffffaa', 0.16 * r, -0.65);
  }
  function balloon(x, y, r, color, tilt = 0) {
    at(x, y, r, tilt, () => {
      c.beginPath();
      c.moveTo(0, 1.1);
      c.bezierCurveTo(0.42, 1.7, -0.55, 1.95, 0, 2.7);
      c.strokeStyle = '#8296be';
      c.lineWidth = 0.045;
      c.stroke();
      c.beginPath();
      c.moveTo(0, 1);
      c.lineTo(-0.17, 1.37);
      c.lineTo(0.17, 1.37);
      c.fillStyle = color;
      c.fill();
      c.scale(1, 1.15);
      ball(0, 0, 1, color);
      dot(-0.58, -0.12, 0.065, 'white');
    });
  }
  function flower(x, y, r, color) {
    at(x, y, r, 0, () => {
      line(0, 0, 0, 1.86, 0.13, '#37aa7b');
      dot(-0.33, 1.35, 0.46, mint, 0.21, 0.65);
      dot(0.32, 1.08, 0.44, '#41b778', 0.21, -0.65);
      for (let i = 0; i < 7; i++) {
        c.rotate(tau / 7);
        dot(0.56, 0, 0.47, color, 0.33);
      }
      dot(0, 0, 0.41, gold);
      dot(-0.11, -0.14, 0.11, '#ffffffa0');
    });
  }
  function fish(x, y, r, color, angle) {
    at(x, y, r, angle, () => {
      dot(-0.92, 0, 0.27, color, 0.51);
      dot(-0.04, -0.36, 0.33, color, 0.25, 0.3);
      dot(0, 0, 0.86, color, 0.54);
      dot(-0.06, 0.02, 0.17, '#ffffffe0', 0.51);
      dot(0.42, -0.09, 0.16, 'white');
      dot(0.46, -0.09, 0.09, ink);
      dot(-0.28, 0.17, 0.23, '#24345b2a', 0.13, -0.25);
    });
  }
  function bunny(x, y, r) {
    at(x, y, r, 0, () => {
      for (const s of [-1, 1]) {
        dot(s * 0.5, -0.87, 0.32, '#f195ab', 0.85, s * 0.21);
        dot(s * 0.5, -0.87, 0.16, '#ffcee0', 0.6, s * 0.21);
      }
      dot(0, 0.14, 1, '#f195ab', 0.85);
      dot(0, 0.32, 0.82, 'white', 0.64);
      for (const s of [-1, 1]) {
        dot(s * 0.34, 0.17, 0.091, ink, 0.12);
        dot(s * 0.55, 0.39, 0.12, '#ffbbcb', 0.07);
        line(0, 0.41, s * 0.12, 0.49, 0.04, ink);
      }
      dot(0, 0.34, 0.11, pink, 0.08);
    });
  }
  function key(x, y, w, h, color, active) {
    c.beginPath();
    c.roundRect(x - w / 2, y - h / 2, w, h, w * 0.35);
    c.fillStyle = color;
    c.fill();
    if (active) {
      c.fillStyle = '#ffffff88';
      c.fill();
    }
    for (const s of [-1, 1]) dot(x, y + s * h * 0.35, w * 0.13, '#ffffffad');
  }
  function burst(x, y, r, color) {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12,
        dx = r * Math.cos(a),
        dy = r * Math.sin(a);
      line(x + dx * 0.33, y + dy * 0.33, x + dx * 0.74, y + dy * 0.74, 0.105 * r, color);
      dot(x + dx, y + dy, 0.06 * r, color);
    }
    star(x, y, r * 0.25, gold);
  }
  return { c, at, dot, line, star, ball, balloon, flower, fish, bunny, key, burst };
}

export function icon(canvas, id) {
  const { c, at, dot, line, star, ball, balloon, flower, fish, bunny, key, burst } = painter(canvas);
  c.scale(canvas.width / 100, canvas.height / 100);
  c.lineCap = 'round';
  switch (id) {
    case 'balloons':
      balloon(28, 43, 17, blue, -0.31);
      balloon(71, 43, 17, gold, 0.34);
      balloon(50, 30, 19, pink, 0.04);
      star(19, 18, 6, gold);
      star(82, 73, 6, blue);
      break;
    case 'shapes':
      dot(30, 53, 19, pink);
      star(69, 63, 23, gold, 5, 0.25);
      star(24, 22, 10, sky);
      line(47, 29, 76, 21, 8, violet);
      line(46, 29, 46, 60, 6, violet);
      line(77, 21, 77, 43, 6, violet);
      dot(38, 61, 11, violet, 8, -0.4);
      dot(69, 44, 11, violet, 8, -0.4);
      break;
    case 'wrap':
      for (let i = 0; i < 9; i++) {
        const x = 25 + (i % 3) * 25,
          y = 25 + Math.floor(i / 3) * 25;
        if (i === 4) {
          dot(x, y, 10, '#53bca83a');
          star(x, y, 6, 'white');
        } else ball(x, y, 11, [sky, mint, blue][Math.floor(i / 3)]);
      }
      break;
    case 'rainbow':
      colors.forEach((v, i) => {
        c.beginPath();
        c.arc(50, 63, 36 - i * 4.6, Math.PI, tau);
        c.strokeStyle = v;
        c.lineWidth = 5;
        c.stroke();
      });
      for (const x of [19, 81]) {
        dot(x, 65, 11, 'white');
        dot(x - 7, 68, 6, 'white');
        dot(x + 7, 68, 6, 'white');
      }
      star(77, 19, 7, gold);
      star(29, 82, 5, blue);
      break;
    case 'fireworks':
      burst(39, 42, 30, violet);
      burst(68, 65, 21, pink);
      star(74, 23, 11, gold);
      star(24, 76, 7, sky);
      break;
    case 'pond':
      fish(45, 40, 30, orange, -0.08);
      fish(64, 71, 18, blue, Math.PI + 0.2);
      dot(79, 24, 5, sky);
      dot(85, 13, 3, sky);
      dot(32, 68, 4, sky);
      break;
    case 'balls':
      ball(30, 67, 18, blue);
      ball(63, 39, 24, orange);
      ball(71, 76, 11, mint);
      line(16, 23, 28, 34, 4, gold);
      line(30, 17, 34, 26, 4, pink);
      break;
    case 'garden':
      flower(69, 46, 18, gold);
      flower(38, 37, 26, pink);
      star(72, 19, 6, mint);
      break;
    case 'keys':
      at(50, 50, 1, -0.28, () => colors.forEach((v, i) => key((i - 3) * 11, 0, 9.5, 65 - i * 5, v, false)));
      break;
    case 'mirror':
      at(50, 50, 1, 0, () => {
        for (let i = 0; i < 12; i++) {
          c.rotate(tau / 12);
          dot(24, 0, 15, [blue, violet, pink][i % 3], 6);
          dot(13, 0, 7, i % 2 ? gold : sky, 3);
        }
        star(0, 0, 10, 'white', 6);
      });
      break;
    case 'bunny':
      dot(50, 80, 36, '#de9cb35c', 7);
      bunny(50, 58, 26);
      star(81, 31, 7, gold);
      star(16, 46, 5, pink);
      break;
    case 'stars':
      [
        [20, 62],
        [38, 27],
        [62, 58],
        [80, 35],
        [69, 80],
      ].forEach(([x, y], i, a) => {
        if (i) line(...a[i - 1], x, y, 3, '#83a0f4');
      });
      star(20, 62, 11, blue);
      star(38, 27, 17, gold, 5);
      star(62, 58, 12, violet);
      star(80, 35, 9, blue);
      star(69, 80, 8, gold);
      break;
  }
}

// Each session owns its input, animation and sound. Static boards sleep between gestures.
const scale = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
const engines = {
  balloons: balloonsGame,
  shapes: shapesGame,
  wrap: wrapGame,
  rainbow: drawGame,
  fireworks: fireworksGame,
  pond: pondGame,
  balls: ballsGame,
  garden: gardenGame,
  keys: keysGame,
  mirror: drawGame,
  bunny: bunnyGame,
  stars: starsGame,
};
export function start(canvas, id, getAudio) {
  const paint = painter(canvas);
  const { c, star, dot } = paint;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const pointers = new Map(),
    voices = new Set();
  const effects = [];
  let frame = 0,
    last = 0,
    game,
    cursor,
    lastNote = -1;
  let calm=false;
  const world = {
    ...paint,
    id,
    w: 0,
    h: 0,
    time: 0,
    get calm() {
      return motion.matches || calm;
    },
    note,
    pop,
  };

  function note(hz, duration = 0.27, end = hz, type = 'sine') {
    // Limit both simultaneous voices and the rate of notes on long swipes.
    if (document.hidden || voices.size >= 10 || performance.now() - lastNote < 18) return;
    let audio;
    try {
      audio = getAudio();
    } catch {
      return;
    }
    if (!audio) return;
    lastNote = performance.now();
    const t = audio.currentTime,
      osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration * 0.75);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.052, t + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    voices.add(osc);
    osc.onended = () => {
      voices.delete(osc);
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(t);
    osc.stop(t + duration);
  }
  function silence() {
    for (const osc of voices) osc.stop();
    voices.clear();
  }
  function pop(p, color, r = 42) {
    if (effects.length >= 24) effects.shift();
    effects.push({ ...p, color, r, born: world.time });
  }
  function wake() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    const dt = last ? clamp((now - last) / 1000, 0, 0.045) : 0;
    last = now;
    world.time += dt;
    c.clearRect(0, 0, world.w, world.h);
    const moving = game.draw(dt);
    for (let i = effects.length - 1; i >= 0; i--) {
      const fx = effects[i],
        t = (world.time - fx.born) / 0.48;
      if (t >= 1) {
        effects.splice(i, 1);
        continue;
      }
      c.globalAlpha = 1 - t;
      for (let j = 0; j < 9; j++) {
        const a = (tau * j) / 9,
          d = fx.r * (world.calm ? 0.6 : 0.3 + 1.15 * (1 - (1 - t) ** 3));
        const x = fx.x + Math.cos(a) * d,
          y = fx.y + Math.sin(a) * d;
        if (j % 2) dot(x, y, 3.8, fx.color);
        else star(x, y, 8, gold);
      }
    }
    c.globalAlpha = 1;
    if (cursor) {
      c.beginPath();
      c.arc(cursor.x, cursor.y, 15, 0, tau);
      c.strokeStyle = 'white';
      c.lineWidth = 5;
      c.stroke();
      c.strokeStyle = blue;
      c.lineWidth = 2;
      c.stroke();
    }
    if (moving || effects.length) wake();
    else last = 0;
  }
  function reset() {
    silence();
    effects.length = 0;
    pointers.clear();
    cursor = null;
    world.time = 0;
    last = 0;
    game = engines[id](world);
    wake();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || (w === world.w && h === world.h)) return;
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4e6 / (w * h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    c.lineCap = c.lineJoin = 'round';
    const oldW = world.w,
      oldH = world.h;
    world.w = w;
    world.h = h;
    if (game?.resize) {
      game.resize(oldW, oldH);
      pointers.clear();
      cursor = null;
      wake();
    } else reset();
  }
  function input(e) {
    const down = e.type === 'pointerdown';
    if (!down && !pointers.has(e.pointerId)) return;
    if (down) {
      if (e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      canvas.focus({ preventScroll: true });
    }
    const rect = canvas.getBoundingClientRect();
    const p = {
      x: clamp(e.clientX - rect.left, 0, world.w - 1),
      y: clamp(e.clientY - rect.top, 0, world.h - 1),
    };
    const prev = pointers.get(e.pointerId);
    if (prev && distance(p, prev) < (game.step || 2)) return;
    cursor = null;
    game.tap(p, prev);
    pointers.set(e.pointerId, p);
    wake();
  }
  function keydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^(Arrow(Left|Right|Up|Down)|Enter| |[a-z0-9])$/i.test(e.key))
      return;
    e.preventDefault();
    const { w, h } = world;
    if (e.key.startsWith('Arrow')) {
      cursor ??= { x: w / 2, y: h / 2 };
      const prev = { ...cursor };
      cursor.x = clamp(cursor.x + ({ ArrowLeft: -24, ArrowRight: 24 }[e.key] || 0), 0, w - 1);
      cursor.y = clamp(cursor.y + ({ ArrowUp: -24, ArrowDown: 24 }[e.key] || 0), 0, h - 1);
      if (e.shiftKey) game.tap({ ...cursor }, prev);
    } else {
      const point = cursor || game.target?.() || { x: rand(w * 0.12, w * 0.88), y: rand(h * 0.12, h * 0.88) };
      game.tap({ ...point }, null, e.key);
    }
    wake();
  }
  const opts = { signal: events.signal };
  for (const name of ['pointerdown', 'pointermove']) canvas.addEventListener(name, input, opts);
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, (e) => pointers.delete(e.pointerId), opts);
  }
  canvas.addEventListener('keydown', keydown, opts);
  if (id === 'keys' || id === 'shapes')
    document.addEventListener(
      'keydown',
      (e) => {
        if (e.target !== canvas && /^[a-z0-9]$/i.test(e.key) && !document.querySelector('dialog[open]'))
          keydown(e);
      },
      opts,
    );
  motion.addEventListener('change', wake, opts);
  function pause() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    pointers.clear();
    silence();
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : wake()), opts);
  window.addEventListener('pagehide', pause, opts);
  window.addEventListener('pageshow', wake, opts);
  const observer = new ResizeObserver(resize);
  resize();
  observer.observe(canvas);
  return {
    reset,
    silence,
    get calm(){return world.calm;},
    toggleCalm(){calm=!calm;wake();return world.calm;},
    undo(){game.undo?.();wake();},
    stop() {
      observer.disconnect();
      events.abort();
      pause();
    },
  };
}

function balloonsGame(g) {
  const { w, h } = g,
    cols = clamp(Math.floor(w / 116), 3, 10);
  const r = Math.min((w / cols) * 0.36, h * 0.16, 61);
  const rows = clamp(Math.floor(h / (r * 4.6)), 1, 4);
  const items = Array.from({ length: cols * rows }, (_, i) => ({
    x: (((i % cols) + 0.5) * w) / cols,
    y: ((Math.floor(i / cols) + 0.5) * h) / rows + rand(-r * 0.64, r * 0.64),
    r: r * rand(0.83, 1.04),
    v: rand(22, 43),
    color: colors[(i * 3) % 7],
    phase: rand(0, tau),
  }));
  function respawn(a, tapped = false) {
    a.color = pick(colors.filter((v) => v !== a.color));
    // Refill the emptiest part of this lane even when every balloon is tapped quickly.
    const lane = items.filter((b) => b !== a && b.x === a.x);
    const gaps = Array.from({ length: rows * 3 }, (_, i) => ((i + 1) * h) / (rows * 3 + 1));
    const space = (y) => Math.min(y, h - y, ...lane.map((b) => Math.abs(b.y - y) / 2));
    a.y = tapped || g.calm ? gaps.sort((a, b) => space(b) - space(a))[0] : h + a.r;
    a.born = g.time;
  }
  return {
    target: () => items.find((a) => a.y >= 0 && a.y <= h) || items[0],
    tap(p, prev) {
      const a = items.find((a) => Math.hypot(p.x - a.x, (p.y - a.y) / 1.16) < a.r + 13);
      if (a) {
        g.pop(a, a.color, a.r * 1.5);
        g.note(rand(550, 830), 0.16, 95);
        respawn(a, true);
      } else if (!prev) {
        g.pop(p, pick(colors), 26);
        g.note(330, 0.12, 520);
      }
    },
    draw(dt) {
      for (const a of items) {
        if (!g.calm) {
          a.y -= dt * a.v;
          if (a.y < -a.r * 2.7) respawn(a);
        }
        const sway = g.calm ? 0 : Math.sin(g.time * 1.5 + a.phase);
        const size = g.calm || a.born === undefined ? 1 : clamp((g.time - a.born) * 3.2, 0.05, 1);
        g.balloon(a.x + sway * r * 0.14, a.y, a.r * size, a.color, sway * 0.12);
      }
      return !g.calm;
    },
  };
}

function shapesGame(g) {
  const { w, h, c } = g,
    shapes = [];
  function shape(p, index) {
    if (shapes.length >= 30) shapes.shift();
    shapes.push({ ...p, born: g.time, i: index, color: colors[index % 7], angle: rand(0, tau) });
  }
  function paint(s, r, angle) {
    g.at(s.x, s.y, r, angle, () => {
      switch (s.i % 6) {
        case 0:
          g.star(0, 0, 1, s.color, 5);
          break;
        case 1:
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.arc(0, 0, 1 - i * 0.32, 0, tau);
            c.lineWidth = 0.11;
            c.strokeStyle = s.color;
            c.stroke();
          }
          break;
        case 2:
          g.burst(0, 0, 1, s.color);
          break;
        case 3:
          for (let i = 0; i < 7; i++) {
            c.rotate(tau / 7);
            g.dot(0.52, 0, 0.45, s.color, 0.2);
          }
          g.dot(0, 0, 0.22, gold);
          break;
        case 4:
          for (let i = -2; i <= 2; i++) g.line(i * 0.33, -0.55, i * 0.33, 0.55, 0.18, s.color);
          break;
        case 5:
          g.star(0, 0, 1, s.color, 3);
          break;
      }
    });
  }
  return {
    step: 38,
    tap(p, prev, key) {
      const i = key?.match(/^[a-z0-9]$/i) ? key.toLowerCase().charCodeAt(0) : Math.floor(rand(0, 42));
      const hz = scale[i % scale.length];
      g.note(hz, [0.34, 0.68, 0.85][i % 3], hz * [1, 1.5, 1, 0.5, 1, 2][i % 6], i % 3 ? 'sine' : 'triangle');
      shape(p, i);
    },
    draw() {
      const r = Math.min(w, h, 650) * 0.17;
      if (!shapes.length) {
        [
          [0.29, 0.44, 1],
          [0.5, 0.57, 9],
          [0.74, 0.4, 14],
        ].forEach(([x, y, i]) => {
          paint({ x: x * w, y: y * h, i, color: colors[i % 7] }, r * 0.62, g.calm ? 0 : g.time * 0.22);
        });
        return !g.calm;
      }
      for (let i = shapes.length - 1; i >= 0; i--) {
        const s = shapes[i],
          t = (g.time - s.born) / 1.18;
        if (t >= 1) {
          shapes.splice(i, 1);
          continue;
        }
        c.globalAlpha = 1 - t * t;
        paint(s, r * (g.calm ? 1 : 0.27 + 1.3 * (1 - (1 - t) ** 3)), s.angle + (g.calm ? 0 : t * 1.8));
      }
      c.globalAlpha = 1;
      return true;
    },
  };
}

function grid(g, cols, rows, make) {
  const dx = g.w / cols,
    dy = g.h / rows;
  return Array.from({ length: cols * rows }, (_, i) => ({
    x: ((i % cols) + 0.5) * dx,
    y: (Math.floor(i / cols) + 0.5) * dy,
    ...make(i),
  }));
}
function wrapGame(g) {
  const { w, h } = g,
    cols = clamp(Math.floor(w / 65), 2, 16),
    rows = clamp(Math.floor(h / 65), 2, 12);
  const r = Math.min(w / cols, h / rows) * 0.425;
  const bubbles = grid(g, cols, rows, (i) => ({ color: colors[Math.floor(i / cols) % 7] }));
  let refill = 0;
  return {
    target: () => bubbles.find((b) => !b.done),
    tap(p, prev) {
      const steps = prev ? Math.ceil(distance(p, prev) / r) : 1;
      for (let i = 1; i <= steps; i++) {
        const point = prev
          ? { x: prev.x + ((p.x - prev.x) * i) / steps, y: prev.y + ((p.y - prev.y) * i) / steps }
          : p;
        const b = bubbles.find((v) => !v.done && distance(point, v) < r * 1.22);
        if (!b) continue;
        b.done = true;
        g.note(rand(320, 530), 0.09, 115);
        g.pop(b, b.color, r * 0.72);
        if (bubbles.every((v) => v.done)) refill = g.time + 0.48;
      }
    },
    draw() {
      if (refill && g.time >= refill) {
        bubbles.forEach((b) => (b.done = false));
        refill = 0;
      }
      for (const b of bubbles) {
        if (b.done) {
          g.dot(b.x, b.y, r, b.color + '44');
          g.dot(b.x, b.y - r * 0.08, r * 0.78, '#24345b18');
        } else g.ball(b.x, b.y, r, b.color);
      }
      return !!refill;
    },
  };
}

// Keep a single bitmap instead of an unbounded history of brush strokes.
function drawGame(g) {
  const mirror = g.id === 'mirror';
  const inkLayer = document.createElement('canvas'),
    brush = inkLayer.getContext('2d');
  let hue = 320,
    started = false;
  function size() {
    inkLayer.width = g.c.canvas.width;
    inkLayer.height = g.c.canvas.height;
    brush.scale(inkLayer.width / g.w, inkLayer.height / g.h);
    brush.lineCap = 'round';
  }
  size();
  function stroke(a, b, color, width) {
    brush.strokeStyle = color;
    brush.lineWidth = width;
    brush.beginPath();
    brush.moveTo(a.x, a.y);
    brush.lineTo(b.x + 0.01, b.y + 0.01);
    brush.stroke();
  }
  function mark(a, b) {
    const d = distance(a, b);
    hue = (hue + d * 0.75 + 1) % 360;
    const color = 'hsl(' + hue + ', 85%, 63%)';
    if (mirror) {
      brush.save();
      brush.translate(g.w / 2, g.h / 2);
      const local = (p) => ({ x: p.x - g.w / 2, y: p.y - g.h / 2 });
      for (let i = 0; i < 8; i++) {
        brush.rotate(tau / 8);
        for (let j = 0; j < 2; j++) {
          brush.scale(-1, 1);
          stroke(local(a), local(b), color, 9);
        }
      }
      brush.restore();
    } else stroke(a, b, color, 22);
  }
  function sample() {
    const r = Math.min(g.w, g.h, 600) * 0.33;
    let prev;
    for (let i = 0; i <= 150; i++) {
      const t = i / 150;
      const p = mirror
        ? { x: g.w / 2 + r * (0.5 + 0.48 * Math.cos(t * tau)), y: g.h / 2 + r * 0.17 * Math.sin(t * tau) }
        : { x: g.w / 2 + r * (2 * t - 1), y: g.h / 2 + r * 0.39 * Math.sin(2 * tau * t) };
      mark(prev || p, p);
      prev = p;
    }
  }
  sample();
  let previous=null;
  return {
    undo(){
      if(!previous)return;
      brush.clearRect(0,0,g.w,g.h);
      brush.drawImage(previous,0,0,g.w,g.h);
      previous=null;
    },
    tap(p, prev) {
      if (!started) {
        brush.clearRect(0, 0, g.w, g.h);
        started = true;
      }
      if (!prev) {
        previous ??= document.createElement('canvas');
        previous.width=inkLayer.width;
        previous.height=inkLayer.height;
        previous.getContext('2d').drawImage(inkLayer,0,0);
        hue += 35;
        g.note(pick(scale));
      }
      mark(prev || p, p);
    },
    resize() {
      const copy = document.createElement('canvas');
      copy.width = inkLayer.width;
      copy.height = inkLayer.height;
      copy.getContext('2d').drawImage(inkLayer, 0, 0);
      size();
      brush.drawImage(copy, 0, 0, g.w, g.h);
    },
    draw() {
      g.c.drawImage(inkLayer, 0, 0, g.w, g.h);
    },
  };
}

function night(g) {
  const specks = Array.from({ length: 100 }, () => [rand(0, g.w), rand(0, g.h), rand(0.5, 1.8)]);
  return () => {
    for (const p of specks) g.dot(...p, '#ffffff8c');
  };
}
function fireworksGame(g) {
  const sky = night(g),
    bursts = [];
  function launch(p) {
    if (bursts.length >= 14) bursts.shift();
    bursts.push({
      ...p,
      born: g.time,
      color: pick(colors),
      r: rand(65, Math.min(g.w, g.h) * 0.39),
      angle: rand(0, tau),
    });
  }
  launch({ x: g.w * 0.32, y: g.h * 0.4 });
  launch({ x: g.w * 0.69, y: g.h * 0.58 });
  return {
    step: 64,
    tap(p) {
      launch(p);
      g.note(rand(430, 620), 0.38, 70, 'triangle');
    },
    draw() {
      sky();
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i],
          t = (g.time - b.born) / 1.6;
        if (t >= 1) {
          bursts.splice(i, 1);
          continue;
        }
        g.c.globalAlpha = 1 - t * t;
        if (g.calm) g.burst(b.x, b.y, b.r * 0.6, b.color);
        else {
          for (let j = 0; j < 36; j++) {
            const a = (j * tau) / 36 + b.angle,
              r = b.r * (j % 3 === 0 ? 0.6 : 1);
            const x = r * Math.cos(a),
              y = r * Math.sin(a);
            const path = (u) => [
              b.x + x * (1 - (1 - u) ** 4),
              b.y + y * (1 - (1 - u) ** 4) + r * 0.45 * u * u,
            ];
            const tip = path(t);
            g.line(...path(Math.max(0, t - 0.065)), ...tip, 3, j % 3 ? b.color : gold);
            g.dot(...tip, 2.4, 'white');
          }
        }
      }
      g.c.globalAlpha = 1;
      return bursts.length > 0;
    },
  };
}

function pondGame(g) {
  const { w, h } = g,
    food = [];
  const school = grid(g, 2, 3, (i) => ({
    r: rand(24, 40),
    angle: rand(0, tau),
    color: [orange, blue, pink, gold, violet, mint][i],
  }));
  function pad(x, y, r, angle) {
    g.at(x, y, r, angle, () => {
      g.c.beginPath();
      g.c.moveTo(0, 0);
      g.c.arc(0, 0, 1, 0.26, tau - 0.26);
      g.c.fillStyle = '#39af88';
      g.c.fill();
      for (let i = 1; i <= 5; i++) g.line(0, 0, 0.81 * Math.cos(i), 0.81 * Math.sin(i), 0.045, '#ffffff3b');
    });
  }
  function nearest(fish) {
    return food.reduce((best, p) => (!best || distance(fish, p) < distance(fish, best) ? p : best), null);
  }
  return {
    step: 45,
    tap(p) {
      if (food.length >= 20) food.shift();
      food.push({ ...p, born: g.time });
      g.note(290, 0.2, 590);
    },
    draw(dt) {
      const r = Math.min(w, h, 560) * 0.099;
      pad(r * 0.7, r * 0.95, r, 0.8);
      pad(2.42 * r, r * 0.46, r * 0.61, 0.32);
      pad(w - r, h - 0.64 * r, r * 0.88, 3.8);
      pad(w - r * 0.36, h - 2.21 * r, 0.6 * r, 3.14);
      for (let i = food.length - 1; i >= 0; i--) {
        const p = food[i],
          age = g.time - p.born;
        if (age > 6) {
          food.splice(i, 1);
          continue;
        }
        if (age < 1) {
          g.c.beginPath();
          g.c.arc(p.x, p.y, g.calm ? 25 : 10 + age * 55, 0, tau);
          g.c.strokeStyle = '#ffffffaa';
          g.c.lineWidth = 2;
          g.c.stroke();
        }
        g.dot(p.x, p.y, 7, '#ad693d');
        g.dot(p.x - 1, p.y - 2, 4, gold);
      }
      for (const f of school) {
        const target = nearest(f);
        const speed = target ? 126 : g.calm ? 0 : 38;
        if (target) f.angle = Math.atan2(target.y - f.y, target.x - f.x);
        else {
          f.angle += Math.sin(g.time + f.r) * dt * 0.55;
          if ((f.x < f.r && Math.cos(f.angle) < 0) || (f.x > w - f.r && Math.cos(f.angle) > 0))
            f.angle = Math.PI - f.angle;
          if ((f.y < f.r && Math.sin(f.angle) < 0) || (f.y > h - f.r && Math.sin(f.angle) > 0))
            f.angle = -f.angle;
        }
        f.x += Math.cos(f.angle) * speed * dt;
        f.y += Math.sin(f.angle) * speed * dt;
        if (target && distance(f, target) < f.r * 0.88) {
          food.splice(food.indexOf(target), 1);
          g.pop(target, 'white', 22);
        }
        g.fish(f.x, f.y, f.r, f.color, f.angle);
      }
      return !g.calm || food.length > 0;
    },
  };
}

function ballsGame(g) {
  const { w, h } = g,
    balls = [];
  function toss(p, prev) {
    if (balls.length >= 36) balls.shift();
    const r = rand(17, 34);
    const b = {
      x: clamp(p.x, r, w - r),
      y: clamp(p.y, r, h - r),
      r,
      color: pick(colors),
      vx: prev ? clamp((p.x - prev.x) * 7, -650, 650) : rand(-180, 180),
      vy: prev ? clamp((p.y - prev.y) * 7, -720, 720) : -rand(100, 300),
    };
    balls.push(b);
  }
  for (let i = 0; i < 5; i++) toss({ x: (w * (i + 1)) / 6, y: rand(0.2 * h, 0.6 * h) });
  return {
    step: 46,
    tap(p, prev) {
      toss(p, prev);
      g.note(160, 0.22, 460);
    },
    draw(dt) {
      let moving = false;
      // Separate overlapping balls and exchange velocity along the contact normal.
      if (!g.calm)
        for (let i = 0; i < balls.length; i++) {
          const a = balls[i];
          for (let j = 0; j < i; j++) {
            const b = balls[j],
              d = distance(a, b);
            if (d >= a.r + b.r) continue;
            const nx = d ? (a.x - b.x) / d : 1,
              ny = d ? (a.y - b.y) / d : 0;
            const overlap = (a.r + b.r - d) * 0.5;
            a.x += nx * overlap;
            a.y += ny * overlap;
            b.x -= nx * overlap;
            b.y -= ny * overlap;
            const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            if (approach >= 0) continue;
            const impulse = -approach * (approach < -60 ? 0.92 : 0.5);
            a.vx += nx * impulse;
            a.vy += ny * impulse;
            b.vx -= nx * impulse;
            b.vy -= ny * impulse;
          }
        }
      for (const b of balls) {
        if (!g.calm) {
          b.vy += 950 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x < b.r || b.x > w - b.r) {
            b.x = clamp(b.x, b.r, w - b.r);
            b.vx *= -0.94;
          }
          if (b.y < b.r) {
            b.y = b.r;
            b.vy = Math.abs(b.vy);
          }
          if (b.y >= h - b.r) {
            b.y = h - b.r;
            b.vy = b.vy < 58 ? 0 : -b.vy * 0.82;
            b.vx *= b.vy ? 0.94 : 0.87;
          }
          if (Math.abs(b.vx) > 1 || b.vy || b.y < h - b.r) moving = true;
        }
        g.ball(b.x, b.y, b.r, b.color);
      }
      return moving;
    },
  };
}

function gardenGame(g) {
  const flowers = [];
  function plant(p) {
    if (flowers.length >= 120) flowers.shift();
    flowers.push({
      x: p.x / g.w,
      y: p.y / g.h,
      r: rand(23, 50),
      born: g.time,
      color: pick([pink, gold, violet, orange, sky]),
    });
  }
  for (let i = 0; i < 5; i++) plant({ x: (g.w * (i + 1)) / 6, y: g.h * (0.77 + 0.07 * Math.sin(i * 4)) });
  return {
    step: 48,
    resize() {},
    tap(p) {
      plant(p);
      g.note(pick(scale), 0.52);
    },
    draw() {
      for (const f of flowers) {
        const t = g.calm ? 1 : clamp((g.time - f.born) * 2, 0, 1);
        g.flower(f.x * g.w, f.y * g.h, f.r * (1 - 0.93 * (1 - t) ** 3), f.color);
      }
      return !g.calm && g.time - flowers.at(-1).born < 0.5;
    },
  };
}

function keysGame(g) {
  const notes = [262, 294, 330, 349, 392, 440, 494, 523],
    hit = notes.map(() => -1);
  const vertical = g.h > g.w,
    length = vertical ? g.h : g.w,
    span = vertical ? g.w : g.h;
  const index = (p) => clamp(Math.floor(((vertical ? p.y : p.x) * 8) / length), 0, 7);
  return {
    tap(p, prev, key) {
      const i = /^[1-8]$/.test(key) ? Number(key) - 1 : index(p);
      if (prev && index(prev) === i) return;
      hit[i] = g.time;
      g.note(notes[i], 0.72, notes[i], 'triangle');
    },
    draw() {
      g.at(g.w / 2, g.h / 2, 1, vertical ? Math.PI / 2 : 0, () => {
        for (let i = 0; i < 8; i++) {
          const active = g.time - hit[i] < 0.18;
          const width = (length / 8) * 0.88,
            height = span * (0.93 - i * 0.054);
          const x = ((i - 3.5) * length) / 8;
          g.key(x, 0, width, height, [...colors, pink][i], active);
          if (active) g.star(x, 0, Math.min(width, height) * 0.23, 'white');
        }
      });
      return hit.some((t) => g.time - t < 0.18);
    },
  };
}

function bunnyGame(g) {
  const cols = clamp(Math.floor(g.w / 132), 2, 5),
    rows = clamp(Math.floor(g.h / 146), 1, 4);
  const holes = grid(g, cols, rows, () => ({}));
  const r = Math.min((g.w / cols) * 0.32, (g.h / rows) * 0.29, 70);
  let current = pick(holes),
    born = 0;
  return {
    target: () => current,
    tap(p, prev) {
      if (prev) return;
      if (distance(p, current) < r * 1.6) {
        g.pop(current, pink, r * 1.35);
        g.note(390, 0.3, 880);
        current = pick(holes.filter((h) => h !== current));
        born = g.time;
      } else {
        g.pop(p, mint, r * 0.5);
        g.note(230, 0.16, 280);
      }
    },
    draw() {
      for (const p of holes) {
        g.dot(p.x, p.y + r, 1.35 * r, '#52be915e', r * 0.36);
        g.dot(p.x, p.y + r, r, '#29776190', r * 0.24);
      }
      const t = g.calm ? 1 : clamp((g.time - born) * 4, 0, 1);
      g.bunny(current.x, current.y + r * 0.12, r * (1 - (1 - t) ** 3));
      return t < 1;
    },
  };
}

function starsGame(g) {
  let sky = night(g);
  const path = [];
  const stars = grid(g, 4, 5, () => ({ dx: rand(-0.28, 0.28), dy: rand(-0.26, 0.26) }));
  for (const s of stars) {
    s.x += (s.dx * g.w) / 4;
    s.y += (s.dy * g.h) / 5;
  }
  return {
    step: 40,
    resize(w, h) {
      sky = night(g);
      for (const p of new Set([...path, ...stars])) {
        p.x *= g.w / w;
        p.y *= g.h / h;
      }
    },
    tap(p) {
      const point = stars.find((s) => distance(p, s) < 30) || p;
      if (path.at(-1) === point) return;
      if (path.length >= 160) path.shift();
      path.push(point);
      g.note(scale[path.length % scale.length], 0.65);
      g.pop(point, gold, 20);
    },
    draw() {
      sky();
      for (const s of stars) g.star(s.x, s.y, 11, '#99beff');
      path.forEach((s, i) => {
        if (i) g.line(s.x, s.y, path[i - 1].x, path[i - 1].y, 2, '#adc7ff');
        g.star(s.x, s.y, 14, gold, 5);
      });
    },
  };
}
