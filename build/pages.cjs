'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {core,key,slug,presets,supported}=require('../cards.js');
const {image,prepare,width,height}=require('./card-image.cjs');
const root='https://smurfcat1234.github.io/model-cost-guide/';
const sample=process.argv.includes('--sample');
const out=sample?'_sample':'_site';
const read=file=>fs.readFileSync(file,'utf8').trim();
const data=read('frontier.csv').split(/\r?\n/).slice(1).map(line=>{
  const [model,level,score,cost]=line.split(',');
  return {model,level,score:Number(score),cost:Number(cost)};
});
const models=[...new Set(data.map(r=>r.model))].sort();
const available=new Map(data.map(r=>[r.model+'|'+r.level,r]));
const visited=new Set();
let bytes=0,charts=0,rendered=0;
function put(file,data){
  bytes+=Buffer.byteLength(data);
  assert(bytes<850e6,'Preview budget exceeded. Review cohort sizes before deployment.');
  fs.writeFileSync(path.join(out,file),data);
}
function page(id,names,rows){
  const short=names.length<=3&&names.length?names.join(' vs '):names.length?names.length+' AI coding models':'AI coding model comparison';
  const title=rows?short+' · '+rows[0].level:short;
  const summary=rows?'FrontierCode 2.0 · Compare scores and cost per attempt at '+rows[0].level+' effort.':
    'Compare coding scores, reasoning effort and cost per task. Open the link for the selected settings.';
  const alt=rows?rows.map(r=>r.model+' '+r.score+'% at $'+r.cost).join(', '):names.join(', ')||summary;
  const url=root+'s/'+id;
  const params=new URLSearchParams({test:'frontier',view:rows?'effort':'peak'});
  if(rows)params.set('effort',rows[0].level);
  names.forEach(name=>params.append('model',name));
  // A crawler reads the static head. Browser navigation has a fixed, same-site destination.
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const tags={'og:type':'website','og:title':title,'og:description':summary,'og:url':url+'.html',
    'og:image':url+'.jpg?v=3','og:image:width':String(width),'og:image:height':String(height),
    'og:image:type':'image/jpeg','og:image:alt':alt,'twitter:card':'summary_large_image',
    'twitter:title':title,'twitter:description':summary,'twitter:image':url+'.jpg?v=3','twitter:image:alt':alt};
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>\n'+
    Object.entries(tags).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+esc(v)+'">').join('\n')+
    '\n<body style="color-scheme:dark light"><a href="../../?'+esc(params.toString())+'#compare">Open '+esc(title)+'</a>'+
    '<script>const target=new URL(document.links[0].href);if(location.search)target.search=location.search;location.replace(target.href)</script></body></html>';
}
function card(names,level){
  const id=key(names,level);
  assert(!visited.has(id),'Duplicate preview '+id);
  visited.add(id);
  if(sample && names.length && !Object.values(presets).some(group=>names.every(n=>group.includes(n))) &&
    !names.every(n=>[...presets.quickFour,'Gemini 4 Neon'].includes(n)))return;
  const rows=level?names.map(n=>available.get(n+'|'+level)).sort((a,b)=>b.score-a.score||a.cost-b.cost):null;
  if(rows)charts++;
  put('s/'+id+'.html',page(id,names,rows));
  put('s/'+id+'.jpg',image(names,rows));
  rendered++;
}
function combinations(picks=[],start=0){
  card(picks);
  const common=supported(picks);
  if(picks.length && (picks.length<=2 || common&&picks.length<=4)){
    for(const level of ['Low','Medium','High','Xhigh','Max','Minimal','None','Na']){
      if(picks.every(name=>available.has(name+'|'+level)))card(picks,level);
    }
  }
  if(!common && picks.length>=3)return;
  for(let i=start;i<models.length;i++){
    if(picks.length<3 || supported([...picks,models[i]]))combinations([...picks,models[i]],i+1);
  }
}
async function build(){
  assert.equal(new Set(models.map(slug)).size,models.length);
  for(const model of new Set([...core,...Object.values(presets).flat()]))assert(models.includes(model),model);
  for(const row of read('benchmarks.csv').split(/\r?\n/).slice(1))assert(models.includes(row.split(',')[1]));
  await prepare(models);
  fs.mkdirSync(out,{recursive:true});
  for(const file of fs.readdirSync('.').filter(f=>/\.(css|js|csv|svg|png)$/.test(f)||['.nojekyll','history.html','sitemap.xml'].includes(f))){
    fs.copyFileSync(file,path.join(out,file));
  }
  fs.cpSync('marks',path.join(out,'marks'),{recursive:true});
  put('index.html',read('index.html').replace('<head>','<head>\n<meta name="comparison-cards" content="static">'));
  for(const section of new Set(['picks',...data.map(r=>slug(r.level))])){
    fs.mkdirSync(path.join(out,'s',section),{recursive:true});
  }
  combinations();
  console.log({routes:visited.size,rendered,charts,bytes});
}
build().catch(e=>{console.error(e);process.exitCode=1});
