'use strict';
// Run from the repository root with Playwright and Chromium installed.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    await page.route('https://**',route=>route.abort());
    const base=pathToFileURL('index.html').href;
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{
      value:{writeText:async text=>window.copied=text}
    }));
    await page.goto(base);
    await page.click('#unit button');
    assert.equal(await page.getAttribute('#unit','aria-sort'),'ascending');
    await page.press('#unit button','Enter');
    assert.equal(await page.getAttribute('#unit','aria-sort'),'descending');
    await page.click('#costUnit button');
    await page.click('#share');
    const url=await page.evaluate(()=>window.copied);
    await page.goto(url);
    assert.equal(await page.getAttribute('#costUnit','aria-sort'),'ascending');
    assert.equal(await page.locator('#rows tr:visible').count(),10);
    assert.equal(await page.innerText('#rows tr:first-child td:nth-child(3)'),'$0.092');

    for(const benchmark of ['frontier','general','materials','code']){
      await page.goto(base+'?test='+benchmark);
      for(let mode=0;mode<5;mode++){
        await page.selectOption('#mode',{index:mode});
        const results=await page.evaluate(()=>{
          const table=document.querySelector('.chart');
          const snapshot=()=>[document.getElementById('finding').innerText,
            ...Array.from(table.tBodies[0].rows,r=>r.cells[0].textContent).sort()];
          const before=snapshot();
          for(const column of [2,1,0]){
            const header=table.tHead.rows[0].cells[column];
            for(const direction of ['ascending','descending']){
              header.querySelector('button').click();
              if(header.getAttribute('aria-sort')!==direction) return 'Direction';
              if(JSON.stringify(snapshot())!==JSON.stringify(before)) return 'Row identity or summary';
              if(!column) continue;
              const values=Array.from(table.tBodies[0].rows,r=>parseFloat(r.cells[column].textContent.replace('$','')));
              const factor=direction==='ascending'?1:-1;
              if(values.some((v,i)=>i>0 && factor*(v-values[i-1])<0)) return 'Numeric order';
            }
          }
          return 'OK';
        });
        assert.equal(results,'OK',benchmark+' view '+mode+' · '+results);
      }
    }
    await page.goto(base);
    await page.click('#pickModels');
    for(const name of ['Opus 5.6','Sonnet 5.6','GPT-6.2 Sol','GPT-6.3 Astra']){
      await page.locator('#modelList label').filter({hasText:name}).locator('input').check();
    }
    await page.click('#donePicking');
    await page.click('#valueUnit button');
    const modelNames=()=>page.locator('#rows td:first-child').allTextContents();
    assert.deepEqual(await modelNames(),['Sonnet 5.6','GPT-6.2 Sol','Opus 5.6','GPT-6.3 Astra']);
    await page.click('#plot');
    assert.equal(await page.locator('#space .dot').count(),4);
    const efficient=page.getByRole('switch',{name:'Efficient only'});
    await efficient.focus();
    await page.keyboard.press('Space');
    assert(await efficient.isChecked());
    await page.click('#share');
    await page.goto(await page.evaluate(()=>window.copied));
    assert.equal(await page.locator('#space .dot').count(),2);
    await page.click('#bars');
    assert.deepEqual(await modelNames(),['Sonnet 5.6','Opus 5.6']);
    assert(await efficient.isChecked());
    await page.click('#efficientLabel');
    assert.equal(await page.locator('#rows tr').count(),4);
    await page.click('#efficientHint');
    assert.equal(await page.locator('#rows tr').count(),2);
    await page.click('#allModels');
    assert(!await efficient.isChecked());
    assert.equal(await page.locator('#chosen button').count(),0);
    assert(await page.locator('#allModels').isHidden());
    await page.goto(base+'?provider=google#usage');
    assert.equal(await page.locator('#measures tr').count(),10);
    await page.selectOption('#usageProvider','Cursor');
    assert.equal(await page.isVisible('#measuredUsage'),false);
    assert.match(await page.innerText('#officialRows'),/monthly pools/);
    await page.goto(base+'#usage');
    const clickColumn=(table,n)=>page.click(table+' th:nth-child('+n+') button');
    const values=selector=>page.locator(selector).allTextContents();
    for(let i=0;i<2;i++){
      await clickColumn('#meter',2);
      const readings=await values('#measures td:nth-child(2)');
      assert.equal(readings.at(-1),'No cap');
      assert.equal(readings[0],i?'71%':'2%');
    }
    await clickColumn('#meter',4);
    assert.equal((await values('#measures td:last-child'))[0],'15m 34s');
    await page.goto(base+'#api');
    assert.equal(await page.locator('#rates a').count(),31);
    for(const [input,name,rate] of [[100000,'Haiku','$0.1'],[100001,'Haiku','$0.5'],
      [199999,'Grok 4.7','$2'],[200000,'Grok 4.7','$4'],[272000,'GPT-6 Luna','$0.1'],[272001,'GPT-6 Luna','$0.2']]){
      await page.fill('#cached',String(input-10000));
      const row=page.locator('#rates tr').filter({hasText:name});
      assert.equal(await row.locator('td').nth(1).textContent(),rate);
    }
    await clickColumn('.api',5);
    await clickColumn('.api',5);
    await page.locator('#examples button').nth(1).click();
    assert.equal((await values('#rates td:first-child'))[0],'GPT-6.3 Astra');
    await page.fill('#output','200000');
    assert.equal((await values('#rates td:last-child')).at(-1),'Over limit');
    console.log('20 model views, keyboard, shared order, quota and dynamic pricing passed.');
  }finally{
    await browser.close();
  }
})();
