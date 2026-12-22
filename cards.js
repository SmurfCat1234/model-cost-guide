'use strict';
// The browser and Pages builder must agree on every static URL.
const shareCards=(()=>{
  const core=['Opus 5.6','Sonnet 5.6','GPT-6.2 Sol','GPT-6.3 Astra','Gemini 4 Neon',
    'Gemini 4 Carbon','Opus 5.5','Sonnet 5.5','Fable 5.2','Gemini Helium'];
  const presets={
    crossFour:['Opus 5.6','Sonnet 5.6','Gemini 4 Neon','GPT-6.3 Astra'],
    quickFour:['Opus 5.6','Sonnet 5.6','GPT-6.2 Sol','GPT-6.3 Astra'],
    claudeFour:['Opus 5.6','Opus 5.5','Sonnet 5.6','Sonnet 5.5'],
    gptFour:['GPT-6.3 Astra','GPT-6.2 Astra','GPT-6.2 Sol','GPT-6.1 Sol']
  };
  const supported=names=>[core,presets.gptFour].some(group=>names.every(name=>group.includes(name)));
  const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  function key(names,effort){
    const common=supported(names);
    if(!names.length || (!common && names.length>3))return 'picks/comparison';
    const numeric=effort && (names.length<=2 || (common&&names.length<=4));
    return (numeric?slug(effort):'picks')+'/'+names.map(slug).sort().join('--');
  }
  function link(url,data){
    const p=url.searchParams,mode=p.get('view');
    let names=p.getAll('model'),effort;
    if(mode==='pair'){
      names=[p.get('a'),p.get('b')];
      if(p.get('ea')===p.get('eb'))effort=p.get('ea');
    }else if(mode==='model')names=[p.get('a')];
    else if(mode==='effort')effort=p.get('effort');
    names=[...new Set(names)];
    if(!names.length)return url;
    if(p.get('test')!=='frontier'||!names.every(name=>data.some(r=>r.model===name&&r.level===effort)))effort=null;
    const card=new URL('s/'+key(names,effort)+'.html',url);
    card.search=url.search;
    card.hash=url.hash;
    return card;
  }
  return {core,presets,supported,slug,key,link};
})();
if(typeof module!=='undefined')module.exports=shareCards;
