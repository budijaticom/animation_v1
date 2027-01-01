/* jungle.js — lush jungle background (reusable): gradient sky, layered canopy trees, hanging vines,
   dirt path, tropical leaves, grass ferns, butterflies. Full 1280x720 scene, pure function of t. */
window.Assets=window.Assets||{};
Assets.backgrounds=Assets.backgrounds||{};
Object.assign(Assets.backgrounds,(function(){
'use strict';
const CANOPY='M-70 0C-86 -18 -81 -48 -58 -57C-67 -84 -40 -100 -18 -89C-11 -116 27 -121 43 -97C73 -104 94 -81 87 -58C105 -50 110 -23 95 -9C97 -3 91 0 85 0Z';
const CANOPY_SHADE='M-70 0C-68 -13 -54 -23 -38 -27C-25 -35 -8 -28 8 -32C27 -39 49 -31 66 -36C78 -32 88 -22 95 -9C97 -3 91 0 85 0Z';

function tree(x,baseY,s,ph,t,depth){
  const sway=Math.sin((t||0)*1.2+ph)*1.4;
  const grad=depth?'#jgCanopyDark':'#jgCanopyMid';
  return `<g transform="translate(${x} ${baseY}) scale(${s})">`
    +`<path fill="#8A6B4A" d="M-14 0C-11 -60 -15 -130 -9 -208L9 -208C15 -130 11 -60 14 0Z"/>`
    +`<path fill="#72573B" d="M2 0C5 -58 9 -126 5 -208L-9 -208C-15 -130 -11 -60 -14 0Z"/>`
    +`<path fill="none" stroke="#6B5138" stroke-width="2" stroke-linecap="round" d="M-5 -40Q0 -52 5 -40M-4 -96Q0 -108 4 -96"/>`
    +`<g transform="translate(0 -208) rotate(${sway.toFixed(2)})">`
    +`<path fill="url(#${grad})" d="${CANOPY}"/>`
    +`<path fill="#2F6B47" opacity=".55" d="${CANOPY_SHADE}"/>`
    +`<path fill="#7CC47F" opacity=".85" d="M-34 -78C-26 -95 -6 -98 4 -89C-6 -81 -21 -74 -34 -78Z"/>`
    +`<path fill="#6AB877" opacity=".85" d="M24 -74C40 -89 61 -83 69 -69C54 -62 36 -64 24 -74Z"/>`
    +`<path fill="#93D48F" opacity=".7" d="M-6 -104C6 -112 22 -110 30 -102C18 -96 4 -96 -6 -104Z"/>`
    +`</g></g>`;
}

function vine(x0,len,ph,t){
  const sw=Math.sin((t||0)*1.3+ph)*14;
  let o=`<path fill="none" stroke="#3E7F53" stroke-width="4" stroke-linecap="round" d="M${x0} 0Q${(x0+sw*.55).toFixed(1)} ${(len*.5).toFixed(1)} ${(x0+sw).toFixed(1)} ${len}"/>`;
  for(let i=1;i<=4;i++){
    const u=i/4.4,x=x0+sw*u*u,y=len*u,dir=i%2?1:-1;
    const col=i%2?'#5DA968':'#7CC47F';
    o+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(dir*38+Math.sin((t||0)*2+i+ph)*8).toFixed(1)})">`
      +`<path fill="${col}" stroke="${col}" stroke-width="1.5" stroke-linejoin="round" d="M0 0C6 -9 15 -11 22 -7C15 0 6 3 0 0Z"/>`
      +`</g>`;
  }
  return o;
}

function bigLeaf(x,y,rot,len,col,shade){
  return `<g transform="translate(${x} ${y}) rotate(${rot.toFixed(1)})">`
    +`<path fill="${col}" stroke="${col}" stroke-width="2" stroke-linejoin="round" d="M0 0C${(len*.18).toFixed(1)} -${(len*.22).toFixed(1)} ${(len*.55).toFixed(1)} -${(len*.26).toFixed(1)} ${(len*.9).toFixed(1)} -${(len*.1).toFixed(1)}C${(len*.98).toFixed(1)} -${(len*.02).toFixed(1)} ${(len*.98).toFixed(1)} ${(len*.02).toFixed(1)} ${(len*.9).toFixed(1)} ${(len*.1).toFixed(1)}C${(len*.55).toFixed(1)} ${(len*.26).toFixed(1)} ${(len*.18).toFixed(1)} ${(len*.22).toFixed(1)} 0 0Z"/>`
    +`<path fill="none" stroke="${shade}" stroke-width="2.2" stroke-linecap="round" d="M${(len*.06).toFixed(1)} 0C${(len*.34).toFixed(1)} -${(len*.05).toFixed(1)} ${(len*.62).toFixed(1)} -${(len*.04).toFixed(1)} ${(len*.86).toFixed(1)} 0"/>`
    +`<path fill="none" stroke="${shade}" stroke-width="1.4" stroke-linecap="round" opacity=".75" d="M${(len*.3).toFixed(1)} -${(len*.02).toFixed(1)}L${(len*.42).toFixed(1)} -${(len*.16).toFixed(1)}M${(len*.3).toFixed(1)} ${(len*.02).toFixed(1)}L${(len*.42).toFixed(1)} ${(len*.16).toFixed(1)}M${(len*.55).toFixed(1)} -${(len*.03).toFixed(1)}L${(len*.68).toFixed(1)} -${(len*.15).toFixed(1)}M${(len*.55).toFixed(1)} ${(len*.03).toFixed(1)}L${(len*.68).toFixed(1)} ${(len*.15).toFixed(1)}"/>`
    +`</g>`;
}

function blade(bx,bend,top,w,sw,color){
  const tipX=bx+bend+sw,ty=top;
  return `<path fill="${color}" d="M${(bx-w*.5).toFixed(1)} 0`
    +`Q${(bx+bend*.25-w*.2).toFixed(1)} ${(ty*.55).toFixed(1)} ${(tipX-.7).toFixed(1)} ${(ty+1).toFixed(1)}`
    +`Q${tipX.toFixed(1)} ${(ty-1.2).toFixed(1)} ${(tipX+.7).toFixed(1)} ${(ty+1).toFixed(1)}`
    +`Q${(bx+bend*.45+w*.35).toFixed(1)} ${(ty*.45).toFixed(1)} ${(bx+w*.5).toFixed(1)} 0Z"/>`;
}
function fern(x,y,sc,ph,t){
  let o=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(2)})">`;
  const blades=[[-9,-8,-20,4.2,0],[-4,-3,-30,4.4,.7],[0,4,-36,4.6,.3],[5,4,-28,4.2,1.1],[10,8,-20,3.8,1.6]];
  blades.forEach(([bx,bend,top,w,dph],i)=>{
    const sw=Math.sin((t||0)*2+ph+i*.8)*2.4;
    o+=blade(bx,bend,top,w,sw,['#3F8A5C','#4F9B67','#5EAC72','#4F9B67','#3F8A5C'][i]);
  });
  return o+`</g>`;
}

function jungle(t){
  const f=t||0;
  const defs=`<defs>`
    +`<linearGradient id="jgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fdcd6"/><stop offset=".55" stop-color="#d4f0dc"/><stop offset="1" stop-color="#f2f8dc"/></linearGradient>`
    +`<radialGradient id="jgSun"><stop offset="0" stop-color="#fff3b0" stop-opacity=".8"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>`
    +`<linearGradient id="jgFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7d9b4"/><stop offset="1" stop-color="#7fbd92"/></linearGradient>`
    +`<linearGradient id="jgCanopyMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6eb080"/><stop offset="1" stop-color="#4a8e64"/></linearGradient>`
    +`<linearGradient id="jgCanopyDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9a68"/><stop offset="1" stop-color="#33754d"/></linearGradient>`
    +`<linearGradient id="jgGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d980"/><stop offset="1" stop-color="#74b24e"/></linearGradient>`
    +`<linearGradient id="jgPath" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2e2bb"/><stop offset="1" stop-color="#d6bd88"/></linearGradient>`
    +`</defs>`;
  let o=defs;
  o+=`<rect width="1280" height="720" fill="url(#jgSky)"/>`;
  o+=`<circle cx="1020" cy="120" r="210" fill="url(#jgSun)"/>`;
  o+=`<path fill="#fff8d0" opacity=".16" d="M900 0L1030 0L760 360L660 330Z"/><path fill="#fff8d0" opacity=".12" d="M1080 0L1160 0L1010 380L930 360Z"/>`;
  o+=`<path fill="url(#jgFar)" d="M0 548Q90 480 190 505Q280 432 380 495Q470 430 575 495Q670 425 770 490Q865 435 960 498Q1060 440 1150 505Q1225 472 1280 512V720H0Z"/>`;

  const backTrees=[[90,606,.95,.2],[250,608,.78,1.7],[430,604,1.02,2.9],[620,606,.88,4.1],[800,604,1.0,5.2],[980,608,.82,.9],[1150,606,1.05,2.2]];
  backTrees.forEach(([tx,ty,ts,ph])=>o+=tree(tx,ty,ts,ph,f,0));

  o+=`<path fill="url(#jgGround)" d="M0 604Q160 588 320 602T640 596T960 604T1280 594V720H0Z"/>`;
  o+=`<path fill="url(#jgPath)" d="M240 720C360 682 470 640 588 604Q640 596 696 604C780 642 880 684 1020 720Z"/>`;
  o+=`<path fill="#f7e9c8" opacity=".5" d="M430 720C515 684 582 646 628 606Q646 600 668 606C700 646 752 686 812 720Z"/>`;
  const stones=[[300,700,7,3.5],[420,660,5,2.6],[700,668,5.5,2.8],[860,704,7,3.4],[610,620,3.6,2]];
  stones.forEach(([sx,sy,rx,ry])=>o+=`<ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="#c9b07a" opacity=".75"/>`);

  o+=tree(40,625,1.35,1.1,f,1)+tree(1230,625,1.4,2.6,f,1);
  o+=vine(170,250,.4,f)+vine(540,320,1.8,f)+vine(900,270,3.1,f)+vine(1180,300,4.4,f);

  for(let i=0;i<20;i++){
    const x=12+i*69+((i*31)%19)-9;
    if(x>540&&x<760)continue;
    const y=608+((i*17)%8);
    o+=fern(x,y,.55+((i*7)%4)*.08,i*1.3,f);
  }
  for(let i=0;i<12;i++){
    const leftSide=i<6, base=leftSide?i*38:1280-(i-6)*40;
    const x=base+((i*23)%14)-6, y=696+((i*11)%16);
    o+=fern(x,y,.9+((i*9)%4)*.1,i*1.7,f);
  }

  const sw=(ph)=>Math.sin(f*1.4+ph)*2.2;
  o+=bigLeaf(10,716,-64+sw(.2),178,'#4E9B66','#3B7D52');
  o+=bigLeaf(-6,676,-34+sw(1.5),146,'#5AA86D','#43875A');
  o+=bigLeaf(22,640,-14+sw(2.7),118,'#6DB541','#4F9546');
  o+=bigLeaf(1270,716,-116+sw(3.3),178,'#4E9B66','#3B7D52');
  o+=bigLeaf(1286,676,-146+sw(4.1),146,'#5AA86D','#43875A');
  o+=bigLeaf(1258,640,-166+sw(5.2),118,'#6DB541','#4F9546');

  o+=Assets.props.butterflyFront(300,250,1,'#F2A2B8',f,'#E08BA4',.4);
  o+=Assets.props.butterflyFront(760,190,1,'#F5B840',f,'#DD9C2A',2.1);
  o+=Assets.props.butterflyFront(520,340,1,'#FBF3E4',f,'#E8DCC8',4.3);
  return o;
}
return{jungle};
})());
