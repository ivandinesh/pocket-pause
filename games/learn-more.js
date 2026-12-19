const leafGreen = '#4ba874',
  sunny = '#ffbf4a',
  fruitRed = '#ec615e',
  ocean = '#588fcf',
  navy = '#435499';
const artText = (x, y, size, text, fill = navy) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="${size}" font-family="system-ui,sans-serif" font-weight="750">${text}</text>`;
const leaf = path('M100 54Q103 17 141 24Q138 53 100 54', leafGreen);
const lightSpot = oval(69, 83, 9, 14, '#ffffff8c');
function foodArt(word) {
  const stalk = stroke('M100 68L93 32', cocoa, 8) + leaf;
  switch (word) {
    case 'Apple':
      return stalk + path('M100 60C10 22 29 183 100 152C171 183 190 22 100 60', fruitRed) + lightSpot;
    case 'Pear':
      return (
        stalk +
        path(
          'M100 42C65 42 79 75 55 95C16 149 77 165 100 156C123 165 184 149 145 95C121 75 135 42 100 42',
          '#adcf55',
        ) +
        oval(66, 114, 10, 14, '#e3ee9c')
      );
    case 'Banana':
      return (
        path('M39 54Q65 144 142 53L149 33L164 37Q153 162 56 140Q24 128 25 58Z', sunny) +
        path('M38 61Q71 145 147 54Q126 126 60 124Q29 118 32 61', '#ffdf77') +
        stroke('M27 57L39 55M150 31L165 35', '#796446', 8)
      );
    case 'Strawberry':
      return (
        path('M100 51C-7 12 55 145 100 159C145 145 207 12 100 51', fruitRed) +
        path(
          'M100 45L93 23L108 21L106 45Q137 30 157 45L124 55L140 77L105 64L92 82L78 62L51 69L66 48L42 42Q75 29 100 45',
          leafGreen,
        ) +
        [
          [64, 83],
          [96, 98],
          [127, 88],
          [80, 111],
          [108, 132],
          [120, 109],
        ]
          .map(([x, y]) => oval(x, y, 3, 5, '#ffecaf'))
          .join('')
      );
    case 'Grapes':
      return (
        group(100, 77, 1.1, stalk) +
        [
          [100, 137],
          [78, 104],
          [122, 104],
          [58, 70],
          [140, 70],
          [100, 65],
          [100, 96],
        ]
          .map(
            ([x, y], i) =>
              oval(x, y, 23, 24, i % 2 ? '#8866bc' : '#a882da') + oval(x - 8, y - 7, 6, 6, '#dac3ef'),
          )
          .join('')
      );
    case 'Watermelon':
      return group(
        100,
        90,
        1,
        path('M16 62H184A84 84 0 0 1 16 62', leafGreen) +
          path('M25 62H175A75 75 0 0 1 25 62', '#e6f4bd') +
          path('M31 62H169A69 69 0 0 1 31 62', fruitRed) +
          [
            [57, 79],
            [99, 78],
            [141, 79],
            [79, 105],
            [121, 105],
          ]
            .map(([x, y]) => oval(x, y, 3, 5, cocoa))
            .join(''),
        -18,
      );
    case 'Carrot':
      return picture(word);
    case 'Tomato':
      return (
        oval(100, 101, 68, 56, fruitRed) +
        path('M100 47Q80 41 59 48L88 59L72 74L100 67L126 79L118 59L142 49L110 48L118 27L105 23Z', leafGreen) +
        lightSpot
      );
    case 'Broccoli':
      return (
        stroke('M102 143L100 70M100 121L62 78M100 121L142 78', '#88c975', 28) +
        [
          [54, 81],
          [147, 76],
          [75, 55],
          [120, 57],
          [101, 79],
        ]
          .map(
            ([x, y], i) =>
              oval(x, y, 31, 29, i % 2 ? '#3d9162' : leafGreen) + oval(x - 8, y - 8, 11, 7, '#77c684'),
          )
          .join('')
      );
    case 'Corn':
      return group(
        100,
        90,
        1,
        box(62, 18, 76, 138, 38, sunny) +
          Array.from({ length: 24 }, (_, i) =>
            box(69 + (i % 4) * 16, 34 + Math.floor(i / 4) * 17, 14, 15, 7, '#ffe58f'),
          ).join('') +
          path('M100 162Q43 149 43 77Q97 101 100 162', leafGreen) +
          path('M100 162Q153 155 156 78Q100 95 100 162', '#72c883'),
        25,
      );
    case 'Bread':
      return (
        path('M45 73C5 4 193 2 155 73L154 141Q154 153 142 153H58Q45 153 45 141Z', '#bf7448') +
        path('M55 70C17 16 181 15 145 70V142H55Z', '#ffde9e') +
        oval(75, 78, 6, 6, '#ecbb72') +
        oval(122, 111, 8, 7, '#ecbb72')
      );
    case 'Egg':
      return (
        path('M100 21C51 21 3 154 100 154C197 154 149 21 100 21', ivory, '#d7c6bb', 3) +
        oval(100, 104, 33, 33, sunny) +
        oval(89, 93, 9, 8, '#ffe59f')
      );
  }
}
function feelingArt(word) {
  const face =
    oval(100, 93, 72, 69, '#efaa56') + oval(100, 89, 72, 68, '#ffda78') + mirror(oval(50, 108, 11, 7, blush));
  let eyes = mirror(oval(72, 88, 7, 10, cocoa) + oval(70, 85, 2.4, 3, 'white'));
  let mouth = stroke('M77 112Q100 138 123 112', cocoa, 6),
    brows = '',
    extras = '';
  switch (word) {
    case 'Happy':
      brows = mirror(stroke('M59 68Q69 61 80 66', cocoa, 4));
      break;
    case 'Sad':
      brows = mirror(stroke('M56 74Q73 73 79 63', cocoa, 5));
      mouth = stroke('M82 130Q100 106 118 130', cocoa, 6);
      extras = path('M58 97Q37 126 58 128Q77 126 58 97', '#61bde2');
      break;
    case 'Angry':
      brows = mirror(stroke('M54 62L84 77', cocoa, 7));
      mouth = stroke('M79 129Q100 108 121 129', cocoa, 6);
      break;
    case 'Scared':
      brows = mirror(stroke('M53 68Q63 51 84 61', cocoa, 5));
      mouth = oval(100, 125, 13, 16, cocoa);
      extras = mirror(stroke('M15 66L7 80L16 94L7 108', '#a36cb9', 5));
      break;
    case 'Surprised':
      eyes = mirror(oval(71, 83, 16, 19, ivory) + oval(71, 83, 8, 10, cocoa));
      mouth = oval(100, 120, 13, 14, cocoa);
      extras = stroke('M100 13V4M80 17L74 7M120 17L126 7', ocean, 5);
      break;
    case 'Calm':
      eyes = mirror(stroke('M56 85Q70 97 84 85', cocoa, 5));
      mouth = stroke('M86 116Q100 126 114 116', cocoa, 4);
      break;
    case 'Excited':
      eyes = mirror(stroke('M56 89Q70 64 84 89', cocoa, 7));
      mouth = path('M69 108H131Q100 173 69 108', cocoa) + oval(100, 129, 12, 6, blush);
      extras =
        group(22, 39, 0.2, shape('Star', fruitRed), -12) + group(175, 46, 0.2, shape('Star', fruitRed), 15);
      break;
    case 'Sleepy':
      eyes = mirror(stroke('M55 92q15 9 29 0', cocoa, 5));
      mouth = oval(100, 124, 10, 12, cocoa);
      extras = artText(148, 52, 21, 'Z') + artText(169, 30, 30, 'Z');
      break;
    case 'Silly':
      eyes = stroke('M55 90q14-17 28 0', cocoa, 6) + oval(128, 87, 9, 13, cocoa);
      extras = path('M96 124Q120 158 122 113', '#eb637f') + stroke('M108 122l3 7', '#bd4569', 3);
      break;
    case 'Confused':
      brows = stroke('M57 69q13-20 27-6M119 69l22-4', cocoa, 5);
      mouth = stroke('M82 130q11-14 35-8', cocoa, 6);
      extras = artText(164, 55, 49, '?');
      break;
    case 'Proud':
      eyes = mirror(stroke('M56 89q14-12 28 0', cocoa, 5));
      mouth = stroke('M80 109q20 23 40 0', cocoa, 6);
      extras =
        path('M83 146l-5 29 21-12 20 12-4-29', '#5a8cdf') +
        oval(99, 144, 17, 17, '#eaa239') +
        group(99, 144, 0.16, shape('Star', ivory));
      break;
    case 'Worried':
      brows = mirror(stroke('M58 69L82 57', cocoa, 5));
      mouth = stroke('M78 125q6-10 12-4t11 0t11 0t10 0', cocoa, 5);
      extras = path('M152 43Q128 75 152 77Q176 75 152 43', '#6dbbdc');
      break;
  }
  return face + brows + eyes + mouth + extras;
}
function placeArt(word) {
  const rabbit = (x, y, r) => group(x, y, r, animal('Rabbit'));
  const crate =
    box(41, 63, 118, 71, 7, '#e6a364') +
    box(38, 51, 124, 20, 6, '#fac482') +
    box(87, 71, 26, 22, 3, '#ffdfad') +
    stroke('M54 122H84', '#c17550', 5);
  switch (word) {
    case 'In':
      return (
        box(30, 75, 140, 75, 9, '#a16349') +
        rabbit(100, 72, 0.72) +
        box(30, 100, 140, 60, 8, '#efaf70') +
        box(27, 95, 146, 17, 5, '#ffd092') +
        box(82, 122, 36, 12, 6, '#b37250')
      );
    case 'On':
      return group(100, 128, 0.78, crate) + rabbit(100, 61, 0.54);
    case 'Under':
      return (
        box(16, 54, 168, 18, 7, '#e19a62') + mirror(box(26, 69, 14, 91, 5, '#ba7547')) + rabbit(100, 120, 0.5)
      );
    case 'Above':
      return group(100, 137, 0.7, crate) + rabbit(100, 49, 0.46);
    case 'Beside':
      return group(53, 114, 0.73, crate) + rabbit(149, 113, 0.57);
    case 'Between':
      return mirror(group(35, 128, 0.49, crate)) + rabbit(100, 119, 0.44);
    case 'Behind':
      return rabbit(130, 94, 0.8) + group(85, 112, 1.06, crate);
    case 'Left':
    case 'Right': {
      const left = word === 'Left';
      return (
        group(left ? 147 : 53, 116, 0.71, crate) +
        rabbit(left ? 49 : 151, 115, 0.56) +
        group(100, 35, 0.76, stroke('M48 90h104m-26-26 26 26-26 26', navy, 10), left ? 180 : 0)
      );
    }
    case 'Near':
      return group(68, 111, 0.68, crate) + rabbit(147, 109, 0.52);
    case 'Far':
      return (
        group(45, 126, 0.64, crate) + rabbit(165, 49, 0.31) + stroke('M93 112l8-6m9-7 8-6m9-7 8-6', navy, 4)
      );
    case 'In front of':
      return group(92, 75, 1.22, crate) + rabbit(115, 119, 0.58);
  }
}
function extrasArt(word) {
  switch (word) {
    case 'Ball':
      return (
        oval(100, 90, 68, 68, ocean) +
        path('M36 67Q127 69 156 127Q135 160 91 157Q127 98 36 67', sunny) +
        path('M36 67Q80 40 127 26Q92 14 67 31Z', fruitRed) +
        oval(74, 54, 12, 8, '#ffffff90')
      );
    case 'Hat':
      return (
        box(46, 34, 108, 102, 24, '#ae88db') +
        box(46, 92, 108, 29, 2, '#7658a0') +
        box(16, 116, 168, 27, 13, '#9370bd') +
        group(100, 106, 0.16, picture('Star'))
      );
    case 'Igloo':
      return (
        path('M15 140A85 96 0 0 1 185 140Z', '#effbff', '#8eb7da', 4) +
        stroke(
          'M30 90H170M50 65H150M22 114H178M70 52V65M122 50V65M94 65V90M52 90V114M148 90V114M76 114V139',
          '#a9d2ee',
          4,
        ) +
        path('M81 148V119A39 39 0 0 1 159 119V148Z', ivory, '#8eb7da', 4) +
        path('M94 148V119A26 26 0 0 1 146 119V148', '#48659a')
      );
    case 'Jellyfish':
      return (
        [52, 76, 100, 124, 148]
          .map((x, i) =>
            stroke(`M${x} 94q15 16 0 32q-10 16 1 ${i % 2 ? 34 : 24}`, i % 2 ? '#e98bac' : '#ae84c9', 10),
          )
          .join('') +
        path(
          'M28 103Q21 20 100 20Q179 20 172 103Q154 121 136 103Q118 121 100 103Q82 121 64 103Q46 121 28 103',
          '#f5a6bf',
        ) +
        mirror(oval(71, 75, 6, 8, cocoa)) +
        stroke('M91 81Q100 91 109 81', cocoa, 4)
      );
    case 'Kite':
      return (
        stroke('M102 133Q96 173 147 157T180 165', cocoa, 3) +
        path('M102 11L162 68L102 142L40 68Z', ocean) +
        path('M102 11V68H40ZM102 68H162L102 142Z', fruitRed) +
        path('M102 68V11L162 68Z', sunny) +
        path('M117 144L126 160L115 175L111 159Z', fruitRed)
      );
    case 'Moon':
      return (
        path('M129 21C17 1 9 170 128 154Q170 143 179 110C117 140 70 61 129 21', sunny) +
        group(154, 49, 0.24, shape('Star', '#efa739')) +
        oval(73, 85, 7, 9, cocoa) +
        stroke('M72 106Q86 120 98 101', cocoa, 5)
      );
    case 'Nest':
      return (
        mirror(oval(70, 82, 27, 39, '#97dfe2')) +
        oval(100, 67, 25, 39, '#84c1e6') +
        path('M13 86H187Q186 159 100 159Q14 159 13 86', '#b0794e') +
        stroke('M22 87L169 120M32 126L181 86M54 139L151 110M41 110L133 146', '#e4aa64', 10)
      );
    case 'Owl':
      return (
        path('M39 19L74 40H126L161 19V100Q161 160 100 160Q39 160 39 100Z', '#a77960') +
        oval(100, 122, 39, 34, ivory) +
        mirror(oval(70, 77, 30, 31, ivory) + oval(70, 77, 17, 19, cocoa) + oval(65, 71, 6, 6, 'white')) +
        path('M88 94L100 111L112 94Z', sunny)
      );
    case 'Queen':
      return (
        oval(100, 100, 72, 68, '#653e43') +
        oval(100, 101, 56, 54, '#ce895f') +
        mirror(oval(76, 98, 6, 8, cocoa) + oval(44, 119, 8, 9, sunny)) +
        stroke('M84 119Q100 133 116 119', cocoa, 4) +
        path('M51 64L37 12L77 39L100 6L123 39L163 12L149 64Z', sunny) +
        group(100, 43, 0.16, shape('Diamond', fruitRed))
      );
    case 'Sun':
      return (
        Array.from({ length: 12 }, (_, i) => group(100, 90, 1, stroke('M100 10V24', sunny, 10), i * 30)).join(
          '',
        ) +
        oval(100, 90, 54, 54, '#ffd65e') +
        mirror(oval(79, 84, 5, 8, cocoa)) +
        stroke('M84 104Q100 121 116 104', cocoa, 4)
      );
    case 'Umbrella':
      return (
        stroke('M100 22V142Q99 173 72 147', navy, 8) +
        path('M14 96Q20 26 100 26Q180 26 186 96Q157 78 129 96Q100 78 71 96Q43 78 14 96', fruitRed) +
        path('M71 96Q72 44 100 26Q128 44 129 96Q100 78 71 96', sunny)
      );
    case 'Van':
      return (
        path('M15 127V55Q15 40 32 40H128L145 53L182 99V127Z', '#75bbae') +
        box(29, 55, 80, 40, 5, '#dff9ff') +
        path('M121 55H137L166 95H121Z', '#dff9ff') +
        box(14, 117, 171, 13, 4, '#388e8b') +
        mirror(oval(52, 127, 19, 19, cocoa) + oval(52, 127, 9, 9, ivory))
      );
    case 'Whale':
      return (
        path(
          'M137 102Q163 111 164 81Q130 74 141 47Q161 44 169 68Q173 45 194 51Q197 79 176 81Q180 153 77 151C-25 151 7 28 90 53Q124 59 137 102',
          ocean,
        ) +
        oval(52, 91, 6, 8, cocoa) +
        stroke('M17 114Q39 128 62 111', navy, 4) +
        stroke('M87 42Q80 13 60 24M89 42Q96 13 110 24', '#66c6da', 7)
      );
    case 'Yo-yo':
      return (
        stroke('M118 103Q190 50 145 16', navy, 4) +
        oval(87, 109, 54, 55, '#dc5c64') +
        oval(103, 104, 55, 55, '#f57f76') +
        oval(103, 104, 36, 36, '#ffcf68') +
        group(103, 104, 0.32, shape('Star', ivory))
      );
    case 'Zebra':
      return (
        mirror(oval(51, 48, 19, 28, cocoa) + oval(51, 48, 11, 19, '#ffb9b3')) +
        oval(100, 90, 62, 69, ivory) +
        path('M76 26L86 58L93 21L106 21L113 58L123 26Q103 13 76 26', cocoa) +
        mirror(path('M43 60L67 72L41 72M39 83L60 94L39 96', cocoa) + oval(74, 82, 6, 9, cocoa)) +
        oval(100, 127, 47, 32, '#595065') +
        mirror(oval(84, 123, 5, 7, cocoa))
      );
    case 'Bee':
      return (
        mirror(oval(76, 57, 30, 36, '#c7eaf6') + stroke('M75 64L56 30', cocoa, 5)) +
        oval(100, 104, 68, 45, sunny) +
        mirror(path('M62 66Q45 99 62 142L79 147Q66 104 79 61Z', cocoa)) +
        mirror(oval(89, 99, 4, 6, cocoa)) +
        stroke('M92 112Q100 121 108 112', cocoa, 3)
      );
    case 'Tree':
      return (
        box(86, 86, 28, 76, 5, '#ad7749') +
        oval(100, 69, 54, 54, leafGreen) +
        mirror(oval(60, 82, 37, 35, leafGreen) + oval(59, 77, 8, 8, fruitRed)) +
        oval(99, 43, 9, 9, fruitRed)
      );
    case 'Spoon':
      return group(
        100,
        90,
        1,
        box(89, 68, 22, 100, 11, '#899ab9') +
          oval(100, 56, 36, 46, '#9bacc9') +
          oval(100, 56, 26, 34, '#cad9e8'),
        33,
      );
    case 'Box':
      return group(
        100,
        90,
        1.25,
        box(41, 63, 118, 71, 7, '#e6a364') +
          box(38, 51, 124, 20, 6, '#fac482') +
          box(87, 71, 26, 22, 3, '#ffdfad'),
      );
    case 'Rain':
      return (
        oval(100, 62, 48, 40, '#afc5e0') +
        mirror(oval(60, 75, 36, 29, '#afc5e0')) +
        box(54, 75, 92, 29, 8, '#afc5e0') +
        [55, 90, 125, 160].map((x) => stroke(`M${x} 119l-12 25`, ocean, 10)).join('')
      );
    case 'Fig':
      return (
        path('M105 19C109 54 164 70 159 114C153 172 47 172 41 114C36 70 95 54 93 19Z', '#8a61a6') +
        oval(100, 104, 48, 43, ivory) +
        oval(100, 104, 41, 37, '#e67491') +
        mirror(oval(81, 93, 5, 5, sunny) + oval(86, 116, 4, 4, sunny))
      );
    case 'Goat':
      return (
        mirror(path('M52 54Q44 8 81 10Q67 29 77 57Z', '#97754f') + oval(44, 66, 33, 17, '#d5a878')) +
        path('M76 121L100 171L124 121', '#d5a878') +
        oval(100, 90, 55, 60, ivory) +
        mirror(oval(74, 85, 7, 9, cocoa)) +
        oval(100, 116, 30, 21, '#efc097') +
        mirror(oval(90, 112, 4, 4, cocoa))
      );
    case 'Bun':
      return (
        oval(100, 99, 78, 56, '#c97e40') +
        oval(100, 88, 78, 50, '#f2ad54') +
        mirror(stroke('M57 94Q61 57 84 46', '#ffe499', 10))
      );
  }
}

function wordArt(word) {
  return foodArt(word) || extrasArt(word) || worldArt(word) || picture(word);
}
function geometryArt(word) {
  switch (word) {
    case 'Rectangle':
      return box(17, 44, 166, 92, 4, '#5297dc');
    case 'Oval':
      return oval(100, 90, 81, 50, '#ea855b');
    case 'Octagon':
      return path('M70 18H130L172 60V120L130 162H70L28 120V60Z', fruitRed);
    case 'Crescent':
      return path('M127 16A76 76 0 1 0 166 130A68 68 0 0 1 127 16Z', sunny);
    case 'Semicircle':
      return path('M19 128A81 81 0 0 1 181 128Z', ocean);
    case 'Trapezoid':
      return path('M61 38H139L186 142H14Z', '#ac77ce');
    case 'Kite':
      return path('M100 8L162 60L100 172L38 60Z', '#fa927b');
    case 'Pentagon':
      return path('M100 13L175 68L146 156H54L25 68Z', '#58b99c');
    case 'Hexagon':
      return path('M21 90L61 21H139L179 90L139 159H61Z', '#9580d8');
    default:
      return picture(word);
  }
}
function counters(n) {
  if (n > 30) {
    return artText(100, 45, 54, n) + Array.from({length: n}, (_, i) =>
      oval(16 + (i % 10) * 18 + (i % 10 >= 5 ? 6 : 0), 62 + Math.floor(i / 10) * 20, 7.3, 7.3,
        ['#6482d8','#da6273','#36a57c'][Math.floor(i / 10) % 3])).join('');
  }
  if (n > 20) {
    let art = artText(100, 50, 62, n);
    for (let i = 0; i < 30; i++) {
      const x = 52 + (i % 5) * 24,
        y = 66 + Math.floor(i / 5) * 18 + Math.floor(i / 10) * 5;
      art += box(x - 11, y - 8, 22, 16, 3, '#ffffffcd');
      if (i < n) art += oval(x, y, 7, 7, ['#6482d8', '#da6273', '#36a57c'][Math.floor(i / 10)]);
    }
    return art;
  }
  let s = artText(100, 63, 76, n);
  for (let i = 0; i < 20; i++) {
    const x = 44 + (i % 5) * 28,
      y = 83 + Math.floor(i / 5) * 24 + (i >= 10 ? 5 : 0);
    s += box(x - 13, y - 11, 26, 22, 4, '#ffffffcd');
    if (i < n) s += oval(x, y, 9, 9, i < 10 ? '#6482d8' : '#da6273');
  }
  return s;
}
function sumArt([a, b], revealed) {
  // The two groups join when the child checks the answer.
  const layout = [
    [0, 0],
    [-1, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
  ];
  function pile(count, x, color) {
    if (!count) return revealed ? '' : box(x-42,30,84,120,18,'#ffffff99') + artText(x,105,43,'0');
    if (count > 5 || (revealed && Math.max(a,b)>5)) {
      return (revealed ? '' : box(x-42,30,84,120,18,'#ffffff99')) +
        Array.from({length:count}, (_,i) => {
          const cx = revealed ? 100 + (i-(count-1)/2)*19 : x + (i%2-.5)*34;
          const cy = revealed ? (x<100 ? 64 : 116) : 90 + (Math.floor(i/2)-(Math.ceil(count/2)-1)/2)*23;
          return oval(cx,cy,9,9,color);
        }).join('');
    }
    return (
      (revealed ? '' : box(x - 42, 30, 84, 120, 18, '#ffffff99')) +
      Array.from({ length: count }, (_, i) => {
        let [dx, dy] = layout[i + (count % 2 ? 0 : 1)];
        const cx = revealed ? 34 + i * 33 : x + dx * 22;
        const cy = revealed ? (x < 100 ? 65 : 115) : 90 + dy * 30;
        return oval(cx, cy, 14, 14, color) + oval(cx - 4, cy - 5, 4, 3, '#ffffff99');
      }).join('')
    );
  }
  return pile(a, 43, '#5d85d5') + pile(b, 157, '#ed7974') + (revealed ? '' : artText(100, 99, 29, '+'));
}
function letterArt(i) {
  const upper = String.fromCharCode(65 + (i % 26));
  const gap = 'MW'.includes(upper) ? 43 : 36;
  return (
    artText(100 - gap, 64, 71, upper) +
    artText(100 + gap, 64, 69, upper.toLowerCase(), '#ad5379') +
    group(100, 135, 0.54, wordArt(moreCards.letters[i]))
  );
}
function rhymeArt([a, b]) {
  return group(50, 90, 0.52, wordArt(a), -4) + group(150, 90, 0.52, wordArt(b), 4);
}
function phraseArt(label) {
  const words = label.split(' ').map((word) => word[0].toUpperCase() + word.slice(1));
  const noun = words.pop();
  const art = shapesList.includes(noun) ? shape(noun, paints[words.at(-1)]) : wordArt(noun);
  const size = words.includes('Small') ? 0.53 : words.includes('Big') ? 1.06 : 0.87;
  const number = words.includes('One')
    ? oval(28, 31, 21, 21, ivory) + artText(28, 41, 28, '1')
    : '';
  return group(100, 94, size, art) + number;
}
function extraCard(id, i, revealed = false, level = 0) {
  const value = moreCards[id][i];
  const keyName = Array.isArray(value) ? value.join(' / ') : value;
  const code = additions[id]?.[keyName];
  if (typeof code === 'string') {
    const pair = id === 'rhymes' || id === 'opposites';
    return {
      label: pair ? value.join(' · ') : value,
      art: extraScene(code),
      key: keyName,
      spoken: pair ? value.join(id === 'rhymes' ? ' rhymes with ' : ' and ') : value,
    };
  }
  if (id === 'geometry' && code !== undefined) return {label:value,art:moreShapes(code)};
  if (id === 'positions' && code) return {label:value,art:positionScene(code)};
  switch (id) {
    case 'daily':
      return { label: value[level], key: 'daily/' + value[level], art: value[4] ? extraScene(value[4]) : routineArt(value[0]) };
    case 'twowords':
    case 'threewords':
      return { art: phraseArt(value), label: value };
    case 'food':
    case 'weather':
    case 'nature':
    case 'clothes':
    case 'home':
    case 'music':
    case 'body':
      return { art: wordArt(value), label: value };
    case 'feelings':
      return { art: feelingArt(value), label: value };
    case 'geometry':
      return { art: geometryArt(value), label: value };
    case 'positions':
      return { art: placeArt(value), label: value };
    case 'teens':
      return { art: counters(i + 11), label: value };
    case 'letters': {
      const letter = String.fromCharCode(65 + (i % 26));
      return {
        art: letterArt(i),
        label: value,
        key: i < 26 ? letter : letter + ' / ' + value,
        spoken: letter + (letter === 'X' ? ' is in ' : ' is for ') + value.toLowerCase(),
      };
    }
    case 'opposites':
    case 'rhymes':
      return {
        art: id === 'rhymes' ? rhymeArt(value) : oppositeArt(value),
        label: value.join(' · '),
        key: value.join(' / '),
        spoken: value.join(id === 'rhymes' ? ' rhymes with ' : ' and '),
      };
    case 'subtract':
    case 'adding': {
      const [a, b] = value;
      const minus = id === 'subtract';
      const sum = a + (minus ? ' − ' : ' + ') + b;
      const total = minus ? a - b : a + b;
      return {
        art: minus ? subtractArt(value, revealed) : sumArt(value, revealed),
        label: sum + ' = ' + (revealed ? total : '?'),
        key: revealed ? sum + ' = ' + total : sum,
      };
    }
  }
}
