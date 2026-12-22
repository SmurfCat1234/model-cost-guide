'use strict';
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs');
const brandFor=require('../brands.js');
const width=880,height=440;
const canvas=createCanvas(width,height),ctx=canvas.getContext('2d');
const icons=new Map();

async function prepare(models){
  for(const name of models){
    const file=brandFor(name)[1];
    if(icons.has(file))continue;
    const svg=fs.readFileSync('marks/'+file+'.svg','utf8').replace(/<svg[^>]+>/,tag=>
      tag.replace(/ (width|height)="[^"]*"/g,'').replace('<svg','<svg width="96" height="96"'))
      .replaceAll('currentColor','#111827');
    const icon=createCanvas(96,96),paint=icon.getContext('2d');
    paint.drawImage(await loadImage(Buffer.from(svg)),0,0);
    if(!paint.getImageData(0,0,96,96).data.some(n=>n))throw Error('Empty mark '+file);
    icons.set(file,icon);
  }
}
function rect(x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
}
function text(value,x,y,size,color,max,align='left'){
  ctx.font='bold '+size+'px "DejaVu Sans","Arial",sans-serif';
  ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=color;
  ctx.fillText(value,x,y,max);
}
function brand(name,x,y,size,room){
  rect(x,y-size/2,size,size,size*.23,'#f6f7ff');
  ctx.drawImage(icons.get(brandFor(name)[1]),x+size*.13,y-size*.37,size*.74,size*.74);
  text(name,x+size+15,y,Math.min(size*.72,40),'#f3f6ff',room-size-15);
}
function image(names,rows){
  ctx.fillStyle='#191e2e';ctx.fillRect(0,0,width,height);
  const g=ctx.createLinearGradient(0,0,width,0);
  g.addColorStop(0,'#283859');g.addColorStop(.67,'#393863');g.addColorStop(1,'#5d4157');
  ctx.fillStyle=g;ctx.fillRect(0,0,width,93);
  ctx.save();ctx.beginPath();ctx.rect(0,0,width,93);ctx.clip();
  ctx.lineWidth=.85;ctx.strokeStyle='rgba(222,188,255,.15)';
  for(let n=0;n<21;n++){
    ctx.beginPath();ctx.moveTo(240,110);
    ctx.bezierCurveTo(610,-85+n*6,570,185-n*4,910,-18);
    ctx.stroke();
  }
  ctx.restore();
  text(rows?'FrontierCode 2.0':'Compare AI models',32,47,37,'#ffffff',440);
  text(rows?rows[0].level+' effort · Dec 2026':'Scores & costs',848,48,25,'#e7e6ff',360,'right');
  if(rows){
    text('Model',32,124,23,'#c4cbe1',350);
    text('Score',630,124,23,'#85d5ff',165,'right');
    text('Cost / attempt',848,124,23,'#ffc08b',205,'right');
    const h=284/rows.length;
    for(const [i,r] of rows.entries()){
      const y=150+(i+.5)*h;
      rect(32,150+i*h,816,1,0,'#414559');
      brand(r.model,32,y,rows.length>2?38:50,385);
      rect(435,y-6,73,12,6,'#373e54');
      if(r.score>0)rect(435,y-6,73*r.score/100,12,6,'#81c8ff');
      text(r.score.toFixed(2)+'%',630,y,28,'#83d4ff',116,'right');
      text('$'+r.cost.toFixed(4).replace(/0$/,''),848,y,30,'#ffc291',188,'right');
    }
  }else if(names.length){
    const cols=names.length>5?2:1,h=320/Math.ceil(names.length/cols);
    names.forEach((name,i)=>brand(name,36+(i%cols)*417,105+(Math.floor(i/cols)+.5)*h,Math.min(h*.67,64),cols===2?390:795));
  }else{
    text('What does a coding task cost?',38,210,46,'#f5f6ff',800);
    text('Compare scores, reasoning effort and API spend.',38,292,31,'#94cfff',800);
  }
  return canvas.toBuffer('image/jpeg',86);
}
module.exports={width,height,prepare,image};
