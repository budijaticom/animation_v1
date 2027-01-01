/* park.js — park background (reusable): gradient sky/sun/clouds/hills + grass tufts, flowers, far bushes. */
window.Assets=window.Assets||{};
Assets.backgrounds=Assets.backgrounds||{};
Object.assign(Assets.backgrounds,(function(){
'use strict';
const nearY=x=>{const u=Math.min(1,Math.max(0,x/1280));
  return (1-u)*(1-u)*613+2*u*(1-u)*573+u*u*620;};
const farY=x=>{const u=Math.min(1,Math.max(0,x/1280));
  if(x<=667){const v=x/667;return (1-v)*(1-v)*533+2*v*(1-v)*440+v*v*533;}
  const v=(x-667)/613;return (1-v)*(1-v)*533+2*v*(1-v)*626+v*v*513;};

function blade(bx,bend,top,w,sw,color){
  const tipX=bx+bend+sw,ty=top;
  return `<path fill="${color}" d="M${(bx-w*.5).toFixed(1)} 0`
    +`Q${(bx+bend*.25-w*.2).toFixed(1)} ${(ty*.55).toFixed(1)} ${(tipX-.75).toFixed(1)} ${(ty+1).toFixed(1)}`
    +`Q${tipX.toFixed(1)} ${(ty-1.3).toFixed(1)} ${(tipX+.75).toFixed(1)} ${(ty+1).toFixed(1)}`
    +`Q${(bx+bend*.45+w*.35).toFixed(1)} ${(ty*.45).toFixed(1)} ${(bx+w*.5).toFixed(1)} 0Z"/>`;
}
function tuft(x,y,sc,sway,color){
  let o=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(2)})">`;
  const blades=[[-6,-4,-11,2.6,-.6],[0,3,-16,3,.8],[6,5,-10,2.4,.4]];
  blades.forEach(([bx,bend,top,w,dir])=>o+=blade(bx,bend,top,w,sway*dir,color));
  return o+`</g>`;
}
function flower(x,y,sc,sway,petal){
  let o=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${sway.toFixed(2)}) scale(${sc.toFixed(2)})">`;
  o+=`<path fill="none" stroke="#5DA968" stroke-width="2" stroke-linecap="round" d="M0 0C1.5 -6 -.5 -12 0 -17"/>`;
  o+=`<path fill="#6DB541" stroke="#6DB541" stroke-width="1.2" stroke-linejoin="round" d="M0 -6C-3 -8 -6 -10 -5.5 -14C-1.5 -13 1 -10 0 -6Z"/>`;
  for(let k=0;k<5;k++){
    o+=`<g transform="translate(0 -21) rotate(${k*72})">`
      +`<path fill="${petal}" stroke="${petal}" stroke-width="1.2" stroke-linejoin="round" d="M0 -1.2C-2.6 -3 -3.2 -7 0 -8.8C3.2 -7 2.6 -3 0 -1.2Z"/>`
      +`</g>`;
  }
  o+=`<circle cy="-21" r="2.2" fill="#F5B840"/></g>`;
  return o;
}
function farBush(x,y,s,ph,t){
  const dy=Math.sin(t*1.5+ph)*.8,sc=1+Math.sin(t*1.8+ph)*.012,k=(s*.45*sc).toFixed(3);
  return `<g transform="translate(${(x+Math.sin(t*1.5+ph)*.6).toFixed(1)} ${(y+dy).toFixed(1)}) scale(${k})">`
    +`<path fill="#8cc758" d="M-46 0C-50 -10 -47 -22 -37 -27C-40 -39 -27 -46 -16 -41C-11 -54 6 -55 13 -43C25 -50 38 -43 39 -31C49 -27 52 -13 46 -4C47 -2 45 0 42 0Z"/>`
    +`<path fill="#79b64a" d="M-46 0C-45 -7 -38 -12 -28 -14C-19 -19 -7 -15 3 -17C14 -22 26 -17 34 -19C41 -17 45 -11 46 -4C47 -2 45 0 42 0Z"/></g>`;
}

function park(t){
  const f=t||0;
  const cl=(off,sp,y,sc)=>{
    const x=((f*sp+off)%1500)-110;
    return `<g transform="translate(${x.toFixed(0)} ${y}) scale(${sc})"><path fill="url(#parkCloud)" opacity=".95" d="M0 0a40 40 0 0 1 60-33a53 53 0 0 1 93 7a33 33 0 0 1 13 63h-161a23 23 0 0 1 -5-37z"/></g>`;
  };
  const defs=`<defs>`
    +`<linearGradient id="parkSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ef"/><stop offset="1" stop-color="#e8f8fb"/></linearGradient>`
    +`<radialGradient id="parkSunGlow"><stop offset="0" stop-color="#ffe27a" stop-opacity=".6"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient>`
    +`<radialGradient id="parkSun" cx=".5" cy=".5" r=".5" fx=".35" fy=".3"><stop offset="0" stop-color="#fff8c9"/><stop offset=".65" stop-color="#ffe27a"/><stop offset="1" stop-color="#f6c84c"/></radialGradient>`
    +`<linearGradient id="parkCloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7e9f5"/></linearGradient>`
    +`<linearGradient id="parkHillFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9e38a"/><stop offset="1" stop-color="#9fd063"/></linearGradient>`
    +`<linearGradient id="parkHillNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd263"/><stop offset="1" stop-color="#78b846"/></linearGradient>`
    +`</defs>`;
  let o=defs;
  o+=`<rect width="1280" height="720" fill="url(#parkSky)"/>`;
  o+=`<circle cx="1070" cy="125" r="115" fill="url(#parkSunGlow)"/><circle cx="1070" cy="125" r="56" fill="url(#parkSun)"/>`;
  o+=cl(0,14,120,1)+cl(520,9,195,.7)+cl(1000,20,75,.85);
  o+=`<path fill="url(#parkHillFar)" d="M0 533Q333 440 667 533T1280 513V720H0z"/>`;
  const bushes=[[120,1.0],[265,.75],[430,.9],[760,.8],[985,1.05],[1155,.7]];
  bushes.forEach(([bx,bs],i)=>{o+=farBush(bx,farY(bx)+4,bs,i*1.7,f);});
  o+=`<path fill="url(#parkHillNear)" d="M0 613Q467 573 1280 620V720H0z"/>`;
  for(let i=0;i<36;i++){
    const x=24+i*37+((i*53)%17)-8;
    if(x<8||x>1272)continue;
    const y=nearY(x)+5+((i*29)%10);
    const sc=.85+((i*13)%7)*.09;
    const sway=1.8*Math.sin(f*2+i*1.1);
    o+=tuft(x,y,sc,sway,i%2?'#86c954':'#6db541');
  }
  for(let i=0;i<15;i++){
    const x=52+i*87+((i*41)%31)-15;
    if(x<14||x>1266)continue;
    const y=nearY(x)+12+((i*23)%12);
    const sc=.9+((i*11)%5)*.12;
    const sway=4*Math.sin(f*2.2+i*0.9);
    const petal=['#F2A2B8','#FBF3E4','#BFDDF0'][i%3];
    o+=flower(x,y,sc,sway,petal);
  }
  return o;
}
return{park};
})());
