/* engine.js — mesin animasi reusable: waktu, timeline, stage render, confetti, rekam.
   Dipakai semua video. Tidak ada logika cerita di sini. */
window.Engine=(function(){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,u)=>a+(b-a)*u;
const easeOut=u=>1-Math.pow(1-u,3);
const backOut=u=>{const s=1.9;u-=1;return 1+u*u*((s+1)*u+s);};
const popIn=(t,t0,dur)=>t<t0?0:backOut(clamp((t-t0)/(dur||.6),0,1));
const win=(t,a,b)=>t>=a&&t<b;

/* timeline: daftar cue {t,run} yang dijalankan berurutan saat waktu melewati t */
function timeline(){
  let i=0;const cues=[];
  return{
    cue(t,run){cues.push({t,run});cues.sort((a,b)=>a.t-b.t);},
    reset(){i=0;},
    update(t){while(i<cues.length&&cues[i].t<=t){try{cues[i].run();}catch(e){console.error('cue error:',e);}i++;}}
  };
}

/* stage: render string SVG ke canvas tiap frame (antrean, frame tertua dibuang) */
function stage(canvas){
  const ctx=canvas.getContext('2d');let busy=false,queued=null;
  function pump(){
    if(busy||queued===null)return;
    busy=true;const svg=queued;queued=null;
    const img=new Image();
    img.onload=()=>{ctx.drawImage(img,0,0);busy=false;pump();};
    img.onerror=()=>{busy=false;pump();};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  return{draw(svg){queued=svg;pump();}};
}

/* confetti: partikel persegi jatuh, frame-independent */
function confetti(){
  const P=[];const colors=['#f94144','#f3722c','#f9c74f','#90be6d','#577590','#f9844a','#43aa8b'];
  function spawn(x,y,n,spread){
    for(let k=0;k<n;k++)P.push({x:x+(Math.random()-.5)*spread,y:y+(Math.random()-.5)*40,
      vx:(Math.random()-.5)*420,vy:-120-Math.random()*330,rot:Math.random()*6.3,
      vr:(Math.random()-.5)*10,c:colors[k%colors.length],s:4+Math.random()*5,life:2+Math.random()*1.4});
  }
  return{
    burst(x,y,n){spawn(x,y,n,120);},
    rain(n){for(let k=0;k<n;k++)spawn(Math.random()*1280,-20-k*3,1,30);},
    step(dt){
      for(let k=P.length-1;k>=0;k--){const p=P[k];
        p.vy+=520*dt;p.vx*=Math.pow(.55,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.life-=dt;
        if(p.life<=0||p.y>780)P.splice(k,1);}
    },
    draw(){
      let o='';
      for(const p of P){const a=clamp(p.life/.6,0,1),x=p.x.toFixed(1),y=p.y.toFixed(1);
        o+=`<rect x="${x}" y="${y}" width="${p.s.toFixed(1)}" height="${(p.s*.6).toFixed(1)}" fill="${p.c}" opacity="${a.toFixed(2)}" transform="rotate(${(p.rot*57.3).toFixed(1)} ${x} ${y})"/>`;}
      return o;
    },
    clear(){P.length=0;}
  };
}

/* record: rekam canvas 30fps, timeslice 1 dtk agar rekaman panjang tidak hilang */
let recorder=null;
function record(canvas,btn,statusEl,name){
  if(recorder){recorder.stop();return;}
  if(!window.MediaRecorder||!canvas.captureStream){statusEl.textContent='Browser ini belum bisa merekam. Coba Chrome di komputer.';return;}
  const type=['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  const chunks=[];
  recorder=new MediaRecorder(canvas.captureStream(30),{mimeType:type,videoBitsPerSecond:8e6});
  recorder.ondataavailable=e=>chunks.push(e.data);
  recorder.onerror=()=>{statusEl.textContent='Rekaman gagal: '+((recorder&&recorder.error&&recorder.error.message)||'?');
    recorder=null;btn.textContent='\u25cf Rekam';btn.classList.remove('on');};
  recorder.onstop=()=>{
    const a=document.createElement('a'),file=(name||'video')+'.'+(type.includes('mp4')?'mp4':'webm');
    const url=URL.createObjectURL(new Blob(chunks,{type}));
    a.href=url;a.download=file;a.textContent='Unduh '+file;
    statusEl.replaceChildren('Rekaman selesai. ',a);a.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
    recorder=null;btn.textContent='\u25cf Rekam';btn.classList.remove('on');
  };
  recorder.start(1000);
  btn.textContent='\u25a0 Berhenti & unduh';btn.classList.add('on');
  statusEl.textContent='Sedang merekam. Biarkan tab tetap terlihat.';
}

return{clamp,lerp,easeOut,popIn,win,timeline,stage,confetti,record};
})();
