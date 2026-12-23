'use strict';
const get = id => document.getElementById(id);
const levels = ['Low', 'Medium', 'High', 'Xhigh', 'Max'];
const tests = ['code', 'general', 'materials','frontier'];
const views = ['effort', 'pair', 'model', 'peak','limit'];
const params = new URLSearchParams(location.search);
const notes = [
  'Cognition uses 132 tasks derived from real pull requests. The score averages five attempts per task. Blocking failures earn zero. Weighted checks include correctness, scope and test coverage. A score of 56% does not predict 56 successful fixes in 100 requests. Cost covers one autonomous attempt, including the work of reading, editing and testing. Anthropic repriced Claude runs using reported token counts.',
  'Artificial Analysis combines nine evaluations across four equally weighted areas — coding, knowledge work, science and general knowledge. The score is an index. Anthropic estimated both 5.6 costs from AA token counts, so live AA prices may differ. On Dec 22, AA listed $1.44–$11.56 per task for Opus 5.6 and $0.56–$7.89 for Sonnet 5.6 across five effort levels. The chart retains the launch estimates.',
  'Anthropic tested only Claude models without tools and averaged five trials. Four sections receive equal weight even though they contain different numbers of problems. Costs assume perfect caching. These results cannot rank GPT or Gemini, or predict day-to-day coding quality.'
];
notes.push(notes[0].split('Anthropic repriced')[0]+' Cognition uses public API rates and discounts. Tests use different coding tools. The CSV includes pass rates and output token counts. Only reported effort settings appear in the table.');
const datasets=series.map(group=>Object.entries(group).flatMap(([model,points])=>
  points.map(([score,cost],i)=>({model,level:levels[i],score,cost}))));
datasets.push(frontier.map(([model,level,score,cost])=>({model,level,score,cost})));
// Snapshot takeaways cover each full benchmark, even when the user filters the table.
const findings = [
  [
    ['At Medium, Opus improved on both measures.', 'Opus 5.6 scored 56.0% at $1.35 per attempt versus 31.4% at $1.70 for 5.5. That is 24.6 percentage points higher at about 21% lower cost. Subscription savings remain unmeasured.'],
    ['Max cost 9.4× as much as Medium.', 'Both scored 56.0% on the rounded Opus 5.6 chart. Xhigh reached 57.6% at $3.12. Small score gaps may be noise, and 31 of 660 Max attempts were ungraded.'],
    ['The cheaper option depends on the task.', 'At Medium, Sonnet 5.6 scored 46.6% at $0.59 and Sol 6.2 scored 38.3% at $0.69. On the general index, Sol cost $0.47 versus $0.85 for Sonnet, with only one point between them.']
  ],[
    ['Coding accounts for one quarter of the index.', 'The other three quarters cover knowledge work, science and general knowledge. A higher index can coexist with a lower coding score.'],
    ['Two settings reached 61.', 'Opus 5.6 High averaged $2.54 per task and Astra 6.3 Max averaged $8.06. The index gives both the same rounded score. Individual tasks can favor either model.'],
    ['Extra effort had a different payoff here.', 'Opus 5.6 rose from 59 at Medium to 65 at Max. Its estimated cost rose from $1.91 to $12.39. The launch chart uses Anthropic’s estimates for 5.6.']
  ],[
    ['Opus 5.6 led at Max.', 'It scored 56.6 for $3.58 per task. Fable 5.2 scored 54.1 for $10.16. These are internal benchmark points.'],
    ['The ranking changes with effort.', 'Opus 5.6 Medium scored 46.0, close to Opus 5.5 Max at 46.3. Their estimated costs were $0.16 and $3.72.'],
    ['Only Claude models were tested.', 'The runs used no tools and assumed perfect caching. This comparison cannot establish a winner across vendors.']
  ],[
    ['A score and a pass rate answer different questions.', 'Opus 5.6 Xhigh scored 57.60%, with a 62.27% pass rate. Passing the required checks still leaves room to lose points on quality. The CSV contains both measures.'],
    ['At Medium, Opus improved on both measures.', 'Opus 5.6 scored 55.99% at $1.348 versus 31.43% at $1.699 for 5.5. That is 24.56 percentage points higher at about 21% lower cost. Subscription savings remain unmeasured.'],
    ['Missing effort settings affect the ranking.', 'Neither DeepSeek V4.1 Flash revision has a Medium result. Choose Low, High or Max to compare 1017 and 1214, or “Best score per model” to see all 41 models. The API calculator uses 1214.']
  ]
];
function showFindings(k){
  get('evidenceLabel').textContent=get('test').selectedOptions[0].text+' · Full results, including settings outside the current selection.';
  get('evidence').replaceChildren(...findings[k].map(([title,body])=>{
    const item=document.createElement('li'), lead=document.createElement('strong');
    lead.textContent=title;
    item.append(lead,' '+body);
    return item;
  }));
}
const guidance=[
  ['Sonnet 5.6 Medium for small patches in Claude Code, or Sol 6.2 Medium if you already have Codex. Give it one change and a test to pass.', 'a fix needs several corrections. Try Opus 5.6 Medium on the same failing test before paying for Max effort.'],
  ['Opus 5.6 Medium and a reproducible failure. Ask for the smallest patch and evidence that the test fails before the change and passes afterward.', 'the explanation misses a known failure path. Try High or Xhigh, or give a second model the original issue and diff for an independent review. Verify its claims against the code.'],
  ['a file map and a focused question. Keep the relevant files, requirements and tests together. Save decisions and unresolved issues before a long session is summarized.', 'the model repeatedly asks for details that it read earlier. Check the active window, then compare a focused reread with a larger context on the same task.'],
  ['a plan you already have. Try a short draft and a source-based question you can check. Look at the citations and how much rewriting you need.', 'you routinely hit a file limit or spend longer fixing answers than drafting them. Test a higher tier on those exact examples.'],
  ['your busiest normal week. Compare the five-hour meter with the weekly one, and track how often a limit actually stops useful work.', 'one limit repeatedly stops you. Compare a plan that addresses that limit with the cost of waiting. Check a full week after the holiday offer before renewing for higher capacity.']
];
function guide(){
  const [start,rethink]=guidance[get('goal').selectedIndex];
  get('start').textContent=start;
  get('rethink').textContent=rethink;
}
get('goal').onchange=guide;
guide();
function holidayLabel(now){
  if(now<Date.parse('2026-12-21T11:00:00-08:00')) return 'Scheduled · Pacific time';
  if(now<Date.parse('2026-12-25T00:00:00-08:00')) return 'Offer period · Check your account for the one-time reset';
  if(now<Date.parse('2027-01-03T16:00:00-08:00')) return 'Offer period · The one-time reset has expired';
  return 'Offer ended · Use the adjustment only for eligible historical readings';
}
function showPeriod(){get('offerStatus').textContent=holidayLabel(Date.now())}
showPeriod();
document.addEventListener('visibilitychange',showPeriod);
const byEffort = get('levels');
let effort = levels.includes(params.get('effort')) ? params.get('effort') : 'Medium';
// Archived links keep the original pricing. New comparisons start with Cognition.
if(params.get('test')==='code') get('test').add(new Option('Launch archive · Anthropic','code'));
get('test').value=tests.includes(params.get('test')) ? params.get('test') : 'frontier';
const dataIndex=()=>tests.indexOf(get('test').value);
get('mode').selectedIndex = Math.max(0, views.indexOf(params.get('view')));
function options(id, items, requested, fallback) {
  const el = get(id);
  el.replaceChildren(...items.map(item => new Option(item, item)));
  el.value = items.includes(requested) ? requested : fallback;
}
if(params.has('limit')) get('limit').value=params.get('limit');
function syncModels(initial = false) {
  if (dataIndex()<0) return;
  get('compare').classList.remove('external');
  const data=datasets[dataIndex()];
  const models=[...new Set(data.map(row=>row.model))].sort();
  for (const id of ['a','b']) {
    const pick = key => initial ? params.get(key) : get(key).value;
    const second = models.includes('GPT-6.2 Sol') ? 'GPT-6.2 Sol' : 'Fable 5.2';
    options(id, models, pick(id), id === 'a' ? 'Opus 5.6' : second);
    const range = data.filter(r=>r.model===get(id).value).map(r=>r.level);
    options('e'+id, range, pick('e'+id),range.includes('Medium')?'Medium':range[0]);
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
function highlight(icon,label,name,value,results){
  const card=document.createElement('div');
  card.innerHTML=icon+'<div><small></small><strong></strong></div><b></b>';
  card.querySelector('small').textContent=label;
  card.querySelector('strong').textContent=name;
  const representatives=new Map(results.map(r=>[brandFor(r.model)?.[1],r.model]));
  for(const model of [...representatives.values()].slice(0,3).reverse()){
    mark(card.querySelector('strong'),model);
  }
  card.querySelector('b').textContent=value;
  return card;
}
// An absolute label near the right edge otherwise shrinks to the remaining pixels.
function positionLabel(tooltip,dot){
  const space=get('space');
  const width=space.clientWidth, x=dot.offsetLeft, y=dot.offsetTop+dot.offsetHeight;
  const left=Math.max(0,Math.min(x-tooltip.offsetWidth/2,width-tooltip.offsetWidth));
  tooltip.style.left=left+'px';
  tooltip.style.bottom='auto';
  tooltip.style.top=(y>tooltip.offsetHeight+20?y-tooltip.offsetHeight-18:y+18)+'px';
}
new ResizeObserver(()=>{
  const tag=get('space').querySelector('.pointName');
  const dot=get('space').querySelector('[aria-pressed=true]');
  if(tag && dot)positionLabel(tag,dot);
}).observe(get('space'));

let plot=params.get('chart')==='plot';
function drawPlot(rows,format,price,coding){
  const show=plot && rows.length>0;
  get('scatter').hidden=!show;
  document.querySelector('.chart').hidden=show;
  get('plot').setAttribute('aria-pressed',plot);
  get('bars').setAttribute('aria-pressed',!plot);
  if(!show){
    get('space').replaceChildren();get('point').replaceChildren();
    return;
  }
  const space=get('space'), pick=get('point');
  space.replaceChildren();
  const caption=r=>r.model+' · '+r.level+' · '+format(r.score)+' · '+price(r.cost);
  pick.replaceChildren(...rows.map((r,i)=>new Option(caption(r),i)));
  const cap=Math.max(...rows.map(r=>r.cost));
  const xMax=Math.ceil(cap*10)/10;
  const unit=dataIndex()===1?'Index':'Score'+(coding?' (%)':'');
  get('axis').textContent=(coding?'Cost per attempt':'Cost per task')+' (USD, linear scale)';
  function tick(x,y,text,cls){
    const el=document.createElement('span');
    el.className=cls;el.textContent=text;
    el.style.left=x+'%';el.style.bottom=y+'%';space.append(el);
  }
  for(let i=0;i<=4;i++)tick(i*25,0,'$'+Number((xMax*i/4).toFixed(2)),'xtick');
  for(let i=0;i<=7;i++)tick(0,i*100/7,i*10,'ytick');
  tick(0,100,unit,'ylabel');
  const dots=rows.map((r,i)=>{
    const dot=document.createElement('button');
    dot.className='dot';
    mark(dot,r.model);
    dot.setAttribute('aria-label',caption(r));
    dot.style.left=r.cost/xMax*100+'%';dot.style.bottom=r.score/70*100+'%';
    dot.onfocus=()=>selectPoint(i);
    dot.onclick=()=>{selectPoint(i);inspect(i)};
    dot.onpointerenter=e=>{if(e.pointerType==='mouse')selectPoint(i)};
    space.append(dot);
    return dot;
  });
  const legend=document.querySelector('.legend');
  legend.replaceChildren();
  for(const brand of new Set(rows.map(r=>brandFor(r.model)).filter(Boolean))) {
    const key=document.createElement('span');
    key.textContent=brand[2];
    mark(key,rows.find(r=>brandFor(r.model)===brand).model);
    legend.append(key);
  }
  function selectPoint(i){
    pick.selectedIndex=i;
    pick.dispatchEvent(new Event('input',{bubbles:true}));
    const tag=space.querySelector('.pointName');
    if(tag)tag.remove();
    const r=rows[i];
    tick(0,0,r.model+' · '+r.level,'pointName');
    const tooltip=space.querySelector('.pointName');
    mark(tooltip,r.model);
    positionLabel(tooltip,dots[i]);
    dots.forEach((d,j)=>d.setAttribute('aria-pressed',j===i));
  }
  function inspect(i){
    window.dispatchEvent(new CustomEvent('guide:inspect',{detail:rows[i].model}));
  }
  pick.onchange=()=>{selectPoint(pick.selectedIndex);inspect(pick.selectedIndex)};
  selectPoint(0);
}
for(const id of ['bars','plot'])get(id).onclick=()=>{
  plot=id==='plot';draw();
};
const effortOrder=['None','Minimal',...levels];
function configuration(model,level){
  const rank=effortOrder.indexOf(level);
  return model+' / '+(rank<0?99:rank);
}
const filterModels=modelFilter(params,draw);
const pointsPerDollar=r=>r.cost>0?r.score/r.cost:null;
const barSort=sortableTable('rows',{
  name:r=>configuration(r.model,r.level),score:r=>r.score,cost:r=>r.cost,value:pointsPerDollar
},draw,params);
const previewCount=10;
let expandedRows=params.get('rows')==='all';
function setRowScope(total, canExpand){
  const top=barSort.active?.key==='score' && barSort.active.dir==='desc';
  const shortened=canExpand && total>previewCount && !expandedRows;
  for(const [i,row] of Array.from(get('rows').rows).entries())row.hidden=shortened && i>=previewCount;
  for(const button of [get('showAll'),get('moreRows')]){
    button.hidden=!canExpand || total<=previewCount;
    button.setAttribute('aria-expanded',String(!shortened));
    button.textContent=shortened?'Show all '+total:(top?'Show top ':'Show first ')+previewCount;
  }
  get('rankStatus').textContent=shortened?(top?'Top ':'First ')+previewCount+' of '+total+' results':total+' results';
}
function toggleRows(e){
  expandedRows=!expandedRows;
  setRowScope(get('rows').rows.length,true);
  if(!expandedRows && e.currentTarget===get('moreRows')){
    get('rankBar').scrollIntoView({block:'center'});
    get('showAll').focus({preventScroll:true});
  }
}
get('showAll').onclick=get('moreRows').onclick=toggleRows;
get('bestAll').onclick=()=>{
  get('test').value='frontier';
  get('mode').selectedIndex=3;
  filterModels.clear();plot=false;expandedRows=true;
  get('test').dispatchEvent(new Event('change',{bubbles:true}));
  get('rankBar').scrollIntoView({block:'center'});
};
function draw() {
  if(dataIndex()<0)return;
  const k = dataIndex(), mode = get('mode').selectedIndex;
  const ranked=mode===0 || mode>=3;
  const all=filterModels.filter(k,datasets[k],ranked), limit=get('limit').valueAsNumber;
  const expanded=k===3, coding=k===0||expanded;
  const price=n=>'$'+(expanded ? n.toFixed(4).replace(/0$/,'') : n.toFixed(2));
  const format=n=>n.toFixed(expanded?2:k===1?0:1)+(coding?'%':'');
  const order=(x,y)=>y.score-x.score || x.cost-y.cost;
  byEffort.hidden = mode !== 0;
  get('limitBox').hidden=mode!==4;
  get('pair').hidden = mode !== 1 && mode !== 2;
  get('second').hidden = get('eaLabel').hidden = mode !== 1;
  for (const b of byEffort.children) b.setAttribute('aria-pressed', b.textContent === effort);
  let rows;
  if(mode===0) rows=all.filter(r=>r.level===effort).sort(order);
  if(mode===1) rows=['a','b'].map(id=>all.find(r=>r.model===get(id).value && r.level===get('e'+id).value));
  if(mode===2) rows=all.filter(r=>r.model===get('a').value);
  if(mode>=3) {
    const eligible=all.filter(r=>mode===3||r.cost<=limit).sort(order);
    rows=eligible.filter((r,i)=>eligible.findIndex(v=>v.model===r.model)===i);
  }
  // Preview the selection before applying the optional efficiency filter, as Copy link does.
  comparisonPreview(expanded && mode===0 && get('chosen').childElementCount>0 && rows.length===get('chosen').childElementCount,rows);
  const matched=rows.length;
  rows=filterModels.frontier(rows,ranked,format,price);
  const max = Math.max(...rows.map(r => r.cost));
  const gap = (a,b) => Math.abs(a.score-b.score).toFixed(expanded?2:k===1?0:1)+(coding?' percentage points':' points');
  const summary=get('finding');
  summary.replaceChildren();
  get('rankGuide').hidden=!coding;
  get('rankBar').hidden=!coding;
  // Sort only the bar display. Plot selection, A/B identity and winners use the original rows.
  const labels=[['Model','Configuration','Effort','Model & effort','Model & effort'][mode],
    k===1?'Index':'Score',coding?'Cost / attempt':'Cost / task'];
  const ordered=barSort.order(rows.map((r,index)=>({...r,index})),ranked?{key:'score',dir:'desc'}:null,labels);
  const modelCount=new Set(all.map(r=>r.model)).size;
  const scope=mode===0 ? effort+' · '+matched+' of '+modelCount+' models report this effort'
    : mode===1 ? 'Selected configurations'
    : mode===2 ? get('a').value+' · Reported efforts'
    : mode===3 ? 'Highest score per model across reported efforts'
    : 'Highest score per model within your cost limit';
  const sort=barSort.active;
  const direction=sort?.dir==='asc'?'ascending':'descending';
  const sortNote=plot||!sort?'':ranked&&sort.key==='score'&&sort.dir==='desc'?' · Higher score first, then lower cost':
    ' · '+({name:labels[0],score:labels[1],cost:'Cost',value:'Points per dollar'})[sort.key]+' '+direction;
  get('rankScope').textContent=scope+sortNote+(expanded?' · Cognition':' · Anthropic launch prices');
  get('resultTitle').textContent=['FrontierCode · Launch archive','Intelligence Index','Materials science','FrontierCode 2.0'][k];
  let insight;
  if(!rows.length){
    insight=matched?'No results meet the minimum score. Lower it in efficiency settings or turn off Efficient only.':mode===0?'No selected model reports this effort. Try a different effort or reset the filters.':Number.isFinite(limit)&&limit>=0?'No result within this limit. Lowest listed cost is '+price(Math.min(...all.map(r=>r.cost)))+'.':'Enter a nonnegative dollar amount.';
  } else if(mode===1){
    const [a,b]=rows;
    const direction=a.score===b.score?'has the same score as B':'scores '+gap(a,b)+(a.score>b.score?' above':' below')+' B';
    const delta=(a.cost/b.cost-1)*100;
    insight='A '+direction+' and costs '+(delta===0?'the same.':Math.abs(delta).toFixed(1)+'% '+(delta>0?'more.':'less.'));
  } else {
    const best=[...rows].sort(order)[0];
    const cheap=[...rows].sort((a,b)=>a.cost-b.cost)[0];
    const title=r=>mode===2?r.level:mode===0?r.model:r.model+' '+r.level;
    const winners=rows.filter(r=>r.score===best.score);
    const cheapest=rows.filter(r=>r.cost===cheap.cost);
    const label=list=>list.length>1?list.length+' tied':title(list[0]);
    summary.append(
      highlight('<svg class="ico cup" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 6m11-6h4q0 7-5 6m-5 4v5m-4 1h8"/></svg>',k===1?'Highest index':'Highest score',label(winners),format(best.score),winners),
      highlight('<svg class="ico coin" aria-hidden="true" viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v2m0 8v2"/></svg>',expanded && ranked && rows.length>previewCount?'Lowest cost across '+rows.length:'Lowest cost',label(cheapest),price(cheap.cost),cheapest));
  }
  if(insight)summary.textContent=insight;
  // Two chosen rows already show both values and logos in Bars.
  summary.hidden=ranked && modelCount===2 && rows.length===2 && !plot;
  drawPlot(rows,format,price,coding);
  const body=get('rows');
  body.replaceChildren();
  ordered.forEach((r,i)=>{
    const row=body.insertRow(), title=row.insertCell();
    title.textContent=mode===2?r.level:(mode===1?(r.index?'B · ':'A · '):'')+r.model;
    if(mode===1 || mode>=3){
      const hint=document.createElement('small');
      hint.textContent=r.level;title.append(hint);
    }
    if(expanded && ranked)title.dataset.rank=i+1;
    decorateCell(title,r.model);
    if(window.inspectModel)window.inspectModel(title,r.model);
    metric(row,format(r.score),r.score/70,'score');
    metric(row,price(r.cost),r.cost/max,'cost');
    row.insertCell().textContent=pointsPerDollar(r)?.toFixed(2)??'—';
  });
  setRowScope(rows.length,expanded && ranked && !plot);
  const warn=[];
  if(mode===0 && !coding) warn.push(matched+' of '+new Set(all.map(r=>r.model)).size+' models report this effort.');
  if(mode===4) warn.push('One result per model. Cost limit applies to the average test run, not a monthly plan.');
  if(coding && rows.some(r=>r.level==='Max' && r.model==='Opus 5.6')) warn.push('Opus 5.6 Max includes 629 of 660 attempts. The other 31 were ungraded.');
  get('warning').textContent=warn.join(' ');
  get('explain').textContent=notes[k];
  showFindings(k);
  get('origin').href=expanded?'https://cognition.com/frontiercode':'https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6';
  get('origin').textContent=expanded?'Source · Cognition':'Source · Anthropic';
  get('export').href=expanded?'frontier.csv':'benchmarks.csv';
  get('copyResult').replaceChildren();
  window.dispatchEvent(new Event('guide:comparison'));
}
get('limit').oninput=draw;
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
  url.search=new URLSearchParams({test:tests[dataIndex()], view:views[mode]});
  if(mode===4) url.searchParams.set('limit',get('limit').value);
  if(mode===0) url.searchParams.set('effort',effort);
  for(const key of mode===1?['a','ea','b','eb']:mode===2?['a']:[]) url.searchParams.set(key,get(key).value);
  if(expandedRows && !get('showAll').hidden)url.searchParams.set('rows','all');
  filterModels.share(url);
  if(barSort.selected){
    url.searchParams.set('sort',barSort.selected.key);
    url.searchParams.set('dir',barSort.selected.dir);
  }
  if(plot)url.searchParams.set('chart','plot');
  url.hash='compare';
  const link=document.querySelector('meta[name="comparison-cards"]')?shareCards.link(url,datasets[dataIndex()]):url;
  if(link!==url)link.searchParams.set('card','3');
  const result=get('copyResult');
  try {
    await navigator.clipboard.writeText(link.href);
    result.textContent=link.pathname.endsWith('/picks/comparison.html')?
      'Link copied. This selection uses a general preview.':'Comparison link copied.';
  } catch {
    const field=document.createElement('input');
    field.readOnly=true;field.value=link.href;field.setAttribute('aria-label','Comparison link');
    result.replaceChildren(field);field.select();
  }
};
const monthly100 = [
  ["Fable 5.2", "Medium", "71%", "5%", "64m 39s"],
  ["Opus 5.5", "Low", "10%", "1%", "23m 43s"],
  ["Opus 5.5", "Medium", "16%", "1%", "40m 35s"],
  ["Opus 5.5", "High", "31%", "2%", "66m 26s"],
  ["Sonnet 5.5", "Medium", "14%", "1%", "39m 00s"],
  ["Sonnet 5.5", "High", "19%", "1%", "52m 41s"],
  ["Haiku 5.5", "Medium", "2%", "<1%", "50m 38s"],
  ["Haiku 5.5", "High", "3%", "<1%", "78m 52s"],
  ["GPT-6.2 Sol", "Low", "No cap", "<1%", "34m 32s"],
  ["GPT-6.2 Sol", "Medium", "No cap", "<1%", "68m 53s"],
  ["GPT-6.2 Sol", "High", "No cap", "1%", "109m 41s"],
  ["GPT-6.2 Astra", "Medium", "No cap", "2%", "46m 36s"],
  ["GPT-6.2 Astra", "High", "No cap", "3%", "113m 07s"],
  ["GPT-6.1 Terra", "Medium", "No cap", "<1%", "15m 34s"],
  ["GPT-6.1 Terra", "High", "No cap", "<1%", "20m 39s"],
  ["GPT-6.1 Terra", "Xhigh", "No cap", "<1%", "36m 00s"],
  ["GPT-6.1 Terra", "Max", "No cap", "1%", "172m 16s"],
  ["GPT-6 Luna", "Medium", "No cap", "<1%", "18m 02s"],
  ["GPT-6 Luna", "High", "No cap", "<1%", "35m 34s"],
  ["GPT-6 Luna", "Xhigh", "No cap", "<1%", "85m 18s"],
  ["GPT-6 Luna", "Max", "No cap", "1%", "100m 40s"]
];
const monthly20 = [
  ["Opus 5.5", "Low", "46%", "4%", "29m 47s"],
  ["Opus 5.5", "Medium", "68%", "6%", "47m 14s"],
  ["Opus 5.5", "High", "99%", "9%", "70m 31s"],
  ["Sonnet 5.5", "Medium", "33%", "3%", "22m 06s"],
  ["Sonnet 5.5", "High", "53%", "4%", "38m 40s"],
  ["Haiku 5.5", "Medium", "10%", "<1%", "58m 04s"],
  ["Haiku 5.5", "High", "13%", "1%", "83m 12s"],
  ["GPT-6.2 Sol", "Low", "31%", "5%", "36m 00s"],
  ["GPT-6.2 Sol", "Medium", "48%", "8%", "67m 55s"],
  ["GPT-6.2 Sol", "High", "64%", "10%", "111m 15s"],
  ["GPT-6.3 Astra", "Low", "32%", "4%", "33m 55s"],
  ["GPT-6.3 Astra", "Medium", "42%", "6%", "38m 23s"],
  ["GPT-6.3 Astra", "High", "85%", "12%", "92m 48s"],
  ["GPT-6.2 Astra", "Medium", "120%", "20%", "53m 45s"],
  ["GPT-6.2 Astra", "High", "225%", "35%", "83m 25s"],
  ["GPT-6.1 Terra", "Medium", "16%", "2%", "29m 07s"],
  ["GPT-6.1 Terra", "High", "18%", "2%", "31m 15s"],
  ["GPT-6.1 Terra", "Xhigh", "27%", "5%", "58m 47s"],
  ["GPT-6.1 Terra", "Max", "95%", "14%", "208m 39s"],
  ["GPT-6 Luna", "Medium", "2%", "<1%", "36m 32s"],
  ["GPT-6 Luna", "High", "3%", "1%", "62m 08s"],
  ["GPT-6 Luna", "Xhigh", "7%", "2%", "153m 12s"],
  ["GPT-6 Luna", "Max", "9%", "2%", "184m 09s"],
  ["Gemini 4 Helium", "Medium", "10%", "3%", "21m 05s"],
  ["Gemini 4 Helium", "High", "20%", "7%", "44m 50s"],
  ["Gemini 4 Helium", "Xhigh", "37%", "9%", "62m 15s"],
  ["Gemini 4 Neon", "Medium", "40%", "11%", "79m 03s"],
  ["Gemini 4 Neon", "High", "72%", "18%", "148m 34s"],
  ["Gemini 4 Neon", "Xhigh", "118%", "28%", "240m 44s"],
  ["Gemini 4 Hydrogen", "Medium", "16%", "5%", "35m 07s"],
  ["Gemini 4 Hydrogen", "High", "29%", "8%", "73m 05s"],
  ["Gemini 4 Hydrogen", "Xhigh", "59%", "15%", "127m 42s"],
  ["Gemini 4 Carbon", "Medium", "256%", "66%", "242m 47s"]
];
function quota(value){
  if(value==='No cap') return null;
  // An ordinal key for the threshold, not an estimate of actual consumption.
  return value==='<1%'?0:parseFloat(value);
}
let meterTier=0;
const usageSort=sortableTable('measures',{
  name:r=>configuration(r[0],r[1]),session:r=>quota(r[2]),week:r=>quota(r[3]),
  duration:r=>{const [m,s]=r[4].split('m ');return Number(m)*60+parseInt(s,10)}
},()=>plan(meterTier));
function plan(index){
  meterTier=index;
  [...get('tiers').children].forEach((b,i)=>b.setAttribute('aria-pressed',index===i));
  const target=get('measures');target.replaceChildren();
  const provider=get('usageProvider').value;
  const product={Claude:'Claude','Google AI':'Gemini',ChatGPT:'OpenAI'}[provider];
  for(const [name,eff,...values] of usageSort.order(index?monthly20:monthly100)) {
    if(provider && brandFor(name)?.[2]!==product)continue;
    if(get('meterLevel').selectedIndex && get('meterLevel').value!==eff) continue;
    const row=target.insertRow(), model=row.insertCell(), hint=document.createElement('small');
    model.textContent=name;hint.textContent=eff;model.append(hint);decorateCell(model,name);
    for(const value of values) row.insertCell().textContent=value;
  }
  get('meter').hidden=target.rows.length===0;
  const google=provider==='Google AI';
  const note=index?'Claude Pro, ChatGPT Plus and Google AI Pro ($19.99).':'Claude Max and ChatGPT Pro 100.';
  get('planNote').textContent=!target.rows.length?
    (google&&!index?'The Dec 19 snapshot only covers Gemini on the $20 tier. The Dec 23 Ultra report lacks confirmed test dates and promotion status.':'No matching runs. Try another effort or plan.'):
    (google?'Google AI Pro ($19.99). These Gemini readings do not establish the cost of every Antigravity session.':
    provider?provider+' · '+(index?'$20':'$100')+' tier.':note)+
    (index?' Over 100% spans multiple windows.':provider==='Claude'?'':' No five-hour cap on ChatGPT Pro 100. Astra 6.3 was absent from this tier.');
}
get('meterLevel').onchange=()=>plan(meterTier);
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

function theme(light) {
  document.documentElement.dataset.theme=light?'light':'dark';
  get('themeName').textContent=light?'Dark mode':'Light mode';
}
try {theme(localStorage.getItem('compare-theme')==='light')} catch {theme(false)}
get('theme').onclick=()=>{
  theme(document.documentElement.dataset.theme!=='light');
  try {localStorage.setItem('compare-theme',document.documentElement.dataset.theme)} catch {}
};
function route(){
  const hash=location.hash.slice(1);
  const target=get(hash)?.closest('section')||get('compare');
  for(const panel of document.querySelectorAll('section')) panel.hidden=panel!==target;
  for(const link of document.querySelectorAll('nav a')) {
    if(link.hash==='#'+target.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  showPeriod();
  window.dispatchEvent(new Event('guide:section'));
  document.title=target.id==='compare'?'Compare AI models and plans':target.querySelector('h2').innerText+' · Compare AI models and plans';
  if(['adjust','findings','context','strategy'].includes(hash)) get(hash).scrollIntoView();
  else window.scrollTo(0,0);
}
function showSections(){get('up').hidden=scrollY<340}
window.addEventListener('scroll',showSections,{passive:true});
showSections();
get('up').onclick=get('top').onclick=e=>{e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
document.querySelectorAll('a[href^="#"]:not(#top):not(#up)').forEach(link=>{
  link.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(location.hash!==link.hash) history.pushState(null,'',link.hash);
    route();
    const destination=get(link.hash.slice(1));
    if(destination && destination.matches('section,article,#adjust')){
      destination.tabIndex=-1;
      destination.focus({preventScroll:true});
    }
  };
});
window.addEventListener('hashchange',route);
window.addEventListener('load',()=>requestAnimationFrame(route));
route();
for(const model of ['Opus 5.6','Sonnet 5.6','GPT-6.2 Sol','GPT-6.3 Astra','Gemini 4 Neon','Gemini 4 Carbon']){
  const shortcut=document.createElement('button');
  shortcut.textContent=model;
  mark(shortcut,model);
  shortcut.title='FrontierCode 2.0 · '+model+' · All reported efforts';
  shortcut.onclick=()=>{
    get('test').value='frontier';
    get('mode').selectedIndex=2;
    plot=false;
    syncModels();
    get('a').value=model;
    get('a').dispatchEvent(new Event('change',{bubbles:true}));
    if(location.hash!=='#compare')history.pushState(null,'','#compare');
    route();
    get('compare').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  get('shortlist').append(shortcut);
}
