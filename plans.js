'use strict';
// Prices are integer cents. Each allowance is specific to the provider.
const providers = [
  ['Claude','https://claude.com/pricing','Claude Code · Max and Ultra include separate API credits.',[
    ['Free',0,'Limited access to Claude.'],
    ['Pro',2000,'Five-hour and weekly limits shared with Claude Code.'],
    ['Max',10000,'5× Pro every five hours and each week.'],
    ['Ultra',20000,'10× Pro weekly. Verified accounts have no five-hour limit.']]],
  ['ChatGPT','https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers','Codex · Plus has two limits. Pro has a weekly allowance.',[
    ['Free',0,'Limited access. Check Codex eligibility in your account.'],
    ['Plus',2000,'Five-hour and weekly allowances.'],
    ['Pro 100',10000,'Weekly allowance. No five-hour cap.'],
    ['Pro 200',20000,'Higher weekly allowance. Ultrafast for Sol 6.2.'],
    ['Pro 500',50000,'Highest Pro allowance. Broader Ultrafast access.']]],
  ['Google AI','https://gemini.google/us/subscriptions/?hl=en','Gemini and Antigravity · US prices.',[
    ['Free',0,'Limited Antigravity requests.'],
    ['Plus',499,'More Gemini usage. Antigravity stays limited.'],
    ['Pro',1999,'Expanded Antigravity limits.'],
    ['Ultra 5x',9999,'Higher Antigravity limits. 5× Pro in Gemini.'],
    ['Ultra 20x',19999,'Highest Antigravity limits. 20× Pro in Gemini.']]],
  ['Grok Build','https://grok.com/help/account-and-billing/pricing','New X subscriptions. Legacy Cursor plans can differ.',[
    ['Free',0,'Limited features.'],
    ['Plus',800,'Base weekly pool. Medium effort, Fast off.'],
    ['Premium',3000,'4× Plus. Third-party models use prepaid credit.'],
    ['Super',10000,'15× Plus. Third-party models use prepaid credit.'],
    ['Ultra',20000,'50× Plus. Third-party models use prepaid credit.']]],
  ['GitHub Copilot','https://github.com/features/copilot/plans','Monthly AI credits. Flex allocations can change.',[
    ['Free',0,'Limited chat and agent usage.'],
    ['Pro',1000,'$10 base plus $5 flex in AI credits.'],
    ['Pro+',3900,'$39 base plus $31 flex in AI credits.'],
    ['Max',10000,'$100 base plus $100 flex in AI credits.']]],
  ['OpenCode','https://opencode.ai/go','Shared limits for Qwen, DeepSeek, GLM, Kimi and other models.',[
    ['Go',1000,'Shared five-hour, weekly and monthly limits. See estimates below.'],
    ['Go Plus',4000,'Higher limits depending on the selected model.']]],
  ['Z.ai GLM','https://zcode.z.ai/en','GLM Coding Plan · List prices. Check the discounted quote at checkout.',[
    ['Lite',1800,'10,000 weekly credits. ZCode also displays $12.60/mo.'],
    ['Pro',8000,'6× Lite usage. ZCode also displays $56/mo.'],
    ['Max',16800,'14× Lite usage. ZCode also displays $117.60/mo.']]],
  ['Alibaba Cloud','https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview','Token Plan Personal · Singapore region only. Interactive agent tools.',[
    ['Lite',600,'20,000 credits per month. Singapore region.'],
    ['Essential',1000,'45,000 credits per month. Singapore region.'],
    ['Standard',1800,'80,000 credits per month. Singapore region.'],
    ['Pro',4300,'200,000 credits per month. Singapore region.']]],
  ['Meta Muse','https://www.meta.com/help/subscriptions/1021145227643680/','Personal agent. Availability varies by region and account.',[
    ['Free',0,'Limited usage. Availability varies by region and account.'],
    ['Power',2000,'500M Muse tokens per week. Limited availability.'],
    ['Maximum',10000,'3B Muse tokens per week. Limited availability.']]],
  ['DeepSeek','https://www.deepseek.com/en/download/','Free chat app. API tokens are billed separately.',[
    ['Chat · Free',0,'Chat only. Use API prices to estimate token charges separately.']]],
  ['Mistral Vibe','https://mistral.ai/products/vibe/','Chat and coding. Fair usage limits apply.',[
    ['Free',0,'Limited coding sessions.'],
    ['Pro',1499,'CLI, IDE and web coding with fair usage limits.']]],
  ['Devin','https://devin.ai/pricing','Coding agents. Extra on-demand credits cost more.',[
    ['Free',0,'Limited agent usage and model selection.'],
    ['Pro',2000,'Daily and weekly allowances. Extra credits billed separately.'],
    ['Max',20000,'Weekly allowance. Extra credits billed separately.']]]
];
const usd=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:cents%100?2:0}).format(cents/100);
const budget=get('budget');
const selections=providers.map(([name,url,description,plans],i)=>{
  const line=document.createElement('div');
  const site=document.createElement('a'), menu=document.createElement('select'), note=document.createElement('small');

  site.href=url;site.textContent=name;mark(site,name);
  menu.id='provider'+i;
  menu.setAttribute('aria-label',name+' plan');
  menu.add(new Option('Choose a plan','0'));
  for(const [tier,cents] of plans) menu.add(new Option(tier,String(cents)));
  menu.onchange=total;
  line.append(site,menu,note);
  get('bundle').append(line);
  return {name,menu,note,description,plans};
});
for(const n of [20,100,200,500]){
  const b=document.createElement('button');
  b.textContent='$'+n;b.value=n;
  b.onclick=()=>{budget.value=n;total()};
  get('presets').append(b);
}
function total(){
  const valid=budget.validity.valid;
  const cap=budget.value===''?null:Math.round(budget.valueAsNumber*100);
  const sum=selections.reduce((money,{menu})=>money+Number(menu.value),0);
  const spare=cap-sum;
  let result=usd(sum)+' / month · '+usd(sum*12)+' for 12 months';
  if(!valid) result+=' · Enter a nonnegative budget to the nearest cent.';
  else if(cap!==null) result+=' · '+usd(Math.abs(spare))+(spare>=0?' left per month':' over budget per month');
  get('bill').textContent=result;
  get('bill').classList.toggle('over',!valid||cap!==null && spare<0);
  for(const b of get('presets').children) b.setAttribute('aria-pressed',cap===Number(b.value)*100);
  const list=get('afford');list.replaceChildren();
  for(const {name,menu,note,plans,description} of selections){
    const available=[];
    plans.forEach(([tier,price],i)=>{
      const fits=!valid||cap===null||price+sum-Number(menu.value)<=cap;
      const text=tier+' · '+usd(price);
      menu.options[i+1].textContent=text+(fits?'':' · over');
      if(fits) available.push(text);
    });
    note.textContent=plans[menu.selectedIndex-1]?.[2]||plans.map(t=>usd(t[1])).join(' / ')+' · '+description;
    const p=document.createElement('p');
    p.textContent=name+' — '+(available.join(', ')||'No tier fits with the other selections.');
    mark(p,name);list.append(p);
  }
  if(!valid||cap===null) list.textContent='Set a valid monthly budget to see which tiers fit alongside your other selections.';
}
budget.oninput=total;
get('clear').onclick=()=>{for(const {menu} of selections) menu.selectedIndex=0;budget.value='';total()};
total();
const goEstimates = [
  ["Kimi K3", 98, 392],
  ["GLM-5.3 Fast", 105, 418],
  ["Kimi K3.1 Pro Fast", 117, 468],
  ["Gemini 4 Argon", 142, 566],
  ["Qwen3.8 Max", 162, 647],
  ["Grok 4.7", 169, 676],
  ["GLM-5.4", 198, 792],
  ["Step 5", 426, 1700],
  ["Qwen4 Max", 463, 1850],
  ["Kimi K3.1 Pro", 588, 1180],
  ["MiniMax M4", 790, 3160],
  ["DeepSeek V4 Pro", 1040, 4180],
  ["GPT-5.6 Luna", 2050, 8200],
  ["GLM-5.3", 2640, 5280],
  ["Kimi K3.2 Flash", 2650, 10600],
  ["Hy4", 2710, 10800],
  ["MiniMax-M3", 3210, 9620],
  ["MiMo-V2.6-Pro", 3260, 13000],
  ["Claude Haiku 5.5", 3850, 15400],
  ["MiniMax M3.1 Flash", 3880, 15500],
  ["GPT-6 Luna", 4230, 16900],
  ["DeepSeek V4.1 Flash 1214 Fast", 4300, 17200],
  ["Qwen3.7 Plus", 4310, 12900],
  ["Qwen3.8 Flash", 5400, 16200],
  ["GLM-5.3-Flash", 6320, 18900],
  ["SubQ Savant 1.4", 7020, 28100],
  ["SubQ Savant 1.5", 7020, 28100],
  ["LongCat-2.5", 11400, 45700],
  ["MiMo-V2.6-Flash", 30100, 60200],
  ["Muse Ember 1.1", 41200, 165000],
  ["DeepSeek V4.1 Flash 1214", 43300, 86700],
  ["Hy4.1 flash", 60700, 121000]
];
const goSort=sortableTable('oc',{name:r=>r[0],go:r=>r[1],plus:r=>r[2]},showGo);
function showGo(){
  get('oc').replaceChildren();
  for(const data of goSort.order(goEstimates,{key:'go',dir:'asc'})){
    const tr=get('oc').insertRow();
    for(const value of data) tr.insertCell().textContent=value.toLocaleString('en-US');
    decorateCell(tr.cells[0],data[0]);
  }
}
showGo();
// Direct standard API rates. Limits check the combined window and any listed per-side caps.
const claudeRate={url:'https://platform.claude.com/docs/en/about-claude/pricing',window:1e6,out:128000};
const deepRate={url:'https://api-docs.deepseek.com/quick_start/pricing/',window:1e6,out:384000};
const gptRate=(id,max=922000)=>({
  url:'https://developers.openai.com/api/docs/models/gpt-'+id,window:1050000,in:max,out:128000,
  threshold:272001,multiplier:[2,2,1.5]
});
const googleRate={url:'https://ai.google.dev/gemini-api/docs/pricing',window:1048576,out:65536};
const grokRate={url:'https://docs.grok.com/developers/pricing',window:500000,threshold:200000,multiplier:[2,2,2]};
const museRate={url:'https://dev.meta.ai/docs/pricing-rate-limits',window:1048576};
const glmRate={url:'https://docs.z.ai/guides/overview/pricing',window:1e6,out:128000};
const miniRate={url:'https://platform.minimax.io/docs/guides/pricing-paygo',window:1e6};
const mistralRate={url:'https://docs.mistral.ai/inference/pricing',window:1e6};
const qwenRate={url:'https://www.alibabacloud.com/help/en/model-studio/qwen4-max',window:1e6,in:983616,out:262144};
const rates=[
  ['Sonnet 5.5 / 5.6',2,.1,10,claudeRate],['GPT-6.2 Sol',2,.1,10,gptRate('6.2-sol')],
  ['Opus 5.5 / 5.6',4,.2,20,claudeRate],['GPT-6.3 Astra',8,.4,40,gptRate('6.3-astra')],
  ['Fable 5.2',8,.2,40,claudeRate],
  ['DeepSeek V4.1 Flash 1214 · off-peak',.15,.003,.6,deepRate],['DeepSeek V4.1 Flash 1214 · peak',.3,.006,1.2,deepRate],
  ['DeepSeek V4 Pro 0813 · off-peak',.66,.022,1.98,deepRate],['DeepSeek V4 Pro 0813 · peak',1.32,.044,3.96,deepRate],
  ['Haiku 5.5',.1,.01,.5,{...claudeRate,threshold:100001,multiplier:[5,5,5]}],
  ['GPT-6.2 Astra',8,.4,40,gptRate('6.2-astra')],
  ['GPT-6.1 Terra',1,.05,5,gptRate('6.1-terra',1050000)],['GPT-6 Luna',.1,.01,.5,gptRate('6-luna',1050000)],
  ['Gemini 4 Carbon',4,.2,20,googleRate],['Gemini 4 Neon',3,.15,15,googleRate],
  ['Gemini 4 Hydrogen',1.5,.075,7.5,googleRate],['Gemini Helium',1.5,.075,7.5,googleRate],
  ['Grok 4.7',2,.5,6,grokRate],['Grok 4.6',2,.5,6,grokRate],['Grok 4.5',2,.3,6,grokRate],
  ['Muse Wonder 1.0',4,.2,20,museRate],['Muse Spark 1.3',1.25,.15,4.25,museRate],
  ['Muse Ember 1.1',.07,.002,.35,{...museRate,out:524288}],
  ['GLM-5.4',1.4,.26,4.4,glmRate],['GLM-5.3 Flash',.15,.03,.5,glmRate],
  ['MiniMax M4',.8,.05,3.1,miniRate],['MiniMax M3.1 Flash',.15,.015,.6,miniRate],
  ['Mistral 5 Flash',.21,.025,.60,{...mistralRate,out:256000}],
  ['Mistral 5 Nano',.105,.0125,.3,{...mistralRate,out:256000}],
  ['Mistral Large 4',.7,.07,2.1,mistralRate],['Qwen4 Max · SG thinking',1.5,.075,4.5,qwenRate]
];
const counts=['newTokens','cached','output'].map(get);
const examples=[[10000,0,2000],[300000,0,2000],[30000,270000,2000]];
const exampleButtons=[...get('examples').children];
exampleButtons.forEach((button,index)=>{
  button.onclick=()=>{
    counts.forEach((el,i)=>el.value=examples[index][i]);
    apiCost();
  };
});
const apiSort=sortableTable('rates',{
  name:r=>r.model,input:r=>r.prices[0],cache:r=>r.prices[1],output:r=>r.prices[2],cost:r=>r.cost
},apiCost);
function apiCost(){
  const valid=counts.every(el=>el.value!==''&&el.validity.valid&&Number.isSafeInteger(el.valueAsNumber));
  const [fresh,cached,output]=counts.map(el=>el.valueAsNumber);
  const input=fresh+cached;

  exampleButtons.forEach((button,index)=>button.setAttribute('aria-pressed',
    valid&&counts.every((el,i)=>el.valueAsNumber===examples[index][i])));
  const info=valid?[input.toLocaleString('en-US')+' total input tokens.']:
    ['Use nonnegative whole token counts in all three fields.'];
  if(valid){
    const higher=[input>100000&&'Haiku',input>=200000&&'Grok',input>272000&&'GPT'].filter(Boolean);
    if(higher.length)info.push('Higher input-length rates applied to '+higher.join(', ')+'.');
  }
  get('rates').replaceChildren();
  const estimates=rates.map(([model,freshRate,hitRate,outRate,spec])=>{
    const base=[freshRate,hitRate,outRate];
    const prices=valid&&input>=spec.threshold?base.map((v,i)=>v*spec.multiplier[i]):base;
    const fits=input+output<=spec.window&&input<=(spec.in??spec.window)&&output<=(spec.out??spec.window);
    const cost=valid&&fits?prices.reduce((sum,v,i)=>sum+counts[i].valueAsNumber*v,0)/1e6:null;
    return {model,prices,cost,url:spec.url};
  });
  if(valid&&estimates.some(r=>r.cost===null)) info.push('Rows over the input, output or combined window are excluded. This estimate uses 1,000,000 for a listed 1M window.');
  for(const {model,prices,cost,url} of apiSort.order(estimates)){
    const row=get('rates').insertRow();
    const link=document.createElement('a');
    link.href=url;link.textContent=model;link.title='Official pricing · '+model;
    row.insertCell().append(link);
    decorateCell(row.cells[0],model);
    for(const price of prices) row.insertCell().textContent='$'+price;
    row.insertCell().textContent=cost===null?(valid?'Over limit':'—'):
      cost>0&&cost<.0001?'<$0.0001':'$'+cost.toFixed(4);
  }
  get('invalid').textContent=info.join(' ');
}
for(const el of counts) el.oninput=apiCost;
apiCost();
