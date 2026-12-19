(()=>{
 const C=MitDuoCore,copy=x=>JSON.parse(JSON.stringify(x));
 const specs={binaryGrid:{name:'Binary Grid',subtitle:'Balance every line.',max:50,key:'pocketpause.v1.binaryGrid',help:'Fill the grid with two tile types. Never place three matching tiles in a row. Every completed row and column must contain equal amounts of both types, and no completed rows or columns may be identical.'},sightline:{name:'Sightline',subtitle:'See what each clue sees.',max:50,key:'pocketpause.v1.sightline',help:'Numbered cells are fixed open cells. Mark the remaining cells open or blocked. A clue counts the open cells it can see horizontally and vertically, including itself, until a blocked cell stops the view.'}};
 function make(id){
  const spec=specs[id];let level=1,cfg,values,history=[],color='blue',shape='round',attempts={},timer,transition=0;
  const getCfg=l=>id==='binaryGrid'?C.binary(l):C.sightline(l);
  const fresh=()=>id==='binaryGrid'?cfg.puzzle.slice():cfg.clues.map(v=>v==null?null:1);
  function validState(s){return Array.isArray(s)&&s.length===cfg.n*cfg.n&&s.every(v=>v===null||v===0||v===1)}
  try{const raw=JSON.parse(localStorage.getItem(spec.key));if(raw&&Number.isInteger(raw.level)&&raw.level>=1&&raw.level<=spec.max){attempts=raw.attempts&&typeof raw.attempts==='object'?raw.attempts:{};level=raw.level;color=Object.hasOwn(SNAKE_COLORS,raw.color)?raw.color:'blue';shape=raw.shape==='square'?'square':'round';}}catch{}
  cfg=getCfg(level);const saved=attempts[level];values=validState(saved?.values)?saved.values.slice():fresh();history=Array.isArray(saved?.history)?saved.history.filter(validState).slice(-30).map(x=>x.slice()):[];
  const page=document.createElement('section');page.id=id+'Page';page.className='page game-page mit-duo-game';page.dataset.shape=shape;page.innerHTML='<div class="game-heading"><button class="back-button" aria-label="Back to games">←</button><div><p class="eyebrow">'+spec.name.toUpperCase()+'</p><h1>'+spec.subtitle+'</h1></div><div class="heading-stat"><b data-progress>1</b><span>level</span></div></div><p class="mit-meta"></p><div class="mit-board-wrap"><div class="mit-board"></div></div><p class="mit-note" role="status"></p><div class="mit-actions"><button data-level>Level</button><button data-undo>Undo</button><button data-reset>Reset</button><button data-look>Style</button><button data-help>?</button></div><button class="mit-credit-link" data-credit>Credits & license</button>';$('app').append(page);
  const q=s=>page.querySelector(s),board=q('.mit-board');
  const card=document.createElement('button');card.className='game-card';card.innerHTML='<span class="mini-art logic-icon" aria-hidden="true">'+(id==='binaryGrid'?'◩':'⊙')+'</span><span class="card-copy"><b>'+spec.name+'</b><small>'+(id==='binaryGrid'?'Two colors. Three simple rules.':'Deduce what every clue can see.')+'</small></span><span class="arrow">→</span>';document.querySelector('.game-grid').append(card);
  function save(){attempts[level]={values:values.slice(),history:history.slice(-30).map(x=>x.slice())};try{localStorage.setItem(spec.key,JSON.stringify({version:1,level,attempts,color,shape}));}catch{q('.mit-note').textContent='Storage is unavailable. Keep this tab open to retain progress.'}}
  function solved(){return id==='binaryGrid'?C.binarySolved(values,cfg.n):C.sightSolved(values,cfg)}
  function cancelAdvance(){clearTimeout(timer);timer=null;transition++;}
  function scheduleAdvance(){
   cancelAdvance();
   if(level>=spec.max||currentPage!==id||document.hidden||document.querySelector('dialog[open]')||!solved())return;
   const token=transition,completedLevel=level;
   timer=setTimeout(()=>{if(token!==transition)return;timer=null;if(currentPage===id&&!document.hidden&&!document.querySelector('dialog[open]')&&level===completedLevel&&solved())change(completedLevel+1);},1600);
  }
  document.addEventListener('visibilitychange',scheduleAdvance);
  // close does not bubble; capture also covers the shared level picker.
  document.addEventListener('close',scheduleAdvance,true);
  function scoreSight(){let ok=0,total=0;cfg.clues.forEach((clue,i)=>{if(clue==null)return;total++;const temp=values.map((v,j)=>j===i?1:v===null?1:v);if(C.sightCount(temp,cfg.n,i)===clue)ok++;});return[ok,total]}
  function cycle(i){if(id==='binaryGrid'&&cfg.puzzle[i]!==null)return;if(id==='sightline'&&cfg.clues[i]!==null)return;history.push(values.slice());history=history.slice(-30);values[i]=values[i]===null?1:values[i]===1?0:null;save();render()}
  function change(next,restart=false){cancelAdvance();save();level=next;cfg=getCfg(level);const old=!restart&&attempts[level];values=old&&validState(old.values)?old.values.slice():fresh();history=old&&Array.isArray(old.history)?old.history.filter(validState).slice(-30).map(x=>x.slice()):[];save();render()}
  function modal(title,html,setup=()=>{}){cancelAdvance();const d=document.createElement('dialog');d.className='mit-dialog';d.innerHTML='<h2>'+title+'</h2>'+html+'<form method="dialog"><button>Done</button></form>';page.append(d);setup(d);d.onclose=()=>d.remove();d.showModal()}
  function render(){cancelAdvance();page.dataset.shape=shape;page.style.setProperty('--mit-color',SNAKE_COLORS[color].body);q('[data-progress]').textContent=level;q('[data-level]').textContent='Level '+level;q('[data-undo]').disabled=!history.length;q('.mit-meta').textContent='Level '+level+' / '+spec.max+' · '+cfg.n+'×'+cfg.n;board.className='mit-board '+(id==='binaryGrid'?'mit-binary':'mit-sight');board.style.gridTemplateColumns='repeat('+cfg.n+',minmax(0,1fr))';board.replaceChildren();for(let i=0;i<cfg.n*cfg.n;i++){const b=document.createElement('button');const fixed=id==='binaryGrid'?cfg.puzzle[i]!==null:cfg.clues[i]!==null;b.className='mit-cell';b.dataset.fixed=String(fixed);b.dataset.state=values[i]===null?'':String(values[i]);b.disabled=fixed;
   if(id==='sightline'&&fixed){
    b.textContent=cfg.clues[i];
    b.disabled=false;
    const clear=()=>board.querySelectorAll('.sight-ray').forEach(cell=>cell.classList.remove('sight-ray'));
    b.onpointerdown=b.onfocus=()=>{
     clear();
     for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
      for(let x=i%cfg.n+dx,y=Math.floor(i/cfg.n)+dy;x>=0&&y>=0&&x<cfg.n&&y<cfg.n;x+=dx,y+=dy){
       const j=y*cfg.n+x;
       if(values[j]===0)break;
       board.children[j].classList.add('sight-ray');
      }
     }
    };
    b.onblur=b.onpointerup=b.onpointercancel=b.onpointerleave=clear;
   }
   b.setAttribute('aria-label','Row '+(Math.floor(i/cfg.n)+1)+', column '+(i%cfg.n+1)+(fixed?' fixed':'')+(values[i]===null?' unknown':values[i]?' open':' blocked'));if(!fixed)b.onclick=()=>cycle(i);else if(id==='sightline')b.setAttribute('aria-label',b.getAttribute('aria-label')+', clue '+cfg.clues[i]);board.append(b)}if(id==='binaryGrid')q('.mit-note').textContent='Tap to cycle · circle → diamond → empty';else{const[ok,total]=scoreSight();q('.mit-note').textContent='Tap to cycle: open → blocked → unknown · clues aligned '+ok+'/'+total}if(solved()){q('.mit-note').textContent=level<spec.max?'Solved. Next level…':'All '+spec.max+' levels complete.';scheduleAdvance()}}
  card.onclick=()=>{showPage(id);render()};q('.back-button').onclick=()=>{cancelAdvance();save();showPage('home')};q('[data-level]').onclick=()=>{cancelAdvance();LevelPicker.open({page,current:level,max:spec.max,onSelect:change});};q('[data-undo]').onclick=()=>{if(history.length){values=history.pop();save();render()}};q('[data-reset]').onclick=()=>modal('Start again?','<p>Reset this level? Your other games are unaffected.</p><button data-confirm>Reset level</button>',d=>d.querySelector('[data-confirm]').onclick=()=>{change(level,true);d.close()});q('[data-help]').onclick=()=>modal(spec.name,'<p>'+spec.help+'</p><p>'+spec.max+' deterministic levels · progress saved on this device · works offline.</p>');q('[data-look]').onclick=()=>modal('Appearance','<div class="mit-colors"></div><div class="mit-shapes"></div>',d=>{for(const[c,p]of Object.entries(SNAKE_COLORS)){const b=document.createElement('button');b.className='mit-swatch';b.style.setProperty('--swatch',p.body);b.setAttribute('aria-label',c);b.setAttribute('aria-pressed',String(c===color));b.onclick=()=>{color=c;d.querySelectorAll('.mit-swatch').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();render()};d.querySelector('.mit-colors').append(b)}for(const sh of ['round','square']){const b=document.createElement('button');b.textContent=sh[0].toUpperCase()+sh.slice(1);b.setAttribute('aria-pressed',String(sh===shape));b.onclick=()=>{shape=sh;d.querySelectorAll('.mit-shapes button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save();render()};d.querySelector('.mit-shapes').append(b)}});q('[data-credit]').onclick=()=>{const year=id==='binaryGrid'?'2014':'2015',origin=id==='binaryGrid'?'0hh1':'0hn0',license=(id==='binaryGrid'?globalThis.DOPopLicense0hh1:globalThis.DOPopLicense0hn0)||'MIT license notice bundled with DoPop.';modal('Credits & license','<p><b>'+spec.name+'</b> is a DoPop adaptation of the puzzle rules popularized by <b>'+origin+'</b> from Q42. DoPop uses its own interface, deterministic levels, saves and offline integration.</p><p>Original software © '+year+' Q42 · MIT License.</p><pre class="mit-license"></pre>',d=>d.querySelector('.mit-license').textContent=license)};
  render();
 }
 make('binaryGrid');make('sightline');
})();
