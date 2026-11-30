const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['levels', 'core'].map(part =>
  fs.readFileSync(path.join(__dirname, '../games/dot-brigade-' + part + '.js'), 'utf8')).join('\n');
const core = vm.runInNewContext(source +
  '\n;({BRIGADE_LEVELS, createRound, startRound, pauseRound, advance, BOARD, LANE_WIDTH, ' +
  'blankCampaign, validCampaign, recordResult, unlockedLevel, earnedStars});');

function advanceUntil(round, x, condition, maxFrames = 240) {
  for (let frame = 0; !condition() && frame < maxFrames; frame++) {
    core.advance(round, 1 / 60, x);
  }
  assert(condition(), 'Expected state was not reached');
}

const cold = core.createRound();
assert.equal(cold.squad, 1);
core.advance(cold, 1 / 60, 30);
assert.equal(cold.elapsed, 0);
core.startRound(cold);
core.advance(cold, 1 / 60, 30);
assert(cold.x < core.BOARD.width / 2);
core.pauseRound(cold);
const paused = JSON.stringify(cold);
core.advance(cold, 1 / 60, 50);
assert.equal(JSON.stringify(cold), paused);

for (const [index, field] of [[0, 'squad'], [1, 'spread']]) {
  const round = core.createRound();
  const door = round.doors[index];
  const before = round[field];
  const initialPoints = door.points;
  core.startRound(round);
  advanceUntil(round, door.x, () => door.points < initialPoints);
  assert.equal(door.points, initialPoints - 1);
  advanceUntil(round, door.x, () => door.pickup !== null);
  assert.equal(door.points, 0);
  assert.equal(round[field], before, 'Shooting the door only drops the reward');
  assert.equal(round.doors[1 - index].points, index ? 4 : 5);

  advanceUntil(round, door.x, () => door.pickup === null);
  assert.equal(round[field], before, 'Staying underneath the door misses the drift');
  advanceUntil(round, door.x, () => door.pickup !== null);
  advanceUntil(round, door.catchX, () => door.pickup === null);
  assert.equal(round[field], before + (index ? 1 : 2));
  assert.equal(door.tier, 1);
}

function aimAtSwarm(round) {
  if (round.boss) {
    const bossTime = round.elapsed - round.level.waves.at(-1).end;
    const lead = 180 + Math.sin((bossTime + 0.8) * 0.72) * round.boss.swing;
    const imminent = round.pulses.filter(pulse => pulse.y > 300 && pulse.y < 395)
      .map(pulse => pulse.x + pulse.vx * (core.BOARD.squadY - pulse.y) / 160);
    const safe = [lead, 111, 249, 120, 240, 150, 210, round.x]
      .filter(x => imminent.every(hit => Math.abs(hit - x) > 22));
    if (imminent.length) {
      safe.sort((a, b) => Math.abs(a - round.x) - Math.abs(b - round.x));
      return safe[0] ?? lead;
    }
    return lead;
  }

  const threat = round.enemies.reduce((front, enemy) => !front || enemy.y > front.y ? enemy : front, null);
  if (!threat) return 180;
  const intercept = threat.y + Math.max(0, (core.BOARD.squadY - threat.y) * threat.speed / (350 + threat.speed));
  return threat.lane + Math.sin(intercept * 0.025 + threat.lane * 0.05) * threat.weave;
}

let campaign = core.blankCampaign();
assert.equal(core.BRIGADE_LEVELS.length, 12);
assert.equal(new Set(core.BRIGADE_LEVELS.map(level => level.name)).size, 12);
for (const [levelIndex, level] of core.BRIGADE_LEVELS.entries()) {
  assert.equal(core.unlockedLevel(campaign), levelIndex);
  const round = core.createRound(levelIndex);
  const order = [0, 1, 0, 1];
  const tiers = [0, 0];
  let nextDoor = 0;
  core.startRound(round);

  for (let frame = 0; frame <= level.time * 60 && round.phase === 'running'; frame++) {
    let x = aimAtSwarm(round);
    const index = order[nextDoor];
    const door = round.doors[index];
    if (door && !round.boss) {
      if (door.tier > tiers[index]) {
        tiers[index]++;
        nextDoor++;
      } else if (door.pickup?.y > 265) {
        x = door.catchX;
      } else if (door.points && (!round.enemies.some(enemy => enemy.y > 260) || round.elapsed < 4.5)) {
        x = door.x;
      }
    }
    core.advance(round, 1 / 60, x);
    for (const enemy of round.enemies) {
      assert(enemy.x - enemy.radius >= core.LANE_WIDTH);
      assert(enemy.x + enemy.radius <= core.BOARD.width - core.LANE_WIDTH);
    }
  }

  assert.equal(round.squad, 5, level.name);
  assert.equal(round.spread, 2, level.name);
  assert(round.relayUntil > 0, level.name + ' supply chain achieved');
  assert.equal(round.phase, 'won', level.name);
  assert(round.elapsed >= level.waves.at(-1).end && round.elapsed <= level.time);
  assert.equal(core.earnedStars(round), 3, level.name + ' has a three-star route');
  campaign = core.recordResult(campaign, levelIndex, round.score, core.earnedStars(round));
  assert(core.validCampaign(campaign));
}
assert.equal(core.unlockedLevel(campaign), 11);
const best = campaign.records[0].score;
const replay = core.recordResult(campaign, 0, best - 1, 1);
assert.equal(replay.records[0].score, best);
assert.equal(replay.records[0].stars, 3);
assert(!core.validCampaign({version: 2, records: []}));
assert(!core.validCampaign({version: 1, records: [{score: 990, stars: 4}]}));

const idle = core.createRound();
core.startRound(idle);
for (let frame = 0; frame < 900; frame++) core.advance(idle, 1 / 60, 20);
assert.equal(idle.phase, 'lost');
assert.equal(idle.shields, 0);
console.log('PASS: Dot Brigade door hits, missed and caught drops, supply chains, 12 clears with three stars, and campaign records.');
