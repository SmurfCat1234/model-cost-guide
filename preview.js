'use strict';
// Generate an image only after the visitor opens the preview.
const comparisonPreview=(()=>{
  const panel=document.getElementById('cardPreview');
  const body=document.getElementById('previewBody');
  const note=document.getElementById('previewNote');
  let current,revision=0;
  function picture(src){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error('Image unavailable'));
      img.src=src;
    });
  }
  async function custom(rows){
    const names=rows.map(r=>r.model);
    const icons=new Map();
    for(const name of names){
      const file=brandFor(name)[1];
      if(!icons.has(file))icons.set(file,await picture('marks/'+file+'.svg'));
    }
    const canvas=document.createElement('canvas');
    canvas.width=880;
    canvas.height=Math.max(440,156+71*rows.length);
    drawCard(canvas.getContext('2d'),names,rows,name=>icons.get(brandFor(name)[1]),canvas.height);
    return picture(canvas.toDataURL('image/png'));
  }
  async function show(){
    const version=++revision;
    body.replaceChildren();
    if(!current || !panel.open)return;
    const {rows,staticPath}=current;
    note.textContent=staticPath?'Copy link uses this image. It shows all selections in score order.':
      'Save this image to share all selected scores. Copy link keeps the selection with a simpler preview.';
    body.textContent='Loading image…';
    try{
      const image=staticPath?await picture(staticPath):await custom(rows);
      if(version!==revision)return;
      image.alt=rows.map(r=>r.model+' '+r.level+' '+r.score+'% at $'+r.cost).join(', ');
      const save=document.createElement('a');
      save.download='frontiercode-'+rows[0].level.toLowerCase()+(staticPath?'.jpg':'.png');
      save.href=image.src;
      save.textContent='Save image';
      body.replaceChildren(image,save);
    }catch{
      if(version===revision)body.textContent='Image unavailable. Close the preview and reopen it to retry.';
    }
  }
  panel.ontoggle=show;
  return (eligible,rows)=>{
    current=null;
    if(eligible && rows.length){
      const names=rows.map(r=>r.model);
      const key=shareCards.key(names,rows[0].level);
      const published=document.querySelector('meta[name="comparison-cards"]');
      const staticPath=published&&!key.startsWith('picks/')?'s/'+key+'.jpg?v=3':null;
      current={rows,staticPath};
    }
    panel.hidden=!current;
    if(!current)panel.open=false;
    show();
  };
})();
