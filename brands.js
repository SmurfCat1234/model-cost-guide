'use strict';
// Keep the same identity in controls, charts, plan menus and usage tables.
const brands = [
  [/^(Claude|Sonnet|Opus|Haiku|Fable)/, 'claude-color', 'Claude', 'Anthropic'],
  [/^(GPT-|ChatGPT|OpenAI|Codex)/, 'openai', 'OpenAI', 'OpenAI'],
  [/^(Gemini|Google AI)/, 'gemini-color', 'Gemini', 'Google'],
  [/^SWE-/, 'cognition', 'Cognition', 'Cognition'],
  [/^Beam /, 'reflection-color', 'Reflection', 'Reflection AI'],
  [/^Inkling /, 'thinkingmachines', 'Thinking Machines', 'Thinking Machines Lab'],
  [/^Devin/, 'devin-color', 'Devin', 'Cognition'],
  [/^(Muse |Meta Muse)/, 'meta-color', 'Meta', 'Meta'],
  [/^Cursor/, 'cursor', 'Cursor', 'Cursor'],
  [/^Grok/, 'grok', 'Grok', 'xAI'],
  [/^Kimi/, 'kimi-color', 'Kimi', 'Moonshot AI'],
  [/^DeepSeek/, 'deepseek-color', 'DeepSeek', 'DeepSeek'],
  [/^(GLM|Z\.ai)/, 'zai', 'Z.ai', 'Z.ai'],
  [/^Mistral/, 'mistral-color', 'Mistral', 'Mistral AI'],
  [/^GitHub Copilot/, 'githubcopilot', 'Copilot', 'GitHub'],
  [/^OpenCode/, 'opencode', 'OpenCode', 'OpenCode'],
  [/^Alibaba Cloud/, 'alibabacloud-color', 'Alibaba Cloud', 'Alibaba Cloud'],
  [/^Qwen/, 'qwen-color', 'Qwen', 'Alibaba'],
  [/^Step /, 'stepfun-color', 'StepFun', 'StepFun'],
  [/^MiniMax/, 'minimax-color', 'MiniMax', 'MiniMax'],
  [/^Hy4/, 'hunyuan-color', 'Hy', 'Tencent'],
  [/^MiMo/, 'xiaomimimo', 'MiMo', 'Xiaomi'],
  [/^LongCat/, 'longcat-color', 'LongCat', 'Meituan']
];
function brandFor(text){
  return brands.find(([pattern])=>pattern.test(text));
}
function mark(element, text, asLabel=false){
  const brand=brandFor(text);
  if(!brand) return;
  const [,file,product,company]=brand;
  const img=document.createElement('img');
  img.className='brandMark';
  img.src='marks/'+file+'.svg';
  img.title=product===company?product:product+' · '+company;
  img.alt=asLabel?company:'';
  img.width=img.height=22;
  img.onerror=()=>img.remove();
  element.prepend(img);
}
function decorateCell(cell,model){
  cell.classList.add('named');
  mark(cell,model,true);
}
if(typeof module!=='undefined')module.exports=brandFor;
else document.querySelectorAll('.windows tbody td:first-child').forEach(td=>decorateCell(td,td.textContent));
