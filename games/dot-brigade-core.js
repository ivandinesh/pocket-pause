// Simulation coordinates are independent of the device size and pixel density.
const BOARD = {width: 360, height: 440, squadY: 384};
const LANE_WIDTH = BOARD.width / 3;
const DOOR = {y: 102, halfWidth: 32, halfHeight: 19};
const sideDoors = [
  {kind: 'recruits', x: 54, catchX: 96},
  {kind: 'weapons', x: 306, catchX: 264},
];
const SCORE_KEY = 'pocketpause.v1.dotBrigade.best';
const CAMPAIGN_KEY = 'pocketpause.v1.dotBrigade.campaign';
const RELAY_WINDOW = 8;
const RELAY_BONUS = 50;
const blankCampaign = () => ({version: 1, records: []});

function validCampaign(value) {
  return value?.version === 1 && Array.isArray(value.records) && value.records.length <= 64 &&
    value.records.every(record => record === null || (
      Number.isInteger(record?.score) && record.score >= 0 && record.score <= 10000 &&
      Number.isInteger(record?.stars) && record.stars >= 0 && record.stars <= 3
    ));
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
  return {version: 1, records};
}

function earnedStars(round) {
  if (round.phase !== 'won') return 0;
  return 1 + Number(round.doors.every(door => door.tier > 0)) + Number(round.hitsTaken === 0);
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const squadOffset = (index, count) => (index - (count - 1) / 2) * 24;

function createRound(levelIndex = 0) {
  const level = BRIGADE_LEVELS[levelIndex];
  return {
    level, levelIndex,
    phase: 'ready',
    elapsed: 0,
    wave: 0,
    score: 0,
    shields: level.shields,
    hitsTaken: 0,
    lastPickup: null,
    relayUntil: 0,
    squad: 1,
    spread: 0,
    x: BOARD.width / 2,
    cooldown: 0,
    spawnIn: 0.45,
    formation: 0,
    grace: 0,
    enemies: [],
    shots: [],
    pulses: [],
    doors: sideDoors.map((door, index) => ({
      ...door, tier: 0, hitPoints: level.doors[index], points: level.doors[index][0], pickup: null, reopenIn: 0,
    })),
    boss: null,
  };
}

function moveSquad(round, x) {
  const margin = 19 + squadOffset(round.squad - 1, round.squad);
  round.x = clamp(x, margin, BOARD.width - margin);
}

function startRound(round) {
  if (round.phase === 'ready' || round.phase === 'paused') round.phase = 'running';
}

function pauseRound(round) {
  if (round.phase === 'running') round.phase = 'paused';
}

function spawnFormation(round) {
  const wave = round.level.waves[round.wave];
  const formations = brigadeFormations[wave.formation];
  const lineup = formations[round.formation % formations.length];
  const armored = wave.hp > 1;
  for (const [index, x] of lineup.entries()) {
    round.enemies.push({
      x, lane: x, y: -16 - index * (wave.formation === 'echo' ? 25 : 14),
      radius: armored ? 16 : 12, hp: wave.hp, speed: wave.speed,
      points: armored ? 35 : 10, armored, weave: wave.weave,
    });
  }
  round.formation++;
}

function fire(round) {
  for (let index = 0; index < round.squad; index++) {
    round.shots.push({x: round.x + squadOffset(index, round.squad), y: BOARD.squadY - 16, vx: 0});
  }
  for (let tier = 1; tier <= round.spread; tier++) {
    const vx = tier === 1 ? 74 : 135;
    round.shots.push({x: round.x, y: BOARD.squadY - 16, vx});
    round.shots.push({x: round.x, y: BOARD.squadY - 16, vx: -vx});
  }
}

function takeHit(round) {
  if (round.grace > 0) return;
  round.shields--;
  round.hitsTaken++;
  round.grace = 0.85;
  if (!round.shields) round.phase = 'lost';
}

function enterNextWave(round) {
  round.wave++;
  round.formation = 0;
  round.spawnIn = 0.55;
  if (round.wave === round.level.waves.length) {
    round.enemies = [];
    const plan = round.level.boss;
    round.boss = {...plan, x: 180, y: 74, rx: 40, ry: 24, maxHp: plan.hp, pulseIn: 2, volleys: 0};
  }
}

function updateDoors(round, dt) {
  for (const door of round.doors) {
    const pickup = door.pickup;
    if (pickup) {
      pickup.y += round.level.dropSpeed * dt;
      const progress = clamp((pickup.y - DOOR.y) / 150, 0, 1);
      pickup.x = door.x + (door.catchX - door.x) * progress;
      const nearSquad = Math.abs(pickup.y - BOARD.squadY) <= 16;
      if (nearSquad && Math.abs(pickup.x - round.x) <= 19) {
        if (door.kind === 'recruits') round.squad += 2;
        else round.spread++;
        round.shields = Math.min(3, round.shields + 1);
        if (round.lastPickup && round.lastPickup.kind !== door.kind &&
            round.elapsed - round.lastPickup.at <= RELAY_WINDOW) {
          round.score += RELAY_BONUS;
          round.relayUntil = round.elapsed + 1.55;
        }
        round.lastPickup = {kind: door.kind, at: round.elapsed};
        door.tier++;
        door.pickup = null;
        door.reopenIn = 3;
        moveSquad(round, round.x);
      } else if (pickup.y > BOARD.squadY + 16) {
        door.pickup = null;
        door.reopenIn = 2;
      }
    } else if (door.points === 0 && door.tier < door.hitPoints.length) {
      door.reopenIn -= dt;
      if (door.reopenIn <= 0) door.points = door.hitPoints[door.tier];
    }
  }
}

function updateTargets(round, dt) {
  if (round.boss) {
    const boss = round.boss;
    const bossStart = round.level.waves.at(-1).end;
    boss.x = 180 + Math.sin((round.elapsed - bossStart) * 0.72) * boss.swing;
    boss.pulseIn -= dt;
    if (boss.pulseIn <= 0) {
      const fan = boss.pattern === 'fan' || (boss.pattern === 'mixed' && boss.volleys % 2 === 1);
      const targets = fan ? [87, 180, 273] : [round.x - 15, round.x + 15];
      const y = boss.y + boss.ry;
      const flight = (BOARD.squadY - y) / 160;
      for (const [index, target] of targets.entries()) {
        const x = boss.x + (index - (targets.length - 1) / 2) * 23;
        round.pulses.push({x, y, vx: (target - x) / flight});
      }
      boss.volleys++;
      boss.pulseIn += boss.interval;
    }
    return;
  }

  round.spawnIn -= dt;
  if (round.spawnIn <= 0) {
    spawnFormation(round);
    round.spawnIn += round.level.waves[round.wave].interval;
  }
  for (const enemy of round.enemies) {
    enemy.y += enemy.speed * dt;
    const x = enemy.lane + Math.sin(enemy.y * 0.025 + enemy.lane * 0.05) * enemy.weave;
    enemy.x = clamp(x, LANE_WIDTH + enemy.radius, BOARD.width - LANE_WIDTH - enemy.radius);
    if (enemy.y > BOARD.squadY + 9) {
      enemy.hp = 0;
      takeHit(round);
    }
  }
  round.enemies = round.enemies.filter(enemy => enemy.hp > 0);
}

function updateShots(round, dt) {
  const boss = round.boss;
  const survivors = [];
  for (const shot of round.shots) {
    shot.x += shot.vx * dt;
    shot.y -= 350 * dt;
    if (shot.x < 0 || shot.x > BOARD.width || shot.y < -8) continue;
    const door = round.doors.find(gate => gate.points > 0 &&
      Math.abs(shot.x - gate.x) <= DOOR.halfWidth && Math.abs(shot.y - DOOR.y) <= DOOR.halfHeight);
    if (door) {
      door.points--;
      if (door.points === 0) door.pickup = {x: door.x, y: DOOR.y + DOOR.halfHeight + 12};
      continue;
    }
    if (boss && Math.abs(shot.x - boss.x) < boss.rx && Math.abs(shot.y - boss.y) < boss.ry) {
      if (boss.hp > 0 && --boss.hp === 0) {
        round.score += 200;
        round.phase = 'won';
      }
      continue;
    }
    const enemy = round.enemies.find(target => target.hp > 0 &&
      Math.hypot(shot.x - target.x, shot.y - target.y) < target.radius + 2);
    if (enemy) {
      if (--enemy.hp === 0) round.score += enemy.points;
    } else {
      survivors.push(shot);
    }
  }
  round.shots = survivors;
  round.enemies = round.enemies.filter(enemy => enemy.hp > 0);
}

function advance(round, step, targetX) {
  if (round.phase !== 'running') return;
  const dt = Math.min(step, round.level.time - round.elapsed);
  if (dt <= 0) return;
  round.elapsed += dt;
  const wave = round.level.waves[round.wave];
  if (wave && round.elapsed >= wave.end) enterNextWave(round);

  const movement = clamp(targetX - round.x, -265 * dt, 265 * dt);
  moveSquad(round, round.x + movement);
  round.grace = Math.max(0, round.grace - dt);
  updateTargets(round, dt);
  if (round.phase === 'lost') return;

  round.cooldown -= dt;
  if (round.cooldown <= 0) {
    fire(round);
    round.cooldown += 0.27;
  }
  updateShots(round, dt);
  if (round.phase === 'won') return;
  updateDoors(round, dt);

  for (const pulse of round.pulses) {
    pulse.x += pulse.vx * dt;
    pulse.y += 160 * dt;
    // The leader carries the shield. Recruits don't widen its hitbox.
    if (Math.abs(pulse.y - BOARD.squadY) < 11 && Math.abs(pulse.x - round.x) < 17) {
      pulse.spent = true;
      takeHit(round);
    }
  }
  round.pulses = round.pulses.filter(pulse => !pulse.spent && pulse.y < BOARD.height + 8);
  if (round.elapsed >= round.level.time) round.phase = 'lost';
}
