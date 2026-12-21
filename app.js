'use strict';
const get = id => document.getElementById(id);
const levels = ['Low', 'Medium', 'High', 'Xhigh', 'Max'];
const tests = ['code', 'general', 'materials'];
const views = ['effort', 'pair', 'model', 'peak'];
const params = new URLSearchParams(location.search);
const money = n => '$' + n.toFixed(2);
const notes = [
  'Cognition uses 132 tasks derived from real pull requests. The score averages five attempts per task. Blocking failures earn zero. Weighted checks include correctness, scope and test coverage. A score of 56% does not predict 56 successful fixes in 100 requests. Cost covers one autonomous attempt, including the work of reading, editing and testing. Anthropic repriced Claude runs using reported token counts.',
  'Artificial Analysis combines nine evaluations across four equally weighted areas — coding, knowledge work, science and general knowledge. The score is an index. Anthropic estimated both 5.6 costs from AA token counts, so live AA prices may differ. For example, the AA release listing spans $1.42–$11.37 for Opus 5.6 on Dec 21, versus $1.69–$12.39 in the launch chart.',
  'Anthropic tested only Claude models without tools and averaged five trials. Four sections receive equal weight even though they contain different numbers of problems. Costs assume perfect caching. These results cannot rank GPT or Gemini, or predict day-to-day coding quality.'
];
const byEffort = get('levels');
let effort = levels.includes(params.get('effort')) ? params.get('effort') : 'Medium';
get('test').selectedIndex = Math.max(0, tests.indexOf(params.get('test')));
get('mode').selectedIndex = Math.max(0, views.indexOf(params.get('view')));
function options(id, items, requested, fallback) {
  const el = get(id);
  el.replaceChildren(...items.map(item => new Option(item, item)));
  el.value = items.includes(requested) ? requested : fallback;
}
function syncModels(initial = false) {
  const points = series[get('test').selectedIndex];
  const models = Object.keys(points);
  for (const id of ['a','b']) {
    const pick = key => initial ? params.get(key) : get(key).value;
    const second = points['GPT-6.2 Sol'] ? 'GPT-6.2 Sol' : 'Fable 5.2';
    options(id, models, pick(id), id === 'a' ? 'Opus 5.6' : second);
    const range = levels.slice(0, points[get(id).value].length);
    options('e'+id, range, pick('e'+id), 'Medium');
  }
  draw();
}
function metric(row, value, ratio, type) {
  const cell = row.insertCell();
  cell.textContent = value;
  const bar = document.createElement('span');
  bar.className = type;
  bar.style.setProperty('--bar', ratio * 100 + '%');
  cell.append(bar);
}
function draw() {
  const k = get('test').selectedIndex, mode = get('mode').selectedIndex;
  const group = series[k], rows = [];
  byEffort.hidden = mode !== 0;
  get('pair').hidden = mode !== 1 && mode !== 2;
  get('second').hidden = get('eaLabel').hidden = mode !== 1;
  for (const b of byEffort.children) b.setAttribute('aria-pressed', b.textContent === effort);
  const add = (model, i) => {
    const point = group[model][i];
    if (point) rows.push({model, level:levels[i], score:point[0], cost:point[1]});
  };
  if (mode === 1) {
    for (const id of ['a','b']) add(get(id).value, get('e'+id).selectedIndex);
  } else if (mode === 2) {
    levels.forEach((_, i) => add(get('a').value, i));
  } else {
    for (const [model, points] of Object.entries(group)) {
      const best = Math.max(...points.map(p => p[0]));
      add(model, mode === 0 ? levels.indexOf(effort) : points.findIndex(p => p[0] === best));
    }
    rows.sort((x,y) => y.score - x.score || x.cost - y.cost);
  }
  const top = rows.reduce((x,y) => x.score >= y.score ? x : y);
  const max = Math.max(...rows.map(r => r.cost));
  const format = n => n.toFixed(k === 1 ? 0 : 1) + (k === 0 ? '%' : '');
  const gap = (a,b) => Math.abs(a.score-b.score).toFixed(k===1?0:1) + (k===0?' percentage points':' points');
  const label = row => row.model+' '+row.level;
  let insight = '';
  if (mode === 1) {
    const [a,b] = rows;
    const direction = a.score === b.score ? 'ties B' : 'scores '+gap(a,b)+(a.score>b.score?' above':' below')+' B';
    insight = 'A '+direction+' and costs '+(a.cost/b.cost).toFixed(2)+'× as much per task.';
  } else if (mode === 2) {
    const last = rows.at(-1), medium = rows[1];
    insight = last.level+' costs '+(last.cost/medium.cost).toFixed(2)+'× as much as Medium. Highest observed score at '+top.level+'.';
  } else {
    const prev = rows.find(r => r.model==='Opus 5.5');
    const current = rows.find(r => r.model==='Opus 5.6');
    const change = (current.cost / prev.cost - 1) * 100;
    insight = label(top)+' leads at '+format(top.score)+'. Opus 5.6 gains '+gap(current,prev)+' over 5.5 and costs '+Math.abs(change).toFixed(1)+'% '+(change>0?'more':'less')+'.';
  }
  get('finding').textContent = insight;
  get('dimension').textContent = ['Model','Configuration','Effort','Highest score'][mode];
  get('unit').textContent = k===1?'Index ↑':'Score ↑';
  get('costUnit').textContent = k===0?'USD / attempt ↓':'USD / task ↓';
  const body = get('rows');
  body.replaceChildren();
  rows.forEach((r,i) => {
    const tr=body.insertRow(), title=tr.insertCell();
    title.textContent = mode===2 ? r.level : (mode===1 ? (i?'B · ':'A · ') : '') + r.model;
    if (mode===1 || mode===3) {
      const desc=document.createElement('small');
      desc.textContent=r.level;
      title.append(desc);
    }
    metric(tr,format(r.score),r.score/70,'score');
    metric(tr,money(r.cost),r.cost/max,'cost');
  });
  const warn = ['USD estimates use API prices. Subscription meters are measured separately.'];
  if (mode===0 && effort==='Max' && k<2) warn.push('Gemini Max was not listed.');
  if (k===0 && rows.some(r=>r.level==='Max' && r.model==='Opus 5.6')) warn.push('Opus 5.6 Max includes 629 of 660 attempts. The other 31 were ungraded.');
  get('warning').textContent = warn.join(' ');
  get('explain').textContent = notes[k];
  get('copyResult').replaceChildren();
}
for (const name of levels) {
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{ effort=name; draw(); };
  byEffort.append(button);
}
for(const id of ['test','a','b']) get(id).onchange=()=>syncModels();
for(const id of ['mode','ea','eb']) get(id).onchange=draw;
syncModels(true);
get('share').onclick=async()=>{
  const url=new URL(location.href);
  const mode=get('mode').selectedIndex;
  url.search=new URLSearchParams({test:tests[get('test').selectedIndex], view:views[mode]});
  if(mode===0) url.searchParams.set('effort',effort);
  for(const key of mode===1?['a','ea','b','eb']:mode===2?['a']:[]) url.searchParams.set(key,get(key).value);
  url.hash='compare';
  const result=get('copyResult');
  try {
    await navigator.clipboard.writeText(url.href);
    result.textContent='Comparison link copied.';
  } catch {
    const field=document.createElement('input');
    field.readOnly=true;field.value=url.href;field.setAttribute('aria-label','Comparison link');
    result.replaceChildren(field);field.select();
  }
};
const monthly100 = [
  ['Opus 5.5','Low','10%','1%','23m 43s'],
  ['Opus 5.5','Medium','16%','1%','40m 35s'],
  ['Opus 5.5','High','31%','2%','66m 26s'],
  ['Sonnet 5.5','Medium','14%','1%','39m 00s'],
  ['Sonnet 5.5','High','19%','1%','52m 41s'],
  ['Fable 5.2','Medium','71%','5%','64m 39s'],
  ['GPT-6.2 Sol','Low','No cap','<1%','34m 32s'],
  ['GPT-6.2 Sol','Medium','No cap','<1%','68m 53s'],
  ['GPT-6.2 Sol','High','No cap','1%','109m 41s']
];
const monthly20 = [
  ['Opus 5.5','Low','46%','4%','29m 47s'],
  ['Opus 5.5','Medium','68%','6%','47m 14s'],
  ['Opus 5.5','High','99%','9%','70m 31s'],
  ['Sonnet 5.5','Medium','33%','3%','22m 06s'],
  ['Sonnet 5.5','High','53%','4%','38m 40s'],
  ['GPT-6.2 Sol','Low','31%','5%','36m 00s'],
  ['GPT-6.2 Sol','Medium','48%','8%','67m 55s'],
  ['GPT-6.2 Sol','High','64%','10%','111m 15s'],
  ['GPT-6.3 Astra','Low','32%','4%','33m 55s'],
  ['GPT-6.3 Astra','Medium','42%','6%','38m 23s'],
  ['GPT-6.3 Astra','High','85%','12%','92m 48s']
];
function plan(index){
  [...get('tiers').children].forEach((b,i)=>b.setAttribute('aria-pressed',index===i));
  const target=get('measures');target.replaceChildren();
  for(const [name,eff,...values] of index?monthly20:monthly100) {
    const row=target.insertRow(), model=row.insertCell(), hint=document.createElement('small');
    model.textContent=name;hint.textContent=eff;model.append(hint);
    for(const value of values) row.insertCell().textContent=value;
  }
  get('planNote').textContent=(index?'Claude Pro and ChatGPT Plus.':'Claude Max and ChatGPT Pro 100. No five-hour cap on Pro 100. Astra 6.3 was absent from this tier.')+' No matched Opus or Sonnet 5.6 readings. Xhigh and Max effort are unreported for these models.';
}
[...get('tiers').children].forEach((b,i)=>b.onclick=()=>plan(i));
plan(0);
function calculate(){
  const result=get('normal'), inputs=['session','week','minutes'].map(get);
  if(inputs.some(el=>el.value==='' || !el.validity.valid)){
    result.textContent='Enter changes from 0 to 100 and a duration from 0.01 to 300 minutes.';return;
  }
  const [s,w,t]=inputs.map(el=>el.valueAsNumber);
  const f=get('double').checked?2:1;
  const pct=v=>v?Number((v*f).toPrecision(4))+'%':'unresolved';
  const limited=Math.min(100/(s*f),300/t);
  const count=s ? Math.floor(limited + 1e-10) : null;
  result.textContent='Normal rate per batch · Five-hour '+pct(s)+' · Weekly '+pct(w)+'. '+
    (count===null?'Five-hour capacity unknown.':'A fresh five-hour window alone fits about '+count+' full batches ('+Number((count*t).toFixed(2))+' active minutes).')+
    (w*f>100?' This batch also exceeds a normal full week.':'');
}
for (const id of ['session','week','minutes','double']) get(id).oninput=calculate;
calculate();
function billing(){
  const total=Number(get('claude').value)+Number(get('gpt').value);
  get('bill').textContent='$'+total+' / month · $'+(total*12).toLocaleString('en-US')+' / year · $'+((200-total)*12).toLocaleString('en-US')+' saved per year vs. two $100 plans';
}
get('claude').onchange=get('gpt').onchange=billing;
billing();
