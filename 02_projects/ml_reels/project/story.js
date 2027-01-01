/* story.js — "How machine learning works" — 15s vertical reels (720x1280).
   Single fixed scene; beats appear/disappear in time windows. Camera = zoom punch-ins
   (push to subject, pull back between beats) + subtle idle drift. Woman explains,
   robot buddy reacts, kid pops in for the finale. Only video-specific file. */
window.ML=(function(){
'use strict';
const W=720,H=1280,DUR=15;
const lerp=(a,b,u)=>a+(b-a)*u;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const easeIO=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
const popIn=Engine.popIn,win=Engine.win,tl=Engine.timeline();

const woman=Assets.characters.adults.make({palette:{skin:'#F6B29A',hair:'#8E4A5E',shirt:'#F2A2B8',pants:'#22335C',shoe:'#FBF3E4'},features:{hair:'bob'}});
const kid=Assets.characters.kids.make({palette:{skin:'#FE8572',hair:'#22335C',shirt:'#A9DBD2',pants:'#2E3D66',shoe:'#F2825C'},features:{gender:'male',hair:'short'}});
const POSE=(a,l,r)=>{a.S.pose={l,r};};

const EMBED=()=>window.ML.EMBED||{};

/* camera: fixed scene 720x1280; zoom 1.0 wide .. 1.45 punch; (cx,cy) = focus point */
const cam={x:360,y:640,z:1,anim:null};
function camTo(x,y,z,dur){cam.anim={x0:cam.x,y0:cam.y,z0:cam.z,t:0,dur,x1:x,y1:y,z1:z};}
function camStep(dt){
  const a=cam.anim;if(!a)return;
  a.t+=dt;const u=easeIO(clamp(a.t/a.dur,0,1));
  cam.x=lerp(a.x0,a.x1,u);cam.y=lerp(a.y0,a.y1,u);cam.z=lerp(a.z0,a.z1,u);
  if(a.t>=a.dur)cam.anim=null;
}
function camDrift(t){cam.x+=Math.sin(t*.5)*1.5;cam.y+=Math.cos(t*.4)*1.8;}

function caption(main,sub,t0,t1,t){
  if(!win(t,t0,t1))return '';
  const u=popIn(t,t0,.35);if(u<=0)return '';
  const yOff=(1-u)*26;
  return `<g opacity="${u.toFixed(3)}" transform="translate(0 ${yOff.toFixed(1)})">`
    +`<rect x="50" y="1076" width="620" height="${sub?152:106}" rx="36" fill="#22335C" opacity=".9"/>`
    +`<text x="360" y="${sub?1148:1140}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="${main.length>20?38:46}" font-weight="800" fill="#FBF3E4">${main}</text>`
    +(sub?`<text x="360" y="1198" text-anchor="middle" font-family="system-ui,sans-serif" font-size="27" font-weight="600" fill="#A9DBD2">${sub}</text>`:'')
    +`</g>`;
}
function bubble(text,t0,t1,t,flip){
  if(!win(t,t0,t1))return '';
  const u=popIn(t,t0,.3);if(u<=0)return '';
  const w=Math.min(470,96+text.length*12.5),h=86;
  const x=flip?46:W-46-w,y=150;
  return `<g opacity="${u.toFixed(3)}" transform="translate(${(flip?(1-u)*-30:(1-u)*30).toFixed(1)} 0)">`
    +`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="#FBF3E4" opacity=".96"/>`
    +(flip?`<path d="M${x+34} ${y+h-2} l14 26 l16 -26 Z" fill="#FBF3E4" opacity=".96"/>`:`<path d="M${x+w-64} ${y+h-2} l-14 26 l-16 -26 Z" fill="#FBF3E4" opacity=".96"/>`)
    +`<text x="${x+w/2}" y="${y+h/2+9}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" font-weight="700" fill="#22335C">${text}</text></g>`;
}
function chip(label,x,y,t0,t,color){
  const u=popIn(t,t0,.3);if(u<=0)return '';
  const w=58+label.length*12;
  return `<g opacity="${u.toFixed(3)}" transform="translate(${x} ${y}) scale(${(0.7+0.3*u).toFixed(3)})">`
    +`<rect x="${-w/2}" y="-27" width="${w}" height="54" rx="27" fill="${color||'#F5B840'}"/>`
    +`<text x="0" y="9" text-anchor="middle" font-family="system-ui,sans-serif" font-size="25" font-weight="700" fill="#22335C">${label}</text></g>`;
}

function roomLayer(){
  const E=EMBED();
  if(!E.room)return '';
  return `<image href="${E.room}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`;
}
function drawnNetwork(x,y,s,u,phase){
  const Hd=[[-95,-64],[-95,0],[-95,64]],L=[[0,-96],[0,-32],[0,32],[0,96]],O=[[95,-40],[95,40]];
  const nodes=[Hd,L,O].flat();
  let g=`<g transform="translate(${x} ${y}) scale(${s})" opacity="${u.toFixed(3)}">`;
  const pairs=[];
  Hd.forEach(a=>L.forEach(b=>pairs.push([a,b])));L.forEach(a=>O.forEach(b=>pairs.push([a,b])));
  pairs.forEach(([a,b],i)=>{
    const pulse=.5+.5*Math.sin(phase*2.4+i*.8);
    g+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#F5B840" stroke-width="${(2.5+pulse*2).toFixed(1)}" stroke-opacity="${(.35+pulse*.45).toFixed(2)}" stroke-linecap="round"/>`;
  });
  nodes.forEach(([nx,ny],i)=>{
    const pulse=.5+.5*Math.sin(phase*2.4+i*.8);
    g+=`<circle cx="${nx}" cy="${ny}" r="${(13+pulse*4).toFixed(1)}" fill="url(#mlNetNode)"/>`;
  });
  return g+`</g>`;
}
function floatRobo(x,y,s,t,u){
  const bob=Math.sin(t*2.2)*10;
  const E=EMBED();
  return `<g opacity="${u.toFixed(3)}" transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${s})">`
    +(E.robot?`<image href="${E.robot}" x="-256" y="-256" width="512" height="512"/>`
      :`<circle r="70" fill="url(#mlNetNode)"/>`)
    +`</g>`;
}
function catCard(x,y,s,u,label){
  if(u<=0)return '';
  const E=EMBED();
  return `<g opacity="${u.toFixed(3)}" transform="translate(${x} ${y}) scale(${(s*(0.8+0.2*u)).toFixed(3)})">`
    +`<rect x="-122" y="-146" width="244" height="300" rx="24" fill="#FBF3E4"/>`
    +(E.cat?`<image href="${E.cat}" x="-104" y="-130" width="208" height="208"/>`:`<circle cy="-24" r="86" fill="#F6B29A"/>`)
    +(label?`<rect x="-104" y="86" width="208" height="48" rx="24" fill="#F5B840"/><text x="0" y="119" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" font-weight="800" fill="#22335C">${label}</text>`:'')
    +`</g>`;
}

function actor(a,x,y,s,flip){
  const svg=a.draw(a.f);
  return `<g transform="translate(${x} ${y}) scale(${(flip?-s:s).toFixed(3)} ${s.toFixed(3)}) translate(-210 -660)">${svg}</g>`;
}

const state={dt:1/60,now:0};
function frame(t){
  camStep(state.dt);camDrift(t);
  const vw=W/cam.z,vh=H/cam.z;
  cam.x=clamp(cam.x,vw/2,W-vw/2);cam.y=clamp(cam.y,vh/2,H-vh/2);
  const defs=`<defs>`
    +`<radialGradient id="mlNetNode"><stop offset="0" stop-color="#FFD97A"/><stop offset="1" stop-color="#F5B02F"/></radialGradient>`
    +`<radialGradient id="mlVig" cx=".5" cy=".42" r=".8"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0B1626" stop-opacity=".4"/></radialGradient>`
    +`</defs>`;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}`;
  s+=`<g transform="translate(${(W/2-cam.x*cam.z).toFixed(2)} ${(H/2-cam.y*cam.z).toFixed(2)}) scale(${cam.z.toFixed(4)})">`;
  s+=roomLayer();
  /* beat zones — visible only inside their time windows */
  if(win(t,3.6,6.4)){
    s+=catCard(150,440,.52,popIn(t,3.6,.4),'cat');
    s+=catCard(390,400,.52,popIn(t,3.8,.4),'cat');
    s+=catCard(620,440,.52,popIn(t,4.0,.4),'cat');
    s+=chip('+10 000 photos',150,660,4.5,t,'#A9DBD2');
  }
  if(win(t,6.4,10.2)){
    s+=drawnNetwork(560,430,1.0,popIn(t,6.4,.5),t);
    s+=chip('finds patterns',600,390,6.9,t,'#A9DBD2');
    s+=chip('adjusts itself',615,505,7.6,t,'#F5B840');
    s+=chip('gets better ✓',600,620,8.3,t,'#F5B840');
  }
  if(win(t,10.2,12.6)){
    s+=catCard(560,380,.85,popIn(t,10.3,.4),'cat? ✓');
    s+=chip('“I am 97% sure: CAT”',560,640,10.9,t,'#F5B840');
  }
  /* robot buddy floats; during the network beat it hops to the top-right corner */
  if(t>=1.4){
    const m=clamp((t-6.3)/.6,0,1),m2=clamp((t-10.1)/.6,0,1);
    const rx=lerp(lerp(596,690,m),596,m2), ry=lerp(lerp(470,240,m),470,m2);
    s+=floatRobo(rx,ry,.36,t,popIn(t,1.4,.5));
  }
  /* characters */
  s+=actor(woman,330,1010,1.5,false);
  if(t>=12.2)s+=actor(kid,620,1040,1.22,true);
  s+=`</g>`;
  /* screen-space UI */
  s+=`<rect width="${W}" height="${H}" fill="url(#mlVig)"/>`;
  s+=bubble('Hi! Meet my robot buddy',1.3,3.4,t,true);
  s+=bubble('Step 1 — show it LOTS of examples',3.7,6.2,t,true);
  s+=bubble('Step 2 — it finds patterns alone',6.5,9.9,t,false);
  s+=bubble('Step 3 — trained! It can guess!',10.4,12.4,t,true);
  s+=caption('DATA → PATTERNS','that is machine learning',12.8,14.9,t);
  const prog=clamp(t/DUR,0,1);
  s+=`<rect x="50" y="1258" width="620" height="9" rx="4.5" fill="#FFFFFF" opacity=".25"/>`;
  s+=`<rect x="50" y="1258" width="${(620*prog).toFixed(1)}" height="9" rx="4.5" fill="#F5B840"/>`;
  return s+'</svg>';
}

/* ---- timeline ---- */
tl.cue(0.0,()=>{cam.x=360;cam.y=640;cam.z=1.0;camTo(360,600,1.08,3.0);woman.S.mood='senang';POSE(woman,'wave','down');});
tl.cue(1.3,()=>{woman.S.talkUntil=state.now+1.9;});
tl.cue(3.4,()=>{camTo(390,460,1.42,1.0);woman.S.mood='netral';POSE(woman,'point','down');});
tl.cue(3.7,()=>{woman.S.talkUntil=state.now+2.3;});
tl.cue(6.2,()=>{camTo(560,430,1.5,1.0);woman.S.mood='kaget';POSE(woman,'up','up');});
tl.cue(6.5,()=>{woman.S.talkUntil=state.now+3.2;});
tl.cue(9.9,()=>{camTo(420,560,1.3,1.0);woman.S.mood='senang';POSE(woman,'thumb','down');woman.S.nodAt=state.now;});
tl.cue(10.2,()=>{camTo(480,420,1.32,1.0);POSE(woman,'peace','down');woman.S.mood='tertawa';});
tl.cue(10.4,()=>{woman.S.talkUntil=state.now+1.9;});
tl.cue(12.4,()=>{camTo(450,640,1.04,1.2);kid.S.jumpAt=state.now;kid.S.mood='kaget';});
tl.cue(12.8,()=>{kid.S.mood='senang';POSE(kid,'wave','down');woman.S.mood='senang';POSE(woman,'wave','down');woman.S.talkUntil=state.now+2.0;kid.S.talkUntil=state.now+1.2;});
tl.cue(14.3,()=>{POSE(woman,'up','up');POSE(kid,'up','up');});

window.ML=Object.assign(window.ML||{},{dur:DUR,tl,state,frame,cam});
window.ML.tick=function(dt){
  state.dt=dt;state.now+=dt;
  woman.step(dt);kid.step(dt);
};
return window.ML;
})();
