// Run after node build/pages.cjs --sample. All network requests are intercepted.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('path'),{chromium}=require('playwright');
const root='https://smurfcat1234.github.io/model-cost-guide/';
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
const p=await b.newPage({reducedMotion:'reduce'});
const errors=[];
p.setDefaultTimeout(5000);
p.on('pageerror',e=>errors.push(e.message));
await p.route('**/*',r=>{
 const url=new URL(r.request().url());
 if(!url.href.startsWith(root))return r.abort();
 const target=path.resolve('_sample',url.pathname.slice('/model-cost-guide/'.length)||'index.html');
 if(!fs.existsSync(target))throw Error('Missing '+target);
 return r.fulfill({path:target});
});
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}}));
async function copied(){
 await p.click('#share');
 const link=await p.evaluate(()=>window.copied);
 assert(link.startsWith(root+'s/'),link);
 const before=await p.locator('#rows td:first-child').allTextContents();
 await p.goto(link,{waitUntil:'commit'}).catch(e=>{if(!e.message.includes('ERR_ABORTED'))throw e});
 await p.waitForURL(u=>u.pathname==='/model-cost-guide/'&&u.hash==='#compare');
 await p.waitForSelector('#share');
 assert.deepEqual(await p.locator('#rows td:first-child').allTextContents(),before);
 return link;
}
const {presets}=require('./cards.js');
await p.goto(root);
assert.equal(await p.locator('#compareFour,#crossFour,#quickFour,#claudeFour,#gptFour').count(),0);
assert.equal(await p.locator('#chosen button').count(),0);
assert(!await p.isChecked('#efficient'));
const preview=p.locator('#previewBody img');
let levels=0;
for(const [id,names] of Object.entries(presets)){
  if(await p.isVisible('#allModels'))await p.click('#allModels');
  await p.click('#pickModels');
  for(const name of names){
    await p.locator('#modelList label').filter({hasText:name}).locator('input').check();
  }
  await p.click('#donePicking');
  assert.deepEqual((await p.locator('#rows td:first-child').allTextContents()).sort(),[...names].sort());
  await p.click('#cardPreview summary');
  for(const level of ['Low','High','Xhigh','Max','Medium']){
    await p.getByRole('button',{name:level,exact:true}).first().click();
    if(id==='crossFour'&&level==='Max'){
      assert.match(await p.innerText('#selectionNote'),/Gemini 4 Neon/);
      assert(await p.isHidden('#cardPreview'));
      assert.equal(await p.locator('#rows tr').count(),3);
      continue;
    }
    if(!await p.locator('#cardPreview').evaluate(el=>el.open))await p.click('#cardPreview summary');
    await preview.waitFor();
    const src=await preview.getAttribute('src');
    assert(src.startsWith('s/'+level.toLowerCase()+'/'),src.slice(0,90));
    const alt=await preview.getAttribute('alt');
    assert(names.every(n=>alt.includes(n)));
    assert.equal(await p.locator('#rows img').count(),4);
    levels++;
  }
  for(const width of [320,390,768,1200]){
    await p.setViewportSize({width,height:850});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await p.click('#plot');
  assert.equal(await p.locator('.dot').count(),4);
  const href=await copied();
  assert(href.includes('/s/medium/'));
  assert.equal(await p.locator('#chosen button').count(),names.length);
  await p.click('#bars');
}
await p.click('#allModels');
assert.equal(await p.locator('#chosen button').count(),0);
await p.click('#pickModels');
for(const name of ['Opus 5.6','GPT-6.3 Astra','Gemini 4 Carbon','SWE-2.1','Sonnet 5.5']){
  await p.locator('#modelList label').filter({hasText:name}).locator('input').check();
}
await p.click('#donePicking');
await p.click('#cardPreview summary');
await preview.waitFor();
assert(await preview.evaluate(img=>img.src.startsWith('data:image/png')&&img.naturalHeight===511));
const [download]=await Promise.all([p.waitForEvent('download'),p.click('#previewBody a')]);
assert.equal(await download.failure(),null);
assert.equal(download.suggestedFilename(),'frontiercode-medium.png');
assert((await copied()).includes('/picks/comparison.html'));
assert.equal(await p.locator('#chosen button').count(),5);
assert.deepEqual(errors,[]);
console.log(levels+' numeric cards, 1 missing result, 16 layouts, 5 share round trips and custom PNG passed.');
}finally{await b.close()}
})();
