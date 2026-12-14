const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['levels', 'core']
  .map((part) => fs.readFileSync(path.join(__dirname, '../games/dot-brigade-' + part + '.js'), 'utf8'))
  .join('\n');
const core = vm.runInNewContext(
  source +
    '\n;({BRIGADE_LEVELS,createRound,startRound,pauseRound,advance,BOARD,LANES,MAX_SQUAD,' +
    'blankCampaign,validCampaign,recordResult,unlockedLevel,earnedStars});',
);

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

function play(index, steer) {
  const r = core.createRound(index);
  core.startRound(r);
  let aim = 180;
  for (let f = 0; f <= r.level.time * 60 && r.phase === 'running'; f++) {
    // Limit decisions to one every 300 ms. The player only needs lane centers.
    if (f % 18 === 0) aim = steer(r);
    core.advance(r, 1 / 60, aim);
    assert(r.squad >= 0 && r.squad <= core.MAX_SQUAD);
    if (r.boss) assert(r.boss.lanes.length < 3);
  }
  return r;
}

function steer(r) {
  const closest = (xs, x) => xs.sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
  const b = r.boss;
  if (b)
    return b.lanes.length
      ? closest(
          core.LANES.filter((_, i) => !b.lanes.includes(i)),
          b.x,
        )
      : b.x;
  const gate = r.gates[0];
  if (gate && gate.y > 170) {
    const value = gate.values.map((n, k) =>
      n === '×2' ? r.squad : n === 'Boost' ? 7 : gate.chargeable[k] ? 10 : n,
    );
    return value[0] > value[1] ? 102 : 258;
  }
  const clear = core.LANES.filter((x) => r.enemies.every((e) => e.y < 100 || Math.abs(x - e.base) > 49));
  return closest(clear, r.x) ?? 180;
}

const charging = core.createRound(2);
core.startRound(charging);
for (let f = 0; f < 6 * 60; f++) core.advance(charging, 1 / 60, 95);
assert.equal(charging.wave, 1);
assert.equal(charging.squad, 6);
assert(charging.gates[0].values[0] > 0, 'A red gate can be turned positive');
assert.equal(core.BRIGADE_LEVELS[2].gates[1][0], -4, 'Each run has independent gates');

let campaign = core.blankCampaign();
assert.equal(core.BRIGADE_LEVELS.length, 12);
assert.equal(new Set(core.BRIGADE_LEVELS.map((l) => l.name)).size, 12);
for (const [index, level] of core.BRIGADE_LEVELS.entries()) {
  assert.equal(core.unlockedLevel(campaign), index);
  const r = play(index, steer);
  assert.equal(r.phase, 'won', level.name);
  assert(r.elapsed > level.bossAt && r.elapsed < level.time);
  assert(r.boss.attacks >= 1, 'Boss has time to attack');
  assert.equal(r.wave, level.gates.length);
  assert(r.boost);
  assert.equal(core.earnedStars(r), 3, level.name + ' has a three-star route');
  campaign = core.recordResult(campaign, index, r.score, core.earnedStars(r));
  assert(core.validCampaign(campaign));
  for (const lane of core.LANES) {
    const idle = play(index, () => lane);
    assert.equal(idle.phase, 'lost', level.name + ' cannot be won by standing still');
    assert.equal(core.earnedStars(idle), 0);
    assert(idle.loss);
  }
}
assert.equal(core.unlockedLevel(campaign), 11);
const best = campaign.records[0].score;
const replay = core.recordResult(campaign, 0, best - 1, 1);
assert.equal(replay.records[0].score, best);
assert.equal(replay.records[0].stars, 3);
assert(!core.validCampaign({ version: 2, records: [] }));
assert(!core.validCampaign({ version: 1, records: [{ score: 990, stars: 4 }] }));

console.log(
  'PASS: 12 three-star routes at 300ms decisions, gate conversion, idle losses, pause, unlocks and records.',
);
