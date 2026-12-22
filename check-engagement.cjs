// Run offline with Node. All counter requests go to an in-memory recorder.
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('engagement.js','utf8');
function visit({tab='compare',privacy={},ref='https://example.org/path?private=1',offline=false}={}){
  const hits=[], hooks={}, timers=new Map();
  let time=0, id=0;
  const handler=(key,fn)=>(hooks[key]??=[]).push(fn);
  const emit=(key,event={})=>(hooks[key]||[]).forEach(fn=>fn(event));
  const controls={mode:{selectedIndex:0},a:{value:'Opus'},b:{value:'Sol'},analyticsNotice:{}};
  const document={
    referrer:ref,hidden:false,addEventListener:handler,getElementById:key=>controls[key],
    querySelector:()=>({hash:'#'+tab})
  };
  const location=new URL('https://smurfcat1234.github.io/model-cost-guide/?budget=private#secret');
  const context={
    document, location, navigator:privacy, URL, URLSearchParams, window:{addEventListener:handler},
    get:key=>controls[key],views:['effort','pair','model'],datasets:[[{model:'Sol'},{model:'Opus'}]],
    performance:{now:()=>time},setTimeout:(fn,ms)=>{timers.set(++id,[time+ms,fn]);return id},
    clearTimeout:key=>timers.delete(key),
    fetch:async(url,opts)=>{
      if(offline)throw Error('offline');
      const target=new URL(url);
      if(target.hostname==='api.github.com')return {ok:false};
      hits.push({target,opts,q:target.searchParams});
      return {ok:true};
    }
  };
  require('node:vm').runInNewContext(source,context);
  return {
    hits, controls, emit, document,
    go(name){tab=name;emit('guide:section')},
    click(name){emit('click',{target:{closest:()=>({hash:'#'+name})}})},
    wait(ms){
      time+=ms;
      for(const [key,[due,fn]] of timers)if(due<=time){timers.delete(key);fn()}
    },
    hide(value){document.hidden=value;emit('visibilitychange')},
    paths:()=>hits.filter(h=>!h.q.has('e')).map(h=>h.q.get('p')),
    events:()=>hits.filter(h=>h.q.get('e')==='1').map(h=>h.q.get('p'))
  };
}
const v=visit({tab:'usage'});
v.go('usage');v.click('usage');v.wait(12200);v.hide(true);v.wait(900000);
v.hide(false);v.wait(4000);v.go('plans');v.click('plans');v.go('compare');
assert.deepEqual(v.paths(),['/model-cost-guide/#usage','/model-cost-guide/#plans','/model-cost-guide/#compare']);
assert.deepEqual(v.events(),['Nav · Usage','Time · Usage · 10-29s','Time · Usage · 0-9s','Nav · Plans','Time · Plans · 0-9s']);
v.controls.mode.selectedIndex=1;v.emit('guide:comparison');v.wait(1999);
assert(!v.events().some(x=>x.startsWith('Pair')));
v.wait(1);v.controls.a.value='Sol';v.controls.b.value='Opus';v.emit('guide:comparison');v.wait(3000);
assert.deepEqual(v.events().filter(x=>x.startsWith('Pair')),['Pair · Opus vs Sol']);
v.controls.mode.selectedIndex=2;v.emit('guide:comparison');v.wait(2000);
assert(v.events().includes('Model · Sol'));
v.emit('guide:inspect',{detail:'Opus'});v.emit('guide:inspect',{detail:'secret'});
assert(v.events().includes('Plot · Opus'));
v.hide(true);const n=v.hits.length;v.emit('pagehide');assert.equal(v.hits.length,n);
assert.equal(v.hits[0].q.get('r'),'https://example.org/');
for(const [i,{target,opts,q}] of v.hits.entries()){
  assert.equal(target.origin,'https://sloth7.goatcounter.com');
  assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');
  assert(!/secret|private|budget/.test(target.href));
  if(i)assert(!q.has('r'));
}
for(const privacy of [{globalPrivacyControl:true},{webdriver:true},{doNotTrack:'1'}])
  assert.equal(visit({privacy}).hits.length,0);
for(const [ms,bucket] of [[9999,'0-9s'],[10000,'10-29s'],[30000,'30-59s'],[60000,'1-3m'],[180000,'3-10m'],[600000,'10m+']]){
  const test=visit();test.wait(ms);test.emit('pagehide');
  assert.deepEqual(test.events(),['Time · Models · '+bucket]);
}
visit({offline:true}).go('plans');
console.log('Section routing, clicks, visible time, pairs, inspections, private inputs and opt-outs passed.');
