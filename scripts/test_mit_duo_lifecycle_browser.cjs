// Real controller, storage, dialogs and shared level picker; virtual time avoids flaky sleeps.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const core={};vm.createContext(core);vm.runInContext(fs.readFileSync('games/mit-duo-core.js','utf8'),core);
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
 try{
 for(const [id,name]of [['binaryGrid','Binary Grid'],['sightline','Sightline']]){
  const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.clock.install();
  const cfg=core.MitDuoCore[id==='binaryGrid'?'binary':'sightline'](1);
  await context.addInitScript(({id,cfg})=>{localStorage.setItem('pocketpause.v1.'+id,JSON.stringify({version:1,level:1,attempts:{1:{values:cfg.solution,history:[id==='binaryGrid'?cfg.puzzle:cfg.clues.map(v=>v==null?null:1)]}},color:'blue',shape:'round'}));},{id,cfg});
  const root=page.locator('#'+id+'Page'),level=root.locator('[data-progress]');
  async function open(){await page.goto(process.env.DOPOP_PREVIEW_URL||'http://localhost:8765/');await page.locator('.game-card').filter({has:page.getByText(name,{exact:true})}).click();}
  async function check(n){assert.equal(await level.textContent(),String(n));}
  async function tick(ms=2000){await page.clock.runFor(ms);}
  for(const button of ['[data-help]','[data-level]','[data-look]']){
   await open();await root.locator(button).click();await tick();await check(1);
   await page.locator('dialog[open]').evaluate(d=>d.close());await tick(100);await check(1);await tick();await check(2);
  }
  await open();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await tick();await check(1);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});await tick(100);await check(1);await tick();await check(2);
  await open();await root.locator('[data-undo]').click();await tick();await check(1);assert(!(await root.locator('.mit-note').textContent()).includes('Solved'));
  await open();await root.locator('[data-reset]').click();await root.locator('[data-confirm]').click();await tick();await check(1);assert(!(await root.locator('.mit-note').textContent()).includes('Solved'));
  await open();await root.locator('[data-level]').click();await root.locator('dialog[open] input').fill('17');await root.locator('dialog[open]').getByRole('button',{name:'Play',exact:true}).click();await tick();await check(17);
  await open();await root.locator('.back-button').click();await tick();await check(1);
  const save=await page.evaluate(id=>JSON.parse(localStorage.getItem('pocketpause.v1.'+id)),id);assert.deepEqual(save.attempts[1].values,cfg.solution,'solved attempt remains under the existing save key');
  assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS: both puzzle controllers recover after dialogs/backgrounding; undo, reset, level selection and navigation cancel old progression; saved boards survive.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
