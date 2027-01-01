/* preview.js — shared grid renderer for props preview pages.
   Usage: after loading engine + prop scripts, call PreviewPage.init({lib:[...]}).
   Entry shape: {cat, name, scale, dy, ground, draw(t, bg)} */
window.PreviewPage=(function(){
'use strict';
function init(opt){
  const lib=opt.lib||[];
  const grid=document.getElementById('grid');
  const catF=document.getElementById('catF');
  const bgF=document.getElementById('bgF');
  const empty=document.getElementById('empty');
  const CW=220,CH=210,T=6;
  let BG=(bgF&&bgF.value)||'#ffffff';

  if(lib.length===0){
    if(empty)empty.style.display='block';
    return;
  }
  const stages=[];
  lib.forEach(e=>{
    const d=document.createElement('div');d.className='card';d.dataset.cat=e.cat;
    const c=document.createElement('canvas');c.width=CW*2;c.height=CH*2;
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
  if(bgF)bgF.onchange=e=>{BG=e.target.value;};

  let clock=0,last=null;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(((now||0)-(last||0))/1000,.1);last=now;
    clock+=dt;
    for(const s of stages){
      const e=s.e;
      if(s.c.parentElement.style.display==='none')continue;
      const cx=CW,cy=CH/2+e.dy;
      let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${CW*2}" height="${CH*2}"><rect width="${CW*2}" height="${CH*2}" fill="${BG}"/>`;
      if(e.ground)svg+=`<ellipse cx="${CW}" cy="${CH*2-32}" rx="120" ry="16" fill="#1E2A4A" opacity=".1"/>`;
      svg+=`<g transform="scale(2) translate(${CW/2} ${(CH/2+e.dy).toFixed(1)})">${e.draw(clock,BG)}</g></svg>`;
      s.stage.draw(svg);
    }
  }
  requestAnimationFrame(frame);
}
return{init};
})();
