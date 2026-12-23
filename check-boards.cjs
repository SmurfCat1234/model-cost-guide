'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
  const p=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  await p.route('https://**',r=>r.abort());
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}}));
  const base=pathToFileURL('index.html').href;
  await p.goto(base+'#compare');
  const select=value=>p.selectOption('#test',value,{force:true});
  assert(await p.isVisible('#coverage'));
  assert.match(await p.innerText('#coverage summary'),/Medium/);
  await p.click('#rows .inspectModel');
  assert.match(await p.innerText('#modelDetail'),/Terminal-Bench/);
  await p.keyboard.press('Escape');
  for(const width of [1280,390,320]){
   await p.setViewportSize({width,height:820});
   for(const id of ['daily','terminal','releases']){
    await select(id);
    assert(await p.isVisible('#board'));
    assert(!(await p.isVisible('#finding')));
    assert.equal(await p.locator('#boardRows tr').count(),10);
    await p.click('#boardMore');
    assert.equal(await p.locator('#boardRows tr').count(),await p.evaluate(id=>boardData[id].rows.length,id));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow at '+width);
    await p.fill('#boardQuery','DeepSeek');
    assert.match(await p.innerText('#boardRows'),/1214/);
    await p.click('#boardRows .inspectModel');
    assert.match(await p.innerText('#modelDetail'),/Artificial Analysis/);
    assert.doesNotMatch(await p.innerText('#modelDetail'),/1017/);
    await p.keyboard.press('Escape');
    await p.fill('#boardQuery','');
    if(id==='releases'){
      await p.check('#weights');
      await p.click('#board th:nth-child(3) button');
      await p.click('#boardMore');
      assert.equal(await p.locator('#boardRows tr:last-child td:last-child').textContent(),'—');
      assert(await p.evaluate(()=>[...document.querySelectorAll('#boardRows tr')].every(r=>r.textContent.includes('Open weights'))));
    }else{
      await p.click('#board th:last-child button');
      const times=await p.locator('#boardRows td:last-child').allTextContents();
      const seconds=times.map(v=>v.split(':').reduce((a,b)=>60*a+Number(b),0));
      assert.deepEqual(seconds,[...seconds].sort((a,b)=>a-b));
      await p.selectOption('#boardEffort',id==='daily'?'Max':'max',{force:true});
    }
    await p.fill('#boardQuery','DeepSeek');
    const visible=await p.innerText('#boardRows');
    const csv=await p.evaluate(async()=>await (await fetch(document.getElementById('boardCSV').href)).text());
    assert.match(csv,/DeepSeek/);
    await p.click('#boardShare');
    const link=await p.evaluate(()=>window.copied);
    await p.goto(base+'?'+new URL(link).searchParams+'#compare');
    assert.equal(await p.innerText('#boardRows'),visible);
    await select('frontier');
    assert(await p.isVisible('#rows'));
    assert(!(await p.isVisible('#board')));
   }
  }
  assert.deepEqual(errors,[]);
  console.log('Three independent sources x three viewport sizes passed');
 }finally{await browser.close()}
})();