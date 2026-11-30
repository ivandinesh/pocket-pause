// Append new levels so numbers already stored in campaign saves stay stable.
const brigadeFormations = {
  patrol: [[180], [148], [212], [155], [205], [180]],
  wedge: [[146, 180, 214]],
  armor: [[180], [148], [146, 214], [155], [205], [146, 214]],
  sweep: [[145, 177], [159, 191], [180, 214], [166, 198]],
  split: [[143, 217], [163, 197], [180]],
  echo: [[180, 180], [148, 148], [212, 212]],
  switchback: [[145], [215, 194], [145, 165], [211]],
};

function brigadeWave(end, formation, interval, speed, hp = 1, weave = 0) {
  return {end, formation, interval, speed, hp, weave};
}

function brigadeBoss(hp, interval, pattern = 'aimed', swing = 18) {
  return {hp, interval, pattern, swing};
}

function brigadeLevel(name, hint, time, waves, boss, options = {}) {
  return {
    name, hint, time, waves, boss,
    shields: 3, dropSpeed: 118, doors: [[4, 9], [5, 11]],
    ...options,
  };
}

const BRIGADE_LEVELS = [
  brigadeLevel('First Contact', 'Shoot the side doors and catch the drops.', 60, [
    brigadeWave(13, 'patrol', 1.38, 56),
    brigadeWave(28, 'wedge', 2.15, 57, 1, 8),
    brigadeWave(44, 'armor', 1.55, 53, 4),
  ], brigadeBoss(48, 2.35)),
  brigadeLevel('Crosswind', 'Watch for pairs weaving across the middle.', 38, [
    brigadeWave(11, 'sweep', 1.72, 49, 1, 11),
    brigadeWave(22, 'split', 1.58, 55, 1, 15),
  ], brigadeBoss(44, 2.6, 'fan')),
  brigadeLevel('Quick Drop', 'The supplies fall faster. Move under the landing ring early.', 38, [
    brigadeWave(9, 'patrol', 1.2, 55),
    brigadeWave(21, 'echo', 1.55, 54),
  ], brigadeBoss(47, 2.35), {dropSpeed: 166, doors: [[5, 9], [6, 10]]}),
  brigadeLevel('Hard Shell', 'Armored drones take several shots. Recruits help.', 42, [
    brigadeWave(10, 'split', 1.72, 51),
    brigadeWave(24, 'armor', 1.67, 54, 3),
  ], brigadeBoss(56, 2.3), {doors: [[5, 10], [6, 11]]}),
  brigadeLevel('Switchback', 'The swarm changes sides. Spread shots cover those gaps.', 42, [
    brigadeWave(10, 'switchback', 1.25, 52),
    brigadeWave(24, 'sweep', 1.45, 58, 1, 12),
  ], brigadeBoss(56, 2.25, 'mixed'), {doors: [[7, 11], [4, 10]]}),
  brigadeLevel('Double File', 'A second drone follows right behind the first.', 46, [
    brigadeWave(9, 'echo', 1.5, 50),
    brigadeWave(20, 'echo', 1.57, 56, 2),
    brigadeWave(30, 'split', 1.22, 62),
  ], brigadeBoss(62, 2.25, 'fan'), {doors: [[5, 10], [6, 12]]}),
  brigadeLevel('Shield Check', 'You start with two shields. A caught drop repairs one.', 43, [
    brigadeWave(10, 'patrol', 1.19, 57),
    brigadeWave(26, 'wedge', 2.05, 58, 2, 8),
  ], brigadeBoss(62, 2.15), {shields: 2}),
  brigadeLevel('Fast Hands', 'A quick drop and tougher doors leave less room to wait.', 44, [
    brigadeWave(11, 'sweep', 1.42, 51, 1, 14),
    brigadeWave(26, 'echo', 1.52, 62, 2),
  ], brigadeBoss(66, 2.02, 'mixed'), {dropSpeed: 158, doors: [[8, 13], [8, 14]]}),
  brigadeLevel('Pulse Watch', 'The boss alternates aimed shots and a fan. Watch the gaps.', 48, [
    brigadeWave(12, 'split', 1.42, 52),
    brigadeWave(28, 'armor', 1.48, 58, 4),
  ], brigadeBoss(78, 1.75, 'mixed'), {doors: [[6, 12], [6, 13]]}),
  brigadeLevel('Side Rush', 'Small groups take quick turns down the middle.', 48, [
    brigadeWave(8, 'switchback', 1.11, 49),
    brigadeWave(19, 'echo', 1.4, 57, 2),
    brigadeWave(30, 'switchback', 1.25, 65, 2),
  ], brigadeBoss(75, 1.96, 'fan'), {dropSpeed: 142, doors: [[6, 12], [7, 13]]}),
  brigadeLevel('Long Hold', 'Prepare for three quick waves and a boss with extra armor.', 52, [
    brigadeWave(10, 'sweep', 1.45, 54, 1, 13),
    brigadeWave(21, 'echo', 1.48, 61, 2),
    brigadeWave(33, 'armor', 1.44, 63, 4),
  ], brigadeBoss(88, 1.8, 'fan'), {doors: [[6, 13], [7, 14]]}),
  brigadeLevel('Final Relay', 'Link the supply lanes before the last swarm builds up.', 55, [
    brigadeWave(10, 'echo', 1.4, 52),
    brigadeWave(23, 'switchback', 1.28, 60, 2),
    brigadeWave(35, 'wedge', 2.12, 62, 4, 8),
  ], brigadeBoss(96, 1.55, 'mixed'), {dropSpeed: 152, doors: [[7, 13], [7, 14]]}),
];
