'use strict';
// Candidates already reflect the model selection, effort and any task budget.
// Prices in these datasets have at most four decimals. Compare integer price
// units and hundredths of a percent so an exact boundary is inclusive.
function evaluateEfficiency(rows,{minimum=0,premium=0,scope='all'}={},identify=brandFor){
  const visible=[],hidden=[];
  const pool=rows.filter(r=>r.score>=minimum).sort((a,b)=>a.cost-b.cost||b.score-a.score||a.model.localeCompare(b.model));
  const provider=r=>identify(r.model)?.[3]??r.model;
  const units=r=>Math.round(r.cost*10000);
  const allowed=Math.round(premium*100);
  for(const row of rows){
    if(row.score<minimum){
      hidden.push({row,reason:'minimum'});
      continue;
    }
    // The row itself is eligible, so there is always a reference.
    const best=pool.find(r=>r.score>=row.score && (scope!=='provider'||provider(r)===provider(row)));
    const base=units(best),extra=units(row)-base;
    const dominated=extra>0||best.score>row.score;
    const needed=base===0 && extra>0 ? Infinity : Math.ceil(extra*10000/(base||1));
    if(dominated && (allowed===0 || needed>allowed)){
      hidden.push({row,reason:'cost',best,required:Math.max(1,needed)/100});
    }else visible.push(row);
  }
  return {visible,hidden,cheapest:pool[0]};
}
if(typeof module!=='undefined')module.exports=evaluateEfficiency;
