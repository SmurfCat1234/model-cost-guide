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
const drawCard=require('../card-art.js');
function image(names,rows){
  drawCard(ctx,names,rows,name=>icons.get(brandFor(name)[1]));
  return canvas.toBuffer('image/jpeg',86);
}
module.exports={width,height,prepare,image};
