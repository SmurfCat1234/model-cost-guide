'use strict';
// Each column supplies a comparable value. Keep unavailable readings last in either direction.
const tableNames=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
function sortableTable(bodyId, fields, render, query){
  const keys=Object.keys(fields);
  const headers=[...document.getElementById(bodyId).closest('table').tHead.rows[0].cells];
  const requested=query?.get('sort');
  let selected=keys.includes(requested) && ['asc','desc'].includes(query.get('dir'))
    ? {key:requested,dir:query.get('dir')} : null;
  let active;
  const buttons=headers.map((header,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='sortColumn';
    button.textContent=header.textContent;
    button.onclick=()=>{
      selected={key:keys[i],dir:next(keys[i])};
      render();
    };
    header.scope='col';
    header.replaceChildren(button);
    return button;
  });
  function next(key){
    if(active?.key!==key)return key==='value'?'desc':'asc';
    return active.dir==='asc'?'desc':'asc';
  }
  function order(rows,defaults=null,labels=[]){
    active=selected||defaults;
    buttons.forEach((button,i)=>{
      const header=headers[i],key=keys[i];
      if(labels[i]) button.textContent=labels[i];
      if(active?.key===key) header.setAttribute('aria-sort',active.dir==='asc'?'ascending':'descending');
      else header.removeAttribute('aria-sort');
      button.title='Sort '+(next(key)==='asc'?'ascending':'descending');
      button.setAttribute('aria-label',button.textContent+', '+button.title.toLowerCase());
    });
    if(!active) return rows;
    const value=fields[active.key],sign=active.dir==='asc'?1:-1;
    return [...rows].sort((a,b)=>{
      const x=value(a),y=value(b);
      if(x==null||y==null) return Number(x==null)-Number(y==null);
      return sign*(typeof x==='number'?x-y:tableNames.compare(x,y));
    });
  }
  return {order,get selected(){return selected},get active(){return active}};
}
