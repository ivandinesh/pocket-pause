// Bridge coordinates, before perspective. Only the leader selects a gate or lane.
const BOARD = { width: 360, height: 560, squadY: 450 };
const LANES = [88, 180, 272];
const MAX_SQUAD = 60;
const GATE_CAP = 10;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const laneAt = (x) => (x < 134 ? 0 : x < 226 ? 1 : 2);
const gateLabel = (value) => (typeof value === 'string' ? value : value > 0 ? '+' + value : String(value));
const SCORE_KEY = 'pocketpause.v1.dotBrigade.best';
const CAMPAIGN_KEY = 'pocketpause.v1.dotBrigade.campaign';
const blankCampaign = () => ({ version: 1, records: [] });

function validCampaign(value) {
  return (
    value?.version === 1 &&
    Array.isArray(value.records) &&
    value.records.length <= 64 &&
    value.records.every(
      (record) =>
        record === null ||
        (Number.isInteger(record?.score) &&
          record.score >= 0 &&
          record.score <= 10000 &&
          Number.isInteger(record?.stars) &&
          record.stars >= 0 &&
          record.stars <= 3),
    )
  );
}

function unlockedLevel(campaign) {
  const firstUncleared = BRIGADE_LEVELS.findIndex((_, index) => !campaign.records[index]?.stars);
  return firstUncleared < 0 ? BRIGADE_LEVELS.length - 1 : firstUncleared;
}

function recordResult(campaign, index, score, stars) {
  const records = campaign.records.slice();
  while (records.length <= index) records.push(null);
  const previous = records[index];
  records[index] = {
    score: Math.max(previous?.score ?? 0, score),
    stars: Math.max(previous?.stars ?? 0, stars),
  };
  return { version: 1, records };
}

function earnedStars(round) {
  if (round.phase !== 'won') return 0;
  return 1 + Number(round.peak >= round.level.goal) + Number(round.hitsTaken === 0);
}

function createRound(levelIndex = 0) {
  const level = BRIGADE_LEVELS[levelIndex];
  const r = {
    level,
    levelIndex,
    phase: 'ready',
    elapsed: 0,
    score: 0,
    squad: 1,
    peak: 1,
    boost: false,
    x: 180,
    trail: Array(9).fill(180),
    hitsTaken: 0,
    grace: 0,
    cooldown: 0,
    wave: 0,
    gates: [],
    enemies: [],
    shots: [],
    boss: null,
    effects: [],
    loss: '',
    speed: 500 / level.tempo,
  };
  level.gates.forEach((pair, index) => {
    const y = BOARD.squadY - (2.2 + index * level.tempo) * r.speed;
    const values = pair.slice();
    r.gates.push({ y, values, chargeable: pair.map((v) => v < 0), flash: [0, 0] });
    const pattern = level.formation[index];
    const columns = { L: [0], C: [1], R: [2], D: [0, 2], S: index % 2 ? [1, 2] : [0, 1] }[pattern];
    const depth = 2 + Number(levelIndex >= 3) + Number(levelIndex >= 8);
    for (const lane of columns) {
      for (let row = 0; row < depth; row++) {
        const count = row % 2 ? 3 : 2;
        for (let i = 0; i < count; i++) {
          const base = LANES[lane] + (i - (count - 1) / 2) * 25;
          const armored = levelIndex >= 3 && i === 1 && (row === 0 || levelIndex >= 8);
          r.enemies.push({
            base,
            x: base,
            y: y - 156 - row * 29,
            hp: armored ? 3 : 1,
            armored,
            weave: levelIndex === 0 ? 0 : levelIndex === 1 ? 26 : 14,
            hit: 0,
          });
        }
      }
    }
  });
  return r;
}

function startRound(r) {
  if (r.phase === 'ready' || r.phase === 'paused') r.phase = 'running';
}

function pauseRound(r) {
  if (r.phase === 'running') r.phase = 'paused';
}

function effect(r, x, y, kind, text = '') {
  if (r.effects.length === 32) r.effects.shift();
  r.effects.push({ x, y, kind, text, at: r.elapsed });
}

function lose(r, why) {
  r.phase = 'lost';
  r.loss = why;
}

function damage(r, cost, why) {
  if (r.grace > 0) return;
  const lost = Math.min(r.squad, cost);
  r.squad -= lost;
  r.hitsTaken++;
  r.grace = 0.6;
  effect(r, r.x, BOARD.squadY - 42, 'hit', '−' + lost);
  if (!r.squad) lose(r, why);
}

function crossGate(r, gate) {
  const value = gate.values[Number(r.x >= 180)];
  const before = r.squad;
  r.wave++;
  if (value < 0) {
    damage(r, -value, 'Charge red gates or take the other side.');
    return;
  }
  if (value === 'Boost') r.boost = true;
  else r.squad = Math.min(MAX_SQUAD, value === '×2' ? r.squad * 2 : r.squad + value);
  r.peak = Math.max(r.peak, r.squad);
  r.score += 50 + (r.squad - before) * 5;
  effect(
    r,
    r.x,
    BOARD.squadY - 42,
    'reward',
    value === 'Boost' ? 'RAPID FIRE' : r.squad === MAX_SQUAD ? 'MAX' : '+' + (r.squad - before),
  );
}

function fire(r) {
  const count = Math.min(9, 1 + Math.ceil((r.squad - 1) / 5));
  // Larger groups have a denser volley and a shorter gap between volleys.
  for (let i = 0; i < count; i++) {
    const offset = (i - (count - 1) / 2) * 11;
    r.shots.push({ x: r.x + offset, y: BOARD.squadY - 19 });
  }
  r.cooldown += (0.23 - 0.0016 * r.squad) * (r.boost ? 0.67 : 1);
}

function updateShots(r, dt) {
  const gate = r.gates[0],
    boss = r.boss;
  for (const s of r.shots) {
    s.y -= 590 * dt;
    if (gate && Math.abs(s.y - gate.y) < 13) {
      const i = Number(s.x >= 180);
      if (gate.chargeable[i] && gate.values[i] < GATE_CAP) {
        gate.values[i]++;
        gate.flash[i] = r.elapsed + 0.09;
        s.spent = true;
        continue;
      }
    }
    if (boss && Math.abs(s.y - boss.y) < 38 && Math.abs(s.x - boss.x) < 48) {
      s.spent = true;
      boss.hit = r.elapsed + 0.065;
      if (boss.hp % 12 === 0) effect(r, s.x, s.y, 'burst');
      if (--boss.hp === 0) {
        r.score += 300 + 10 * r.squad + Math.floor(r.level.time - r.elapsed) * 10;
        r.phase = 'won';
        effect(r, boss.x, boss.y, 'reward');
        break;
      }
      continue;
    }
    const enemy = r.enemies.find(
      (e) => e.hp > 0 && e.y >= -5 && Math.abs(e.y - s.y) < 15 && Math.abs(e.x - s.x) < 14,
    );
    if (enemy) {
      s.spent = true;
      enemy.hit = r.elapsed + 0.08;
      if (--enemy.hp === 0) {
        r.score += enemy.armored ? 30 : 10;
        effect(r, enemy.x, enemy.y, 'burst');
      }
    }
  }
  r.shots = r.shots.filter((s) => !s.spent && s.y > 0);
}

function updateBoss(r) {
  const { level, levelIndex } = r;
  const t = r.elapsed - level.bossAt;
  if (!r.boss) {
    r.enemies = [];
    r.boss = { x: 180, y: 96, hp: level.boss.health, hit: 0, next: 1.1, attacks: 0, lanes: [], strike: 0 };
  }
  const b = r.boss;
  b.x = 180 + Math.sin(t * (0.7 + levelIndex * 0.038)) * level.boss.swing;
  if (t >= b.next) {
    const lane = laneAt(r.x);
    b.lanes = [lane];
    if (levelIndex >= 4 && b.attacks % 2 === 1) {
      b.lanes.push(lane === 1 ? (b.attacks % 4 === 1 ? 2 : 0) : 1);
    }
    b.attacks++;
    b.strike = t + 1.35 - 0.038 * levelIndex;
    b.next += level.boss.interval;
  }
  if (b.lanes.length && t >= b.strike) {
    if (b.lanes.includes(laneAt(r.x)))
      damage(r, 5 + levelIndex, 'Move out of the red lanes before they flash.');
    for (const i of b.lanes) effect(r, LANES[i], BOARD.squadY, 'slam');
    b.lanes = [];
  }
}

function advance(r, step, targetX) {
  if (r.phase !== 'running') return;
  const dt = Math.min(step, r.level.time - r.elapsed);
  r.elapsed += dt;
  r.grace = Math.max(0, r.grace - dt);
  r.effects = r.effects.filter((f) => r.elapsed - f.at < 0.72);
  r.x = clamp(r.x + clamp(targetX - r.x, -365 * dt, 365 * dt), 67, 293);
  // A short follow delay keeps the back row moving through each turn.
  let leader = r.x;
  for (let i = 0; i < r.trail.length; i++) {
    r.trail[i] += (leader - r.trail[i]) * (1 - Math.exp(-32 * dt));
    leader = r.trail[i];
  }
  if (r.elapsed >= r.level.bossAt) updateBoss(r);
  else {
    for (const gate of r.gates) gate.y += r.speed * dt;
    if (r.gates[0]?.y >= BOARD.squadY) crossGate(r, r.gates.shift());
    for (const e of r.enemies) {
      e.y += r.speed * dt;
      e.x = e.base + Math.sin(e.y * 0.024) * e.weave;
      if (e.y >= BOARD.squadY) {
        e.hp = 0;
        if (Math.abs(e.x - r.x) < 27)
          damage(
            r,
            (e.armored ? 4 : 2) + Math.floor(r.levelIndex / 4),
            'Steer around a crowd or clear a path through it.',
          );
      }
    }
    r.enemies = r.enemies.filter((e) => e.hp > 0);
  }
  if (r.phase !== 'running') return;
  r.cooldown -= dt;
  if (r.cooldown <= 0) fire(r);
  updateShots(r, dt);
  if (r.phase === 'running' && r.elapsed >= r.level.time)
    lose(r, 'Time ran out. Stay lined up with the boss between attacks.');
}
