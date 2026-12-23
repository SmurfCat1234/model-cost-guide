'use strict';
try{if(localStorage.getItem('compare-theme')==='light')document.documentElement.dataset.theme='light'}catch{}
const el=id=>document.getElementById(id);
const latest=snapshots.at(-1);
const usd=n=>'$'+n.toFixed(4).replace(/0$/,'');
function node(tag,text){
  const n=document.createElement(tag);
  n.textContent=text;
  return n;
}
function row(parent,values,type='result'){
  const div=node('div','');
  div.className=type;
  div.append(...values.map(v=>v instanceof Node?v:node('span',v)));
  parent.append(div);
}
function options(id,values,fallback){
  const menu=el(id),prior=menu.value;
  menu.replaceChildren(...[...new Set(values)].map(value=>new Option(value,value)));
  if(values.includes(prior))menu.value=prior;
  else if(values.includes(fallback))menu.value=fallback;
}
function bar(label,ratio){
  const value=node('span',label);
  const track=node('i','');
  track.style.setProperty('--pct',100*ratio+'%');
  value.append(track);
  return value;
}
const families={
  Opus:['Opus 4.8','Opus 5','Opus 5.5','Opus 5.6'],
  Sonnet:['Sonnet 5.5','Sonnet 5.6'],
  'GPT Sol':['GPT-5.6 Sol','GPT-6 Sol','GPT-6.1 Sol','GPT-6.2 Sol'],
  'DeepSeek Flash':['DeepSeek V4.1 Flash 1017','DeepSeek V4.1 Flash 1214'],
  'GPT Astra':['GPT-6 Astra','GPT-6.2 Astra','GPT-6.3 Astra']
};
function releases(){
  const names=families[el('family').value],root=el('release');
  const levels=['Low','Medium','High','Xhigh','Max'].filter(level=>
    latest.scores.some(([m,e])=>names.includes(m)&&e===level));
  options('effort',levels,'Medium');
  const rows=names.map(m=>latest.scores.find(([n,e])=>m===n&&e===el('effort').value));
  root.replaceChildren();
  row(root,['Version','Score / 100','USD / attempt']);
  const max=Math.max(...rows.filter(Boolean).map(r=>r[3]));
  rows.forEach((r,i)=>{
    const model=node('span',names[i]);
    mark(model,names[i]);
    row(root,r?[model,bar(r[2].toFixed(2)+'%',r[2]/100),bar(usd(r[3]),r[3]/max)]:[model,'No result','—']);
  });
  const a=rows.at(-2),b=rows.at(-1);
  const signed=n=>(n>0?'+':'')+n.toFixed(2);
  el('gap').textContent=a&&b&&a[3]>0?b[0]+' vs '+a[0]+' · '+signed(b[2]-a[2])+' percentage points · '+signed((b[3]/a[3]-1)*100)+'% cost per attempt.':
    'The last two versions do not both report this effort.';
}
function archive(){
  const api=el('measure').selectedIndex===0,key=api?'api':'scores';
  const all=snapshots.flatMap(s=>s[key]);
  options('model',all.map(r=>r[0]).sort(),api?'Opus 5.5 / 5.6':'Opus 5.6');
  const model=el('model').value;
  el('levelLabel').hidden=api;
  if(!api)options('level',all.filter(r=>r[0]===model).map(r=>r[1]),'Medium');
  const root=el('archive');
  root.replaceChildren();
  row(root,api?['Date','Input','Cached','Output']:['Date','Score / 100','USD / attempt'],api?'rate':'result');
  for(const s of snapshots){
    const r=s[key].find(t=>t[0]===model&&(api||t[1]===el('level').value));
    if(!r){row(root,[s.date,'No record','—',...(api?['—']:[])],api?'rate':'result');continue}
    if(api){
      const link=node('a',s.date);
      link.href=r[4];
      row(root,[link,...r.slice(1,4).map(n=>'$'+n)],'rate');
    }else row(root,[s.date,r[2].toFixed(2)+'%',usd(r[3])]);
  }
  el('units').textContent=api?'USD per million tokens at the base rate. Dates link to vendor documentation. Long requests can cost more.':
    'FrontierCode 2.0 Main. A revised result may reflect a change in pricing or evaluation conditions.';
}
el('coverage').textContent=snapshots.length===1?'One observation so far. A trend needs at least two dates.':
  'Each date shows what the guide listed at the time. A missing value is not zero.';
el('date').textContent=latest.date;
for(const s of [...snapshots].reverse()){
  const item=node('li','');
  item.append(node('time',s.date),' '+s.note);
  const next=[...el('notes').children].find(li=>li.querySelector('time').textContent<s.date);
  el('notes').insertBefore(item,next||null);
}
el('family').onchange=el('effort').onchange=releases;
el('measure').onchange=el('model').onchange=el('level').onchange=archive;
releases();
archive();
