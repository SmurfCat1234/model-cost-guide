'use strict';
// Keep entitlements in native units. Only measured batches belong in #measures.
const limitsByProduct=[
  ['Google AI','Gemini · Antigravity','Free / Plus refresh weekly. Paid Pro and Ultra have five-hour refreshes and weekly caps. Trials differ. Extra credits can cover overages.','https://antigravity.google/docs/plans'],
  ['Grok Build','Grok Build · New','Weekly pool shared with Grok. Plus is the baseline, Premium 4×, Super 15× and Ultra 50×. Named third-party models cost extra on eligible tiers.'],
  ['Cursor','Cursor · Legacy','Pro $20, Pro+ $60 and Ultra $200 per month. Separate monthly pools for first-party and other models. Check your invoice for annual or grandfathered prices.','https://docs.grok.com/build/agents-window/account/pricing/legacy-cursor-plans'],
  ['Meta Muse','Meta Muse','Weekly Muse tokens. Free has a limited allowance, Power 500M and Maximum 3B. These units do not convert directly into API tokens.'],
  ['Claude','Claude · Claude Code','Pro has five-hour and weekly caps. Max gives 5× Pro in each window. Ultra gives 10× Pro weekly and removes the five-hour limit on verified accounts.'],
  ['ChatGPT','ChatGPT · Codex','Plus has five-hour and weekly caps. Pro 100, 200 and 500 each have a weekly allowance shared by ChatGPT and Codex with no five-hour cap.'],
  ['GitHub Copilot','GitHub Copilot','Monthly AI credits including flex. Pro $15, Pro+ $70 and Max $200. Credit values differ from subscription fees.'],
  ['OpenCode','OpenCode','Go and Go Plus share usage across models, subject to five-hour, weekly and monthly caps. See the estimates in Plans.'],
  ['Z.ai GLM','Z.ai GLM','Lite includes 10,000 credits weekly. Pro offers 6× Lite usage and Max 14×.'],
  ['Alibaba Cloud','Alibaba Cloud','Singapore personal plans include 20k, 45k, 80k or 200k monthly credits. Model and tool charges vary.'],
  ['DeepSeek','DeepSeek','Free chat app. API calls are metered separately. No comparable five-hour or weekly reading.'],
  ['Mistral Vibe','Mistral Vibe','Free includes limited coding sessions. Pro is subject to fair use. No fixed coding hours listed.'],
  ['Devin','Devin','Pro refreshes daily and weekly. Max refreshes weekly. Extra on-demand credits can extend usage.']
];
get('seeLimits').onclick=()=>{
  const title=get('officialUsage').querySelector('h3');
  title.focus({preventScroll:true});
  title.scrollIntoView({block:'start'});
};
const providerChoice=get('usageProvider');
for(const [name,label] of limitsByProduct)providerChoice.add(new Option(label,name));
function showUsage(){
  const filter=providerChoice.value;
  const measured=!filter||['Google AI','ChatGPT','Claude'].includes(filter);
  get('measuredUsage').hidden=!measured;
  get('noMeasurement').hidden=measured;
  get('usageIntro').hidden=!!filter;
  get('usageHoliday').hidden=!!filter&&filter!=='Claude';
  get('grokAnnual').hidden=!!filter&&!['Grok Build','Cursor'].includes(filter);
  const body=get('officialRows');
  body.replaceChildren();
  for(const [name,label,detail,source] of limitsByProduct){
    if(filter&&filter!==name) continue;
    const provider=providers.find(p=>p[0]===name);
    const row=body.insertRow(),cell=row.insertCell(),link=document.createElement('a');
    link.href=source||provider[1];link.textContent=label;
    cell.append(link);decorateCell(cell,name);
    const prices=document.createElement('small');
    prices.textContent=provider?provider[3].map(t=>usd(t[1])).join(' / '):'Existing accounts';
    cell.append(prices);
    row.insertCell().textContent=detail;
  }
  get('meterLevel').selectedIndex=0;
  plan(filter==='Google AI'?1:meterTier);
}
providerChoice.onchange=showUsage;
get('seeGemini').onclick=()=>{
  providerChoice.value='Google AI';
  providerChoice.dispatchEvent(new Event('change',{bubbles:true}));
};
if(params.get('provider')==='google')providerChoice.value='Google AI';
showUsage();
