'use strict';
(()=>{
  const meta={
    daily:['AI Coding Daily','https://aicodingdaily.com/leaderboard',
      'Points out of 100. API cost and elapsed time are averages per prompt. Results depend on the coding agent.'],
    terminal:['Terminal-Bench 4.1','https://www.tbench.ai/?version=4.1&efforts=all',
      'Accuracy ± 95% confidence margin. USD per trial = total cost ÷ trials. Time is the mean trial duration.'],
    releases:['Artificial Analysis · Releases','https://artificialanalysis.ai/models/releases?sort=intelligence',
      'Public page snapshot only. Index sorts by highest score, cost per task by lowest price. Ranges span settings. The cheapest setting may not have the highest score. A dash means unavailable.']
  };
  const test=get('test'), query=get('boardQuery'), pick=get('boardEffort'), weights=get('weights');
  const body=get('boardRows'), more=get('boardMore'), share=get('boardShare');
  const key=s=>s.toLowerCase().replace(/^claude /,'').replace(/[-\s]+/g,' ').trim();
  const unique=a=>[...new Set(a)];
  const text=(parent,tag,value)=>{
    const node=document.createElement(tag);
    node.textContent=value;
    parent.append(node);
    return node;
  };
  const span=(a,b,unit='')=>a==null?'—':unit+a+(b===a?'':'–'+unit+b);
  const time=s=>Math.floor(Math.round(s)/60)+':'+String(Math.round(s)%60).padStart(2,'0');
  const score=(id,r)=>id==='releases'?span(r.low,r.score):r.score+(id==='terminal'?'%':'');
  const usd=(id,r)=>id==='releases'?span(r.cost,r.upper,'$'):'$'+r.cost.toFixed(id==='terminal'?3:2);
  const config=r=>[r.agent,r.effort,r.openWeights?'Open weights':''].filter(Boolean).join(' · ');
  const dialog=document.createElement('dialog');
  dialog.id='modelDetail';
  dialog.setAttribute('aria-labelledby','detailName');
  document.body.append(dialog);
  function inspect(name){
    dialog.replaceChildren();
    text(dialog,'button','Close').onclick=()=>dialog.close();
    text(dialog,'h2',name).id='detailName';
    text(dialog,'p','Matched by name and version. Scores and costs use different units. Missing results do not count as zero.');
    for(const [k,title] of [[3,'FrontierCode 2.0'],[1,'AA v5.1 · Launch estimates'],[2,'Materials science']]){
      const matches=datasets[k].filter(r=>key(r.model)===key(name));
      if(!matches.length)continue;
      text(dialog,'h3',title);
      for(const r of matches)text(dialog,'p',r.level+' · '+r.score+(k===3?'%':'')+' · $'+r.cost+(k===3?' / attempt':' / task'));
    }
    for(const [id,[title,url]] of Object.entries(meta)){
      const rows=boardData[id].rows.filter(r=>key(r.name)===key(name));
      if(!rows.length)continue;
      text(text(dialog,'h3',''),'a',title).href=url;
      for(const r of rows){
        const unit={daily:'prompt',terminal:'trial',releases:'task'}[id];
        text(dialog,'p',[config(r),score(id,r)+(id==='terminal'?' ± '+r.margin+' pp':''),
          usd(id,r)+' / '+unit,r.seconds!=null?time(r.seconds)+' min:sec':'',
          r.trials?r.trials+' trials · $'+r.total+' total':''].filter(Boolean).join(' · '));
      }
      if(id==='releases')text(dialog,'small',meta[id][2]);
    }
    dialog.showModal();
    dialog.scrollTop=0;
  }
  window.inspectModel=(cell,name)=>{
    cell.classList.add('inspectModel');
    cell.tabIndex=0;
    cell.setAttribute('role','button');
    cell.title='See '+name+' across benchmarks';
    cell.onclick=()=>inspect(name);
    cell.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();inspect(name)}};
  };
  function coverage(){
    const el=get('coverage'), data=datasets[dataIndex()];
    el.hidden=true;
    if(!data||get('mode').selectedIndex!==0)return;
    const names=unique(data.map(r=>r.model));
    const present=new Set(data.filter(r=>r.level===effort).map(r=>r.model));
    if(names.length===present.size)return;
    el.replaceChildren();
    text(el,'summary',present.size+' of '+names.length+' models report '+effort+' before filters · See missing models');
    for(const name of names.filter(n=>!present.has(n))){
      const line=text(el,'div','');
      const button=text(line,'button',name);
      button.onclick=()=>inspect(name);
      text(line,'span','Reported efforts: '+data.filter(r=>r.model===name).map(r=>r.level).join(', '));
    }
    el.hidden=false;
  }
  window.addEventListener('guide:comparison',coverage);
  let id,sort,expanded=false,download;
  function render(){
    const aa=id==='releases', source=boardData[id], search=key(query.value);
    const filtered=source.rows.filter(r=>key(r.name+' '+(r.agent||'')).includes(search)
      && (!weights.checked||r.openWeights) && (!pick.value||r.effort===pick.value));
    const rows=sort.order(filtered,{key:'score',dir:'desc'},['Model',aa?'Index':'Score',
      aa?'$/task':id==='daily'?'$/prompt':'$/trial','Time']);
    get('boardCount').textContent=rows.length+' '+(aa?'releases':'results')+' · '+rows.filter(r=>r.score!=null).length+
      ' scored · '+source.date+' · Select a name for details';
    body.replaceChildren();
    for(const r of rows.slice(0,expanded?rows.length:10)){
      const tr=body.insertRow(), cell=tr.insertCell();
      cell.textContent=r.name;
      decorateCell(cell,r.name);
      window.inspectModel(cell,r.name);
      if(config(r))text(cell,'small',config(r));
      const points=tr.insertCell();
      points.textContent=score(id,r);
      if(id==='terminal')text(points,'small','± '+r.margin+' pp');
      tr.insertCell().textContent=usd(id,r);
      if(!aa)tr.insertCell().textContent=time(r.seconds);
    }
    more.hidden=rows.length<=10;
    more.textContent=expanded?'Show top 10':'Show all '+rows.length;
    share.textContent='Copy link';
    const csv=get('boardCSV');
    if(download)URL.revokeObjectURL(download);
    const fields=Object.keys(source.rows[0]);
    const heading={daily:{cost:'usd_per_prompt',seconds:'seconds_per_prompt'},
      terminal:{cost:'usd_per_trial',seconds:'seconds_per_trial',total:'total_usd',margin:'ci95_pp',score:'accuracy_percent'},
      releases:{score:'index_high',low:'index_low',cost:'usd_per_task_low',upper:'usd_per_task_high'}}[id];
    const quote=x=>'"'+String(x??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
    const lines=[fields.map(f=>heading[f]||f).join(','),...rows.map(r=>fields.map(f=>quote(r[f])).join(','))];
    csv.download=id+'-'+source.date+'.csv';
    csv.href=download=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}));
  }
  function start(initial=false){
    id=test.value;
    const aa=id==='releases', [title,url,note]=meta[id];
    get('compare').classList.add('external');
    get('board').hidden=false;
    get('boardSource').href=url;
    get('boardSource').textContent='Source · '+title;
    get('boardNote').textContent=note+(aa?'':' Time uses minutes:seconds.');
    get('effortField').hidden=aa;
    get('weightsField').hidden=!aa;
    const values=unique(boardData[id].rows.map(r=>r.effort).filter(Boolean));
    pick.replaceChildren(new Option('All efforts',''),...values.map(v=>new Option(v,v)));
    query.value=initial?(params.get('q')||'').slice(0,80):'';
    if(initial&&values.includes(params.get('level')))pick.value=params.get('level');
    weights.checked=aa&&initial&&params.get('open')==='1';
    expanded=initial&&params.get('all')==='1';
    body.closest('table').tHead.rows[0].cells[3].hidden=aa;
    sort=sortableTable('boardRows',{name:r=>r.name,score:r=>r.score,cost:r=>r.cost,seconds:r=>r.seconds},
      render,initial&&!(aa&&params.get('sort')==='seconds')?params:null);
    render();
    window.dispatchEvent(new Event('guide:comparison'));
  }
  more.onclick=()=>{expanded=!expanded;render()};
  query.oninput=pick.onchange=weights.onchange=()=>{expanded=false;render()};
  share.onclick=async()=>{
    const url=new URL(location.href);
    url.search='';
    url.hash='compare';
    const q=url.searchParams;
    q.set('test',id);
    if(query.value)q.set('q',query.value);
    if(pick.value)q.set('level',pick.value);
    if(weights.checked)q.set('open','1');
    if(expanded)q.set('all','1');
    q.set('sort',sort.active.key);
    q.set('dir',sort.active.dir);
    try{await navigator.clipboard.writeText(url.href);share.textContent='Copied'}
    catch{prompt('Copy this comparison link',url.href)}
  };
  for(const [value,[label]] of Object.entries(meta))test.add(new Option(label,value));
  const original=test.onchange;
  test.onchange=()=>Object.hasOwn(meta,test.value)?start():original();
  if(Object.hasOwn(meta,params.get('test'))){
    test.value=params.get('test');
    start(true);
  }else syncModels();
})();
