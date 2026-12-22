'use strict';
function efficiencySettings(toggle,render){
  const gear=get('effGear'),panel=get('effPanel'),why=get('effWhy');
  const scope=get('effScope'),premium=get('effPremium'),custom=get('effCustom'),minimum=get('effMin');
  const excluded=get('effExcluded'),evidence=get('effEvidence'),hint=get('efficientHint');
  const originalHint=hint.textContent;
  let rules,metric,percent;
  function open(show){
    panel.hidden=!show;
    gear.setAttribute('aria-expanded',String(show));
    why.hidden=show||!toggle.checked||!excluded.length;
  }
  gear.onclick=()=>open(panel.hidden);
  get('effDone').onclick=()=>{open(false);gear.focus()};
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.defaultPrevented&&get('choices')?.hidden!==false)get('effDone').click();
  });
  why.onclick=()=>{
    open(true);
    (get('effExcluded-picker')||excluded).focus();
  };
  function loadValue(field,value){
    field.value=value||'';
    if(!field.validity.valid)field.value='';
  }
  function setPremium(value){
    loadValue(custom,value);
    premium.value=['0','10','20','30'].includes(String(+custom.value))?String(+custom.value):'custom';
    get('effCustomBox').hidden=premium.value!=='custom';
  }
  function read(){
    const manual=premium.value==='custom';
    get('effCustomBox').hidden=!manual;
    const invalid=[minimum,...(manual?[custom]:[])].find(input=>!input.validity.valid);
    get('effError').textContent=invalid?'Use a number from 0 to '+invalid.max+' with up to two decimal places. The last valid settings still apply.':'';
    if(invalid)return false;
    rules={scope:scope.value,premium:+(manual?custom:premium).value,minimum:+minimum.value};
    return true;
  }
  function reset(params){
    scope.value=params?.get('scope')==='provider'?'provider':'all';
    setPremium(params?.get('premium'));
    loadValue(minimum,params?.get('minScore'));
    read();
  }
  function clear(){
    toggle.checked=false;
    excluded.replaceChildren();
    reset();
    open(false);
  }
  function init(k,params){
    percent=k===0||k===3;
    metric=percent?'score (%)':k===1?'index':'score (points)';
    minimum.max=k===1?'1000':'100';
    get('effMinLabel').textContent='Minimum '+metric;
    toggle.checked=params?.get('efficient')==='1';
    if(toggle.checked)reset(params);
  }
  function apply(){
    if(!read())return;
    toggle.checked=true;
    render();
  }
  scope.onchange=premium.onchange=apply;
  minimum.oninput=custom.oninput=apply;
  get('effReset').onclick=()=>{reset();render()};
  function share(p){
    if(!toggle.checked)return;
    p.set('efficient','1');
    if(rules.scope==='provider')p.set('scope','provider');
    if(rules.premium)p.set('premium',rules.premium);
    if(rules.minimum)p.set('minScore',rules.minimum);
  }
  function element(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;
    return el;
  }
  function explain(entry,format,price){
    evidence.replaceChildren();
    if(!entry)return;
    const {row,best,required}=entry;
    const unit=percent?' percentage points':' points';
    function line(r){
      const group=element('div','');
      group.className='effRow';
      const name=element('strong',r.model+' · '+r.level);
      mark(name,r.model);
      group.append(name,element('b',format(r.score)),element('b',price(r.cost)));
      evidence.append(group);
    }
    function offer(label,update){
      const button=element('button',label);
      button.onclick=()=>{update();apply();gear.focus({preventScroll:true})};
      evidence.append(button);
    }
    line(row);
    if(!best){
      evidence.append(element('p','Below your minimum of '+rules.minimum+(percent?'%':'')+' by '+Number((rules.minimum-row.score).toFixed(2))+unit+'.'));
      offer('Lower minimum to '+format(row.score),()=>{minimum.value=row.score});
      return;
    }
    line(best);
    const diff=Number((best.score-row.score).toFixed(2));
    const savings=row.cost?(1-best.cost/row.cost)*100:0;
    const score=diff?'scores '+diff+unit+' higher':'matches the score';
    const cost=savings?'costs '+Number(savings.toFixed(2))+'% less':'costs the same';
    evidence.append(element('p',best.model+' '+score+' and '+cost+'.'));
    if(required<=+custom.max){
      const suggested=[10,20,30].find(n=>n>=required)??required;
      const reason=row.cost===best.cost?'Strict mode drops lower scores at the same price. Any positive premium allows this tie on cost.':
        'To include '+row.model+', allow at least '+required+'% over '+price(best.cost)+' (rounded up to 0.01%).';
      evidence.append(element('small',reason));
      offer('Allow '+suggested+'% premium',()=>setPremium(suggested));
    }else evidence.append(element('small',best.cost?'The premium exceeds the custom limit.':'A percentage premium cannot exceed a zero price.'));
  }
  function filter(rows,format,price,missing){
    const on=toggle.checked;
    const {visible,hidden,cheapest}=on?evaluateEfficiency(rows,rules):{visible:rows,hidden:[]};
    const {scope:within,premium:extra,minimum:floor}=rules;
    const labels=[within==='provider'?'Within each provider':'All providers',extra?'Up to '+extra+'% premium':'Strict'];
    if(floor)labels.push('Minimum '+floor+(percent?'%':''));
    hint.textContent=on&&(floor||extra||within==='provider')?labels.join(' · '):originalHint;
    get('selectionNote').textContent=missing+(on?'Showing '+visible.length+' of '+rows.length+' results.':'');
    const info=get('effInfo');
    info.textContent=!on?'Change a setting or turn on Efficient only to see which results are hidden.':
      !rows.length?'No matching results before efficiency filtering.':
      !cheapest?'No result reaches your minimum.':
      floor?'Lowest cost meeting your minimum · '+cheapest.model+' · '+cheapest.level+' · '+format(cheapest.score)+' · '+price(cheapest.cost):
      !hidden.length?'All matching results qualify.':'';
    const previous=excluded.value;
    excluded.replaceChildren(...hidden.map(({row})=>new Option(row.model+' · '+row.level,row.model)));
    if(hidden.some(e=>e.row.model===previous))excluded.value=previous;
    else if(on&&previous&&visible.some(r=>r.model===previous)&&!panel.hidden){
      info.textContent=previous+' now qualifies. '+info.textContent;
      if(hidden.length){
        excluded.prepend(new Option('Choose another hidden model',''));
        excluded.selectedIndex=0;
      }
    }
    excluded.onchange=()=>explain(hidden.find(e=>e.row.model===excluded.value),format,price);
    excluded.onchange();
    get('effReasons').hidden=!hidden.length;
    why.hidden=!panel.hidden||!hidden.length;
    return visible;
  }
  return {init,clear,filter,share};
}
