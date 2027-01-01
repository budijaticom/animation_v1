/* reference_kid.js — kid rig built from the exact adult reference artwork so anatomy,
   face, hair, hands and clothing detail match reference_adult 1:1 (flat pastel + subtle
   per-instance gradients). Kid proportions come from two transforms on the same art:
     - body/limbs scaled K=.24 (adult .33) -> shorter, slimmer body, smaller hands/feet
     - head group scaled HEAD_R=1.5 around the neck pivot -> ~3.3 heads tall, big-head kid
   Hair reuses man_hair.js / woman_hair.js variants (adult head-art coords).
   Requires, in load order: hand.js, man_hair.js, woman_hair.js, reference_adult.js.
   Palette keys: skin, hair, shirt, pants, shoe. Features: gender ('male'|'female'), hair. */
window.Assets=window.Assets||{};
Assets.rigs=Assets.rigs||{};
(function(){
'use strict';
const HR=Assets.rigs.hand;
const RA=Assets.rigs.reference_adult;
if(!HR||!RA||!RA.ART||!RA.GEOM){throw new Error('reference_kid.js requires hand.js + reference_adult.js loaded first');}
const P=RA.ART, G=RA.GEOM, FACE=RA.face;
const FNAMES=HR.NAMES, clonePose=HR.clonePose, mixPose=HR.mixPose;
const SRC={skin:'#FE8572',hair:'#1E2D46',shirt:'#F5B02F',pants:'#1E2D46',shoe:'#7C91A8'};
/* kid proportions */
const K=0.24, TX=210-466*K, TY=670-1824*K;   /* body scale + box anchor (ground y=670) */
const HEAD_R=1.5;                            /* head enlarged around neck pivot (Kh=.36) */
const HS=0.58;                               /* hand art scale in ref coords (adult .52) */
const {HIP_L,HIP_R,ANK_L,ANK_R,HEAD_PIV,FOOT_GROUND,TALK_X,TALK_Y,EYE_L,EYE_R}=G;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const RAD=Math.PI/180;
const HM=Assets.rigs.man_hair, HF=Assets.rigs.woman_hair;
const HAIR_MALE=Object.keys((HM&&HM.VARIANTS)||{});
const HAIR_FEMALE=Object.keys((HF&&HF.VARIANTS)||{});
const HAIR_ALL=HAIR_MALE.concat(HAIR_FEMALE.filter(n=>HAIR_MALE.indexOf(n)<0));
function defaultHair(gender){return gender==='female'?'bob':'short';}
function rotPt(p,c,deg){
  const s=Math.sin(deg*RAD),co=Math.cos(deg*RAD);
  const dx=p.x-c.x,dy=p.y-c.y;
  return {x:c.x+dx*co-dy*s,y:c.y+dx*s+dy*co};
}
function headArt(mood){
  return ({netral:P.head_netral,kaget:P.head_kaget,tertawa:P.head_tertawa,
    sedih:P.head_sedih,marah:P.head_marah,bingung:P.head_kaget}[mood])||P.head;
}
function make(pal,feat){
  const norm=h=>{h=String(h||'').trim();if(!/^#?[0-9A-Fa-f]{6}$/.test(h))return null;return '#'+h.replace('#','').toUpperCase();};
  const pc={};
  for(const k of Object.keys(SRC))pc[k]=norm(pal&&pal[k])||SRC[k];
  const gender=(feat&&feat.gender==='female')?'female':'male';
  const wantHair=(feat&&feat.hair)||defaultHair(gender);
  const pref=(gender==='female')?HF:HM, other=(gender==='female')?HM:HF;
  let hairStyle=pref&&pref.VARIANTS&&pref.VARIANTS[wantHair];
  if(!hairStyle&&other&&other.VARIANTS&&other.VARIANTS[wantHair])hairStyle=other.VARIANTS[wantHair];
  function recolor(raw,map){
    let out=raw;
    for(const src of Object.keys(map))
      out=out.split(src).join(map[src]).split(src.toLowerCase()).join(map[src]);
    return out;
  }
  const S={mood:'senang',pose:{l:'down',r:'down'},loop:null,talkUntil:0,blinkAt:-1,jumpAt:-9,nodAt:-9,shakeAt:-9,look:[0,0],bones:false};
  const A={S,t:0,f:null,pos:{x:640,y:665,s:.87}};
  const sp={};
  const lastH={xL:null,yL:null,xR:null,yR:null};
  let handCurL=null, handCurR=null;
  function spring(name,target,k,d,dt){
    const s=sp[name]||(sp[name]={x:target,v:0});
    s.v+=(k*(target-s.x)-d*s.v)*dt;s.x+=s.v*dt;return s.x;
  }
  /* Rule 14: every filled shape uses a per-instance subtle gradient (no solid fills). */
  const uid='rk'+((Assets.__uid=(Assets.__uid||0)+1));
  function lite(hex,amt){
    const n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
    const m=v=>Math.round(Math.max(0,Math.min(255,amt>0?v+(255-v)*amt:v*(1+amt))));
    return '#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  function applyGradients(raw){
    const cols=new Set();
    raw.replace(/(?:fill="|fill:\s*)(#[0-9A-Fa-f]{6})/g,(m,c)=>{cols.add(c.toUpperCase());return m;});
    /* thick tube shapes (pants, sleeves) are stroked; give those gradients too (Rule 14) */
    cols.add(pc.pants); cols.add(pc.shirt);
    let defs='';
    for(const hex of cols){
      defs+=`<linearGradient id="${uid}_${hex.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lite(hex,.12)}"/><stop offset="1" stop-color="${lite(hex,-.10)}"/></linearGradient>`;
    }
    /* one shared waist->ankle gradient for the whole pant (pelvis + leg tubes) so the hip seam matches */
    defs+=`<linearGradient id="${uid}_pants" gradientUnits="userSpaceOnUse" x1="0" y1="760" x2="0" y2="1660"><stop offset="0" stop-color="${lite(pc.pants,.12)}"/><stop offset=".42" stop-color="${lite(pc.pants,-.01)}"/><stop offset="1" stop-color="${lite(pc.pants,-.15)}"/></linearGradient>`;
    const body=raw
      .replace(/fill="#([0-9A-Fa-f]{6})"/g,(m,c)=>`fill="url(#${uid}_${c.toUpperCase()})"`)
      .replace(/fill:\s*#([0-9A-Fa-f]{6})/g,(m,c)=>`fill:url(#${uid}_${c.toUpperCase()})`);
    return `<defs>${defs}</defs>`+body;
  }
  const hpal={tip:lite(pc.skin,.10),mid:pc.skin,deep:lite(pc.skin,-.10),shade:lite(pc.skin,-.38)};
  A.step=function(dt){
    dt=dt||0;
    if(dt>1/60){let rem=dt;const out=[];while(rem>1e-6){const h=Math.min(rem,1/60);rem-=h;out.push(A._step(h));}return out[out.length-1];}
    return A._step(dt);
  };
  A._step=function(dt){
    A.t+=dt; const t=A.t;
    const f={t};
    const walking=S.loop==='jalan',jogging=S.loop==='joget',running=S.loop==='run';
    /* jump arc over .25.. .91s (ramped 0->1->0 smoothly via sin^2) */
    const j=t-S.jumpAt;
    const airU=(j>.22&&j<.96)?(j-.22)/.74:-1;
    const air=(airU>0)?Math.pow(Math.sin(Math.PI*airU),2)*360:0;
    /* crouch: pre/landing jump squash + walk/dance bounce */
    let crouchT=0;
    if(S.mood==='sedih')crouchT+=10;
    if(S.mood==='kaget')crouchT-=6;
    if(S.loop!=='jalan'&&S.loop!=='joget'&&!running)crouchT+=2.5*Math.sin(t*2.1);
    const p=t*7.5, q=t*7, rp=t*9.2;
    /* blend weights smoothed so starting/stopping walks is smooth */
    const walkA=spring('walkA',walking?1:0,55,13,dt);
    const jogA=spring('jogA',jogging?1:0,55,13,dt);
    const runA=spring('runA',running?1:0,55,13,dt);
    /* walk bounce & bob: smooth cos² footfalls */
    const walkBounce=(0.5-0.5*Math.cos(p*2))*22*walkA;
    const jogBounce=(0.5-0.5*Math.cos(q*2))*26*jogA;
    const runBounce=(0.5-0.5*Math.cos(rp*2))*36*runA;
    if(S.loop==='joget')crouchT+=16+16*Math.sin(q)*jogA;
    if(S.loop==='jalan')crouchT+=walkBounce;
    if(running)crouchT+=runBounce;
    if(j>=0&&j<.22)crouchT+=78;
    else if(j>=.22&&j<.32)crouchT-=24;
    else if(j>=.9&&j<1.1)crouchT+=78;
    const crouch=spring('crouch',crouchT,260,24,dt);
    let leanT=0;
    if(S.loop==='jalan')leanT+=8*Math.sin(p)*walkA;
    if(S.loop==='joget')leanT+=22*Math.sin(q/2)*jogA;
    if(running)leanT+=7*Math.sin(rp*.5)*runA;
    if(!S.loop)leanT+=1.6*Math.sin(t*.8);
    const lean=spring('lean',leanT,90,13,dt);
    /* sway (rot around hip center) matches lean slightly */
    const sway=spring('sway',lean*.75,90,13,dt);
    /* legs: lift alternating + knee bend (front view, feet fixed x) */
    const liftL=104*Math.max(0,Math.sin(p))*walkA + 32*Math.max(0,Math.sin(q))*jogA + 148*Math.max(0,Math.sin(rp))*runA;
    const liftR=104*Math.max(0,-Math.sin(p))*walkA + 32*Math.max(0,-Math.sin(q))*jogA + 148*Math.max(0,-Math.sin(rp))*runA;
    /* arms: spring hand targets reaching real arm length; IK elbows + wrist flex (dynamic, not always bent) */
    const pl=S.pose.l, pr=S.pose.r;
    const handT=(pose,side)=>{
      let x=466+side*152, y=915; /* relaxed arms hanging at sides (default down) */
      if(pose==='relax'){x=466+side*152; y=915;}
      else if(pose==='up'){x=466+side*275+6*Math.sin(t*1.8+side); y=145+5*Math.cos(t*1.6+side);}
      else if(pose==='wave'){x=466+side*300; y=255;}
      else if(pose==='hips'){x=466+side*170; y=790;}
      else if(pose==='thumb'){x=466+side*255; y=322;}
      else if(pose==='peace'||pose==='ok'||pose==='point'){x=466+side*285; y=215;}
      return {x,y};
    };
    const modeL=HR.MODES[pl]||'relax', modeR=HR.MODES[pr]||'relax';
    let tL=handT(pl,1), tR=handT(pr,-1);
    if(S.loop==='jalan'){
      tL.x+=20*Math.sin(p)*walkA; tL.y-=12*Math.max(0,Math.sin(p))*walkA;
      tR.x+=20*Math.sin(p)*walkA; tR.y-=12*Math.max(0,-Math.sin(p))*walkA;
    }
    if(running){
      tL.x+=36*Math.sin(rp)*runA; tL.y-=30*Math.max(0,Math.sin(rp))*runA;
      tR.x+=36*Math.sin(rp)*runA; tR.y-=30*Math.max(0,-Math.sin(rp))*runA;
    }
    if(S.loop==='joget'&&pl==='down'){
      const eL=Math.max(0,Math.sin(q/2)),eR=Math.max(0,-Math.sin(q/2));
      tL.x=466+146+54*eL; tL.y=915-206*eL;
      tR.x=466-146-54*eR; tR.y=915-206*eR;
    }
    if(airU>0&&pl==='down'){const e=expRaise(airU);tL.x=466+146+84*e; tL.y=915-200*e;}
    if(airU>0&&pr==='down'){const e=expRaise(airU);tR.x=466-146-84*e; tR.y=915-200*e;}
    const openLT=(pl==='wave'||pl==='up')?1:0, openRT=(pr==='wave'||pr==='up')?1:0;
    const handOpenL=spring('handOpenL',openLT,92,16,dt), handOpenR=spring('handOpenR',openRT,92,16,dt);
    const hxLb=spring('hxL',tL.x,150,21,dt), hyLb=spring('hyL',tL.y,150,21,dt);
    const hxRb=spring('hxR',tR.x,150,21,dt), hyRb=spring('hyR',tR.y,150,21,dt);
    /* wave sweep + wrist flick are added AFTER the raise springs (full amplitude, no phase lag) */
    const wAmpL=spring('wAmpL',pl==='wave'?1:0,120,16,dt);
    const wAmpR=spring('wAmpR',pr==='wave'?1:0,120,16,dt);
    const wavX=64*Math.sin(t*11)+10*Math.sin(t*22);
    const wavY=24*Math.cos(t*11)+10*Math.sin(t*5.5);
    const hxL=hxLb+(pl==='wave'?wavX*wAmpL:0), hyL=hyLb+(pl==='wave'?wavY*wAmpL:0);
    const hxR=hxRb+(pr==='wave'?wavX*wAmpR:0), hyR=hyRb+(pr==='wave'?wavY*wAmpR:0);
    /* wrist target: pose-based flexible bend + inertia follow-through from hand motion */
    const hVelL={x:lastH.xL===null?0:(hxLb-lastH.xL)/Math.max(dt,1e-4),y:lastH.yL===null?0:(hyLb-lastH.yL)/Math.max(dt,1e-4)};
    const hVelR={x:lastH.xR===null?0:(hxRb-lastH.xR)/Math.max(dt,1e-4),y:lastH.yR===null?0:(hyRb-lastH.yR)/Math.max(dt,1e-4)};
    lastH.xL=hxLb;lastH.yL=hyLb;lastH.xR=hxRb;lastH.yR=hyRb;
    const poseWrist=(pose)=>pose==='wave'?0:pose==='up'?5*Math.sin(t*2.0)+5:pose==='relax'||pose==='down'?2.6*Math.sin(t*2.1):1.8*Math.sin(t*2.0);
    const wBaseL=spring('wristL',poseWrist(pl)+clamp(hVelL.x*0.022,-13,13),110,15,dt);
    const wBaseR=spring('wristR',poseWrist(pr)+clamp(-hVelR.x*0.022,-13,13),110,15,dt);
    const wristL=wBaseL+(pl==='wave'?(18*Math.sin(t*11+.4)+5*Math.sin(t*22))*wAmpL:0);
    const wristR=wBaseR+(pr==='wave'?(18*Math.sin(t*11+.4)+5*Math.sin(t*22))*wAmpR:0);
    const bendL=spring('bendL',(S.loop==='joget'&&pl==='down')?0.9:1,90,13,dt);
    const bendR=spring('bendR',(S.loop==='joget'&&pr==='down')?0.9:1,90,13,dt);
    /* head tilt / nod / shake / look */
    let tiltT=Math.sin(t*1.5)*1.4;
    const mt={netral:0,senang:-1.2,kaget:2.2,sedih:4.5,marah:-2,tertawa:-1,bingung:3}[S.mood]||0;
    tiltT+=mt;
    if(S.loop==='joget')tiltT+=9*Math.sin(q/2+.6)*jogA;
    if(t-S.nodAt<1.4)tiltT+=12*Math.sin((t-S.nodAt)*13)*clamp(1-(t-S.nodAt)/1.4,0,1);
    if(t-S.shakeAt<1.3)tiltT+=13*Math.sin((t-S.shakeAt)*15)*clamp(1-(t-S.shakeAt)/1.3,0,1);
    const tilt=spring('tilt',tiltT,80,12,dt);
    const look=S.look||[0,0];
    const lookX=spring('lookX',look[0],200,26,dt), lookY=spring('lookY',look[1],200,26,dt);
    const headBobT=Math.sin(t*2.6)*3.2 + (S.mood==='sedih'?4:0);
    const headY=spring('headY',headBobT,320,20,dt);
    const headX=spring('headX',lean*.15,130,13,dt);
    const hairLag=spring('hairLag',tilt,120,6,dt);
    const pack=clamp((spring('pack',crouch,150,9,dt)-crouch)*.2,-8,8);
    /* blink */
    const blink=(t%3.7<.11||(t+1.9)%7.3<.09);
    /* talk mouth openness */
    const talking=t<S.talkUntil;
    const talkPh=talking?Math.abs(Math.sin(t*11.6)*Math.cos(t*3.1)):0;
    const openL=talking?(0.25+0.75*talkPh):0;
    /* eyebrow targets (same table as adult rig) */
    const bt=FACE.browTargets(S.mood,talking);
    const bIdle=.6*Math.sin(t*1.7);
    const bLDy=spring('bLDy',bt.L.dy+bIdle,200,18,dt);
    const bLTilt=spring('bLTilt',bt.L.tilt+.5*Math.sin(t*1.3),200,18,dt);
    const bRDy=spring('bRDy',bt.R.dy-bIdle,200,18,dt);
    const bRTilt=spring('bRTilt',bt.R.tilt-.5*Math.sin(t*1.3),200,18,dt);
    if(!handCurL){handCurL=clonePose(HR.POSES.relax);handCurR=clonePose(HR.POSES.relax);}
    const hk=dt>0?1-Math.exp(-dt*14):0;
    mixPose(handCurL,HR.POSES[modeL]||HR.POSES.relax,hk);
    mixPose(handCurR,HR.POSES[modeR]||HR.POSES.relax,hk);
    const handFrame=(cur,mode,ph)=>{
      const fr=clonePose(cur);
      FNAMES.forEach((n,i)=>{
        if(mode==='wave')fr[n][1]=clamp(fr[n][1]+.085*(1+Math.sin(t*7-ph*1.1-i*.8)),0,1);
        else fr[n][1]=clamp(fr[n][1]+0.018*(0.5+0.5*Math.sin(t*2.2+ph+i*.7))*Math.sin(t*2.3+ph+i*.55),0,1);
      });
      return {pose:fr,mode,t,phase:ph,wave:mode==='wave'};
    };
    const handL=handFrame(handCurL,modeL,0), handR=handFrame(handCurR,modeR,1.7);
    Object.assign(f,{air,crouch,lean,sway,walkA,jogA,liftL,liftR,hxL,hyL,hxR,hyR,handL,handR,wristL,wristR,bendL,bendR,
      tilt,lookX,lookY,headX,headY,hairLag,pack,blink,talking,openL,bLDy,bLTilt,bRDy,bRTilt});
    A.f=f;return f;
  };
  function expRaise(u){return Math.sin(Math.PI*clamp(u,0,1));}
  A.draw=function(f){
    f=f||A.f||{t:A.t};
    const air=f.air||0,crouch=f.crouch||0,lean=f.lean||0,sway=f.sway||0;
    const liftL=f.liftL||0,liftR=f.liftR||0;
    const bodyShift=crouch-air;
    const kSh=1-Math.min(1,air/700)*.18;
    const shadow=`<g transform="translate(466 1824) scale(${kSh.toFixed(3)} 1) translate(-466 -1824)">${P.shadow}</g>`;
    const bodyC={x:466,y:985};
    function hipWorld(h){
      let p=rotPt(h,bodyC,sway);
      p.x+=lean*.4; p.y+=bodyShift; return p;
    }
    const hL=hipWorld(HIP_L), hR=hipWorld(HIP_R);
    const aL={x:ANK_L.x+lean*.15, y:ANK_L.y-liftL-air};
    const aR={x:ANK_R.x+lean*.15, y:ANK_R.y-liftR-air};
    const legJ=[];
    function legPath(hip,ank,side,lift){
      const mx=(hip.x+ank.x)/2, my=(hip.y+ank.y)/2;
      const ctrlX=mx+side*(lift*.45+5), ctrlY=my;
      legJ.push({hip,knee:{x:(hip.x+2*ctrlX+ank.x)/4,y:(hip.y+2*ctrlY+ank.y)/4},ank});
      const ang=Math.atan2(ank.y-ctrlY,ank.x-ctrlX)*180/Math.PI-90;
      return `<path fill="none" stroke="url(#${uid}_pants)" stroke-width="122" stroke-linecap="butt" d="M${hip.x.toFixed(1)} ${hip.y.toFixed(1)}Q${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${ank.x.toFixed(1)} ${ank.y.toFixed(1)}"/>`
        +`<g transform="translate(${ank.x.toFixed(1)} ${ank.y.toFixed(1)}) rotate(${ang.toFixed(1)})"><rect x="-63" y="-34" width="126" height="60" rx="12" fill="${pc.pants}"/></g>`;
    }
    const shoeLSvg=`<g transform="translate(${(aL.x-ANK_L.x).toFixed(1)} ${(aL.y-ANK_L.y).toFixed(1)})">${recolor(P.shoeL,{[SRC.skin]:pc.skin,[SRC.shoe]:pc.shoe})}</g>`;
    const shoeRSvg=`<g transform="translate(${(aR.x-ANK_R.x).toFixed(1)} ${(aR.y-ANK_R.y).toFixed(1)})">${recolor(P.shoeR,{[SRC.skin]:pc.skin,[SRC.shoe]:pc.shoe})}</g>`;
    const legsSvg=shoeLSvg+shoeRSvg
      +legPath(hL,aL,-1,liftL)+legPath(hR,aR,1,liftR);
    /* head: adult reference face/mood art, hair-style swap, extra HEAD_R scale around neck pivot */
    const moodHead=headArt(S.mood);
    const talking=!!f.talking;
    let headSrc=talking?P.head_netral:moodHead;
    if(hairStyle){
      headSrc=headSrc.replace(/<path[^>]*style="fill:#1E2D46;"[^>]*\/>/g,'');
    }
    const headBase=recolor(headSrc,{[SRC.skin]:pc.skin,[SRC.hair]:pc.hair});
    let faceFx='';
    if(f.blink){
      for(const e of [EYE_L,EYE_R]){
        faceFx+=`<ellipse cx="${e.x}" cy="${e.y}" rx="12" ry="14" fill="${pc.skin}"/><path d="M${e.x-9} ${e.y+2}q9 8 18 0" fill="none" stroke="#1A1A1A" stroke-width="4.2" stroke-linecap="round"/>`;
      }
    }
    if(f.talking){
      const op=f.openL||0;
      const rx=26+12*op, ry=7+17*op, cy=TALK_Y+4*op;
      faceFx+=`<ellipse cx="${TALK_X}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#B04F2E"/>`;
      if(op>.35)faceFx+=`<rect x="${(TALK_X-rx*.62).toFixed(1)}" y="${(cy-ry+1).toFixed(1)}" width="${(rx*1.24).toFixed(1)}" height="${(ry*.36).toFixed(1)}" rx="${(ry*.18).toFixed(1)}" fill="#FFFFFF"/>`;
      faceFx+=`<ellipse cx="${TALK_X}" cy="${(cy+ry*.45).toFixed(1)}" rx="${(rx*.42).toFixed(1)}" ry="${(ry*.35).toFixed(1)}" fill="#B52D2D"/>`;
    }
    faceFx+=FACE.browArt(f.bLDy||0,f.bLTilt||0,f.bRDy||0,f.bRTilt||0);
    const ht=`translate(${(f.headX*.25+(f.lookX||0)*2.4).toFixed(2)} ${(f.headY||0).toFixed(2)}) rotate(${(f.tilt||0).toFixed(2)} ${HEAD_PIV.x} ${HEAD_PIV.y})`;
    const hairArt=hairStyle?hairStyle.art.split('HC').join(pc.hair).split('mh_skull').join(uid+'_mh_skull'):'';
    const hairBack=hairStyle&&hairStyle.z==='back'
      ?`<mask id="${uid}_hm" maskUnits="userSpaceOnUse" x="250" y="-150" width="500" height="800"><rect x="250" y="-150" width="500" height="800" fill="#fff"/><ellipse cx="462.5" cy="371" rx="63" ry="108" fill="#000"/></mask>`
       +`<g mask="url(#${uid}_hm)">${hairArt}</g>`:'';
    const hairFront=hairStyle&&hairStyle.z==='front'?hairArt:'';
    const headScale=`translate(${HEAD_PIV.x} ${HEAD_PIV.y}) scale(${HEAD_R}) translate(${-HEAD_PIV.x} ${-HEAD_PIV.y})`;
    const headSvg=`<g transform="${ht}"><g transform="${headScale}">${headBase}${hairBack}${hairFront}${faceFx}</g></g>`;
    const bodyTransform=`translate(${(lean*.4).toFixed(2)} ${bodyShift.toFixed(2)}) rotate(${sway.toFixed(2)} 466 985)`;
    const armL=armSvg(318,500,f.hxR||578,f.hyR||915,f.handR,f.wristR||0,uid+'L');
    const armR=`<g transform="translate(932 0) scale(-1 1)">`+armSvg(318,500,932-(f.hxL||354),f.hyL||915,f.handL,-(f.wristL||0),uid+'R')+`</g>`;
    let upperSk='',lowerSk='';
    if(S.bones){
      /* skeleton stroke in ref units: 17/22 * K .24 ≈ 4.1/5.3 box px (adult equivalent weight) */
      const BK='#2f6fed',RT='#e5484d',SW=17,JR=22;
      const ln=(p,q,c)=>`<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" stroke="${c||BK}" stroke-width="${SW}" stroke-linecap="round"/>`;
      const dt=(p,c)=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${JR}" fill="none" stroke="${c||BK}" stroke-width="${SW}"/>`;
      const solR=armSolve(318,500,f.hxR||578,f.hyR||915);
      const solL=armSolve(318,500,932-(f.hxL||354),f.hyL||915);
      const mx=p=>({x:932-p.x,y:p.y});
      const pel={x:466,y:985},chest={x:466,y:535};
      const shR={x:solR.sx,y:solR.sy},shL=mx({x:solL.sx,y:solL.sy});
      const elR=solR.el,elL=mx(solL.el),hdR={x:solR.ax,y:solR.ay},hdL=mx({x:solL.ax,y:solL.ay});
      const hc=rotPt({x:466+f.headX*.25+(f.lookX||0)*2.4,y:330+(f.headY||0)},HEAD_PIV,f.tilt||0);
      upperSk+=ln(pel,chest,RT)+dt(pel,RT)+dt(chest);
      upperSk+=ln({x:HIP_L.x,y:HIP_L.y},{x:HIP_R.x,y:HIP_R.y});
      upperSk+=ln(chest,shL)+ln(chest,shR);
      upperSk+=ln(chest,hc)+dt(hc);
      for(const [sh,el,hd] of [[shL,elL,hdL],[shR,elR,hdR]])
        upperSk+=ln(sh,el)+ln(el,hd)+dt(sh)+dt(el)+dt(hd);
      for(const lj of legJ)lowerSk+=ln(lj.hip,lj.knee)+ln(lj.knee,lj.ank)+dt(lj.knee)+dt(lj.ank);
    }
    const inner=shadow+legsSvg
      +`<g transform="${bodyTransform}">`
      +recolor(P.pelvis,{[SRC.pants]:pc.pants}).replace(/fill:\s*#[0-9A-Fa-f]{6}/,'fill:url(#'+uid+'_pants)')+recolor(P.torso,{[SRC.shirt]:pc.shirt})+headSvg+armL+armR+upperSk
      +`</g>`+lowerSk;
    return `<g transform="translate(${TX.toFixed(2)} ${TY.toFixed(2)}) scale(${K})">`+applyGradients(inner)+`</g>`;
  };
  function armSolve(sx,sy,hx,hy){
    const L1=214,L2=216;
    const dx=hx-sx,dy=hy-sy,dist=Math.hypot(dx,dy)||1;
    const d=clamp(dist,Math.abs(L1-L2)+1,L1+L2-1);
    const ux=dx/dist,uy=dy/dist;
    const a=(L1*L1-L2*L2+d*d)/(2*d);
    const h=Math.sqrt(Math.max(0,L1*L1-a*a));
    const px=uy,py=-ux;
    const e1={x:sx+ux*a+px*h,y:sy+uy*a+py*h};
    const e2={x:sx+ux*a-px*h,y:sy+uy*a-py*h};
    const el=(e1.x<=e2.x?e1:e2);
    const tx=hx,ty=hy;
    const cx=2*el.x-(sx+tx)/2, cy=2*el.y-(sy+ty)/2;
    const phi=Math.atan2(ty-el.y,tx-el.x)*57.2958;
    const fdx=tx-el.x,fdy=ty-el.y,fl=Math.hypot(fdx,fdy)||1;
    const ax=tx+fdx/fl*16, ay=ty+fdy/fl*16;
    return {sx,sy,tx,ty,el,cx,cy,phi,ax,ay,fdx,fdy};
  }
  function armSvg(sx,sy,hx,hy,handFrame,wristDeg,handUid){
    const sol=armSolve(sx,sy,hx,hy);
    const el=sol.el,tx=sol.tx,ty=sol.ty,cx=sol.cx,cy=sol.cy,phi=sol.phi,ax=sol.ax,ay=sol.ay,fdy=sol.fdy;
    const dPath=`M${sx.toFixed(1)} ${sy.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
    const rot=phi+90+(wristDeg||0);
    const hang=(handFrame.mode==='relax'||handFrame.mode==='closed');
    const sInner=(hang && fdy>0)?1:-1;
    const hand=`<g transform="translate(${ax.toFixed(1)} ${ay.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(HS*sInner).toFixed(3)} ${HS}) translate(-200 -345)">${HR.frameArt(handFrame, handUid, {view:'front', nails:false, palette:hpal})}</g>`;
    const sleeveUrl=`url(#${uid}_${pc.shirt.slice(1)})`;
    const angW=Math.atan2(ty-cy,tx-cx)*180/Math.PI;
    const sleeve=`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="37" fill="${sleeveUrl}"/>`
      +`<path fill="none" stroke="${sleeveUrl}" stroke-width="74" stroke-linecap="butt" d="${dPath}"/>`
      +`<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${(angW-90).toFixed(1)})"><rect x="-39" y="-28" width="78" height="36" rx="9" fill="${pc.shirt}"/></g>`;
    return hand+sleeve;
  }
  A.step(0);
  return A;
}
Assets.rigs.reference_kid={make,HAIR:HAIR_ALL,HAIR_MALE,HAIR_FEMALE,defaultHair};
})();
