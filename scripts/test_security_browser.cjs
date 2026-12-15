// Uses release bytes and proposed headers. Every telemetry POST stays in this process.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('fs'),path=require('path'),assert=require('assert'),crypto=require('crypto');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist'),runtime=JSON.parse(fs.readFileSync(path.join(__dirname,'runtime-inventory.json'))).runtime[0],headers=Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root,'vercel.json'))).headers[0].headers.map(x=>[x.key,x.value]));
(async()=>{
 const sdk=process.env.FARO_SDK_FILE?fs.readFileSync(process.env.FARO_SDK_FILE):Buffer.from(await(await fetch(runtime.url)).arrayBuffer());assert.equal('sha384-'+crypto.createHash('sha384').update(sdk).digest('base64'),runtime.integrity);
 const browser=await chromium.launch({...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{}),headless:true});
 async function setup(corrupt=false){const c=await browser.newContext({serviceWorkers:'block',viewport:{width:1440,height:900}}),batches=[],errors=[];
 await c.route('**/*',route=>{const request=route.request(),url=new URL(request.url());
  if(url.hostname==='unpkg.com')return route.fulfill({status:200,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:corrupt?Buffer.concat([sdk,Buffer.from('\n/* changed bytes */')]):sdk});
  if(url.hostname.includes('faro-collector')){if(request.method()==='POST')batches.push(JSON.parse(request.postData()));return route.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type'},body:'{}'});}
  if(url.hostname!=='www.dopop.fun')return route.abort();
  let file=path.join(dist,url.pathname==='/'?'index.html':url.pathname);if(!fs.existsSync(file)||!fs.statSync(file).isFile())file+='.html';if(!fs.existsSync(file))return route.fulfill({status:404,body:''});
  return route.fulfill({status:200,headers,contentType:({'.js':'application/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'})[path.extname(file)]||'text/html',body:fs.readFileSync(file)});
 });const p=await c.newPage();p.on('pageerror',error=>errors.push(error.message));await p.goto('https://www.dopop.fun/?private=PRIVATE_QUERY',{waitUntil:'networkidle'});return{c,p,batches,errors};}
 const {c,p,batches,errors}=await setup();await p.waitForFunction(()=>!!window.faro);assert.equal(await p.locator('.game-card').count(),42);
 // Observe the actual application adapter locally; restore the real SDK for privacy checks below.
 await p.evaluate(()=>{window.usage=[];DOPopTelemetry.attach({api:{setView(){},pushMeasurement(){},pushEvent:(name,attrs)=>usage.push({name,attrs})}});});
 for(const [id,name]of [['antTap','Ant Tap'],['dotBrigade','Dot Brigade']]){
  await p.locator('.game-card').filter({has:p.locator('.card-copy b').getByText(name,{exact:true})}).click();
  const game=p.locator('#'+id+'Page');
  assert.equal(await p.evaluate(id=>usage.filter(e=>e.name==='dopop.game_start'&&e.attrs.game===id).length,id),0,'opening alone is not gameplay');
  if(id==='antTap'){
   await game.getByRole('button',{name:'Play',exact:true}).click();
   await game.getByRole('button',{name:'Pause',exact:true}).click();
   await game.getByRole('button',{name:'Resume',exact:true}).click();
  }else{
   await game.getByRole('heading',{name:'Build your squad'}).waitFor();
   await game.locator('.brigade-arena').focus();await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowRight');
  }
  assert.equal(await p.evaluate(id=>usage.filter(e=>e.name==='dopop.game_start'&&e.attrs.game===id).length,id),1,'one start per visit');
  await game.locator('.back-button').click();
 }
 assert.equal(await p.evaluate(()=>usage.filter(e=>e.name==='dopop.game_load'&&e.attrs.game==='dotBrigade'&&e.attrs.result==='ready').length),1);
 await p.evaluate(()=>DOPopTelemetry.attach(faro));
 for(const game of JSON.parse(fs.readFileSync(path.join(root,'seo/games.json')))){await p.locator('.game-card').filter({has:p.locator('.card-copy b').getByText(game.name,{exact:true})}).click();if(game.id in JSON.parse(fs.readFileSync(path.join(root,'games/quiet-pack-manifest.json'))).levels)await p.locator('#'+game.id+'Page .quiet-cell').first().waitFor();await p.locator('#'+game.id+'Page .back-button').first().click();}
 // Actual game-produced records must round-trip through the new validator unchanged.
 await p.evaluate(()=>DoPopSaveSafety.validate({app:'dopop',version:1,entries:DoPopSaveSafety.snapshot(localStorage)}));
 await p.evaluate(()=>{window.policyViolations=[];document.addEventListener('securitypolicyviolation',e=>policyViolations.push(e.effectiveDirective));const s=document.createElement('script');s.textContent='window.INLINE_RAN=true';document.head.append(s);const b=document.createElement('button');b.setAttribute('onclick','window.HANDLER_RAN=true');document.body.append(b);b.click();b.remove();return fetch('https://blocked.example/leak').catch(()=>{});});
 assert(!await p.evaluate(()=>window.INLINE_RAN||window.HANDLER_RAN));await p.waitForFunction(()=>policyViolations.includes('connect-src'));
 await p.evaluate(()=>faro.api.pushError(new SyntaxError('PRIVATE_BACKUP_CONTENTS'),{context:{backup:'PRIVATE_BACKUP_CONTENTS'}}));await p.waitForTimeout(1500);assert(!JSON.stringify(batches).includes('PRIVATE_'));
 async function importFile(entries){await p.locator('#aboutDopopButton').click();await p.locator('#offlineManage').click();await p.locator('dialog[open] [data-import]').click();await p.locator('dialog[open] [data-file]').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'dopop',version:1,entries}))});}
 await p.evaluate(()=>localStorage.setItem('pocketpause.v1.sound','true'));await importFile([['pocketpause.v1.sound','false']]);
 await p.evaluate(()=>{const original=Storage.prototype.getItem;let fail=true;Storage.prototype.getItem=function(key){if(fail&&key==='pocketpause.v1.sound'){fail=false;throw new DOMException('Simulated read failure','SecurityError');}return original.call(this,key);};});await p.locator('dialog[open] [data-confirm]').click();await p.waitForFunction(()=>document.querySelector('[data-note]')?.textContent.includes('No progress was changed'),null,{timeout:5000}).catch(async error=>{console.error('Restore diagnostic:',await p.evaluate(async()=>({note:document.querySelector('[data-note]')?.textContent,locks:await navigator.locks.query()})));throw error;});assert.equal(await p.evaluate(()=>localStorage.getItem('pocketpause.v1.sound')),'true');
 await p.keyboard.press('Escape');await p.locator('#aboutDopop[open]').waitFor();await p.keyboard.press('Escape');
 // A second tab's shared lease must prevent replacement, even without a worker.
 const second=await c.newPage();await second.goto('https://www.dopop.fun/',{waitUntil:'networkidle'});await importFile([['pocketpause.v1.sound','false']]);await p.locator('dialog[open] [data-confirm]').click();await p.waitForFunction(()=>document.querySelector('[data-note]')?.textContent.includes('Close other DoPop tabs'));assert.equal(await p.evaluate(()=>localStorage.getItem('pocketpause.v1.sound')),'true');await second.close();
 await p.keyboard.press('Escape');await p.locator('#aboutDopop[open]').waitFor();await p.keyboard.press('Escape');await importFile([['pocketpause.v1.sound','false']]);await Promise.all([p.waitForEvent('domcontentloaded'),p.locator('dialog[open] [data-confirm]').click()]);assert.equal(await p.evaluate(()=>localStorage.getItem('pocketpause.v1.sound')),'false');
 await p.goto('https://www.dopop.fun/games/sudoku',{waitUntil:'networkidle'});assert.equal(await p.locator('[data-play-game]').count(),1);assert.deepEqual(errors,[]);await c.close();
 const bad=await setup(true);assert.equal(await bad.p.locator('.game-card').count(),42);assert(!await bad.p.evaluate(()=>!!window.faro));await bad.c.close();await browser.close();
 console.log('PASS: all 42 games and generated saves, guide, strict CSP/inline rejection, real SDK privacy and integrity, initial-read preservation, multi-tab restore exclusion and successful import/reload.');
})().catch(error=>{console.error(error);process.exit(1)});
