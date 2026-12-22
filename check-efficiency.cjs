'use strict';
const assert=require('node:assert/strict');
const read=file=>require('node:fs').readFileSync(file,'utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','));
const evaluate=require('./efficiency.js');
const brand=require('./brands.js');
const groups=new Map();
function add(dataset,model,level,score,cost){
  const id=dataset+'/'+level;
  assert(brand(model),model);
  assert(Math.abs(cost*1e4-Math.round(cost*1e4))<1e-7);
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push({model,level,score:+score,cost:+cost});
}
for(const [m,l,s,c] of read('frontier.csv'))add('Main',m,l,s,c);
for(const [d,m,l,s,,c] of read('benchmarks.csv'))add(d,m,l,s,c);
const compare=(rows,settings)=>evaluate(rows,settings,brand);
const medium=groups.get('Main/Medium');
const list=rows=>rows.map(r=>r.model).sort();
const strict=compare(medium);
assert.equal(medium.length,31);
assert.deepEqual(list(strict.visible),['GPT-6 Luna','GPT-6.1 Sol','Inkling 2 Small','Opus 5.6','Sonnet 5.6']);
const sol='GPT-6.2 Sol',excluded=strict.hidden.find(e=>e.row.model===sol);
assert.equal(excluded.best.model,'Sonnet 5.6');
assert.equal(excluded.required,16.11);
for(const premium of [0,10,16.1,16.11,20,30]){
  assert.equal(list(compare(medium,{premium}).visible).includes(sol),premium>=16.11);
}
const byProvider=compare(medium,{scope:'provider'}).visible;
assert.deepEqual(list(byProvider.filter(r=>brand(r.model)[3]==='OpenAI')),['GPT-6 Luna','GPT-6.1 Sol','GPT-6.2 Astra',sol]);
for(const [minimum,expected] of [[19,'Inkling 2 Small'],[30,'GPT-6.1 Sol'],[35,'Sonnet 5.6'],[46.6,'Sonnet 5.6'],[50,'Opus 5.6'],[56,undefined]]){
  assert.equal(compare(medium,{minimum}).cheapest?.model,expected);
}
const fake=(model,score,cost)=>({model,score,cost});
const equal=[fake('a',4,.5),fake('b',4,.5),fake('c',3,.5),fake('d',4,.6)];
assert.deepEqual(list(compare(equal).visible),['a','b']);
assert.deepEqual(list(compare(equal,{premium:20}).visible),['a','b','c','d']);
assert(!list(compare(equal,{premium:19.99}).visible).includes('d'));
assert.deepEqual(list(compare(equal,{scope:'provider'}).visible),['a','b','c','d']);
assert.deepEqual(list(compare([fake('a',5,0),...equal],{premium:1000}).visible),['a']);
// Independent pairwise test. Check ratios by cross multiplication, without rounding a threshold.
let checks=0;
for(const rows of groups.values())for(const scope of ['all','provider']){
  for(const minimum of [0,19,30,38.29,46.6,50,100])for(const premium of [0,0.01,10,16.1,16.11,20,30,100,250.25]){
    const result=compare(rows,{minimum,premium,scope});
    const expected=rows.filter(a=>a.score>=minimum&&!rows.some(b=>{
      if(scope==='provider'&&brand(a.model)[3]!==brand(b.model)[3])return false;
      if(premium===0)return b.cost<=a.cost&&b.score>=a.score&&(b.cost<a.cost||b.score>a.score);
      return b.score>=a.score&&Math.round(b.cost*10000)*Math.round(10000+premium*100)<Math.round(a.cost*10000)*10000;
    }));
    assert.deepEqual(result.visible,expected);
    assert.equal(result.hidden.length+expected.length,rows.length);
    for(const e of result.hidden){
      if(e.reason==='minimum'){assert(e.row.score<minimum);continue}
      assert(e.required>premium);
      assert(expected.includes(e.best)&&e.best.score>=e.row.score&&e.best.cost<=e.row.cost);
      if(scope==='provider')assert.equal(brand(e.best.model)[3],brand(e.row.model)[3]);
    }
    checks++;
  }
}
console.log(checks+' cases across '+groups.size+' benchmark/effort groups passed, plus ties, premium boundaries, free prices and reference models.');
