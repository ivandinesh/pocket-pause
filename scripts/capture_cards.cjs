// Run from the repository root with scripts/preview.py serving a local build.
// The captured game screens use a fresh, isolated browser with no user saves.
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const games = require('../seo/games.json');
const base = 'http://127.0.0.1:8765/';
const kids = ['games/playground.js','games/learn.js'].flatMap(file =>
  [...fs.readFileSync(file,'utf8').matchAll(/export const (toys|cards|littleGames) = \[([\s\S]*?)\]\.map/g)]
    .flatMap(m=>[...m[2].matchAll(/\['(\w+)', '([^']+)'/g)].map(([,id,name])=>({id,name,kid:true,category:{toys:'Free play',cards:'Learning cards',littleGames:'Little games'}[m[1]]}))));
if (kids.length!==require('../seo/kids.json').length) throw Error('Review Playground catalogue');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 const game=await browser.newPage({viewport:{width:420,height:720},serviceWorkers:'block',colorScheme:'light'});
 const poster=await browser.newPage({viewport:{width:1200,height:630}});
 fs.mkdirSync('seo/cards',{recursive:true});
 for(const g of [...games,...kids]){
  if(process.argv.length>2 && !process.argv.slice(2).includes(g.id)) continue;
  const file='seo/cards/'+g.id+'.jpg';
  // Always load a fresh document for hash navigation.
  await game.goto('about:blank');
  await game.goto(base+(g.kid?'#playground/'+g.id:'?game='+g.id));
  const active=game.locator('#'+(g.kid?'playground':g.id)+'Page.active');
  await active.waitFor({timeout:4000});
  await game.waitForTimeout(410);
  if(['shapes','rainbow','fireworks','garden','mirror','balls','stars'].includes(g.id)){
   const box=await active.locator('canvas').boundingBox();
   for(const [x,y] of [[.25,.4],[.63,.65],[.74,.35],[.49,.47]]){
    await game.mouse.move(box.x+x*box.width,box.y+y*box.height);
    await game.mouse.down();
    if(['rainbow','mirror'].includes(g.id))
     for(let i=0;i<32;i++)await game.mouse.move(box.x+(x+.14*Math.sin(i/5))*box.width,box.y+(y+.13*Math.cos(i/5))*box.height);
    await game.mouse.up();
   }
   await game.waitForTimeout(210);
  }
  const shot=await game.screenshot();
  await poster.setContent(`<style>
  *{box-sizing:border-box}body{margin:0;color:#12294e;background:#edf3ff;font-family:Arial,sans-serif}
  main{position:absolute;inset:0;background:radial-gradient(#d2dff7 1.4px,transparent 1.6px) 0 0/24px 24px}
  section{position:absolute;top:66px;left:77px;width:590px;height:497px;display:flex;flex-direction:column;justify-content:space-between}
  b{font-size:41px;letter-spacing:-2px}b i{display:inline-block;width:14px;height:14px;border-radius:50%;background:#416cf0;box-shadow:19px 0 #6991fa,0 19px #6991fa,19px 19px #9fbaff;margin:0 36px 16px 0}
  h1{font-size:82px;line-height:1.04;margin:16px 0;letter-spacing:-4px;max-width:580px}small{font-size:24px;color:#365cc2;font-weight:700}
  footer{font-size:26px;font-weight:600;letter-spacing:-.7px}img{position:absolute;top:28px;right:84px;border-radius:40px;border:10px solid white;box-shadow:0 16px 48px #16306a26;width:430px}
  </style><main><section><b><i></i>dopop.fun</b><div><small></small><h1></h1></div><footer>Free to play &nbsp; · &nbsp; No ads &nbsp; · &nbsp; No login</footer></section><img src="data:image/png;base64,${shot.toString('base64')}"></main>`);
  await poster.evaluate(async g=>{
   document.querySelector('small').textContent=g.category;
   const h=document.querySelector('h1'); h.textContent=g.name;
   for(let size=82;h.scrollWidth>h.clientWidth && size>48;)h.style.fontSize=--size+'px';
   await document.querySelector('img').decode();
  },g);
  await poster.screenshot({path:file,quality:84});
  console.log(g.id);
 }
 await browser.close();
})().catch(err=>{console.error(err);process.exit(1)});
