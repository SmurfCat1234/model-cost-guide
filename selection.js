'use strict';
// A selection belongs to one benchmark. Empty means no model restriction.
function modelFilter(params,render){
  const panel=get('modelFilter'),list=get('modelList'),search=get('searchModels');
  const efficient=get('efficient'),selected=new Set(),items=new Map();
  const groups=Object.entries(shareCards.presets);
  let current;
  function clear(){
    selected.clear();
    efficient.checked=false;
    search.value='';
  }
  function update(){
    const query=search.value.trim().toLowerCase();
    let count=0;
    for(const [name,input] of items){
      input.checked=selected.has(name);
      input.parentElement.hidden=!name.toLowerCase().includes(query);
      if(!input.parentElement.hidden) count++;
    }
    get('noMatches').hidden=count>0;
    get('selectionCount').textContent=selected.size?selected.size+' selected':'All '+items.size;
    for(const [id,names] of groups){
      get(id).setAttribute('aria-pressed',selected.size===names.length&&names.every(n=>selected.has(n)));
    }
    get('allModels').hidden=!selected.size;
    const chips=get('chosen');
    chips.replaceChildren();
    for(const name of selected){
      const button=document.createElement('button');
      button.textContent=name+' ×';
      button.setAttribute('aria-label','Remove '+name);
      mark(button,name);
      button.onclick=()=>{
        const index=[...chips.children].indexOf(button);
        selected.delete(name);render();
        (chips.children[index]||chips.lastElementChild||get('pickModels')).focus({preventScroll:true});
      };
      chips.append(button);
    }
  }
  function init(k,data){
    if(k===current)return;
    const initial=current===undefined;
    current=k;clear();items.clear();list.replaceChildren();
    panel.open=false;
    const names=[...new Set(data.map(r=>r.model))].sort(tableNames.compare);
    const requested=new Set(initial?params.getAll('model'):[]);
    for(const name of names){
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';
      input.onchange=()=>{
        if(input.checked)selected.add(name);else selected.delete(name);
        render();
      };
      label.textContent=name;mark(label,name);label.prepend(input);
      list.append(label);items.set(name,input);
    }
    for(const name of requested)if(items.has(name))selected.add(name);
    efficient.checked=initial&&params.get('efficient')==='1';
    for(const [id,names] of groups)get(id).hidden=!names.every(name=>items.has(name));
    get('compareFour').hidden=groups.every(([id])=>get(id).hidden);
  }
  search.oninput=update;
  get('resetModels').onclick=()=>{clear();render()};
  get('allModels').onclick=()=>{clear();render();get('pickModels').focus()};
  for(const [id,names] of groups){
    const button=get(id);
    button.title=names.join(' · ');
    button.onclick=()=>{clear();names.forEach(name=>selected.add(name));render()};
  }
  get('donePicking').onclick=()=>{panel.open=false;get('pickModels').focus()};
  efficient.onchange=render;
  function filter(k,data,ranked){
    init(k,data);
    get('modelTools').hidden=!ranked;
    if(!ranked)return data;
    update();
    return selected.size?data.filter(r=>selected.has(r.model)):data;
  }
  function frontier(rows,ranked){
    const on=ranked&&efficient.checked;
    const result=on?rows.filter(a=>!rows.some(b=>b.cost<=a.cost&&b.score>=a.score&&
      (b.cost<a.cost||b.score>a.score))):rows;
    const absent=[...selected].filter(name=>!rows.some(r=>r.model===name));
    const note=absent.length?'No matching result for '+absent.join(', ')+'. ':'';
    get('selectionNote').textContent=note+(on?result.length+' of '+rows.length+' results on the cost–score frontier.':'');
    return result;
  }
  function share(url){
    if(get('modelTools').hidden)return;
    for(const name of selected) url.searchParams.append('model',name);
    if(efficient.checked)url.searchParams.set('efficient','1');
  }
  return {clear,filter,frontier,share};
}
