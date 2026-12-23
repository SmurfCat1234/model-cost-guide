'use strict';
(() => {
  // Set only the public site code after the owner has created the dashboard.
  const goatCode = 'sloth7';
  if (location.origin !== 'https://smurfcat1234.github.io' ||
      !location.pathname.startsWith('/model-cost-guide/')) return;

  const repoApi = 'https://api.github.com/repos/SmurfCat1234/model-cost-guide';
  // This read cannot star a repository. Visitors act on GitHub themselves.
  async function showStars(){
    try {
      const res = await fetch(repoApi, {credentials:'omit', referrerPolicy:'no-referrer'});
      if (!res.ok) return;
      const {stargazers_count: count} = await res.json();
      if (!Number.isSafeInteger(count) || count < 0) return;
      const stars = document.getElementById('stars');
      stars.textContent = count.toLocaleString('en-US');
      stars.hidden = false;
    } catch { /* The link works even if the API is blocked. */ }
  }
  const historyPage=location.pathname==='/model-cost-guide/history.html';
  if(!historyPage)showStars();
  let checked = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (!historyPage && !document.hidden && Date.now()-checked>30000) {
      checked=Date.now();
      showStars();
    }
  });

  if (!/^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/.test(goatCode)) return;
  document.getElementById('analyticsNotice').hidden = false;
  if (navigator.globalPrivacyControl || navigator.doNotTrack==='1' || navigator.webdriver) return;
  // Only fixed sections and known public model labels may reach the counter.
  const sections = new Map(Object.entries({
    compare:'Models', plans:'Plans', usage:'Usage', api:'API prices', holiday:'Holiday', sources:'Sources'
  }));
  if(historyPage)sections.set('history','Trends and updates');
  const models = new Set(historyPage?[]:datasets.flat().map(row=>row.model));
  let origin='';
  try {
    const from = new URL(document.referrer);
    if (/^https?:$/.test(from.protocol) && from.origin !== location.origin) origin=from.origin+'/';
  } catch { /* Direct visits have no external referrer. */ }
  function send(path,title,event=false){
    const query=new URLSearchParams({p:path,t:title,rnd:String(Math.random())});
    if(event) query.set('e','1');
    else if(origin){query.set('r',origin);origin=''}
    fetch('https://'+goatCode+'.goatcounter.com/count?'+query,{
      credentials:'omit',mode:'no-cors',referrerPolicy:'no-referrer',keepalive:true
    }).catch(()=>{});
  }
  const record=name=>send(name,name,true);
  let current='', since=null, timer=null, lastChoice='';
  function comparison(){
    if(current!=='compare' || since===null || get('compare')?.classList.contains('external'))return '';
    const mode=views[get('mode').selectedIndex];
    const a=get('a').value, b=get('b').value;
    if(!models.has(a))return '';
    if(mode==='model')return 'Model · '+a;
    if(mode==='pair' && models.has(b)){
      if(a===b)return 'Efforts · '+a;
      return 'Pair · '+[a,b].sort().join(' vs ');
    }
    return '';
  }
  // Skip transient choices while someone is still setting up a comparison.
  function schedule(){
    clearTimeout(timer);
    const choice=comparison();
    if(!choice){lastChoice='';return}
    if(choice===lastChoice)return;
    timer=setTimeout(()=>{
      if(choice===comparison() && !document.hidden){
        record(choice);
        lastChoice=choice;
      }
    },2000);
  }
  function pause(){
    clearTimeout(timer);
    if(since===null)return;
    const seconds=(performance.now()-since)/1000;
    since=null;
    const bucket=seconds<10?'0-9s':seconds<30?'10-29s':seconds<60?'30-59s':
      seconds<180?'1-3m':seconds<600?'3-10m':'10m+';
    record('Time · '+sections.get(current)+' · '+bucket);
  }
  function routeView(){
    if(document.hidden)return;
    const id=historyPage?'history':document.querySelector('nav a[aria-current]')?.hash.slice(1);
    if(!sections.has(id))return;
    if(current!==id){
      pause();
      current=id;
      lastChoice='';
      send(historyPage?location.pathname:'/model-cost-guide/#'+id,sections.get(id));
    }
    if(since===null){
      since=performance.now();
      schedule();
    }
  }
  document.addEventListener('click',event=>{
    const id=event.target.closest('nav a')?.hash.slice(1);
    if(sections.has(id) && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey)
      record('Nav · '+sections.get(id));
  });
  window.addEventListener('guide:inspect',event=>{
    if(current==='compare' && since!==null && models.has(event.detail))record('Plot · '+event.detail);
  });
  window.addEventListener('guide:comparison',schedule);
  window.addEventListener('guide:section',routeView);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():routeView());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',routeView);
  routeView();
})();
