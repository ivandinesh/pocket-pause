// Picture-book vocabulary. The same drawings also appear in letter and rhyme pairs.
const dotsAt = (points, r, color) => points.map(([x, y]) => oval(x, y, r, r, color)).join('');
const petals = (n, art, x = 100, y = 90) =>
  Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n} ${x} ${y})">${art}</g>`).join(
    '',
  );
const littleFace = (y = 92) =>
  mirror(oval(77, y, 5, 7, cocoa) + oval(76, y - 2, 1.8, 2, ivory) + oval(65, y + 13, 9, 5, blush)) +
  stroke(`M91 ${y + 9}q9 11 18 0`, cocoa, 3.8);
const plum = '#9366bc',
  lagoon = '#46b6ac',
  peach = '#ffb179',
  mist = '#b8e3f8',
  wood = '#ae6949';
function worldArt(word) {
  switch (word) {
    case 'Mouse':
      return (
        mirror(oval(48, 55, 37, 37, '#939fc2') + oval(48, 55, 25, 25, blush)) +
        oval(100, 101, 63, 59, '#a9b5d7') +
        littleFace() +
        oval(100, 119, 30, 20, ivory) +
        oval(100, 110, 10, 7, '#e97487') +
        mirror(stroke('M59 113l-36-7m36 17-34 7', cocoa, 3))
      );
    case 'Cow':
      return (
        mirror(path('M73 56Q38 49 53 15Q61 38 86 37', sunny) + oval(40, 70, 30, 17, cocoa)) +
        oval(100, 95, 66, 66, ivory) +
        path('M42 64Q63 20 103 30Q95 104 42 88', cocoa) +
        mirror(oval(71, 90, 12, 15, ivory) + oval(71, 90, 7, 10, cocoa)) +
        oval(100, 132, 49, 31, blush) +
        mirror(oval(82, 126, 6, 8, '#ba667a')) +
        stroke('M92 144q8 6 16 0', cocoa, 3)
      );
    case 'Sheep':
      return (
        petals(13, oval(100, 37, 26, 24, ivory)) +
        mirror(oval(42, 91, 28, 16, wood)) +
        oval(100, 99, 53, 55, '#e9b38c') +
        dotsAt(
          [
            [72, 58],
            [101, 48],
            [128, 57],
          ],
          21,
          ivory,
        ) +
        littleFace(99) +
        oval(100, 104, 8, 5, cocoa)
      );
    case 'Penguin':
      return (
        mirror(oval(76, 151, 27, 11, sunny) + path('M53 63Q18 89 19 136Q45 125 60 94', navy)) +
        oval(100, 89, 61, 72, navy) +
        mirror(oval(79, 79, 31, 35, ivory)) +
        oval(100, 112, 48, 41, ivory) +
        mirror(oval(77, 74, 7, 9, cocoa) + oval(75, 71, 2, 3, ivory) + oval(65, 91, 9, 5, blush)) +
        path('M84 87Q100 76 116 87L100 99Z', sunny)
      );
    case 'Octopus':
      return (
        Array.from({ length: 8 }, (_, i) =>
          stroke(
            `M${51 + i * 14} 95q${(i - 3.5) * 5} 43 ${(i - 3.5) * 10} ${35 + Math.sin((i * Math.PI) / 7) * 20}`,
            i % 2 ? '#d56893' : '#f18bb1',
            16,
          ),
        ).join('') +
        oval(100, 76, 63, 57, '#f18bb1') +
        littleFace(80) +
        oval(70, 43, 12, 6, '#ffffff82')
      );
    case 'Duck':
      return (
        path('M17 86Q43 101 105 85Q160 74 152 119Q138 169 66 152Q14 146 17 86', sunny) +
        oval(118, 64, 43, 42, '#ffdb68') +
        path('M147 68Q190 61 182 78Q164 93 143 81', '#eb8444') +
        oval(130, 58, 6, 8, cocoa) +
        oval(128, 55, 2, 2, ivory) +
        path('M39 106Q106 72 102 128Q61 145 39 106', '#ffdf77')
      );
    case 'Taxi':
      return (
        vehicle('Car').replaceAll('#f27669', '#ffbd36').replaceAll('#cf5358', '#e59628') +
        box(79, 35, 42, 18, 6, sunny) +
        stroke('M42 104h112', cocoa, 9) +
        [55, 79, 103, 127].map((x) => box(x, 99, 10, 10, 1, ivory)).join('')
      );
    case 'Ambulance':
      return (
        extrasArt('Van').replaceAll('#75bbae', '#fffaf2').replaceAll('#388e8b', fruitRed) +
        box(19, 48, 96, 63, 7, ivory) +
        box(58, 25, 29, 15, 5, ocean) +
        stroke('M18 113H177', fruitRed, 6) +
        stroke('M48 80h37M67 61v38', lagoon, 13)
      );
    case 'Scooter':
      return (
        mirror(oval(44, 139, 22, 22, navy) + oval(44, 139, 11, 11, mist)) +
        stroke('M44 138H125L150 116M156 138L132 36H104', lagoon, 10) +
        stroke('M104 36h26', navy, 14) +
        box(31, 119, 90, 13, 6, fruitRed) +
        oval(154, 88, 11, 11, sunny)
      );
    case 'Canoe':
      return (
        path('M12 85Q109 118 188 85L162 131Q102 146 38 131Z', fruitRed) +
        stroke('M13 85Q109 118 187 85', wood, 7) +
        stroke('M17 150q17-10 34 0t34 0t34 0t34 0t31 0', ocean, 6) +
        stroke('M138 36L64 126', wood, 7) +
        path('M85 106L65 91L33 123Q33 135 57 143Z', sunny) +
        stroke('M129 29l18 15', wood, 8)
      );
    case 'Submarine':
      return (
        box(85, 36, 13, 39, 6, navy) +
        box(85, 33, 30, 14, 6, navy) +
        box(66, 57, 51, 26, 9, peach) +
        path('M50 104L10 78V137L50 120', lagoon) +
        box(27, 71, 158, 78, 39, sunny) +
        [67, 110, 152]
          .map((x) => oval(x, 108, 17, 17, navy) + oval(x, 108, 12, 12, mist) + oval(x - 3, 104, 4, 4, ivory))
          .join('') +
        dotsAt(
          [
            [150, 43],
            [172, 21],
          ],
          8,
          '#74c5e1',
        )
      );
    case 'Cheese':
      return (
        path('M20 88L132 30Q178 41 181 82V147H20Z', '#f1a130') +
        path('M20 88L132 30Q178 41 181 82Z', '#ffde75') +
        dotsAt(
          [
            [61, 110],
            [133, 126],
            [156, 101],
          ],
          10,
          '#da8328',
        ) +
        oval(118, 63, 14, 7, sunny) +
        oval(95, 124, 12, 12, '#dc832c')
      );
    case 'Pizza':
      return (
        path('M22 52Q100 0 178 52L100 163Z', '#ffa75d') +
        path('M30 61Q100 21 170 61L100 153Z', '#ffde77') +
        dotsAt(
          [
            [70, 69],
            [124, 65],
            [96, 108],
          ],
          14,
          fruitRed,
        ) +
        stroke('M22 52Q100 0 178 52', '#db8648', 17) +
        stroke('M90 53l8 6m19 34 6-7M68 92l9 5', leafGreen, 6)
      );
    case 'Lemon':
      return group(
        100,
        90,
        1,
        path(
          'M20 80Q36 80 46 61Q96 2 157 67Q165 78 180 78Q192 90 177 100Q165 99 154 116Q100 178 45 115Q32 101 20 100Q7 89 20 80',
          '#ffcf42',
        ) +
          leaf +
          stroke('M54 83Q70 58 94 58', '#fff0a4', 9),
        -20,
      );
    case 'Cherry':
      return (
        stroke('M60 111Q103 66 103 26Q107 71 140 106', leafGreen, 6) +
        leaf +
        mirror(oval(62, 115, 37, 36, '#de4961') + oval(50, 103, 7, 10, '#ffacb0'))
      );
    case 'Mushroom':
      return (
        box(69, 72, 62, 88, 25, '#f9deb5') +
        path('M20 92Q28 21 100 21Q172 21 180 92Q180 116 20 100Z', fruitRed) +
        dotsAt(
          [
            [51, 73],
            [99, 48],
            [149, 77],
          ],
          13,
          ivory,
        ) +
        littleFace(124)
      );
    case 'Peas':
      return group(
        100,
        90,
        1,
        path('M7 64Q108 84 190 45Q184 135 105 133Q32 133 7 64', leafGreen) +
          [47, 85, 123, 161]
            .map(
              (x, i) =>
                oval(x, [86, 93, 89, 75][i], 19, 19, '#abd960') +
                oval(x - 4, [80, 87, 83, 69][i], 4, 4, ivory),
            )
            .join(''),
        -19,
      );
    case 'Ice':
      return (
        box(39, 30, 122, 122, 23, '#7dcbe5') +
        box(45, 34, 107, 104, 20, '#b3edfa') +
        stroke('M61 79V54H94M133 103l-13 13', ivory, 8) +
        glint(154, 31, 1.7)
      );
    case 'Yarn':
      return (
        stroke('M88 128Q143 176 160 150Q183 122 190 154', plum, 7) +
        oval(90, 88, 66, 66, plum) +
        stroke(
          'M31 70Q70 63 107 149M43 52Q90 50 129 135M63 34Q118 37 143 119M92 25Q130 30 151 85M37 118L63 94M50 134L78 111M70 145L89 126',
          '#ca9de5',
          10,
        )
      );
    case 'Bat':
      return (
        mirror(path('M97 91Q52 19 7 48Q24 65 17 96Q49 87 49 119Q76 105 89 142', navy)) +
        path('M66 79L65 35L93 59H107L135 35L134 79Z', navy) +
        oval(100, 99, 40, 44, '#998ad1') +
        littleFace(88) +
        mirror(path('M88 103l6 13 3-10', ivory))
      );
    case 'Cake':
      return (
        box(36, 80, 128, 73, 9, '#db8a56') +
        box(36, 110, 128, 12, 2, ivory) +
        box(28, 66, 144, 31, 14, blush) +
        dotsAt(
          [
            [46, 91],
            [83, 91],
            [120, 91],
            [155, 91],
          ],
          12,
          blush,
        ) +
        stroke('M100 64V41', lagoon, 11) +
        path('M100 9Q75 38 100 38Q124 38 100 9', sunny) +
        stroke('M21 155H179', ocean, 9)
      );
    case 'Snake':
      return (
        stroke('M17 133Q143 184 107 111T149 43', leafGreen, 28) +
        stroke('M33 140l5-12m27 17 1-13m30-5-12-5m27-27-13 3', '#b7df71', 8) +
        oval(145, 59, 39, 31, '#83c858') +
        littleFace(53) +
        stroke('M154 69l14 14m-1 0 14-1m-14 1 4 11', fruitRed, 4)
      );
  }
  return outdoorsArt(word) || dailyArt(word) || musicArt(word) || bodyArt(word);
}
function outdoorsArt(word) {
  const cloud = (color = ivory) =>
    path('M49 113C8 113 8 56 48 58C59 6 133 8 141 56C194 45 196 113 155 113Z', color, '#84add2', 3);
  switch (word) {
    case 'Sunny':
      return extrasArt('Sun');
    case 'Cloudy':
      return group(132, 75, 0.76, cloud(mist)) + group(83, 122, 0.87, cloud());
    case 'Rainy':
      return extrasArt('Rain');
    case 'Windy':
      return (
        stroke(
          'M22 65H125a22 22 0 1 0-22-22M9 90H163a18 18 0 1 0-18-18M37 115H118a22 22 0 1 1-22 22',
          ocean,
          10,
        ) +
        group(110, 170, 0.56, leaf, 55) +
        group(14, 86, 0.48, leaf, 25)
      );
    case 'Snowy':
      return (
        cloud() +
        [50, 100, 150]
          .map((x, i) => group(x, i === 1 ? 150 : 136, 0.8, petals(3, stroke('M100 70v40', ocean, 5))))
          .join('')
      );
    case 'Stormy':
      return (
        cloud('#a1afcc') +
        path('M94 78L68 132H98L83 173L142 108H111L127 78', sunny, '#e88d3c', 3) +
        stroke('M48 124l-10 18M160 124l-10 18', ocean, 7)
      );
    case 'Foggy':
      return (
        group(100, 77, 0.93, cloud('#abc1d7')) +
        stroke('M30 103H166M55 125H186M16 147H142', '#86aac2', 11) +
        stroke('M92 103h20M58 147h22', ivory, 11)
      );
    case 'Rainbow':
      return (
        [fruitRed, peach, sunny, lagoon, ocean, plum]
          .map((color, i) =>
            stroke(`M${18 + 10 * i} 128a${82 - 10 * i} ${82 - 10 * i} 0 0 1 ${164 - 20 * i} 0`, color, 11),
          )
          .join('') + mirror(group(46, 140, 0.47, cloud()))
      );
    case 'Leaf':
      return (
        path('M39 142Q10 30 166 17Q178 182 39 142', leafGreen) +
        path('M39 142L166 17Q178 182 39 142', '#88c966') +
        stroke('M22 159L137 47M60 121V84M89 92V60M60 121H101M92 89H128', '#27785b', 5)
      );
    case 'Flower':
      return (
        stroke('M100 70V161', leafGreen, 9) +
        mirror(path('M100 149Q49 147 47 108Q91 104 100 149', leafGreen)) +
        petals(8, oval(100, 32, 18, 26, '#ed85a4'), 100, 69) +
        oval(100, 69, 32, 32, sunny) +
        group(100, 66, 0.62, littleFace())
      );
    case 'Mountain':
      return (
        oval(43, 54, 23, 23, sunny) +
        path('M6 147L68 55L120 147Z', '#92b7cc') +
        path('M42 148L121 17L195 148Z', '#5688a7') +
        path('M86 75L121 17L154 76L132 65L117 86L105 66Z', ivory) +
        stroke('M12 149H188', leafGreen, 9)
      );
    case 'River':
      return (
        path('M7 68Q78 5 192 76V150H7Z', '#9ed37a') +
        path('M6 104Q145 22 194 48V151H6Z', '#6eb981') +
        path('M96 60C-57 114 218 96 30 154H153C226 91 5 100 118 60Z', '#68b9e3') +
        stroke('M59 83l14 3M103 134l16-6', mist, 5) +
        group(163, 49, 0.46, extrasArt('Tree'))
      );
    case 'Snail':
      return (
        stroke('M38 138H146Q163 138 161 82', '#d99752', 32) +
        oval(79, 92, 55, 55, '#ee9677') +
        stroke('M81 93q0-18 17-11C125 96 92 133 65 116C26 91 67 43 103 63', '#b35457', 8) +
        stroke('M153 89L142 52M168 89L179 52', wood, 5) +
        dotsAt(
          [
            [142, 52],
            [179, 52],
          ],
          8,
          cocoa,
        ) +
        oval(161, 96, 26, 27, sunny) +
        group(161, 94, 0.48, littleFace())
      );
    case 'Butterfly':
      return (
        mirror(
          path('M99 83C34 -40 -31 62 54 100C4 139 78 193 100 108Z', '#b186d0') +
            oval(53, 63, 20, 20, '#ffc1cd') +
            oval(64, 124, 14, 15, sunny) +
            stroke('M100 64Q99 26 79 25', cocoa, 4) +
            oval(79, 25, 6, 6, cocoa),
        ) +
        oval(100, 102, 13, 48, navy) +
        oval(100, 66, 21, 21, navy) +
        mirror(oval(92, 64, 3, 4, ivory))
      );
  }
}
function dailyArt(word) {
  const sock =
    path('M85 22H146V126Q146 153 115 153H63C21 153 21 112 56 103L85 98Z', '#ec8db3') +
    box(79, 18, 73, 28, 8, plum) +
    stroke('M86 64H145M86 78H145', ivory, 7) +
    path('M56 103Q76 123 67 153Q5 145 56 103M146 109Q114 111 111 153Q146 155 146 126', plum);
  switch (word) {
    case 'Sock':
      return sock;
    case 'Socks':
      return group(60, 90, 0.72, sock, 9) + group(140, 90, 0.72, sock, 9);
    case 'Shirt':
      return (
        path('M65 26L28 42L7 78L45 96L55 77V155H145V77L155 96L193 78L172 42L135 26Z', lagoon) +
        path('M65 26Q100 88 135 26Z', '#d4fff0') +
        group(102, 95, 0.32, shape('Star', sunny)) +
        stroke('M61 145H139', '#319889', 4)
      );
    case 'Pants':
      return (
        path('M48 21H152L170 159H111L100 76L89 159H30Z', ocean) +
        box(45, 18, 110, 24, 5, navy) +
        mirror(stroke('M53 62Q71 64 74 42M32 148H89', mist, 6)) +
        oval(100, 30, 6, 6, sunny)
      );
    case 'Jacket':
    case 'Coat': {
      const coat = word === 'Coat';
      return (
        path(
          'M63 36L31 49L9 120L40 131L56 86L45 151H155L144 86L160 131L191 120L169 49L137 36Z',
          coat ? wood : ocean,
        ) +
        path('M59 37Q100-7 141 37L126 68L100 45L74 68Z', coat ? peach : navy) +
        stroke('M100 48V150', ivory, 5) +
        mirror(stroke('M67 101L80 114', ivory, 5)) +
        (coat
          ? dotsAt(
              [
                [110, 80],
                [110, 105],
                [110, 130],
              ],
              6,
              sunny,
            )
          : box(95, 54, 10, 19, 3, sunny))
      );
    }
    case 'Shoe':
      return (
        path('M22 57Q31 54 54 74Q68 87 85 51Q111 49 125 86L175 105Q192 115 183 135H18Z', fruitRed) +
        box(12, 126, 177, 20, 8, ivory) +
        stroke('M20 144H180', navy, 5) +
        stroke('M79 78l21-11M92 92l20-12M108 103l18-11', ivory, 6) +
        oval(45, 103, 10, 10, sunny)
      );
    case 'Scarf':
      return (
        stroke('M56 137v24m12-24v24m12-24v24m42-32 10 20m0-26 10 20m1-24 10 17', plum, 6) +
        box(43, 42, 49, 102, 7, '#e891b3') +
        group(120, 94, 1, box(78, 39, 45, 103, 5, '#c66494'), -26) +
        box(24, 30, 152, 55, 21, plum) +
        stroke('M48 58H149M49 126H86', '#e5b7f1', 9)
      );
    case 'Mitten':
      return (
        path('M62 133L25 80Q16 42 48 57L63 74V40C64 0 147 2 147 55V97L134 136Z', fruitRed) +
        box(54, 128, 88, 31, 9, ivory) +
        group(105, 79, 0.34, petals(3, stroke('M100 18V162', ivory, 13)))
      );
    case 'Zipper':
      return (
        path('M36 21L100 89L164 21L171 50L120 102V165H80V102L29 50Z', ocean) +
        stroke('M36 27L100 95L164 27M100 95V159', navy, 7) +
        [102, 114, 126, 138, 150].map((y) => box(89, y, 22, 6, 2, ivory)).join('') +
        box(81, 69, 38, 33, 8, sunny) +
        box(90, 83, 20, 47, 5, '#e3a23d') +
        box(95, 97, 10, 24, 4, ivory)
      );
    case 'House':
      return (
        box(38, 71, 124, 84, 5, '#ffcb78') +
        box(134, 35, 18, 36, 3, wood) +
        path('M12 83L100 13L188 83H164L100 35L36 83Z', fruitRed) +
        path('M36 83L100 35L164 83', peach) +
        box(81, 98, 38, 57, 9, wood) +
        oval(111, 127, 4, 4, sunny) +
        mirror(box(48, 99, 23, 28, 3, mist) + stroke('M59 99v28', ivory, 3)) +
        stroke('M20 156H180', leafGreen, 7)
      );
    case 'Bed':
      return (
        box(24, 78, 149, 43, 9, ivory) +
        box(27, 61, 58, 27, 11, '#edd7cc') +
        box(78, 72, 93, 43, 8, ocean) +
        box(13, 44, 16, 104, 6, wood) +
        box(171, 85, 16, 63, 6, wood) +
        box(17, 114, 161, 15, 4, '#d58e64') +
        group(124, 94, 0.22, shape('Star', sunny))
      );
    case 'Chair':
      return (
        mirror(stroke('M60 102L51 160', wood, 13)) +
        box(43, 18, 114, 75, 15, '#edac68') +
        mirror(stroke('M66 79V108', wood, 10)) +
        box(35, 91, 130, 27, 9, fruitRed) +
        stroke('M74 42v25m26-25v25m26-25v25', wood, 8)
      );
    case 'Table':
      return (
        mirror(stroke('M42 82V147M65 72V124', wood, 14)) +
        box(14, 55, 172, 35, 7, wood) +
        path('M14 71L41 40H159L186 71Z', '#eeab6f')
      );
    case 'Clock':
      return (
        oval(100, 90, 75, 75, lagoon) +
        oval(100, 90, 62, 62, ivory) +
        petals(12, stroke('M100 37v6', navy, 4)) +
        stroke('M100 46V90H132', navy, 8) +
        oval(100, 90, 7, 7, fruitRed)
      );
    case 'Lamp':
      return (
        stroke('M100 84V147', wood, 13) +
        box(56, 142, 88, 16, 7, wood) +
        stroke('M143 92V121', navy, 3) +
        oval(143, 123, 6, 6, navy) +
        path('M61 24H139L170 99H30Z', sunny) +
        stroke('M42 88H158', peach, 9)
      );
    case 'Window':
      return (
        box(29, 19, 142, 143, 6, wood) +
        box(40, 29, 120, 120, 3, mist) +
        stroke('M100 24V156M37 88H161', ivory, 10) +
        mirror(stroke('M53 62l18-18m-8 29 17-17', ivory, 5)) +
        box(18, 149, 164, 14, 6, '#d39861')
      );
    case 'Key':
      return group(
        100,
        90,
        1,
        stroke('M73 87H176M141 89v24M165 89v17', '#dd9740', 16) +
          oval(58, 87, 40, 40, sunny) +
          oval(58, 87, 21, 21, ivory) +
          stroke('M87 81H171', sunny, 9),
        -40,
      );
    case 'Quilt':
      return (
        box(30, 18, 140, 144, 12, '#ba809f') +
        Array.from({ length: 16 }, (_, i) =>
          box(
            36 + (i % 4) * 32,
            26 + Math.floor(i / 4) * 32,
            31,
            31,
            4,
            [ivory, lagoon, peach, plum, sunny][(i + Math.floor(i / 4) * 2) % 5],
          ),
        ).join('') +
        group(100, 90, 0.36, shape('Heart', '#f47786'))
      );
  }
}
function musicArt(word) {
  switch (word) {
    case 'Drum':
      return (
        box(30, 67, 140, 85, 11, fruitRed) +
        stroke('M38 85l20 48 21-48 21 48 21-48 21 48 20-48', ivory, 6) +
        mirror(stroke('M48 18l70 44', wood, 7) + oval(118, 62, 9, 9, peach)) +
        box(25, 65, 150, 17, 7, navy) +
        box(25, 136, 150, 17, 7, navy)
      );
    case 'Piano':
      return (
        box(11, 38, 178, 104, 11, navy) +
        Array.from({ length: 7 }, (_, i) => box(18 + 24 * i, 61, 21, 74, 3, ivory)).join('') +
        [0, 1, 3, 4, 5].map((i) => box(32 + i * 24, 61, 16, 45, 2, cocoa)).join('') +
        stroke('M21 57H179', fruitRed, 4)
      );
    case 'Guitar':
    case 'Ukulele': {
      const small = word === 'Ukulele';
      return group(
        100,
        90,
        small ? 0.91 : 1,
        oval(100, 133, 44, 41, small ? lagoon : peach) +
          oval(100, 103, 34, 32, small ? lagoon : peach) +
          box(91, 16, 18, 89, 6, wood) +
          box(86, 6, 28, 30, 4, small ? lagoon : wood) +
          mirror(
            dotsAt(
              small
                ? [
                    [83, 12],
                    [83, 28],
                  ]
                : [
                    [83, 12],
                    [83, 21],
                    [83, 30],
                  ],
              4,
              navy,
            ),
          ) +
          oval(100, 113, 18, 18, ivory) +
          oval(100, 113, 15, 15, cocoa) +
          box(76, 142, 48, 8, 2, wood) +
          Array.from({ length: small ? 4 : 6 }, (_, i) =>
            stroke(`M${(small ? 94 : 92.5) + i * (small ? 4 : 3)} 31V144`, ivory, 1.4),
          ).join(''),
        38,
      );
    }
    case 'Violin':
      return (
        group(
          90,
          91,
          1,
          path(
            'M73 109C32 52 166 48 127 109Q111 114 136 128C164 182 38 187 64 128Q90 114 73 109',
            '#dc8442',
          ) +
            box(93, 20, 14, 92, 4, cocoa) +
            oval(100, 14, 11, 10, wood) +
            mirror(stroke('M80 107q8 6 0 16t0 11', wood, 4) + stroke('M84 26h11M84 36h11', cocoa, 5)) +
            path('M84 137H116L106 170H94Z', cocoa) +
            stroke('M97 42v108m6-108v108', ivory, 2),
          18,
        ) + stroke('M162 26L141 164', wood, 5)
      );
    case 'Trumpet':
      return (
        stroke('M22 84H128M120 85v40H47a11 11 0 0 1 0-22H126', sunny, 12) +
        path('M117 76Q150 74 174 38V130Q146 95 117 94', sunny) +
        oval(172, 84, 12, 49, '#df8b3c') +
        stroke('M18 72v24M62 59v48m20-48v48m20-48v48', '#df8b3c', 8) +
        stroke('M55 56h14m6 0h14m6 0h14', navy, 6)
      );
    case 'Bell':
      return group(
        100,
        91,
        1,
        oval(100, 30, 15, 18, wood) +
          oval(100, 139, 20, 20, wood) +
          path('M28 137C64 92 29 35 100 35S136 92 172 137Z', sunny) +
          box(24, 128, 152, 16, 7, '#eb8e46') +
          stroke('M70 87q1-27 21-32', ivory, 9),
        -14,
      );
    case 'Maracas':
      return mirror(
        group(
          63,
          91,
          1,
          box(91, 91, 18, 74, 6, wood) +
            oval(100, 65, 35, 49, lagoon) +
            box(66, 53, 68, 31, 5, sunny) +
            stroke('M69 62l11 12 13-12 13 12 13-12 12 12', fruitRed, 6),
          -20,
        ),
      );
  }
}
function bodyArt(word) {
  const skin = '#ebaa7b',
    shadow = '#bf6f50',
    lip = '#df636e';
  switch (word) {
    case 'Eye':
      return (
        path('M17 90Q100-9 183 90Q100 189 17 90Z', ivory, cocoa, 5) +
        oval(100, 90, 41, 41, lagoon) +
        oval(100, 90, 23, 23, cocoa) +
        oval(89, 78, 9, 9, ivory) +
        stroke('M100 40V24M70 46L60 30M130 46L140 30', cocoa, 5)
      );
    case 'Ear':
      return (
        path('M58 91C34-6 164-12 154 71C151 98 125 104 122 138C111 184 55 155 79 120Z', skin, shadow, 4) +
        stroke('M76 78C63 34 134 14 134 65Q133 81 107 99M86 68Q113 86 99 118', shadow, 9)
      );
    case 'Nose':
      return (
        path(
          'M83 31Q100 17 117 31L129 92C184 111 143 154 118 132Q100 151 82 132C57 154 16 111 71 92Z',
          skin,
        ) +
        mirror(oval(74, 126, 11, 6, shadow)) +
        stroke('M91 46L82 94', '#ffd8ad', 8) +
        oval(100, 107, 25, 15, '#ed9972')
      );
    case 'Mouth':
      return (
        path('M20 88Q72 36 100 62Q132 36 180 88Q109 193 20 88', lip) +
        path('M32 89Q100 70 169 89Q100 145 32 89', cocoa) +
        path('M46 86Q100 75 154 86L138 96H62Z', ivory)
      );
    case 'Teeth':
    case 'Tongue':
      return (
        box(23, 39, 154, 109, 48, lip) +
        box(33, 49, 134, 88, 36, cocoa) +
        [0, 1, 2, 3, 4].map((i) => box(43 + i * 23, 49, 22, 32, 7, ivory)).join('') +
        (word === 'Teeth'
          ? [0, 1, 2, 3, 4].map((i) => box(43 + i * 23, 105, 22, 31, 7, ivory)).join('')
          : box(63, 97, 74, 71, 29, '#fd8ba2') + stroke('M100 98V127', lip, 4))
      );
    case 'Hand':
      return (
        box(64, 67, 99, 94, 42, skin) +
        [31, 12, 22, 46].map((y, i) => box(64 + i * 26, y, 21, 88 - y, 11, skin)).join('') +
        path('M83 148L32 91Q21 60 49 73L89 109Z', skin) +
        stroke('M69 97q32 10 34 39', shadow, 5)
      );
    case 'Foot':
      return (
        path('M51 79C39 123 67 96 65 139C64 183 127 178 122 138C120 109 173 86 139 63Q62 38 51 79', skin) +
        [18, 14, 12, 10, 8]
          .map((r, i) => oval([56, 93, 123, 147, 165][i], [33, 25, 32, 44, 63][i], r, r + 2, skin))
          .join('')
      );
  }
}
function oppositeArt([first]) {
  const pair = (a, b) => group(50, 90, 0.5, a) + group(150, 90, 0.5, b);
  switch (first) {
    case 'Big':
      return group(56, 90, 0.65, animal('Bear')) + group(157, 111, 0.34, animal('Bear'));
    case 'Tall':
      return group(52, 87, 0.68, extrasArt('Tree')) + group(149, 116, 0.32, extrasArt('Tree'));
    case 'Hot':
      return pair(
        box(38, 88, 116, 75, 18, fruitRed) +
          stroke('M151 99h18q26 35-18 46', fruitRed, 12) +
          [65, 100, 135].map((x) => stroke(`M${x} 70q12-12 0-24t0-24`, wood, 7)).join(''),
        worldArt('Ice'),
      );
    case 'Day':
      return pair(extrasArt('Sun'), oval(100, 90, 87, 87, navy) + group(100, 90, 0.86, extrasArt('Moon')));
    case 'Open':
      return [52, 150]
        .map((x, i) =>
          group(
            x,
            90,
            0.52,
            box(37, 13, 126, 158, 5, wood) +
              box(48, 24, 104, 139, 2, navy) +
              path(i ? 'M48 24H152V163H48Z' : 'M48 25L108 8V173L48 163Z', peach) +
              oval(i ? 136 : 93, 94, 7, 7, cocoa),
          ),
        )
        .join('');
    case 'Full':
      return [51, 149]
        .map((x, i) =>
          group(
            x,
            90,
            0.57,
            box(39, 20, 122, 142, 13, '#fff9') +
              (i ? '' : box(46, 37, 108, 119, 8, '#6ac9ee')) +
              stroke('M39 20V152Q39 162 49 162H151Q161 162 161 152V20', ocean, 7),
          ),
        )
        .join('');
    case 'Up':
      return [50, 150]
        .map((x, i) =>
          group(x, 90, 0.59, path('M100 10L169 83H127V168H73V83H31Z', i ? fruitRed : lagoon), i * 180),
        )
        .join('');
    case 'Fast':
      return pair(animal('Rabbit') + stroke('M12 86H40M5 112H48M13 136H56', ocean, 7), worldArt('Snail'));
    case 'Long':
      return [51, 149]
        .map((x, i) =>
          group(
            x,
            91,
            0.59,
            box(80, i ? 92 : 33, 40, i ? 75 : 134, 5, lagoon) +
              path(i ? 'M80 92L100 53L120 92' : 'M80 33L100 0L120 33', peach) +
              box(80, 144, 40, 23, 4, blush),
            27,
          ),
        )
        .join('');
    case 'Happy':
      return pair(feelingArt('Happy'), feelingArt('Sad'));
  }
}
function subtractArt([a, b], revealed) {
  if (revealed && a === b) return artText(100,120,90,0);
  // Leave the removed counters in place until the answer is revealed.
  return Array.from({ length: revealed ? a - b : a }, (_, i) => {
    const x = 34 + (i % 5) * 33,
      y = a > 5 ? 67 + Math.floor(i / 5) * 46 : 90;
    const removed = i >= a - b;
    return (
      oval(x, y, 14, 14, removed ? '#ffffffb5' : ocean) +
      (removed
        ? stroke(`M${x - 10} ${y - 10}l20 20m0-20-20 20`, fruitRed, 5)
        : oval(x - 4, y - 5, 4, 3, '#ffffff99'))
    );
  }).join('');
}

// Keep the picture fixed as the child hears a word and two longer versions.
function routineArt(word) {
  const pair = (art) => group(57, 91, 0.62, art, -8) + group(142, 91, 0.62, art, 8);
  const bubble = (x, y, r) =>
    oval(x, y, r, r, '#66b6ed') + oval(x, y, r - 3, r - 3, '#b8ecfc') +
    oval(x - r * 0.38, y - r * 0.43, r * 0.28, r * 0.19, ivory);
  const drop = path('M100 14C86 42 46 77 46 110a54 54 0 0 0 108 0c0-33-40-68-54-96', '#409bde') +
    stroke('M68 109q0-12 11-27', '#a8e7ff', 9) + littleFace(117);
  const block = (x, y, color) => box(x, y, 53, 53, 9, color) + box(x+6, y+5, 41, 5, 3, '#ffffff65');
  const teddy = oval(100, 117, 41, 42, '#b97d50') + oval(100, 117, 30, 30, '#ffdbac') +
    mirror(oval(58, 143, 23, 24, '#bc8057') + oval(58, 145, 14, 14, '#ffdbac')) +
    group(100, 61, 0.71, animal('Bear'));
  const arms = mirror(oval(64, 109, 21, 17, '#a56947'));
  const hand = bodyArt('Hand');
  const motion = stroke('M43 40L30 26M30 60L11 55M155 30L165 15', navy, 5);
  switch (word) {
    case 'Water': return drop;
    case 'Food':
      return oval(100, 94, 89, 79, '#8acbd1') + oval(100, 89, 84, 76, ivory) +
        oval(100, 89, 70, 61, '#f7e7d0') + group(75, 66, 0.44, foodArt('Broccoli')) +
        group(132, 82, 0.4, foodArt('Egg')) + group(92, 111, 0.46, foodArt('Bread'), 12);
    case 'Milk':
      return path('M74 30H126V51Q151 66 151 85V149Q151 164 136 164H64Q49 164 49 149V85Q49 66 74 51Z',ivory,'#83afd0',5) +
        box(66, 12, 68, 23, 7, ocean) + box(50, 83, 100, 60, 6, '#a6dcfa') + group(100, 112, 0.35, drop);
    case 'Cup':
      return stroke('M134 65C205 53 187 133 136 120', '#ac5437', 17) +
        path('M24 49H147L141 131Q138 155 116 155H55Q30 155 29 131Z', '#ef8664') +
        oval(85, 49, 62, 18, '#ffaf8a') + oval(85, 48, 52, 11, '#b55141') + group(86, 108, 0.39, shape('Star',ivory));
    case 'Hands': return pair(hand) + bubble(97, 30, 15) + bubble(124, 19, 9);
    case 'Soap':
      return bubble(72, 50, 22) + bubble(118, 26, 13) + bubble(145, 56, 20) +
        box(20, 72, 160, 83, 38, '#229997') + box(20, 59, 160, 80, 38, '#67d6c3') +
        stroke('M49 85q5-6 15-6h44', ivory, 7) + littleFace(106);
    case 'Face': return feelingArt('Happy');
    case 'Bath':
      return mirror(box(39, 139, 18, 22, 6, ocean)) +
        bubble(48, 74, 25) + bubble(78, 64, 18) + group(121, 61, 0.5, worldArt('Duck')) + bubble(160,77,18) +
        path('M14 85H186L174 129Q168 148 147 148H53Q32 148 26 129Z', '#67b9ee') +
        box(5, 78, 190, 20, 10, ivory) + littleFace(117);
    case 'Towel':
      return stroke('M13 44H187', wood, 12) + box(51, 26, 106, 112, 12, plum) +
        box(39, 26, 108, 127, 10, '#a188d7') + stroke('M39 123h108m-108 14h108', ivory,6) +
        group(94, 75, 0.38, drop);
    case 'Shoes': return pair(worldArt('Shoe'));
    case 'Door':
      return box(35, 10, 130, 155, 6, wood) + box(46, 22, 108, 143, 2, '#663d32') +
        path('M46 22L133 37V165H46Z', '#efad6d') + box(59, 44, 58, 52, 4, '#c7784f') +
        oval(116, 113, 9, 9, sunny) + stroke('M23 166H177', wood, 6);
    case 'Up':
      return mirror(group(43, 62, 0.45, hand, -22) + stroke('M33 87l35 34',lagoon,21)) +
        box(58,109,84,55,18,lagoon) + group(100,78,0.64,feelingArt('Happy'));
    case 'Stop':
      return path('M65 6H135L184 55V125L135 174H65L16 125V55Z','#e95352') +
        group(98,89,0.81,hand);
    case 'Home': return worldArt('House');
    case 'Bubbles':
      return bubble(61, 105, 45)+bubble(137, 54, 37)+bubble(142, 135, 23)+bubble(50, 28, 12);
    case 'Help':
      return box(46,72,108,89,18,'#7cc4ce')+box(38,59,124,28,8,navy)+
        group(68,46,0.49,hand,-28)+group(141,101,0.57,hand,38)+group(90,119,0.25,shape('Heart',ivory));
    case 'Blocks':
      return block(16, 105, ocean)+block(73,105,sunny)+block(130,105,lagoon)+block(48,49,fruitRed)+block(105,49,plum);
    case 'Again':
      return group(100,95,0.66,wordArt('Ball'))+stroke('M169 73A73 73 0 1 1 132 29',navy,9)+
        path('M143 34L106 39L123 7Z',navy);
    case 'Toys':
      return group(71,56,0.57,teddy)+group(135,72,0.46,wordArt('Ball'))+
        box(22,81,156,76,15,'#ed9354')+box(14,72,172,23,9,sunny)+group(100,124,0.32,shape('Star',ivory));
    case 'More':
      return group(49,109,0.57,foodArt('Strawberry'))+group(145,68,0.62,foodArt('Strawberry'))+
        stroke('M102 91h28m-14-14v28', navy,7);
    case 'Done':
      return oval(100,93,83,65,ivory)+oval(100,93,66,50,'#ace3da')+stroke('M66 94l22 21 45-46','#177a69',13);
    case 'Turn':
      return group(99,95,0.54,wordArt('Ball'))+mirror(group(32,115,0.38,hand,15))+
        stroke('M41 54Q95 0 151 49',navy,7)+path('M161 57L128 51L151 27Z',navy);
    case 'Hug': return teddy+group(100,113,0.43,shape('Heart',fruitRed))+arms;
    case 'No':
      return group(100,100,0.8,feelingArt('Calm'))+mirror(stroke('M47 29L15 42M22 22L12 43L35 48',navy,6));
    case 'Bye': return motion+group(100,96,0.95,hand,12);
    case 'Book':
      return path('M9 34H191V151Q145 139 100 162Q55 139 9 151Z',navy)+
        mirror(path('M17 25Q60 14 100 40V148Q61 126 17 136Z',ivory,'#d7c7b5',2))+
        group(57,77,0.39,shape('Star',sunny))+stroke('M116 64h51m-51 18h51m-51 18h36',ocean,6);
    case 'Teddy': return teddy+arms;
    case 'Blanket': return worldArt('Quilt');
    case 'Light': return worldArt('Lamp');
    case 'Sleep': return feelingArt('Sleepy');
    default: return wordArt(word);
  }
}
