'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {link,presets}=require('../cards.js');
const root='https://smurfcat1234.github.io/model-cost-guide/';
const out=process.argv.includes('--sample')?'_sample':'_site';
const read=path=>fs.readFileSync(out+'/'+path,'utf8');
const home=read('index.html');
assert(home.includes('name="comparison-cards"'));
for(const [file,url] of [['index.html',root],['history.html',root+'history.html']]){
  assert(read(file).includes('rel="canonical" href="'+url+'"'));
  assert(read('sitemap.xml').includes('<loc>'+url+'</loc>'));
  for(const [,asset] of read(file).matchAll(/(?:src|href)="([\w-]+\.(?:js|css))\?/g))assert(read(asset).length>0,asset);
}
const data=read('frontier.csv').trim().split(/\r?\n/).slice(1).map(line=>{
  const [model,level]=line.split(',');
  return {model,level};
});
const a='Opus 5.6',b='GPT-6.3 Astra',models=[...new Set(data.map(r=>r.model))];
function check(query,expected){
  const url=link(new URL('?'+query+'#compare',root),data);
  assert.equal(url.search,'?'+query);
  assert.equal(url.hash,'#compare');
  const file=url.href.slice(root.length).split('?')[0];
  assert.equal(file,'s/'+expected+'.html');
  const html=read(file);
  assert(html.includes('property="og:image" content="'+root+'s/'+expected+'.jpg?v=3"'));
  assert(!html.includes('Sonnet 5.6'));
  return html;
}
const suffix='gpt-6-3-astra--opus-5-6';
const params=new URLSearchParams({test:'frontier',view:'effort',effort:'Medium'});
params.append('model',a);params.append('model',b);
const pair=check(params.toString(),'medium/'+suffix);
assert(pair.includes(a)&&pair.includes(b)&&pair.includes('55.99%')&&pair.includes('35.3%'));
check(new URLSearchParams({test:'frontier',view:'pair',a:b,b:a,ea:'High',eb:'Medium'}).toString(),'picks/'+suffix);
check('test=general&'+params.toString().split('&').slice(1).join('&'),'picks/'+suffix);
// A preset must never silently fall back to generic artwork at a shared effort.
for(const names of Object.values(presets)){
  assert.equal(new Set(names).size,4);
  for(const level of ['Low','Medium','High','Xhigh','Max']){
    const query=new URLSearchParams({test:'frontier',view:'effort',effort:level});
    for(const name of names)query.append('model',name);
    const url=link(new URL('?'+query,root),data);
    const complete=names.every(name=>data.some(r=>r.model===name&&r.level===level));
    assert(url.pathname.includes('/s/'+(complete?level.toLowerCase():'picks')+'/'));
    const page=read(url.pathname.slice(new URL(root).pathname.length));
    assert(names.every(name=>page.includes(name)));
  }
}
let pages=0;
for(const dir of fs.readdirSync(out+'/s')){
  const files=fs.readdirSync(out+'/s/'+dir);
  const images=new Set(files.filter(f=>f.endsWith('.jpg')));
  for(const file of files.filter(f=>f.endsWith('.html'))){
    assert(images.delete(file.replace(/\.html$/,'.jpg')),file);
    pages++;
  }
  assert.equal(images.size,0);
}
if(out==='_site'){
  const total=models.length;
  assert(pages>=total*(total-1)*(total-2)/6);
}
console.log(pages+' preview pages with corresponding images checked.');
// Verify real pixels in the published JPEG, including both mixed-effort tiles.
async function checkMarks(){
  const {createCanvas,loadImage}=require('@napi-rs/canvas');
  const ctx=createCanvas(880,440).getContext('2d');
  for(const [path,x,ys] of [['medium',57,[221,363]],['picks',68,[185,345]]]){
    ctx.drawImage(await loadImage(out+'/s/'+path+'/'+suffix+'.jpg'),0,0);
    for(const y of ys){
      // Sample inside the tile so the dark backdrop cannot pass as a logo.
      const rgba=ctx.getImageData(x-17,y-17,34,34).data;
      let ink=0,white=0;
      for(let i=0;i<rgba.length;i+=4){
        if(rgba[i+1]<185)ink++;
        if(rgba[i+1]>230)white++;
      }
      assert(ink>90 && white>90,'Missing brand in '+path+' at '+y);
    }
  }
}
checkMarks().catch(e=>{console.error(e);process.exitCode=1});
