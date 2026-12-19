(() => {
  const KEY='pocketpause.v1.appearance',colors=DoPopThemeColors,root=document.documentElement,media=matchMedia('(prefers-color-scheme: dark)');
  const modes=['system','light','dark'];
  const palettes=['classic','mint','peach','lavender'];
  let mode='system',palette='classic',strongBorders=false,stored=true,preview=false;
  function read(raw){
    let value;
    try{value=JSON.parse(raw);}catch{}
    mode=modes.includes(value?.mode)?value.mode:'system';
    palette=palettes.includes(value?.palette)?value.palette:'classic';
    strongBorders=value?.strongBorders===true;
  }
  let saved=null;
  try{saved=localStorage.getItem(KEY);}catch{stored=false;}
  read(saved);
  let paletteSheet;
  const known=new Set();
  function register(name,value){if(known.has(name))return;known.add(name);if(!paletteSheet){const style=document.createElement('style');style.id='dopopLivePalette';document.head.append(style);paletteSheet=style.sheet;}paletteSheet.insertRule(':root[data-theme="dark"]{'+name+':'+value+'}',paletteSheet.cssRules.length);}
  const themed=(value,role)=>colors.transform(value,role,register);
  function apply(){
    const theme=mode==='system'?(media.matches?'dark':'light'):mode;
    root.dataset.theme=theme;
    root.dataset.palette=palette;
    root.dataset.borders=strongBorders?'strong':'normal';
    root.style.colorScheme=theme;
    const paper={classic:['#fbfcff','#0e1622'],mint:['#f0faf6','#0c211f'],peach:['#fff7f0','#271916'],lavender:['#f7f5ff','#1c182b']};
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',paper[palette][Number(theme==='dark')]);
    renderChoice();
    document.dispatchEvent(new CustomEvent('dopop-theme-change',{detail:theme}));
  }
  function commit(){
    saved=JSON.stringify({mode,palette,strongBorders});
    try{localStorage.setItem(KEY,saved);stored=true;}catch{stored=false;}
    preview=false;
    apply();
  }
  function choose(next){if(!modes.includes(next))return;mode=next;commit();}
  function renderChoice(){
    const dialog=document.getElementById('appearanceDialog');if(!dialog)return;
    for(const b of dialog.querySelectorAll('[data-theme-mode]'))b.setAttribute('aria-pressed',String(b.dataset.themeMode===mode));
    for(const b of dialog.querySelectorAll('[data-palette-choice]'))b.setAttribute('aria-pressed',String(b.dataset.paletteChoice===palette));
    dialog.querySelector('input').checked=strongBorders;
    dialog.querySelector('[data-theme-note]').textContent=stored?'Preview changes here. Done saves on this device.':'This choice applies to this tab. Storage is unavailable.';
  }
  apply();
  media.addEventListener('change',()=>{if(mode==='system')apply();});
  addEventListener('storage',e=>{
    if(e.key!==KEY&&e.key!==null)return;
    saved=e.key===null?null:e.newValue;
    if(!preview){read(saved);apply();}
  });
  // Resolve neutral canvas paints when requested, retaining native gradients and save/restore.
  // White fills are surfaces only in Ants Apart and Fidget; white eyes/markers stay white.
  if(typeof CanvasRenderingContext2D!=='undefined')for(const property of ['fillStyle','strokeStyle']){
    const native=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,property);
    if(!native?.get||!native?.set)continue;
    Object.defineProperty(CanvasRenderingContext2D.prototype,property,{...native,set(value){if(root.dataset.theme==='dark'&&typeof value==='string'&&value.toLowerCase()!=='#24345b'){const parsed=colors.parse(value);if(parsed){const white=parsed[0]>245&&parsed[1]>245&&parsed[2]>245;if(white){if(this.canvas.id==='fidgetCanvas'||this.canvas.closest('.ants-game'))value='rgba(17,25,38,'+parsed[3]+')';}else{value=colors.dark(value,'canvas');if(this.canvas.id==='pacCanvas'&&property==='fillStyle'&&parsed[3]>0&&parsed[3]<.3){const c=colors.parse(value);value='rgba('+c.slice(0,3).join(',')+',0.6)';}}}}native.set.call(this,value);}});
  }
  // Inline colors are tokenized once, so later theme changes are handled by CSS.
  // Saturated tile backgrounds, palette swatches and clue colors retain their identities.
  function normalise(element){
    if(element.nodeType!==1)return;
    // The illustrations teach specific colors and sit on their own pastel paper in both themes.
    if(element.namespaceURI==='http://www.w3.org/2000/svg' && element.closest('.lesson .picture, .toy-icon .picture'))return;
    if(element.style)for(const property of [...element.style]){if(property.startsWith('--'))continue;const role=colors.role(property);if(role==='keep')continue;const original=element.style.getPropertyValue(property),next=themed(original,role);if(next!==original)element.style.setProperty(property,next,element.style.getPropertyPriority(property));}
    if(element.namespaceURI==='http://www.w3.org/2000/svg')for(const attr of ['fill','stroke','stop-color']){const value=element.getAttribute(attr);if(value&&!value.includes('url(')){const next=themed(value,element.tagName.toLowerCase()==='text'?'ink':element.closest('.mini-art')?'icon':'svg');if(next!==value)element.setAttribute(attr,next);}}
  }
  function scan(element){normalise(element);element.querySelectorAll?.('[style],svg [fill],svg [stroke],svg [stop-color]').forEach(normalise);}
  function mount(){
    scan(document.body);
    new MutationObserver(records=>{const nodes=new Set();for(const record of records){if(record.type==='attributes')nodes.add(record.target);else record.addedNodes.forEach(n=>{if(n.nodeType===1)nodes.add(n);});}nodes.forEach(scan);}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','fill','stroke','stop-color']});
    const home=document.getElementById('homePage');if(!home)return;
    const button=document.createElement('button');button.id='appearanceButton';button.type='button';button.className='icon-button appearance-button';button.setAttribute('aria-label','Appearance');button.title='Appearance';button.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none"/></svg>';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','appearanceDialog');
    const dialog=document.createElement('dialog');dialog.id='appearanceDialog';dialog.className='appearance-dialog';dialog.setAttribute('aria-labelledby','appearanceTitle');dialog.innerHTML=`
      <h2 id="appearanceTitle">Appearance</h2><p data-theme-note></p>
      <div class="appearance-modes" role="group" aria-label="Brightness"></div>
      <b>Palette</b><div class="appearance-palettes" role="group" aria-label="Palette"></div>
      <label><input type="checkbox"> Stronger borders</label>
      <form method="dialog"><button value="cancel">Cancel</button><button value="save">Done</button></form>`;
    function addOption(group,key,name,action){
      const b=document.createElement('button');
      b.type='button';b.dataset[key]=name;
      b.textContent=name[0].toUpperCase()+name.slice(1);
      b.onclick=()=>{action(name);apply();};
      dialog.querySelector(group).append(b);
    }
    for(const name of modes)addOption('.appearance-modes','themeMode',name,n=>mode=n);
    for(const name of palettes)addOption('.appearance-palettes','paletteChoice',name,n=>palette=n);
    dialog.querySelector('input').onchange=e=>{strongBorders=e.target.checked;apply();};
    dialog.querySelector('form').onsubmit=e=>{if(e.submitter?.value==='save')commit();};
    document.body.append(dialog);const actions=document.querySelector('.top-actions');if(actions)actions.insertBefore(button,document.getElementById('soundButton'));else home.append(button);
    button.onclick=()=>{preview=true;renderChoice();dialog.showModal();};
    dialog.addEventListener('close',()=>{
      if(preview){preview=false;read(saved);apply();}
      button.focus();
    });
    renderChoice();
  }
  document.addEventListener('DOMContentLoaded',mount,{once:true});
  globalThis.DoPopTheme={choose,get mode(){return mode;},get theme(){return root.dataset.theme;}};
})();
