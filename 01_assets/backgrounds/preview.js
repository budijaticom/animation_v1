/* preview.js — shared renderer for background focused preview pages.
   Usage: after loading engine + background scripts, call
   BackgroundPreview.init({lib:[...]}).
   Entry shape: {cat, name, draw(t)} — draw returns a full 1280x720 SVG string. */
window.BackgroundPreview=(function(){
'use strict';
function init(opt){
  const lib=opt.lib||[];
  const grid=document.getElementById('grid');
  const catF=document.getElementById('catF');
  const empty=document.getElementById('empty');
  if(lib.length===0){
    if(empty)empty.style.display='block';
    return;
  }
  const stages=[];
  lib.forEach(e=>{
    const d=document.createElement('div');d.className='card';d.dataset.cat=e.cat;
    const c=document.createElement('canvas');c.width=1280;c.height=720;
    d.append(c);
    const cap=document.createElement('div');cap.className='cap';
    const b=document.createElement('b');b.textContent=e.name;
    const s=document.createElement('span');s.className='cat';s.textContent=e.cat;
    cap.append(b,s);d.append(cap);
    d.onclick=()=>d.classList.toggle('big');
    grid.append(d);
    stages.push({e,c,stage:Engine.stage(c)});
  });

  if(catF){
    const all=document.createElement('option');all.value='all';all.textContent='All categories';catF.append(all);
    [...new Set(lib.map(e=>e.cat))].forEach(cat=>{
      const o=document.createElement('option');o.value=cat;o.textContent=cat;catF.append(o);
    });
    catF.onchange=()=>{
      const v=catF.value;
      stages.forEach(s=>{s.c.parentElement.style.display=(v==='all'||s.e.cat===v)?'':'none';});
    };
  }

  let clock=0,last=null;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(((now||0)-(last||0))/1000,.1);last=now;
    clock+=dt;
    for(const s of stages){
      if(s.c.parentElement.style.display==='none')continue;
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">${s.e.draw(clock)}</svg>`;
      s.stage.draw(svg);
    }
  }
  requestAnimationFrame(frame);
}
return{init};
})();
