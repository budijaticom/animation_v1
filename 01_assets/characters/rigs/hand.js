/* hand.js — reusable hand skeleton rig (shared by reference_adult character rig and close-up shots).
   Ported from 05_references/characters/left-hand-movement.html:
   4 three-segment fingers + 3-segment thumb, palm silhouette, FK joints, pose presets (incl. OK/pinch IK),
   smooth parameter interpolation, optional back view / nails / bottle prop / skeleton overlay, gradients only.
   API:
     Assets.rigs.hand.MODES         alias map (down/relax/up/wave/…) → pose preset
     Assets.rigs.hand.POSES         pose presets (finger [spread,curl,bend], thumb [a1,a2,a3], rot, bottle)
     Assets.rigs.hand.NAMES         finger names
     Assets.rigs.hand.clonePose(p)  deep copy pose params (arrays + rot + bottle)
     Assets.rigs.hand.mixPose(cur,target,k) blend params (arrays + shortest-angle rot)
     Assets.rigs.hand.frameArt(frame, uid, opts)  raw hand art (hand-local coords, wrist 200,345;
                                                    wrist 200,345)
     Assets.rigs.hand.drawHand({x,y,scale,rot,flip,pose,t,phase,view,nails,bones,palette,uid}) → SVG <g>
     Assets.rigs.hand.makeActor(opts) → animated close-up actor:
        S={pose, anim:null|'wave'|'wiggle'|'breathe'|'none', view, nails, bones, speed, wrist}
        step(dt); draw(f)   (pose params interpolate smoothly like the reference HTML)
   drawHand / makeActor x,y = wrist point; hand bbox extends ~y88..420 at scale 1 (palm ~75 below wrist). */
window.Assets=window.Assets||{};
Assets.rigs=Assets.rigs||{};
(function(){
'use strict';
const FH={
  index: { base:[162,235], len:[55,36,28], w:[36,32,28] },
  middle:{ base:[198,226], len:[62,41,30], w:[37,33,29] },
  ring:  { base:[234,234], len:[57,38,29], w:[35,31,27] },
  pinky: { base:[266,251], len:[43,30,25], w:[30,27,24] },
};
const FTH={ base:[172,318], len:[46,34,26], w:[48,36,30] };
const NAMES=['index','middle','ring','pinky'];
const PALM="M148 228 Q180 205 214 213 Q260 220 282 250 Q286 300 250 352 C247 359 247 365 247 372 A47 47 0 0 1 153 372 C153 366 154 362 154 356 Q128 325 136 285 Q142 255 148 228 Z";
const PAL_DEFAULT=Object.freeze({tip:'#FFCFB6',mid:'#F8B89D',deep:'#F0A78B',shade:'#B67360'});
const BOTTLE_DEFAULT=Object.freeze({glassTop:'#E8F6F8',glassMid:'#BFE3E8',glassBot:'#9CCFD8',waterTop:'#A8DDE5',waterBot:'#7FC3CE',capTop:'#5C919E',capBot:'#3E6E7A',labelTop:'#FFFBF2',labelBot:'#EFE3CE'});
const SCALE=0.52, WRIST=[200,345], WRIST_MID={x:200,y:372}, WRIST_R=47; /* wrist pivot + joint radius (palm bottom in PALM uses the same) */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const FOLD=s=>[s,1,0];
const FIST={index:FOLD(-3),middle:FOLD(0),ring:FOLD(3),pinky:FOLD(6)};
const FIST_T=[-18,42,72];
const OPEN={index:[-9,0,0],middle:[0,0,0],ring:[9,0,0],pinky:[19,0,0],thumb:[-55,-42,-35]};
const POSES={
  open:      {...OPEN,rot:0},
  relax:     {index:[-6,.14,0],middle:[-1,.10,0],ring:[5,.12,0],pinky:[12,.18,0],thumb:[-46,-35,-28],rot:0},
  closed:    {...FIST,thumb:FIST_T,rot:0},
  wave:      {...OPEN,rot:0},
  thumb:     {...FIST,thumb:[-18,-8,-2],rot:0},
  peace:     {index:[-15,0,0],middle:[12,0,0],ring:FOLD(3),pinky:FOLD(6),thumb:[-15,48,80],rot:0},
  point:     {index:[-3,0,0],middle:FOLD(0),ring:FOLD(3),pinky:FOLD(6),thumb:FIST_T,rot:0},
  ok:        {index:[-22,.29,-47],middle:[2,0,0],ring:[13,0,0],pinky:[24,0,0],thumb:[-50,-30,0],rot:0},
  thumbsUp:  {...FIST,thumb:[-68,-88,-92],rot:90},
  thumbsDown:{...FIST,thumb:[-68,-88,-92],rot:-90},
  rock:      {index:[-10,0,0],middle:FOLD(0),ring:FOLD(3),pinky:[20,0,0],thumb:[-15,48,80],rot:0},
  callMe:    {index:FOLD(-3),middle:FOLD(0),ring:FOLD(3),pinky:[36,0,0],thumb:[-70,-70,-68],rot:0},
  grip:      {index:[-4,.78,6],middle:[0,.80,4],ring:[5,.82,0],pinky:[11,.84,-4],thumb:[-34,8,26],rot:0},
  bottle:    {index:[-4,.78,6],middle:[0,.80,4],ring:[5,.82,0],pinky:[11,.84,-4],thumb:[-34,8,26],rot:0,bottle:true},
  punch:     {...FIST,thumb:FIST_T,rot:-90},
  punchLeft: {...FIST,thumb:FIST_T,rot:90},
  pinch:     {index:[-10,.55,-16],middle:[2,.06,0],ring:[8,.09,0],pinky:[14,.12,0],thumb:[-50,-28,-4],rot:0},
};
const MODES={down:'relax',pocket:'relax',relax:'relax',up:'open',wave:'wave',hips:'closed',thumb:'thumb',peace:'peace',ok:'ok',point:'point'};
function fJoints(f,[spread,curl,bend]){
  const pts=[f.base.slice()];let flex=0,side=spread,x=f.base[0],y=f.base[1];
  [88,100,68].forEach((mx,i)=>{
    flex+=mx*curl;side+=bend;
    const l=f.len[i]*Math.cos(flex*Math.PI/180);
    x+=Math.sin(side*Math.PI/180)*l; y-=Math.cos(side*Math.PI/180)*l;
    pts.push([x,y]);
  });
  return pts;
}
function tJoints(angles){
  const pts=[FTH.base.slice()];let x=FTH.base[0],y=FTH.base[1];
  angles.forEach((a,i)=>{
    x+=Math.sin(a*Math.PI/180)*FTH.len[i]; y-=Math.cos(a*Math.PI/180)*FTH.len[i];
    pts.push([x,y]);
  });
  return pts;
}
/* solve thumb-tip IK for OK and pinch once */
(function(){
  function solve(poseName){
    const P=POSES[poseName];
    const goal=fJoints(FH.index,P.index)[3];
    const th=P.thumb.slice();
    const dist=()=>{const t=tJoints(th)[3];return Math.hypot(t[0]-goal[0],t[1]-goal[1]);};
    for(let step=16;step>.1;step/=2)
      for(let n=0;n<30;n++)
        for(let i=0;i<3;i++)
          for(const d of [step,-step]){const b=dist();th[i]+=d;if(dist()>=b)th[i]-=d;}
    P.thumb=th;
  }
  solve('ok');solve('pinch');
})();
function clonePose(p){
  return {index:p.index.slice(),middle:p.middle.slice(),ring:p.ring.slice(),pinky:p.pinky.slice(),
    thumb:p.thumb.slice(),rot:p.rot||0,bottle:!!p.bottle};
}
function mixPose(cur,tgt,k){
  for(const n of NAMES)for(let i=0;i<3;i++)cur[n][i]+=(tgt[n][i]-cur[n][i])*k;
  for(let i=0;i<3;i++)cur.thumb[i]+=(tgt.thumb[i]-cur.thumb[i])*k;
  const cr=cur.rot||0,tr=tgt.rot||0;
  let d=((tr-cr+540)%360)-180;
  cur.rot=cr+d*k;
  if(tgt.bottle!==undefined && k>.5)cur.bottle=!!tgt.bottle;
}
function mixHex(a,b,k){
  const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);
  const r=Math.round(((pa>>16)&255)*(1-k)+((pb>>16)&255)*k);
  const g=Math.round(((pa>>8)&255)*(1-k)+((pb>>8)&255)*k);
  const bl=Math.round((pa&255)*(1-k)+(pb&255)*k);
  return '#'+[r,g,bl].map(v=>v.toString(16).padStart(2,'0')).join('');
}
function hLine(p,q,stroke,w,extra){
  return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"${extra||''}/>`;
}
function frameArt(frame,uid,opts){
  opts=opts||{};
  const pal=Object.assign({},PAL_DEFAULT,opts.palette||{});
  const bot=Object.assign({},BOTTLE_DEFAULT,opts.bottlePalette||{});
  const {pose,t,phase,wave,mode}=frame;
  const view=opts.view||'front', back=view==='back';
  const nails=opts.nails!==undefined?opts.nails:back;
  const nailTop=mixHex(pal.tip,'#FFFFFF',.45), nailBot=mixHex(pal.mid,'#D96A6E',.22);
  const joints={};NAMES.forEach(n=>joints[n]=fJoints(FH[n],pose[n]));
  const tj=tJoints(pose.thumb);
  const tb=tj[0], tt=tj[3];
  let defs=`<defs>`
    +`<linearGradient id="${uid}hp" gradientUnits="userSpaceOnUse" x1="200" y1="210" x2="200" y2="${WRIST_MID.y-WRIST_R}"><stop offset="0" stop-color="${pal.mid}"/><stop offset="1" stop-color="${pal.deep}"/></linearGradient>`
    +`<linearGradient id="${uid}hs" gradientUnits="userSpaceOnUse" x1="160" y1="210" x2="250" y2="420"><stop offset="0" stop-color="${pal.shade}"/><stop offset="1" stop-color="${pal.shade}"/></linearGradient>`
    +NAMES.map((n,i)=>{
      const b=joints[n][0], tp=joints[n][3];
      const stops=back
        ? `<stop offset="0" stop-color="${pal.deep}"/><stop offset=".45" stop-color="${pal.mid}"/><stop offset="1" stop-color="${pal.tip}"/>`
        : `<stop offset="0" stop-color="${pal.mid}"/><stop offset="1" stop-color="${pal.tip}"/>`;
      return `<linearGradient id="${uid}hf${i}" gradientUnits="userSpaceOnUse" x1="${b[0].toFixed(1)}" y1="${b[1].toFixed(1)}" x2="${tp[0].toFixed(1)}" y2="${tp[1].toFixed(1)}">${stops}</linearGradient>`;
    }).join('')
    +`<linearGradient id="${uid}ht" gradientUnits="userSpaceOnUse" x1="${tb[0].toFixed(1)}" y1="${tb[1].toFixed(1)}" x2="${tt[0].toFixed(1)}" y2="${tt[1].toFixed(1)}"><stop offset="0" stop-color="${pal.deep}"/><stop offset=".55" stop-color="${pal.mid}"/><stop offset="1" stop-color="${pal.tip}"/></linearGradient>`
    +`<linearGradient id="${uid}hk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.tip}"/><stop offset="1" stop-color="${pal.mid}"/></linearGradient>`
    +`<linearGradient id="${uid}hn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${nailTop}"/><stop offset="1" stop-color="${nailBot}"/></linearGradient>`
    +`<linearGradient id="${uid}bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${bot.glassTop}"/><stop offset=".55" stop-color="${bot.glassMid}"/><stop offset="1" stop-color="${bot.glassBot}"/></linearGradient>`
    +`<linearGradient id="${uid}bw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${bot.waterTop}"/><stop offset="1" stop-color="${bot.waterBot}"/></linearGradient>`
    +`<linearGradient id="${uid}bc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bot.capTop}"/><stop offset="1" stop-color="${bot.capBot}"/></linearGradient>`
    +`<linearGradient id="${uid}bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bot.labelTop}"/><stop offset="1" stop-color="${bot.labelBot}"/></linearGradient>`
    +`<linearGradient id="${uid}fa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.mid}"/><stop offset="1" stop-color="${pal.deep}"/></linearGradient>`
    +`<linearGradient id="${uid}fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F9CD6E"/><stop offset="1" stop-color="#F5B02F"/></linearGradient>`
    +`</defs>`;
  const digit=(name,pts,widths,gradId,opacity)=>{
    let inner='';
    for(let i=0;i<3;i++)inner+=hLine(pts[i],pts[i+1],pal.shade,widths[i]+4,` opacity=".09" transform="translate(0 2)"`);
    for(let i=0;i<3;i++)inner+=hLine(pts[i],pts[i+1],`url(#${gradId})`,widths[i]);
    if(nails && pts.length===4){
      const a=pts[2],b=pts[3],w=widths[2];
      const angle=Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI;
      const len=Math.max(Math.hypot(b[0]-a[0],b[1]-a[1]),14);
      inner+=`<rect x="${(-w*.28).toFixed(1)}" y="${(-len*.25).toFixed(1)}" width="${(w*.56).toFixed(1)}" height="${(len*.62+w*.1).toFixed(1)}" rx="${(w*.26).toFixed(1)}" fill="url(#${uid}hn)" opacity=".55" transform="translate(${b[0].toFixed(1)} ${b[1].toFixed(1)}) rotate(${angle.toFixed(1)})"/>`;
    }
    return `<g${opacity!==undefined?` opacity="${opacity.toFixed(2)}"`:''}>${inner}</g>`;
  };
  const palm=`<path d="${PALM}" fill="url(#${uid}hp)"/>`;
  const bottle=(op)=>{
    if(op<=.01)return '';
    return `<g opacity="${op.toFixed(2)}">`
      +`<rect x="180" y="88" width="48" height="30" rx="8" fill="url(#${uid}bc)"/>`
      +`<path d="M188 114h32v34l18 24c8 10 12 20 12 32v128c0 16-12 28-28 28h-36c-16 0-28-12-28-28V204c0-12 4-22 12-32l18-24z" fill="url(#${uid}bg)"/>`
      +`<path d="M168 264h72v76c0 10-6 18-14 18h-44c-8 0-14-8-14-18z" fill="url(#${uid}bw)" opacity=".85"/>`
      +`<rect x="166" y="232" width="76" height="58" rx="8" fill="url(#${uid}bl)"/>`
      +`<rect x="176" y="246" width="56" height="7" rx="3.5" fill="url(#${uid}hs)" opacity=".25"/>`
      +`<rect x="176" y="260" width="38" height="6" rx="3" fill="url(#${uid}hs)" opacity=".11"/>`
      +`<path d="M186 144c-4 8-5 14-5 22v98" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".45"/>`
      +`</g>`;
  };
  const hasBottle=!!(frame.bottle||pose.bottle||opts.prop==='bottle');
  const bottleOp=frame.bottleAmt!==undefined?clamp(frame.bottleAmt,0,1):1;
  let art='';
  if(back){
    art+=digit('thumb',tj,FTH.w,`${uid}ht`);
    NAMES.forEach((n,i)=>art+=digit(n,joints[n],FH[n].w,`${uid}hf${i}`));
    art+=palm;
    if(hasBottle)art+=bottle(bottleOp);
    NAMES.forEach(n=>{
      const [x,y]=FH[n].base,w=FH[n].w[0],curl=pose[n][1];
      art+=`<ellipse cx="${x}" cy="${(y+6-curl*6).toFixed(1)}" rx="${(w*.46).toFixed(1)}" ry="${(w*(.2+curl*.26)).toFixed(1)}" fill="url(#${uid}hk)" opacity="${(.20+curl*.26).toFixed(2)}"/>`;
    });
    art+=`<path d="M160 300Q200 330 250 310Q240 340 200 350Q170 345 160 300Z" fill="url(#${uid}hs)" opacity=".07"/>`;
  }else{
    /* fingers cross-fade between behind/front of the palm around curl .30→.40 (no z-order pop) */
    const cf=i=>clamp((pose[NAMES[i]][1]-.30)/.10,0,1);
    NAMES.forEach((n,i)=>{const w=cf(i); if(w<1)art+=digit(n,joints[n],FH[n].w,`${uid}hf${i}`,1-w);});
    art+=palm;
    art+=`<path d="M160 300Q200 330 250 310Q240 340 200 350Q170 345 160 300Z" fill="url(#${uid}hs)" opacity=".11"/>`;
    if(hasBottle)art+=bottle(bottleOp);
    NAMES.forEach((n,i)=>{const w=cf(i); if(w>0)art+=digit(n,joints[n],FH[n].w,`${uid}hf${i}`,w);});
    art+=digit('thumb',tj,FTH.w,`${uid}ht`);
    NAMES.forEach((n,i)=>{
      if(pose[n][1]>.2)return;
      const p=joints[n][1];
      art+=`<path d="M${(p[0]-4).toFixed(1)} ${(p[1]+2).toFixed(1)}q4 2.5 8 0" fill="none" stroke="${pal.shade}" stroke-width="2" stroke-linecap="round" opacity=".16"/>`;
    });
  }
  if(opts.bones){
    const chains=[...NAMES.map(n=>joints[n]),tj];
    for(const c of chains){
      art+=hLine([WRIST_MID.x,WRIST_MID.y],c[0],'#2f6fed',3);
      for(let i=0;i<3;i++)art+=hLine(c[i],c[i+1],'#2f6fed',3);
      for(const p of c)art+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5" fill="none" stroke="#2f6fed" stroke-width="2.5"/>`;
    }
    art+=`<circle cx="${WRIST_MID.x}" cy="${WRIST_MID.y}" r="8" fill="none" stroke="#e5484d" stroke-width="2.5"/>`;
  }
  /* wrist = ball joint: forearm top and palm bottom are the same circle around WRIST_MID,
     so they stay joined and round at every bend angle */
  let forearm='', sleeve='';
  if(opts.forearm){
    const x0=WRIST_MID.x-WRIST_R, x1=WRIST_MID.x+WRIST_R, y=WRIST_MID.y;
    forearm=`<path d="M${x0} ${y}A${WRIST_R} ${WRIST_R} 0 0 1 ${x1} ${y}L252 468Q200 487 148 468Z" fill="${pal.deep}"/>`;
  }
  if(opts.forearm==='sleeve'){
    /* drawn after the hand so the cuff covers the joint */
    sleeve=`<path d="M142 378Q200 356 258 378L258 472Q200 493 142 472Z" fill="url(#${uid}fs)"/>`
      +`<path d="M150 462Q200 480 250 462" fill="none" stroke="#DD9C2A" stroke-width="5" stroke-linecap="round" opacity=".55"/>`;
  }
  let wristBone='';
  if(opts.bones){
    wristBone=hLine([200,466],[WRIST_MID.x,WRIST_MID.y],'#2f6fed',3)
      +`<circle cx="${WRIST_MID.x}" cy="${WRIST_MID.y}" r="5" fill="none" stroke="#2f6fed" stroke-width="2.5"/>`;
  }
  const wr=(opts.wristRot||0).toFixed(2);
  return defs+forearm+`<g transform="rotate(${wr} ${WRIST_MID.x} ${WRIST_MID.y})">${art}</g>`+sleeve+wristBone;
}
function animFrame(fr,name,t,ph,anim){
  const frc=clonePose(fr);
  const md=anim||(name==='wave'?'wave':'breathe');
  let extraRot=0,wholeRot=0;
  if(md==='wave'){
    /* split the swing between whole hand+forearm sway and a small wrist bend -> stays attached & smooth */
    wholeRot+=Math.sin(t*7)*11;
    extraRot+=Math.sin(t*7+.4)*5;
    NAMES.forEach((n,i)=>frc[n][1]=clamp(frc[n][1]+.07*(1+Math.sin(t*7-i*.8)),0,1));
  }else if(md==='wiggle'){
    wholeRot+=Math.sin(t*4.5)*4.5;
    extraRot+=Math.sin(t*4.5+.5)*2.5;
    NAMES.forEach((n,i)=>frc[n][1]=clamp(frc[n][1]+.025*Math.sin(t*5+i*.8),0,1));
    frc.thumb[1]+=4*Math.sin(t*6); frc.thumb[2]+=3*Math.sin(t*6+.5);
  }else if(md==='wrist'){
    extraRot+=Math.sin(t*2.4)*16;
  }else if(md==='breathe'){
    wholeRot+=Math.sin(t*1.6)*1.5;
    extraRot+=Math.sin(t*1.6+.35)*1.0;
    NAMES.forEach((n,i)=>frc[n][1]=clamp(frc[n][1]+.02*(.5+.5*Math.sin(t*2.2+i*.7)),0,1));
  }
  return {frc,extraRot,wholeRot,md};
}
function drawHand(opts){
  opts=opts||{};
  const uid=opts.uid||('hh'+((Assets.__uid=(Assets.__uid||0)+1)));
  const name=opts.pose||'open';
  const preset=POSES[name]||POSES.open;
  const t=opts.t||0, ph=opts.phase||0;
  const {frc,extraRot,wholeRot}=animFrame(preset,name,t,ph,opts.anim);
  const rot=(opts.rot||0)+preset.rot+wholeRot;
  const wristRot=(opts.wrist||0)+extraRot;
  const s=opts.scale||1, flip=(opts.flip||1)>=0?1:-1;
  const fx=opts.x!==undefined?opts.x:200, fy=opts.y!==undefined?opts.y:420;
  const fo=Object.assign({},opts,{wristRot,forearm:opts.forearm!==undefined?opts.forearm:true});
  return `<g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(s*flip).toFixed(3)} ${s.toFixed(3)}) translate(-200 -345)">`
    +frameArt({pose:frc,t,phase:ph,mode:name,wave:name==='wave',bottle:!!(preset.bottle||opts.prop==='bottle'),bottleAmt:1},uid,fo)
    +`</g>`;
}
/* close-up actor: smooth pose-parameter interpolation + animation loops (like reference HTML) */
function makeActor(opts){
  opts=opts||{};
  const uid=opts.uid||('ha'+((Assets.__uid=(Assets.__uid||0)+1)));
  const A={S:{pose:opts.pose||'open',anim:opts.anim||null,view:opts.view||'front',nails:!!opts.nails,bones:!!opts.bones,speed:opts.speed||8,wrist:opts.wrist||0},t:0,f:null};
  let cur=clonePose(POSES[A.S.pose]||POSES.open);
  let bottleAmt=cur.bottle?1:0;
  A.step=function(dt){
    dt=dt||0; A.t+=dt; const t=A.t;
    const preset=POSES[A.S.pose]||POSES.open;
    const k=dt>0?1-Math.exp(-dt*A.S.speed):0;
    mixPose(cur,preset,k);
    bottleAmt+=( (preset.bottle?1:0) - bottleAmt )*k;
    const {frc,extraRot,wholeRot}=animFrame(cur,A.S.pose,t,opts.phase||0,A.S.anim);
    A.f={fr:frc,extraRot,wholeRot,bottleAmt};
    return A.f;
  };
  A.draw=function(f){
    f=f||A.f||A.step(0);
    const rot=(opts.rot||0)+(f.fr.rot||0)+(f.wholeRot||0);
    const wristRot=(A.S.wrist||0)+f.extraRot;
    const s=opts.scale||1, flip=(opts.flip||1)>=0?1:-1;
    const fx=opts.x!==undefined?opts.x:200, fy=opts.y!==undefined?opts.y:420;
    return `<g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(s*flip).toFixed(3)} ${s.toFixed(3)}) translate(-200 -345)">`
      +frameArt({pose:f.fr,t:A.t,phase:opts.phase||0,mode:A.S.pose,wave:A.S.anim==='wave',bottle:!!f.fr.bottle||f.bottleAmt>.5,bottleAmt:f.bottleAmt},uid,{view:A.S.view,nails:A.S.nails,bones:A.S.bones,palette:opts.palette,bottlePalette:opts.bottlePalette,wristRot,forearm:opts.forearm!==undefined?opts.forearm:true})
      +`</g>`;
  };
  A.step(0); return A;
}
Assets.rigs.hand={POSES,MODES,NAMES,FH,FTH,PALM,PALETTE:PAL_DEFAULT,BOTTLE_PALETTE:BOTTLE_DEFAULT,SCALE,WRIST,WRIST_MID,frameArt,drawHand,makeActor,clonePose,mixPose,fJoints,tJoints};
})();
