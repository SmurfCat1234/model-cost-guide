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
  showStars();
  let checked = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now()-checked>30000) {
      checked=Date.now();
      showStars();
    }
  });

  if (!/^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/.test(goatCode)) return;
  document.getElementById('analyticsNotice').hidden = false;
  if (navigator.globalPrivacyControl || navigator.doNotTrack==='1' || navigator.webdriver) return;
  // One document view, even when readers switch sections. Send no raw URL,
  // query, fragment, input values, persistent identifier or full referrer.
  const query = new URLSearchParams({
    p:'/model-cost-guide/', t:'Compare AI models and plans', rnd:String(Math.random())
  });
  try {
    const from = new URL(document.referrer);
    if (/^https?:$/.test(from.protocol) && from.origin !== location.origin)
      query.set('r',from.origin+'/');
  } catch { /* Direct visit or unavailable referrer. */ }
  fetch('https://'+goatCode+'.goatcounter.com/count?'+query, {
    credentials:'omit',mode:'no-cors',referrerPolicy:'no-referrer',keepalive:true
  }).catch(()=>{});
})();
