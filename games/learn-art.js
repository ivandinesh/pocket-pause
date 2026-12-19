// Original picture-book illustrations. Only fixed vocabulary and drawing constants enter the SVG.
const moreCards = __LEARN_CARDS__;
const additions = __EXTRA_CARDS__;
// Keep the matching game's original, clearly distinguishable choices and voice cues.
const findPools = ['animals','vehicles','colors','numbers','food','geometry'].map(id =>
  id === 'colors' ? Object.keys(moreCards.colors) : moreCards[id].slice());
for (const [id, items] of Object.entries(additions)) {
  if (id === 'colors') Object.assign(moreCards.colors, items);
  else if (Array.isArray(items)) moreCards[id].push(...items);
  else if (id === 'rhymes' || id === 'opposites') moreCards[id].push(...Object.keys(items).map(key => key.split(' / ')));
  else moreCards[id].push(...Object.keys(items));
}
moreCards.numbers.push(...moreCards.numbers.splice(moreCards.numbers.indexOf('Zero'),1));
const paints = moreCards.colors;
const decks = {
  numbers: moreCards.numbers,
  colors: Object.keys(paints),
  animals: moreCards.animals,
  vehicles: moreCards.vehicles,
};
const shapesList = ['Circle', 'Triangle', 'Square', 'Star', 'Heart', 'Diamond'];
const cocoa = '#422f43',
  ivory = '#fff9ef',
  blush = '#fb9d98';
const oval = (x, y, r, h, fill) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${fill}"/>`;
const box = (x, y, w, h, r, fill) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const path = (d, fill, stroke = 'none', w = 0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const stroke = (d, color, width) => path(d, 'none', color, width);
const mirror = (s) => s + '<g transform="translate(200 0) scale(-1 1)">' + s + '</g>';
const group = (x, y, scale, s, rotation = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale}) translate(-100 -90)">${s}</g>`;
const glint = (x, y, r = 1) =>
  group(x, y, r, path('M100 78Q101 89 111 90Q101 91 100 102Q99 91 89 90Q99 89 100 78', 'white'));
function animal(word) {
  const coat = {
    Cat: '#ffb561',
    Dog: '#edb374',
    Rabbit: '#fff4e8',
    Bear: '#bb7a50',
    Lion: '#ffc458',
    Panda: '#fffdf7',
    Elephant: '#93b5dc',
    Pig: '#f6a0ad',
    Fox: '#f58c4d',
    Koala: '#a7bacd',
    Tiger: '#ff9d42',
    Frog: '#8acb74',
  }[word];
  const dark = '#3c4056';
  let ears = oval(53, 53, 24, 24, coat) + oval(53, 53, 14, 14, '#f9b4a0');
  let detail = '',
    muzzle = oval(100, 120, 31, 23, ivory);
  let nose =
    path('M91 111Q91 106 100 106T109 111Q100 124 91 111', cocoa) +
    stroke('M100 116v5q-7 9-14 1m14-1q7 9 14 1', cocoa, 3);
  switch (word) {
    case 'Rabbit':
      ears = path('M60 75C18 -4 73 -25 83 63', coat) + path('M66 64C37 1 69 7 75 58', '#ffb8bb');
      nose =
        path('M92 111Q100 104 108 111L100 118Z', '#e98390') +
        stroke('M100 118v5m0 0q-9 9-14 0m14 0q9 9 14 0', cocoa, 3);
      break;
    case 'Cat':
    case 'Fox':
    case 'Tiger':
      ears = path('M37 87Q21 9 39 19Q76 34 88 59', coat) + path('M44 70L39 35L69 56', '#f78379');
      detail = mirror(path('M39 99Q78 100 100 132V155Q43 155 39 99', ivory));
      if (word !== 'Fox')
        detail +=
          mirror(path('M73 49L84 71L86 46M34 88L58 96L35 99', word === 'Cat' ? '#dd8543' : cocoa)) +
          path('M92 42L100 69L108 42', word === 'Cat' ? '#dd8543' : cocoa);
      if (word === 'Cat') detail += mirror(stroke('M49 117l-23 -4m24 13l-21 6', cocoa, 2.4));
      break;
    case 'Dog':
      ears = '';
      detail =
        mirror(path('M65 46Q33 34 18 78C5 125 46 128 51 98Z', '#a36546')) +
        oval(76, 92, 21, 24, ivory) +
        oval(100, 128, 9, 13, '#ed7786');
      break;
    case 'Panda':
      ears = oval(53, 51, 24, 24, dark);
      detail = mirror(
        '<g transform="rotate(32 73 95)">' +
          oval(73, 95, 17, 23, dark) +
          '</g>' +
          oval(73, 94, 10, 12, ivory),
      );
      break;
    case 'Lion':
      ears = Array.from(
        { length: 12 },
        (_, i) => `<g transform="rotate(${i * 30} 100 97)">${oval(100, 40, 26, 25, '#da7346')}</g>`,
      ).join('');
      break;
    case 'Koala':
    case 'Elephant':
      ears =
        oval(43, 74, 37, word === 'Koala' ? 37 : 49, coat) +
        oval(41, 76, 25, word === 'Koala' ? 25 : 35, word === 'Koala' ? ivory : '#edb9cd');
      muzzle = '';
      nose =
        word === 'Koala'
          ? oval(100, 111, 12, 17, dark) + stroke('M92 132q8 6 16 0', cocoa, 3)
          : stroke('M100 115Q93 170 130 147', '#779bc5', 26) +
            stroke('M100 112Q93 165 130 144', coat, 22) +
            stroke('M94 118h10m-9 9h8', '#779bc5', 3);
      break;
    case 'Pig':
      ears = path('M37 75Q7 16 74 40L80 60', '#e88b9f');
      nose = oval(100, 118, 25, 18, '#ee708c') + mirror(oval(91, 117, 4, 7, '#a84b67'));
      muzzle = '';
      break;
    case 'Frog':
      ears = oval(65, 64, 28, 29, coat);
      detail = mirror(oval(65, 65, 21, 22, ivory));
      muzzle = oval(100, 130, 48, 20, '#d7ed9f');
      nose = stroke('M74 112Q100 138 126 112', cocoa, 4);
      break;
  }
  const [x, y] = word === 'Frog' ? [65, 66] : [73, 94];
  const eyes = mirror(
    oval(x, y, 7.6, 9.5, cocoa) + oval(x - 2, y - 3, 2.7, 3, 'white') + oval(57, 110, 10, 5.7, blush),
  );
  return (
    (word === 'Lion' ? ears : mirror(ears)) +
    oval(100, 100, 66, 59, coat) +
    oval(100, 96, 65, 56, coat) +
    path('M36 107Q56 162 122 149Q151 143 163 115Q154 159 100 159Q46 159 36 107', '#70344a18') +
    detail +
    muzzle +
    eyes +
    nose
  );
}
function vehicle(word) {
  const tire = '#354363',
    glass = '#bcf0fa',
    coral = '#f27669',
    blue = '#5e99e9',
    yellow = '#ffc655',
    teal = '#48b7ac';
  const wheel = (x, y, r = 17) =>
    oval(x, y, r, r, tire) +
    oval(x, y, r * 0.54, r * 0.54, ivory) +
    oval(x, y, r * 0.25, r * 0.25, '#94a5c1');
  const wheels = wheel(53, 131) + wheel(148, 131);
  const windows = (n, x, y) =>
    Array.from(
      { length: n },
      (_, i) =>
        box(x + i * 29, y, 23, 26, 6, glass) +
        path(`M${x + i * 29 + 2} ${y + 19}l13 -18h6l-17 23Z`, '#ffffffaa'),
    ).join('');
  switch (word) {
    case 'Car':
      return (
        path('M37 97L56 61Q60 52 75 52H122Q132 52 140 65L156 94', coral) +
        path('M55 88L70 61H94V88M103 61H124L142 88', glass) +
        box(18, 88, 164, 45, 17, coral) +
        box(18, 118, 164, 12, 6, '#cf5358') +
        box(160, 98, 20, 10, 5, '#fff2bb') +
        box(108, 96, 13, 5, 3, ivory) +
        wheels
      );
    case 'Bus':
      return (
        box(14, 47, 172, 87, 16, yellow) +
        box(16, 106, 168, 10, 3, '#ec904a') +
        windows(4, 24, 60) +
        box(143, 60, 33, 64, 6, tire) +
        box(148, 65, 23, 37, 5, glass) +
        wheel(49, 132) +
        wheel(128, 132) +
        box(174, 100, 11, 9, 4, ivory)
      );
    case 'Truck':
      return (
        box(11, 40, 109, 80, 10, teal) +
        box(125, 68, 58, 56, 10, coral) +
        box(135, 76, 40, 22, 5, glass) +
        box(15, 118, 171, 15, 5, tire) +
        stroke('M32 63h64M32 81h64M32 99h64', '#89d8ce', 7) +
        wheels +
        wheel(90, 131)
      );
    case 'Tractor':
      return (
        box(55, 83, 122, 46, 12, '#72b865') +
        box(41, 41, 71, 68, 10, '#72b865') +
        box(51, 49, 50, 42, 6, glass) +
        box(31, 35, 88, 12, 6, yellow) +
        box(143, 50, 10, 34, 4, tire) +
        wheel(60, 119, 35) +
        wheel(153, 132, 22) +
        stroke('M130 96v13m10-13v13m10-13v13', '#39876d', 4)
      );
    case 'Train':
      return (
        box(23, 43, 70, 83, 6, coral) +
        box(17, 34, 82, 12, 5, tire) +
        windows(2, 31, 54) +
        box(121, 48, 21, 35, 4, tire) +
        box(114, 45, 35, 10, 4, coral) +
        box(87, 78, 87, 49, 13, blue) +
        box(18, 115, 165, 14, 6, yellow) +
        wheel(57, 128, 23) +
        wheel(112, 134) +
        wheel(154, 134) +
        stroke('M57 128L112 134H154', ivory, 5) +
        oval(130, 29, 12, 8, 'white') +
        oval(108, 17, 15, 9, 'white')
      );
    case 'Boat':
      return (
        path('M16 111H184L154 148H53Z', coral) +
        path('M99 19V102H25Z', ivory, '#aec4d9', 3) +
        path('M108 38V102H170Z', yellow) +
        stroke('M100 19V111', tire, 5) +
        path('M101 18L144 27L101 37', coral) +
        stroke('M15 145q15 14 29 0t29 0t29 0t29 0t29 0t29 0', blue, 9)
      );
    case 'Airplane':
      return group(
        100,
        90,
        1,
        path('M89 92L51 36H75L126 91', blue) +
          path('M16 55H36L60 84H148Q186 84 190 109Q191 124 55 115L28 100Z', ivory, '#aec4d9', 3) +
          path('M16 55H36L60 84H23M87 108L51 153H77L135 108', coral) +
          path('M157 85L179 94H157', tire) +
          [68, 87, 106, 125].map((x) => oval(x, 96, 5, 6, blue)).join(''),
        -16,
      );
    case 'Bicycle':
      return (
        [51, 151].map((x) => oval(x, 113, 35, 35, tire) + oval(x, 113, 29, 29, ivory)).join('') +
        stroke('M51 113L80 67H133L95 113H51M95 113L72 48M151 113L127 41H145', teal, 7) +
        box(55, 42, 35, 10, 5, coral) +
        wheel(95, 113, 9)
      );
    case 'Helicopter':
      return (
        stroke('M88 43H193M132 45V67M105 118L91 140M151 118L165 140M73 140H177', tire, 6) +
        path('M92 86L15 65L15 88L100 108', coral) +
        oval(132, 94, 55, 36, yellow) +
        path('M129 67V99H178Q177 70 129 67', glass) +
        windows(1, 98, 72) +
        stroke('M14 60l21 32M9 85l32-20', blue, 6)
      );
    case 'Rocket':
      return group(
        100,
        90,
        0.93,
        path('M80 90Q41 110 52 148L98 129M120 90Q159 110 148 148L102 129', coral) +
          path('M84 130Q89 160 100 174Q115 157 116 130', yellow) +
          path('M100 5Q58 35 75 134H125Q142 35 100 5', ivory, '#aec4d9', 3) +
          path('M100 5Q84 16 77 41H123Q116 16 100 5', coral) +
          oval(100, 76, 22, 22, blue) +
          oval(100, 76, 15, 15, glass) +
          box(74, 123, 52, 13, 6, blue),
        27,
      );
  }
}
function shape(word, color) {
  switch (word) {
    case 'Circle':
      return oval(100, 90, 66, 66, color);
    case 'Square':
      return box(38, 28, 124, 124, 12, color);
    case 'Heart':
      return path('M100 156C-58 62 70 -14 100 53C130 -14 258 62 100 156', color);
    case 'Triangle':
      return path('M94 26Q100 16 106 26L176 143Q181 153 169 153H31Q19 153 24 143Z', color);
    case 'Star':
      return path('M100 10L124 61L181 69L140 107L149 164L100 136L51 164L60 107L19 69L76 61Z', color);
    case 'Diamond':
      return path('M100 10L168 90L100 170L32 90Z', color);
  }
}
function crayons(word) {
  const c = paints[word];
  return group(
    100,
    90,
    1,
    box(12, 66, 141, 54, 10, c) +
      path('M149 66L189 93L149 120', '#ffd7a3') +
      path('M172 81Q206 93 172 105', c) +
      box(32, 66, 100, 54, 0, '#ffffff3b') +
      box(37, 66, 6, 54, 0, c) +
      box(121, 66, 6, 54, 0, c) +
      box(13, 102, 139, 17, 7, '#342b471c') +
      box(16, 71, 128, 7, 4, '#ffffff66') +
      oval(83, 93, 26, 16, c),
    -36,
  );
}
function numeral(n) {
  const compact = n > 10;
  const digit = `<text x="100" y="${compact ? 70 : 106}" text-anchor="middle" fill="#435499" font-size="${compact ? 84 : 124}" font-family="system-ui,sans-serif" font-weight="800">${n}</text>`;
  const apple =
    path('M100 66Q104 28 142 30Q138 64 100 66', '#44986d') +
    stroke('M100 70L93 44', cocoa, 10) +
    path('M100 64C13 26 36 178 100 149C164 178 187 26 100 64', '#ef6a62') +
    oval(67, 85, 9, 13, '#fff6de');
  return (
    digit +
    Array.from({ length: n }, (_, i) => {
      if (n > 20) {
        const col = i % 10;
        return group(15 + col * 18 + (col >= 5 ? 7 : 0), 86 + Math.floor(i / 10) * 20, .105, apple);
      }
      const row = Math.floor(i / 5);
      const count = Math.min(n - row * 5, 5);
      return group(
        100 + ((i % 5) - (count - 1) / 2) * 38,
        compact ? 88 + row * 25 : n > 5 ? 125 + row * 35 : 142,
        compact ? 0.19 : n > 5 ? 0.26 : 0.3,
        apple,
      );
    }).join('')
  );
}
function picture(word) {
  const icon = additions.animals[word] || additions.vehicles[word];
  if (icon) return extraScene(icon);
  if (decks.animals.includes(word)) return extrasArt(word) || worldArt(word) || animal(word);
  if (decks.vehicles.includes(word)) return extrasArt(word) || worldArt(word) || vehicle(word);
  if (decks.colors.includes(word)) return crayons(word);
  if (decks.numbers.includes(word)) return numeral(word === 'Zero' ? 0 : decks.numbers.indexOf(word) + 1);
  if (word === 'Carrot')
    return group(
      100,
      90,
      1,
      stroke('M100 73L76 32M100 73L100 17M100 73L126 34', '#52a771', 19) +
        path('M60 75C59 48 141 48 140 75L108 161Q99 175 92 161Z', '#ff9341') +
        stroke('M68 90H91M111 108H125M84 130H98', '#d86a32', 6),
      24,
    );
  return shape(
    word,
    ['#61bad7', '#73c899', '#f38c7a', '#ffc44b', '#ef7790', '#9c86de'][shapesList.indexOf(word)],
  );
}
const illustration = (art) =>
  `<svg class="picture" viewBox="0 0 200 180" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
export function lessonIcon(id) {
  const pictures = {
    dailyone: () => routineArt('Water'),
    dailytwo: () => routineArt('Food'),
    daily: () => routineArt('Ball') + glint(39, 49) + glint(163, 72, 0.72),
    numbers: () => numeral(3),
    colors: () =>
      group(63, 80, 0.72, crayons('Blue'), -19) +
      group(100, 88, 0.78, crayons('Pink'), 0) +
      group(138, 100, 0.72, crayons('Yellow'), 19),
    animals: () => animal('Cat'),
    vehicles: () => vehicle('Bus'),
    twowords: () => phraseArt('Red apple'),
    threewords: () => phraseArt('One yellow duck'),
    food: () => foodArt('Strawberry'),
    feelings: () => feelingArt('Happy'),
    geometry: () =>
      group(68, 86, 0.67, geometryArt('Square'), -10) + group(130, 100, 0.66, geometryArt('Triangle'), 8),
    positions: () => placeArt('In'),
    letters: () => artText(69, 124, 99, 'A') + artText(145, 124, 97, 'a', '#ad5379'),
    rhymes: () => rhymeArt(moreCards.rhymes[0]),
    teens: () => artText(100, 126, 104, '12'),
    adding: () => artText(100, 115, 67, '2+1') + glint(154, 42, 0.84),
    weather: () => worldArt('Rainbow'),
    nature: () => worldArt('Flower'),
    clothes: () => worldArt('Shirt'),
    home: () => worldArt('House'),
    music: () => worldArt('Drum'),
    body: () => worldArt('Hand'),
    opposites: () => oppositeArt(['Day', 'Night']),
    subtract: () => artText(100, 115, 67, '5−2') + glint(154, 42, 0.84),
    match: () => group(70, 78, 0.75, picture('Circle')) + group(130, 113, 0.75, picture('Star'), 11),
    snacks: () => group(90, 81, 0.91, picture('Rabbit')) + group(145, 121, 0.54, picture('Carrot')),
    sizes: () => group(75, 84, 0.87, animal('Bear')) + group(141, 110, 0.53, animal('Bear')),
    find: () =>
      group(82, 80, 0.85, animal('Frog')) +
      stroke('M135 111L171 150', '#466296', 17) +
      oval(113, 91, 42, 42, '#e1faff75') +
      '<circle cx="113" cy="91" r="43" fill="none" stroke="#698ed1" stroke-width="9"/>',
  };
  return illustration(pictures[id]());
}
