const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base='http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 const p=await browser.newPage({viewport:{width:320,height:680},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(5000);
 const routes=[...fs.readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 let plays=0;
 for(const route of routes.slice(1)){
  const response=await p.goto(base+route);
  assert.equal(response.status(),200,route);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route);
  if(['/kids','/kids/animal-flashcards','/games/sudoku'].includes(route))
    await p.screenshot({path:'/tmp/guide'+route.replaceAll('/','-')+'.png'});
  const play=p.locator('[data-play-game]');
  if(await play.count()){
   const id=await play.getAttribute('data-play-game');
   await play.click();
   const target=route.startsWith('/kids/')?'#playgroundPage.active[data-toy="'+id+'"]':'#'+id+'Page.active';
   await p.locator(target).waitFor();
   plays++;
  }
 }
 assert.equal(plays,78);
 assert.deepEqual(errors,[]);
 await browser.close();
 console.log('PASS: all mobile guide layouts and 78 direct launches');
})().catch(err=>{console.error(err);process.exit(1)});
