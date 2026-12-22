// Offline Chromium smoke tests. Run with the same dependencies as check-sort.cjs.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    const p=await browser.newPage({reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.abort());
    await p.goto(pathToFileURL('history.html').href);
    const choices=id=>p.locator(id+' option').allTextContents();
    const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
    const count=await p.evaluate(()=>snapshots.length);
    let runs=0;
    for(const width of [320,390,768,1200]){
      await p.setViewportSize({width,height:820});
      for(const family of await choices('#family')){
        await p.selectOption('#family',family);
        for(const effort of await choices('#effort')){
          await p.selectOption('#effort',effort);
          assert(await fits(),family+' '+width);
          assert(!/NaN|undefined/.test(await p.innerText('#release')));
          const bars=p.locator('#release i');
          assert(await bars.count()>=2);
          assert(await bars.evaluateAll(items=>items.every(i=>i.clientHeight>0)));
          runs++;
        }
      }
    }
    let selections=0;
    for(const measure of await choices('#measure')){
      await p.selectOption('#measure',measure);
      for(const model of await choices('#model')){
        await p.selectOption('#model',model);
        assert.equal(await p.locator('#archive>div').count(),count+1);
        assert(!/NaN|undefined/.test(await p.innerText('#archive')));
        selections++;
      }
    }
    await p.goto(pathToFileURL('index.html').href+'?test=frontier&view=pair&a=Opus+5.6&ea=Medium&b=GPT-6.3+Astra&eb=Medium#compare');
    for(const width of [320,390,768,1200]){
      await p.setViewportSize({width,height:820});
      const brands=await p.locator('#finding img').evaluateAll(imgs=>imgs.map(i=>i.naturalWidth&&i.title));
      assert.match(brands[0],/Claude/);
      assert.match(brands[1],/OpenAI/);
      assert(await fits());
    }
    assert.deepEqual(errors,[]);
    console.log(runs+' release layouts, '+selections+' archive selections and 4 branded pairs passed.');
  }finally{await browser.close()}
})();
