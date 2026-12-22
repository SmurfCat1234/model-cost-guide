'use strict';
// Run at repository root after checking the upstream sources.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=file=>fs.readFileSync(file,'utf8').trim();
const file='snapshots.js',prefix='const snapshots = ';
const history=fs.existsSync(file)?JSON.parse(read(file).slice(prefix.length,-1)):[];
const source=read('plans.js').split('// Direct standard API rates.')[1];
const rates=vm.runInNewContext(source.slice(source.indexOf('const claudeRate'),source.indexOf('const counts='))+'\nrates');
const api=rates.map(([name,input,cache,output,spec])=>[name,input,cache,output,spec.url]);
const scores=read('frontier.csv').split(/\r?\n/).slice(1).map(line=>{
  const [model,level,score,cost]=line.split(',');
  return [model,level,Number(score),Number(cost)];
});
const previous=history.at(-1);
const changed=JSON.stringify([api,scores])!==JSON.stringify([previous?.api,previous?.scores]);
if(process.argv[2]==='--record'){
  const [, , ,date,note]=process.argv;
  assert(/^\d{4}-\d{2}-\d{2}$/.test(date)&&new Date(date).toISOString().startsWith(date)&&note?.trim(),'Supply a date and a public change note');
  assert(!previous||date>previous.date,'Keep one reviewed snapshot per date, in order');
  assert(changed,'Unchanged data. Keep the existing date.');
  history.push({date,note,api,scores});
  fs.writeFileSync(file,prefix+'[\n'+history.map(row=>JSON.stringify(row)).join(',\n')+'\n];\n');
}else{
  assert(previous&&!changed,'Review the new data and record a snapshot before publishing.');
}
console.log(history.length+' snapshots, '+api.length+' rates, '+scores.length+' benchmark rows');
