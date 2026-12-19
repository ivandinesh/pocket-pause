// Device emoji are rendered by the local font. No remote images or font requests.
const symbolArt = (symbol, x=100, y=90, size=120) =>
  `<text x="${x}" y="${y+size*.33}" text-anchor="middle" fill="#33405d" stroke="none" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif" font-size="${size}">${symbol}</text>`;

function positionScene([icon, relation]) {
  const item = (x,y) => symbolArt(icon,x,y,58);
  const crate = (x,y) => box(x-38,y-30,76,60,6,'#cb7641') + box(x-42,y-30,84,12,4,'#f3a955') +
    box(x-12,y-12,24,8,2,'#ffdea2');
  switch(relation) {
    case 'in': return box(40,54,120,80,10,'#915839')+item(100,58)+box(40,78,120,63,5,'#da8444')+box(36,77,128,14,4,'#ffc177');
    case 'on': return crate(100,127)+item(100,70);
    case 'under': return crate(100,45)+item(100,131);
    case 'above': return crate(100,134)+item(100,40);
    case 'behind': return item(132,75)+crate(93,110);
    case 'in front of': return crate(100,77)+item(99,114);
    case 'between': return group(31,90,.63,crate(100,90))+item(100,90)+group(169,90,.63,crate(100,90));
    case 'far from': return group(30,90,.61,crate(100,90))+group(174,90,.65,item(100,90));
    case 'near': return group(72,90,.78,crate(100,90))+item(143,90);
    case 'beside': return crate(54,99)+item(145,101);
  }
}

function moreShapes(n) {
  const blue='#4381cf', orange='#ffb049', teal='#36ac99';
  if(n>=25) {
    const i=(n-25)%6;
    const glyph=shape(['Circle','Square','Triangle','Star','Heart','Diamond'][i],
      ['#e73b45',blue,'#2caa5b','#ffd025','#f47cac','#9658cb'][i]);
    if(n<31) return glyph;
    const count=n-29;
    return Array.from({length:count},(_,j)=>group(100+(j-(count-1)/2)*188/count,90,1.08/count,glyph)).join('');
  }
  if(n===7||n===8||n===9) {
    const sides=[7,9,10][n-7];
    return path('M'+Array.from({length:sides},(_,j)=>{
      const a=j*Math.PI*2/sides;
      return [100+79*Math.sin(a),90-79*Math.cos(a)].join(' ');
    }).join('L')+'Z',teal);
  }
  switch(n) {
    case 0:return stroke('M100 23a67 67 0 1 1-1 0Z',blue,23);
    case 1:return stroke('M33 145V96a67 67 0 0 1 134 0v49',teal,24);
    case 2:return path('M15 66H108V26L187 90 108 154V114H15Z',orange);
    case 3:return path('M75 15H125V65H175V115H125V165H75V115H25V65H75Z',blue);
    case 4:return stroke('M43 32L157 148M43 148L157 32',teal,26);
    case 5:return path('M30 20V160H170Z',orange);
    case 6:return path('M57 37H189L143 143H11Z',blue);
    case 10:return path('M30 160V20A140 140 0 0 1 170 160Z',teal);
    case 11:return path('M12 119A88 52 0 0 1 188 119Z',orange);
    case 12:return stroke('M100 90a12 12 0 1 1-24 0 24 24 0 0 1 48 0 36 36 0 0 1-72 0 48 48 0 0 1 96 0 60 60 0 0 1-120 0 72 72 0 0 1 144 0',blue,10);
    case 13:return stroke('M16 136L58 44 100 136 142 44 184 136',teal,12);
    case 14:return stroke('M14 90Q35 15 57 90T100 90T143 90T186 90',blue,11);
    case 15:return stroke('M18 90H182',blue,12);
    case 16:return stroke('M18 125Q92-25 182 109',teal,12);
    case 17:return Array.from({length:7},(_,i)=>oval(22+26*i,90,8,8,blue)).join('');
    case 18:case 23:return group(100,90,1,(n===23?'<g transform="translate(-28 27) scale(1.28 .7)">':'<g>')+
      path('M32 51L100 15 168 51 100 87Z','#9ed8ff')+path('M32 51L100 87V165L32 129Z',blue)+path('M100 87L168 51V129L100 165Z','#355996')+'</g>');
    case 19:return oval(100,90,76,76,blue)+oval(93,81,66,66,'#64b3ef')+oval(76,54,21,15,'#c7edff');
    case 20:return path('M100 13L30 137H170Z',orange)+oval(100,137,70,23,'#d67938');
    case 21:return box(39,44,122,91,0,teal)+oval(100,135,61,23,teal)+oval(100,44,61,23,'#9bead2');
    case 22:return path('M100 14L18 120 98 164Z',orange)+path('M100 14L98 164 182 120Z','#d67938');
    case 24:return path('M25 146L73 46 122 146Z',orange)+path('M73 46L135 21 183 121 122 146Z','#d67938');
  }
  return '';
}

function pinpoint(x,y) {
  const end=x<100?x+36:x-36;
  return stroke(`M${x} ${y}L${end} ${y}`,'white',5)+stroke(`M${x} ${y}L${end} ${y}`,'#ce2450',2.5)+
    oval(x,y,5,5,'white')+oval(x,y,3.4,3.4,'#ce2450');
}
function bodyScene(point) {
  const [x,y]=point.split(',').map(Number);
  const skin='#f8b980',dark='#533744';
  const face=oval(100,39,26,25,skin)+path('M74 38Q68 9 101 13Q132 11 126 36L113 23Q100 30 81 27Z',dark)+
    mirror(stroke('M84 34Q88 32 93 34',dark,2)+oval(89,39,3,3,dark)+stroke('M86 39L83 37',dark,1.4)+oval(97,46,1.4,1,dark))+
    stroke('M94 52Q100 56 106 52','#a83247',2);
  const back=point==='back'||point==='calf'||point==='rear';
  const person=mirror(stroke('M84 118L82 165',skin,13)+stroke('M81 168H70','#555b91',11)+
    stroke('M75 77L58 92 43 108',skin,11)+oval(41,111,7,7,skin))+
    box(94,59,12,16,5,skin)+box(73,98,54,30,6,'#526bb7')+
    box(72,70,56,43,9,'#41b8ae')+mirror(stroke('M75 78L68 84','#41b8ae',16))+
    (back?oval(100,39,26,26,dark):face);
  if (point==='head'||point==='rear') return person;
  const pin=back?(point==='back'?pinpoint(100,86):pinpoint(82,152)):pinpoint(x,y);
  return y<=61?group(100,95,2.4,group(100,141,1,face+pin)):person+pin;
}

function cardSymbol(s) {
  const green='#36af92',blue='#5383da',red='#ed6472',tan='#ffc78a';
  if(/^\d+,\d+$/.test(s)||s==='back'||s==='calf')return bodyScene(s);
  switch(s) {
    case 'head':return bodyScene('head') + stroke('M100 6a34 34 0 1 1-1 0Z',red,3);
    case 'clean':return symbolArt('👕')+glint(57,52)+glint(128,115);
    case 'dirty':return symbolArt('👕')+oval(83,100,15,12,'#8f5a37')+oval(111,83,12,8,'#925832');
    case 'table':return wordArt('Table');
    case 'brush':return box(88,74,24,94,9,'#95603e')+box(61,14,78,98,28,'#cc8654')+
      Array.from({length:15},(_,i)=>oval(79+i%3*21,33+Math.floor(i/3)*15,5,5,'#ffecbd')).join('');
    case 'bubbles':return routineArt('Bubbles');
    case 'keys':return group(70,80,.68,wordArt('Key'))+group(128,105,.65,wordArt('Key'));
    case 'shy':return symbolArt('😊')+symbolArt('👐',100,125,70);
    case 'donkey':return mirror(oval(73,45,13,39,'#82909c')+oval(73,43,6,25,'#f1aba4'))+
      oval(100,101,49,61,'#94a2af')+oval(100,137,45,29,'#ebe3d8')+mirror(oval(80,85,6,8,cocoa)+oval(84,131,5,4,cocoa));
    case 'earring':return symbolArt('👂')+oval(106,133,10,10,sunny)+path('M106 137L123 155 106 175 89 155Z',blue);
    case 'belt':return box(10,66,180,48,9,'#9b5b32')+box(76,58,56,64,7,sunny)+box(84,67,40,46,4,'#9b5b32')+stroke('M79 90H115',sunny,7);
    case 'sweater':return path('M76 22L39 37 6 120 35 133 57 87 57 161H143V87L165 133 194 120 161 37 124 22Q100 56 76 22',blue)+box(57,106,86,17,0,ivory);
    case 'flute':return group(100,90,1,box(6,76,188,28,8,'#94acbe')+box(21,72,33,36,9,'#657697')+
      Array.from({length:6},(_,i)=>oval(75+i*19,90,6,6,'#374968')).join(''),-35);
    case 'lake':return path('M7 111L57 34 114 110 146 53 198 111Z',green)+oval(100,119,95,34,'#57bada')+stroke('M55 120H96M105 134H143',ivory,5);
    case 'snap':return symbolArt('🤌')+glint(75,26)+glint(132,32);
    case 'shake':return musicArt('Maracas')+stroke('M26 15L12 30M174 15L188 30',blue,7);
    case 'beard':return symbolArt('🧔');
    case 'thumb':case 'finger':case 'palm':case 'nail':{
      const p={thumb:[46,105],finger:[78,39],palm:[105,106],nail:[78,27]}[s];
      return box(65,75,90,83,29,tan)+stroke('M91 141L41 97',tan,23)+
        [27,18,29,44].map((a,i)=>box(67+i*23,a,19,90-a,9,tan)+box(71+i*23,a+4,11,14,5,'#ffe1d2')).join('')+pinpoint(...p);
    }
    case 'toe':case 'heel':return path('M52 24H107V93Q118 110 162 115Q185 130 163 143H64Q40 144 47 116Z',tan)+pinpoint(s==='toe'?162:57,130);
    case 'above':case 'below':case 'high':case 'low':case 'top':case 'bottom':
      return (['top','bottom'].includes(s)?box(47,20,106,140,8,blue):box(20,83,160,14,6,blue))+
        oval(100,['top','above','high'].includes(s)?(s==='above'?57:36):(s==='below'?123:144),17,17,sunny);
    case 'near':case 'far':case 'apart':case 'together':{
      const gap={near:28,far:76,apart:63,together:20}[s];
      return oval(100-gap,90,20,20,blue)+oval(100+gap,90,20,20,red);
    }
    case 'push':case 'pull':return box(131,36,56,105,6,blue)+group(70,90,.64,moreShapes(2),s==='push'?0:180);
    case 'off':return oval(100,72,46,46,'#9da6b6')+box(78,98,44,48,8,'#687384');
    case 'wide':case 'narrow':return s==='wide'?box(12,44,176,92,6,green):box(78,44,44,92,6,green);
    case 'thick':case 'thin':return stroke('M30 90H170',blue,s==='thick'?43:7);
    case 'straight':case 'curved':return moreShapes(s==='straight'?15:16);
    case 'rough':case 'smooth':return s==='smooth'?box(14,56,172,78,13,blue):path('M14 134V58L34 34 55 58 76 34 97 58 118 34 139 58 160 34 186 58V134Z',blue);
    case 'sharp':case 'blunt':return box(16,71,120,38,4,red)+path(s==='sharp'?'M136 71L187 90 136 109Z':'M136 71H160V109H136Z',tan);
    case 'whole':case 'half':return s==='whole'?oval(100,90,72,72,red):path('M100 18A72 72 0 0 0 100 162Z',red);
    case 'same':case 'different':return oval(55,90,37,37,blue)+(s==='same'?oval(145,90,37,37,blue):box(109,54,72,72,3,red));
    case 'inside':case 'outside':return box(14,30,115,120,8,green)+oval(s==='inside'?71:162,90,23,23,sunny);
    case 'more':case 'less':case 'many':case 'few':return counters({many:17,few:2,more:6,less:3}[s]);
    case 'first':case 'last':return [40,100,160].map((x,i)=>oval(x,90,25,25,i===(s==='first'?0:2)?red:blue)).join('');
    case 'front':case 'backwards':return bodyScene(s==='front'?'head':'rear');
    default:return symbolArt(s);
  }
}
function extraScene(code) {
  const [left,right]=code.split('|');
  return right?group(51,90,.49,cardSymbol(left))+group(149,90,.49,cardSymbol(right)):cardSymbol(left);
}
