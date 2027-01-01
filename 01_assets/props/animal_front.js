/* animal_front.js — front-view animals (facing the viewer; 2 eyes visible, symmetric).
   Side-view (walking/flying) animals live in animal_side.js.
   Every animal has both angles: side in animal_side.js and front in animal_front.js as <name>Front.
   Ground animals: <name>Front(x,y,s,flip,t) with x,y = ground point.
   Flying: birdFront(x,y,s,color,t,phase), butterflyFront(x,y,s,color,t,shade,phase). */
window.Assets=window.Assets||{};
Assets.props=Assets.props||{};
Object.assign.call(Object, Assets.props, (function(){
'use strict';
const AID={n:0};
const mix=(hex,amt)=>{const n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  return '#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,amt>0?v+(255-v)*amt:v*(1+amt)))).toString(16).padStart(2,'0')).join('');};
const lin=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c,.16)}"/><stop offset="1" stop-color="${mix(c,-.14)}"/></linearGradient>`;
const rad=(id,c)=>`<radialGradient id="${id}" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="${mix(c,.2)}"/><stop offset="1" stop-color="${mix(c,-.12)}"/></radialGradient>`;
const blink=(t,seed)=>(((t||0)+(seed||0))%3.7<0.11)?0.1:1;
const eyes=(cx,cy,sep,r,t,seed)=>`<ellipse cx="${(cx-sep).toFixed(1)}" cy="${cy}" rx="${r}" ry="${(r*blink(t,seed)).toFixed(2)}" fill="#22335C"/><ellipse cx="${(cx+sep).toFixed(1)}" cy="${cy}" rx="${r}" ry="${(r*blink(t,seed)).toFixed(2)}" fill="#22335C"/>`;
/* curved tapered limb with soft rounded bottom corners; top is hidden inside the parent body */
const legP=(bx,w,top,col)=>`<path fill="${col}" d="M${(bx-w/2).toFixed(1)} -4C${(bx-w/2-1).toFixed(1)} ${(top*.45).toFixed(1)} ${(bx-w/2+.5).toFixed(1)} ${(top*.8).toFixed(1)} ${(bx-w/2+1).toFixed(1)} ${top.toFixed(1)}L${(bx+w/2-1).toFixed(1)} ${top.toFixed(1)}C${(bx+w/2-.5).toFixed(1)} ${(top*.8).toFixed(1)} ${(bx+w/2+1).toFixed(1)} ${(top*.45).toFixed(1)} ${(bx+w/2).toFixed(1)} -4Q${(bx+w/2).toFixed(1)} 0 ${(bx+w/2-3).toFixed(1)} 0L${(bx-w/2+3).toFixed(1)} 0Q${(bx-w/2).toFixed(1)} 0 ${(bx-w/2).toFixed(1)} -4Z"/>`;

/* sheepFront: cute clean sheep — fluffy wool, simple face, curved ears, 4 legs */
function sheepFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),bob=Math.sin(f*1.6)*1.2,ew=Math.sin(f*2.1)*4;
  const wool='#F6EFE2',skin='#F2A48C';
  const ear=`<path fill="url(#${uid}e)" stroke="#E8967C" stroke-width="1.4" stroke-linejoin="round" d="M0 0C-7 -5 -14 -4 -17 2C-13 7 -5 6 0 2Z"/><path fill="#F6B29A" d="M-2 0C-7 -3 -11 -2 -13 1C-10 4 -5 4 -2 2Z"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'w',wool)}${rad(uid+'f',skin)}${rad(uid+'m','#FBF3E4')}${lin(uid+'lf','#E8967C')}${lin(uid+'lb','#D07C64')}${lin(uid+'e','#E8967C')}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=legP(-19,9,-28,`url(#${uid}lb)`)+legP(19,9,-28,`url(#${uid}lb)`)+legP(-8.5,9,-28,`url(#${uid}lf)`)+legP(8.5,9,-28,`url(#${uid}lf)`);
  o+=`<path fill="#8E5A3A" d="M-23.5 -3Q-19 1 -14.5 -3L-14.5 -5L-23.5 -5Z"/><path fill="#8E5A3A" d="M14.5 -3Q19 1 23.5 -3L23.5 -5L14.5 -5Z"/><path fill="#8E5A3A" d="M-13 -3Q-8.5 1 -4 -3L-4 -5L-13 -5Z"/><path fill="#8E5A3A" d="M4 -3Q8.5 1 13 -3L13 -5L4 -5Z"/>`;
  o+=`<path fill="url(#${uid}w)" d="M-40 -22C-46 -34 -38 -48 -26 -50C-22 -62 -6 -66 4 -58C16 -64 34 -58 38 -46C48 -42 50 -28 42 -20C42 -10 32 -4 22 -8C12 -2 -6 -2 -16 -8C-26 -4 -38 -10 -40 -22Z"/>`;
  o+=`<path fill="#E0D3BF" opacity=".55" d="M-40 -22C-38 -12 -28 -6 -16 -8C-6 -2 12 -2 22 -8C32 -4 42 -12 42 -20C46 -28 42 -40 34 -46C30 -34 18 -30 6 -32C-10 -34 -28 -32 -40 -22Z"/>`;
  o+=`<path fill="#FFF8EC" opacity=".75" d="M-30 -42C-26 -50 -16 -54 -6 -52C-16 -50 -24 -46 -30 -42Z"/>`;
  o+=`<g transform="translate(-17 -56) rotate(${(-14-ew).toFixed(1)})">${ear}</g>`;
  o+=`<g transform="translate(17 -56) scale(-1 1) rotate(${(-14-ew).toFixed(1)})">${ear}</g>`;
  o+=`<ellipse cx="0" cy="-56" rx="19" ry="17" fill="url(#${uid}f)"/>`;
  o+=`<path fill="url(#${uid}w)" d="M-14 -66C-16 -76 -6 -81 0 -75C4 -83 16 -79 15 -68C8 -73 -6 -73 -14 -66Z"/>`;
  o+=`<ellipse cx="-11" cy="-51" rx="3" ry="2.2" fill="#F0876B" opacity=".45"/><ellipse cx="11" cy="-51" rx="3" ry="2.2" fill="#F0876B" opacity=".45"/>`;
  o+=eyes(0,-57,6.5,2.6,f,1);
  o+=`<circle cx="-7" cy="-58" r=".8" fill="#fff" opacity=".85"/><circle cx="6" cy="-58" r=".8" fill="#fff" opacity=".85"/>`;
  o+=`<ellipse cx="0" cy="-50" rx="6.5" ry="4.8" fill="url(#${uid}m)"/>`;
  o+=`<path fill="#D07C64" d="M-3 -52Q0 -54 3 -52Q2 -48 0 -47Q-2 -48 -3 -52Z"/>`;
  o+=`<path fill="none" stroke="#8E4A5E" stroke-width="1.4" stroke-linecap="round" d="M0 -47Q0 -44 -3 -43M0 -47Q0 -44 3 -43"/>`;
  return o+`</g></g>`;
}

/* birdFront: flying bird facing viewer, layered feathers, wings flap left/right around shoulders */
function birdFront(x,y,s,color,t,phase){
  const f=t||0,ph=phase||0,c=color||'#8FB7D4',sc=mix(c,-.24),lt=mix(c,.34),uid='af'+(++AID.n);
  const bx=x+Math.sin(f*.8+ph)*10,by=y+Math.sin(f*2.0+ph)*5;
  const a=4+24*Math.sin(f*5.2+ph);
  const wing=`<path fill="url(#${uid}w)" stroke="${sc}" stroke-width="1.3" stroke-linejoin="round" d="M0 0C-16 -16 -38 -22 -54 -12C-58 -8 -56 -2 -50 0C-40 6 -28 10 -14 10C-8 10 -2 6 0 0Z"/>`
    +`<path fill="none" stroke="${sc}" stroke-width="1.2" stroke-linecap="round" d="M-8 -1Q-28 -10 -48 -6M-12 3Q-30 2 -44 -1"/>`;
  let o=`<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${s})"><defs>${lin(uid+'b',c)}${lin(uid+'w',lt)}${lin(uid+'t',sc)}${rad(uid+'h',c)}</defs>`;
  o+=`<path fill="${sc}" d="M-11 18C-16 34 -9 42 0 40C9 42 16 34 11 18Z"/>`;
  o+=`<path fill="url(#${uid}t)" d="M-8 21C-12 32 -7 38 0 37C7 38 12 32 8 21Z"/>`;
  o+=`<path fill="url(#${uid}w)" d="M-4 21C-5 31 -2 36 0 36C2 36 5 31 4 21Z"/>`;

  o+=`<g transform="translate(-15 -4) rotate(${a.toFixed(1)})">${wing}</g>`;
  o+=`<g transform="translate(15 -4) scale(-1 1) rotate(${a.toFixed(1)})">${wing}</g>`;
  o+=`<ellipse cx="0" cy="2" rx="18" ry="23" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="0" cy="7" rx="11" ry="15" fill="${lt}"/>`;
  o+=`<circle cx="0" cy="-20" r="15" fill="url(#${uid}h)"/>`;
  o+=`<path fill="${sc}" d="M-4 -33Q-1 -42 1 -34Q2 -40 5 -34Q2 -34 0 -31Q-2 -34 -4 -33Z"/>`;
  o+=eyes(0,-23,6,2.3,f,7);
  o+=`<path fill="#F5B840" stroke="#DD9C2A" stroke-width="1.4" stroke-linejoin="round" d="M-5 -14Q0 -10 5 -14Q3 -6 0 -5Q-3 -6 -5 -14Z"/>`;
  o+=`<path fill="none" stroke="#FFE7A3" stroke-width="1" stroke-linecap="round" d="M-3 -13Q0 -12 3 -13"/>`;
  const foot=fx=>`<path fill="none" stroke="#DD9C2A" stroke-width="2.4" stroke-linecap="round" d="M${fx} 21L${fx} 27.5"/><path fill="none" stroke="#F5B840" stroke-width="1.9" stroke-linecap="round" d="M${fx} 27.5L${fx-4} 30M${fx} 27.5L${fx} 31M${fx} 27.5L${fx+4} 30"/>`;
  o+=foot(-6)+foot(6);
  return o+`</g>`;
}

/* bearFront: cute clean bear — rounded body, belly, simple ears, arms + legs with little paws */
function bearFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),body='#9C7350',dark='#845D40',inner='#D8B896';
  const bob=Math.sin(f*1.6)*1.2,ew=Math.sin(f*2.2)*3;
  const arm=`<path fill="url(#${uid}d)" d="M24 -48C36 -47 42 -32 36 -18C33 -12 26 -13 24 -19C22 -28 21 -39 24 -48Z"/><ellipse cx="30" cy="-20" rx="5.5" ry="4.2" fill="#D8B896"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${lin(uid+'b',body)}${lin(uid+'d',dark)}${rad(uid+'i',inner)}${rad(uid+'m',inner)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=legP(-18,16,-30,`url(#${uid}d)`)+legP(18,16,-30,`url(#${uid}d)`);
  o+=`<ellipse cx="-18" cy="-6" rx="5.5" ry="3.4" fill="#D8B896"/><ellipse cx="18" cy="-6" rx="5.5" ry="3.4" fill="#D8B896"/>`;
  o+=`<path fill="url(#${uid}b)" d="M-32 -18C-36 -44 -22 -64 0 -64C22 -64 36 -44 32 -18C32 -8 26 -2 16 -2L-16 -2C-26 -2 -32 -8 -32 -18Z"/>`;
  o+=`<ellipse cx="0" cy="-34" rx="21" ry="22" fill="url(#${uid}i)" opacity=".95"/>`;
  o+=`<path fill="#F3E4D2" opacity=".7" d="M-12 -44C-6 -50 6 -50 12 -44C6 -45 -6 -45 -12 -44Z"/>`;
  o+=`<g transform="translate(-26 -46) rotate(${(-2.5).toFixed(2)})">${arm}</g>`;
  o+=`<g transform="translate(26 -46) scale(-1 1) rotate(${(-2.5).toFixed(2)})">${arm}</g>`;
  o+=`<g transform="translate(-20 -89) rotate(${(-ew).toFixed(1)})"><circle r="10.5" fill="url(#${uid}b)"/><circle r="5.6" fill="#D8B896"/></g>`;
  o+=`<g transform="translate(20 -89) rotate(${ew.toFixed(1)})"><circle r="10.5" fill="url(#${uid}b)"/><circle r="5.6" fill="#D8B896"/></g>`;
  o+=`<ellipse cx="0" cy="-72" rx="28" ry="26" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="-18" cy="-66" rx="3.2" ry="2.2" fill="#F0876B" opacity=".4"/><ellipse cx="18" cy="-66" rx="3.2" ry="2.2" fill="#F0876B" opacity=".4"/>`;
  o+=eyes(0,-79,10,2.8,f,2);
  o+=`<circle cx="-10.5" cy="-80" r=".9" fill="#fff" opacity=".85"/><circle cx="9.5" cy="-80" r=".9" fill="#fff" opacity=".85"/>`;
  o+=`<ellipse cx="0" cy="-63" rx="13" ry="10" fill="url(#${uid}m)"/>`;
  o+=`<path fill="#4A3428" d="M-6 -68Q0 -72 6 -68Q5 -62 0 -60Q-5 -62 -6 -68Z"/>`;
  o+=`<path fill="none" stroke="#4A3428" stroke-width="1.6" stroke-linecap="round" d="M0 -59.8L0 -57.4M-4.4 -57.4Q0 -53.8 4.4 -57.4"/>`;
  return o+`</g></g>`;
}

/* elephantFront: curved legs with toes, big ears with creases, swaying trunk, tusks, forehead wrinkles */
function elephantFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),body='#8FBFC0',leg='#7FB0B2',legD='#69999B',inner='#E8A0A0';
  const bob=Math.sin(f*1.5)*1.2,tw=Math.sin(f*1.2)*2.5,ew=Math.sin(f*2.0)*3;
  const ear=`<path fill="url(#${uid}e)" stroke="${legD}" stroke-width="1.2" stroke-linejoin="round" d="M0 0C-22 -18 -48 -10 -50 12C-52 34 -30 46 -14 28Z"/><path fill="url(#${uid}i)" opacity=".9" d="M-6 4C-22 -8 -40 -2 -42 14C-43 28 -28 36 -18 24Z"/><path fill="none" stroke="${mix(inner,-.18)}" stroke-width="1.4" stroke-linecap="round" opacity=".55" d="M-16 -4Q-30 4 -34 20"/>`;
  const toes=(x0,col)=>`<ellipse cx="${x0-6}" cy="-3.5" rx="2.8" ry="2.2" fill="${col}"/><ellipse cx="${x0}" cy="-2.5" rx="2.8" ry="2.2" fill="${col}"/><ellipse cx="${x0+6}" cy="-3.5" rx="2.8" ry="2.2" fill="${col}"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${lin(uid+'b',body)}${lin(uid+'e',leg)}${lin(uid+'d',legD)}${rad(uid+'i',inner)}${lin(uid+'t',leg)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=legP(-23,18,-34,`url(#${uid}d)`)+legP(23,18,-34,`url(#${uid}d)`);
  o+=toes(-23,'#B8D6D6')+toes(23,'#B8D6D6');
  o+=legP(-11,18,-38,`url(#${uid}e)`)+legP(11,18,-38,`url(#${uid}e)`);
  o+=toes(-11,'#D9E8E8')+toes(11,'#D9E8E8');
  o+=`<ellipse cx="0" cy="-50" rx="46" ry="34" fill="url(#${uid}b)"/>`;
  o+=`<path fill="${legD}" opacity=".3" d="M-34 -34Q0 -20 34 -34Q24 -18 0 -16Q-24 -18 -34 -34Z"/>`;
  o+=`<path fill="none" stroke="${mix(body,.28)}" stroke-width="1.6" stroke-linecap="round" opacity=".6" d="M-30 -58Q-16 -66 0 -64Q16 -66 30 -58"/>`;
  o+=`<g transform="translate(-1 -74) rotate(${(-4-ew).toFixed(1)})">${ear}</g>`;
  o+=`<g transform="translate(1 -74) scale(-1 1) rotate(${(-4-ew).toFixed(1)})">${ear}</g>`;
  o+=`<ellipse cx="0" cy="-82" rx="28" ry="27" fill="url(#${uid}b)"/>`;
  o+=`<path fill="none" stroke="${mix(body,-.16)}" stroke-width="1.5" stroke-linecap="round" opacity=".55" d="M-14 -102Q0 -106 14 -102"/>`;
  o+=eyes(0,-95,10,2.5,f,3);
  /* 2 tusks flanking the mouth (left and right) */
  o+=`<path fill="#FBF3E4" stroke="#E8DCC8" stroke-width="1.2" stroke-linejoin="round" d="M-14 -65C-20 -62 -23 -56 -21 -50C-17 -53 -13 -58 -11 -62Z"/>`;
  o+=`<path fill="#FBF3E4" stroke="#E8DCC8" stroke-width="1.2" stroke-linejoin="round" d="M14 -65C20 -62 23 -56 21 -50C17 -53 13 -58 11 -62Z"/>`;
  /* mouth inside the face area */
  o+=`<path fill="none" stroke="#22335C" stroke-width="1.6" stroke-linecap="round" d="M-10 -62Q0 -56 10 -62"/>`;
  /* trunk hangs down with arrow tip at the bottom, small sway */
  o+=`<path fill="none" stroke="url(#${uid}t)" stroke-width="12" stroke-linecap="round" d="M0 -75C${(tw*.15).toFixed(1)} -66 ${(tw*.5).toFixed(1)} -53 ${tw.toFixed(1)} -42"/>`;
  o+=`<path fill="none" stroke="${mix(leg,.24)}" stroke-width="2.6" stroke-linecap="round" opacity=".55" d="M${(-3+tw*.12).toFixed(1)} -71C${(-3+tw*.25).toFixed(1)} -64 ${(-1+tw*.4).toFixed(1)} -56 ${(2+tw*.65).toFixed(1)} -45"/>`;
  o+=`<path fill="${legD}" d="M${(tw-6.5).toFixed(1)} -43C${(tw-6.5).toFixed(1)} -38 ${(tw-3.5).toFixed(1)} -33 ${tw.toFixed(1)} -30C${(tw+3.5).toFixed(1)} -33 ${(tw+6.5).toFixed(1)} -38 ${(tw+6.5).toFixed(1)} -43Z"/>`;
  o+=`<path fill="none" stroke="#5F8F91" stroke-width="1.4" stroke-linecap="round" opacity=".6" d="M${(-4.5+tw*.25).toFixed(1)} -67Q${(tw*.25).toFixed(1)} -65 ${(4.5+tw*.25).toFixed(1)} -67M${(-4.5+tw*.45).toFixed(1)} -59Q${(tw*.45).toFixed(1)} -57 ${(4.5+tw*.45).toFixed(1)} -59"/>`;
  return o+`</g></g>`;
}

/* lionFront: cute clean lion — wavy mane shape, simple face, 4 curved legs, tail tuft */
function lionFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),body='#E8A33D',mane='#C97B2D',leg='#D9942F',legD='#BD7D25',muz='#F0C98A';
  const bob=Math.sin(f*1.6)*1.2,br=1+Math.sin(f*1.6)*.012,ew=Math.sin(f*2.1)*4,ts=Math.sin(f*1.4)*6;
  let md='';
  for(let i=0;i<12;i++){
    const a0=i/12*Math.PI*2,a1=(i+.5)/12*Math.PI*2,a2=(i+1)/12*Math.PI*2;
    const x0=Math.cos(a0)*34,y0=Math.sin(a0)*34,cx=Math.cos(a1)*50,cy=Math.sin(a1)*50,x1=Math.cos(a2)*34,y1=Math.sin(a2)*34;
    md+=(i===0?'M':'L')+x0.toFixed(1)+' '+y0.toFixed(1)+`Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  md+='Z';
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${lin(uid+'b',body)}${lin(uid+'m',mane)}${rad(uid+'z',muz)}${lin(uid+'l',leg)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=`<g transform="translate(25 -34) rotate(${ts.toFixed(1)})"><path fill="none" stroke="${legD}" stroke-width="5" stroke-linecap="round" d="M0 0Q16 -4 21 -20"/><path fill="url(#${uid}m)" stroke="${mane}" stroke-width="2" stroke-linejoin="round" d="M21 -20C26 -28 36 -30 38 -22C36 -14 28 -10 20 -14Z"/></g>`;
  o+=legP(-20,13,-32,legD)+legP(20,13,-32,legD);
  o+=legP(-10,14,-36,`url(#${uid}l)`)+legP(10,14,-36,`url(#${uid}l)`);
  o+=`<path fill="url(#${uid}l)" d="M-17.5 -4C-19 0 -15 1 -10 1C-5 1 -1 0 -2.5 -4Z"/><path fill="url(#${uid}l)" d="M2.5 -4C1 0 5 1 10 1C15 1 19 0 17.5 -4Z"/>`;
  o+=`<ellipse cx="0" cy="-42" rx="30" ry="32" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="0" cy="-38" rx="16" ry="21" fill="url(#${uid}z)" opacity=".85"/>`;
  o+=`<g transform="translate(0 -74) scale(${br.toFixed(3)})"><path fill="url(#${uid}m)" d="${md}"/><path fill="${mix(mane,-.14)}" opacity=".3" d="${md}" transform="scale(.8)"/></g>`;
  const ear=`<path fill="url(#${uid}b)" stroke="${body}" stroke-width="2" stroke-linejoin="round" d="M-7 4C-9 -4 -5 -9 0 -9C5 -9 9 -4 7 4Z"/><path fill="#F0C98A" d="M-3.5 2C-4 -3 -2 -5 0 -5C2 -5 4 -3 3.5 2Z"/>`;
  o+=`<g transform="translate(-19 -88) rotate(${(-ew).toFixed(1)})">${ear}</g>`;
  o+=`<g transform="translate(19 -88) scale(-1 1) rotate(${(-ew).toFixed(1)})">${ear}</g>`;
  o+=`<ellipse cx="0" cy="-74" rx="22" ry="21" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="-14" cy="-68" rx="3.2" ry="2.2" fill="#F0876B" opacity=".38"/><ellipse cx="14" cy="-68" rx="3.2" ry="2.2" fill="#F0876B" opacity=".38"/>`;
  o+=eyes(0,-78,8.5,2.8,f,4);
  o+=`<circle cx="-9" cy="-79" r=".9" fill="#fff" opacity=".85"/><circle cx="8" cy="-79" r=".9" fill="#fff" opacity=".85"/>`;
  o+=`<ellipse cx="0" cy="-66" rx="11" ry="8" fill="url(#${uid}z)"/>`;
  o+=`<path fill="#8A5A20" d="M-5 -69Q0 -72 5 -69Q4 -64 0 -62Q-4 -64 -5 -69Z"/>`;
  o+=`<path fill="none" stroke="#8A5A20" stroke-width="1.5" stroke-linecap="round" d="M0 -62Q0 -59 -3 -57M0 -62Q0 -59 3 -57"/>`;
  return o+`</g></g>`;
}

/* foxFront: cute clean fox — tapered orange face, big dark-lined ears, white cheeks/muzzle,
   4 legs, bushy white-tipped tail */
function foxFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),body='#E2703A',dark='#4A3428',darker='#32231A',cream='#FBF3E4';
  const bob=Math.sin(f*1.6)*1.2,ew=Math.sin(f*2.3)*4,ts=Math.sin(f*1.5)*8;
  const ear=`<path fill="url(#${uid}b)" stroke="#E2703A" stroke-width="3" stroke-linejoin="round" d="M-11 6C-14 -6 -12 -22 -4 -28C4 -24 8 -8 6 4C1 8 -7 8 -11 6Z"/><path fill="#4A3428" d="M-6 2C-8 -8 -7 -18 -3 -22C1 -18 3 -8 2 2C0 4 -4 4 -6 2Z"/><path fill="#FBF3E4" d="M-4 -3Q0 -10 3 -3Q0 -1 -4 -3Z"/>`;
  const cheek=`<path fill="url(#${uid}c)" d="M-4 -62C-11 -60 -19 -62 -23 -68C-19 -74 -10 -74 -4 -68Z"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${lin(uid+'b',body)}${lin(uid+'d',dark)}${lin(uid+'h',mix(dark,.12))}${rad(uid+'c',cream)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=`<g transform="translate(17 -32) rotate(${ts.toFixed(1)})"><path fill="url(#${uid}b)" d="M0 0C24 -6 40 -22 38 -42C36 -54 22 -54 16 -42C10 -30 6 -20 0 -14Z"/><path fill="url(#${uid}c)" d="M26 -36C32 -40 38 -44 38 -42C36 -32 28 -24 18 -18C20 -26 22 -32 26 -36Z"/></g>`;
  o+=legP(-19,9.5,-32,`url(#${uid}h)`)+legP(19,9.5,-32,`url(#${uid}h)`);
  o+=legP(-9.5,10,-28,`url(#${uid}d)`)+legP(9.5,10,-28,`url(#${uid}d)`);
  o+=`<path fill="url(#${uid}b)" d="M-24 -18C-28 -40 -14 -63 0 -63C14 -63 28 -40 24 -18C24 -10 18 -6 10 -6L-10 -6C-18 -6 -24 -10 -24 -18Z"/>`;
  o+=`<path fill="url(#${uid}c)" d="M-11 -50C-10 -32 -16 -18 -10 -10C-5 -8 -3 -14 0 -10C3 -14 5 -8 10 -10C16 -18 10 -32 11 -50C5 -53 -5 -53 -11 -50Z"/>`;
  o+=`<g transform="translate(-14 -84) rotate(${(-14-ew).toFixed(1)})">${ear}</g>`;
  o+=`<g transform="translate(14 -84) scale(-1 1) rotate(${(-14-ew).toFixed(1)})">${ear}</g>`;
  o+=`<path fill="url(#${uid}b)" d="M-23 -82C-25 -68 -18 -58 -9 -52C-6 -49 -2 -46 0 -46C2 -46 6 -49 9 -52C18 -58 25 -68 23 -82C19 -91 10 -95 0 -95C-10 -95 -19 -91 -23 -82Z"/>`;
  o+=`<path fill="${mix(body,.22)}" d="M-7 -88C-2 -91 2 -91 7 -88C2 -86 -2 -86 -7 -88Z"/>`;
  o+=cheek+`<g transform="scale(-1 1)">${cheek}</g>`;
  o+=`<path fill="url(#${uid}c)" d="M-7 -63C-8 -57 -4 -53 0 -50C4 -53 8 -57 7 -63C3 -65 -3 -65 -7 -63Z"/>`;
  o+=eyes(0,-74,8.5,2.9,f,5);
  o+=`<circle cx="-9.3" cy="-75" r=".9" fill="#fff" opacity=".9"/><circle cx="7.7" cy="-75" r=".9" fill="#fff" opacity=".9"/>`;
  o+=`<path fill="${darker}" d="M-4.5 -61Q0 -65 4.5 -61Q3.5 -55 0 -53Q-3.5 -55 -4.5 -61Z"/>`;
  o+=`<ellipse cx="-1.3" cy="-60.5" rx="1" ry=".6" fill="#FBF3E4"/>`;
  o+=`<path fill="none" stroke="${dark}" stroke-width="1.5" stroke-linecap="round" d="M0 -53Q0 -50 -4 -48M0 -53Q0 -50 4 -48"/>`;
  return o+`</g></g>`;
}

/* giraffeFront: welded long neck with sway, tall curved legs, patches, leaf ears, ossicones, tuft */
function giraffeFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),body='#E8B84B',patch='#C9862E',legD='#CA993A',muz='#F0D08A';
  const nw=Math.sin(f*1.2)*3,ew=Math.sin(f*2.1)*4,ts=Math.sin(f*1.4)*6,bob=Math.sin(f*1.5)*.8;
  const ear=`<path fill="url(#${uid}b)" stroke="${patch}" stroke-width="1.2" stroke-linejoin="round" d="M0 0C-8 -5 -16 -4 -20 2C-16 8 -7 8 0 3Z"/><path fill="#F0D08A" d="M-2 0C-7 -3 -12 -2 -15 1C-12 5 -6 5 -2 2Z"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${lin(uid+'b',body)}${rad(uid+'m',muz)}${lin(uid+'l',body)}${lin(uid+'d',legD)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=`<g transform="translate(22 -56) rotate(${ts.toFixed(1)})"><path fill="none" stroke="${legD}" stroke-width="4" stroke-linecap="round" d="M0 0Q14 0 16 14"/><path fill="${patch}" stroke="${patch}" stroke-width="2" stroke-linejoin="round" d="M16 14C22 12 28 14 27 20C24 25 17 24 15 19Z"/></g>`;
  o+=legP(-19,9,-48,`url(#${uid}d)`)+legP(19,9,-48,`url(#${uid}d)`);
  o+=legP(-9,9.5,-47,`url(#${uid}l)`)+legP(9,9.5,-47,`url(#${uid}l)`);
  o+=`<path fill="${patch}" d="M-24 -5Q-23.5 0 -19.5 0L-14.5 0Q-14.5 -2 -14.5 -5Z"/><path fill="${patch}" d="M14.5 -5L14.5 0L19.5 0Q23.5 0 24 -5Z"/><path fill="${patch}" d="M-14 -5L-14 0L-4 0L-4 -5Z"/><path fill="${patch}" d="M4 -5L4 0L14 0L14 -5Z"/>`;
  o+=`<ellipse cx="0" cy="-58" rx="27" ry="20" fill="url(#${uid}b)"/>`;
  o+=`<path fill="${legD}" opacity=".28" d="M-22 -50Q0 -42 22 -50Q14 -40 0 -39Q-14 -40 -22 -50Z"/>`;
  o+=`<g fill="${patch}"><ellipse cx="-12" cy="-63" rx="4" ry="3.5"/><ellipse cx="6" cy="-55" rx="3.5" ry="3"/><ellipse cx="16" cy="-63" rx="3" ry="2.8"/><ellipse cx="-20" cy="-55" rx="2.8" ry="2.6"/><ellipse cx="-2" cy="-52" rx="3" ry="2.6"/></g>`;
  o+=`<path fill="url(#${uid}b)" d="M-10 -68Q${(-8+nw).toFixed(1)} -100 ${(-6+nw).toFixed(1)} -132L${(6+nw).toFixed(1)} -132Q8 -100 10 -68Z"/>`;
  o+=`<g fill="${patch}"><ellipse cx="${(-4+nw*.5).toFixed(1)}" cy="-82" rx="3" ry="3.8"/><ellipse cx="${(3+nw*.6).toFixed(1)}" cy="-94" rx="2.8" ry="3.6"/><ellipse cx="${(-2+nw*.8).toFixed(1)}" cy="-108" rx="2.6" ry="3.4"/><ellipse cx="${(3+nw*.95).toFixed(1)}" cy="-118" rx="2.4" ry="3"/><ellipse cx="${(-2+nw*.3).toFixed(1)}" cy="-72" rx="3" ry="3.2"/></g>`;
  o+=`<g transform="translate(${nw.toFixed(1)} -138)">`;
  o+=`<path fill="none" stroke="#E8B84B" stroke-width="4.2" stroke-linecap="round" d="M-6 -8Q-7 -17 -8 -22"/><path fill="${patch}" d="M-12 -22Q-8 -29 -4 -22Q-4 -18 -8 -18Q-12 -18 -12 -22Z"/>`;
  o+=`<path fill="none" stroke="#E8B84B" stroke-width="4.2" stroke-linecap="round" d="M6 -8Q7 -17 8 -22"/><path fill="${patch}" d="M4 -22Q8 -29 12 -22Q12 -18 8 -18Q4 -18 4 -22Z"/>`;
  o+=`<g transform="translate(-15 -2) rotate(${(10+ew).toFixed(1)})">${ear}</g>`;
  o+=`<g transform="translate(15 -2) scale(-1 1) rotate(${(10+ew).toFixed(1)})">${ear}</g>`;
  o+=`<ellipse cx="0" cy="0" rx="17" ry="13" fill="url(#${uid}b)"/>`;
  o+=`<path fill="${patch}" opacity=".7" d="M-8 -9Q0 -14 8 -9Q0 -11 -8 -9Z"/>`;
  o+=eyes(0,-4,7.5,2.4,f,6);
  o+=`<ellipse cx="0" cy="7" rx="11" ry="8.5" fill="url(#${uid}m)"/>`;
  o+=`<g fill="#8A5A20"><ellipse cx="-3.5" cy="5" rx="1.4" ry="1"/><ellipse cx="3.5" cy="5" rx="1.4" ry="1"/></g>`;
  o+=`<path fill="none" stroke="#8A5A20" stroke-width="1.4" stroke-linecap="round" d="M0 9Q0 12 -3 13M0 9Q0 12 3 13"/>`;
  o+=`</g>`;
  return o+`</g></g>`;
}

/* zebraFront: welded head/neck, clipped stripes, curved striped legs, leaf ears, mane tuft, tail */
function zebraFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),base='#F4F1EA',stripe='#22335C',legD='#DCD8CE',muz='#E8E4DA';
  const nw=Math.sin(f*1.4)*2.5,ew=Math.sin(f*2.2)*5,ts=Math.sin(f*1.5)*8,bob=Math.sin(f*1.6)*1;
  const neck=`M-9 -68Q${(-7+nw*.4).toFixed(1)} -100 ${(-6+nw).toFixed(1)} -132L${(6+nw).toFixed(1)} -132Q${(7+nw*.4).toFixed(1)} -100 9 -68Z`;
  const leg=(dx,col,hoof)=>`<path fill="${col}" d="M${dx-4.5} -4C${dx-5.5} -18 ${dx-4.5} -34 ${dx-4} -48L${dx+4} -48C${dx+4.5} -34 ${dx+5.5} -18 ${dx+4.5} -4Q${dx+4.5} 0 ${dx+1.5} 0L${dx-1.5} 0Q${dx-4.5} 0 ${dx-4.5} -4Z"/>`
    +`<path fill="none" stroke="${stripe}" stroke-width="4" stroke-linecap="round" d="M${dx-3.8} -38L${dx+3.8} -38M${dx-3.8} -22L${dx+3.8} -22"/><path fill="${hoof}" d="M${dx-4.5} -5Q${dx} 1 ${dx+4.5} -5L${dx+4.5} 0L${dx-4.5} 0Z"/>`;
  const ear=`<path fill="url(#${uid}b)" stroke="#F4F1EA" stroke-width="3" stroke-linejoin="round" d="M-5 6C-7 -2 -5 -10 0 -12C5 -10 7 -2 5 6Z"/><path fill="${stripe}" d="M-2 4C-3 -1 -2 -6 0 -7C2 -6 3 -1 2 4Z"/><path fill="#F4F1EA" d="M-1.5 4Q0 10 1.5 4Z" opacity=".8"/>`;
  const ear2=`<path fill="url(#${uid}b)" stroke="#F4F1EA" stroke-width="3" stroke-linejoin="round" d="M-5 6C-7 -2 -5 -10 0 -12C5 -10 7 -2 5 6Z"/><path fill="${stripe}" d="M-2 4C-3 -1 -2 -6 0 -7C2 -6 3 -1 2 4Z"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${lin(uid+'b',base)}${lin(uid+'l',base)}${lin(uid+'d',legD)}${rad(uid+'m',muz)}`
    +`<clipPath id="${uid}cb"><ellipse cx="0" cy="-60" rx="27" ry="20"/></clipPath>`
    +`<clipPath id="${uid}cn"><path d="${neck}"/></clipPath>`
    +`<clipPath id="${uid}ch"><ellipse cx="0" cy="0" rx="16" ry="12.5"/></clipPath></defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=`<g transform="translate(22 -58) rotate(${ts.toFixed(1)})"><path fill="none" stroke="${stripe}" stroke-width="4" stroke-linecap="round" d="M0 0Q14 0 16 14"/><path fill="${stripe}" stroke="${stripe}" stroke-width="2" stroke-linejoin="round" d="M15 14C22 11 29 14 28 21C24 27 16 25 14 19Z"/></g>`;
  o+=leg(-18,legD,'#4A5A7A')+leg(18,legD,'#4A5A7A')+leg(-9,`url(#${uid}l)`,'#6B7A99')+leg(9,`url(#${uid}l)`,'#6B7A99');
  o+=`<ellipse cx="0" cy="-60" rx="27" ry="20" fill="url(#${uid}b)"/>`;
  o+=`<g clip-path="url(#${uid}cb)" fill="none" stroke="${stripe}" stroke-width="5" stroke-linecap="round"><path d="M-18 -82Q-13 -60 -18 -38"/><path d="M-6 -84Q-2 -60 -6 -36"/><path d="M8 -84Q11 -60 8 -36"/><path d="M20 -80Q22 -60 20 -40"/><path d="M-24 -56Q-20 -58 -16 -54"/><path d="M16 -54Q20 -58 24 -56"/></g>`;
  o+=`<path fill="url(#${uid}b)" d="${neck}"/>`;
  o+=`<g clip-path="url(#${uid}cn)" fill="none" stroke="${stripe}" stroke-width="5" stroke-linecap="round"><path d="M-14 -122H14"/><path d="M-14 -110H14"/><path d="M-14 -98H14"/><path d="M-14 -86H14"/><path d="M-14 -74H14"/></g>`;
  o+=`<g transform="translate(${nw.toFixed(1)} -138)">`;
  o+=`<path fill="${stripe}" d="M-4 -10Q0 -26 4 -10Z" stroke="${stripe}" stroke-width="2" stroke-linejoin="round"/>`;
  o+=`<path fill="none" stroke="${stripe}" stroke-width="2.2" stroke-linecap="round" d="M-3 -8Q0 -14 3 -8"/>`;
  o+=`<g transform="translate(-14 -7) rotate(${(10+ew).toFixed(1)})">${ear}</g>`;
  o+=`<g transform="translate(14 -7) scale(-1 1) rotate(${(10+ew).toFixed(1)})">${ear2}</g>`;
  o+=`<ellipse cx="0" cy="0" rx="16" ry="12.5" fill="url(#${uid}b)"/>`;
  o+=`<g clip-path="url(#${uid}ch)" fill="none" stroke="${stripe}" stroke-width="4.5" stroke-linecap="round"><path d="M-14 -6H14"/><path d="M-14 2H14"/></g>`;
  o+=eyes(0,-3,7.5,2.4,f,6);
  o+=`<ellipse cx="0" cy="7" rx="10" ry="8" fill="url(#${uid}m)"/>`;
  o+=`<g fill="#6B7280"><ellipse cx="-3.5" cy="5" rx="1.4" ry="1"/><ellipse cx="3.5" cy="5" rx="1.4" ry="1"/></g>`;
  o+=`<path fill="none" stroke="#6B7280" stroke-width="1.4" stroke-linecap="round" d="M0 9Q0 12 -3 13M0 9Q0 12 3 13"/>`;
  o+=`</g></g></g>`;
  return o;
}

/* butterflyFront: front/top view butterfly, symmetric 4 gradient wings with patterns, veins, antennae,
   body segments. x,y = center; color/shade optional; phase offsets flap and bob. */
function butterflyFront(x,y,s,color,t,shade,phase){
  const f=t||0,ph=phase||0,fl=.32+.68*Math.abs(Math.sin(f*5.5+ph));
  const c=color||'#F2A2B8',uid='af'+(++AID.n);
  let sc=shade;
  if(!sc){const n=parseInt(c.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
    sc='#'+[r,g,b].map(v=>Math.round(v*.84).toString(16).padStart(2,'0')).join('');}
  const bx=x+Math.sin(f*.8+ph)*10,by=y+Math.sin(f*2.3+ph)*7;
  const ant=Math.sin(f*2.2+ph)*1.8;
  const wing=
    `<path fill="url(#${uid}w)" stroke="${sc}" stroke-width="1.2" stroke-linejoin="round" d="M-3 -5C-8 -18 -20 -29 -31 -29C-39 -29 -42 -18 -35 -10C-29 -3 -14 2 -3 0Z"/>`
    +`<path fill="url(#${uid}w)" stroke="${sc}" stroke-width="1.2" stroke-linejoin="round" d="M-3 1C-13 1 -25 5 -32 13C-37 21 -29 29 -20 25C-12 21 -6 10 -3 4Z"/>`
    +`<path fill="${sc}" opacity=".35" d="M-3 -3C-8 -14 -16 -21 -25 -23C-20 -14 -11 -5 -3 0Z"/>`
    +`<path fill="${sc}" opacity=".35" d="M-3 3C-10 6 -18 11 -23 19C-16 16 -8 9 -3 4Z"/>`
    +`<path fill="${mix(c,.3)}" opacity=".45" d="M-10 -21C-17 -27 -25 -28 -31 -26C-25 -22 -17 -18 -10 -16Z"/>`
    +`<path fill="none" stroke="${sc}" stroke-width="1.2" stroke-linecap="round" opacity=".65" d="M-4 -2Q-18 -13 -32 -22M-4 2Q-17 8 -28 20M-8 -5Q-20 -10 -30 -15"/>`
    +`<circle cx="-26" cy="-17" r="4.6" fill="#FBF3E4" opacity=".92"/>`
    +`<circle cx="-27.5" cy="-18" r="2.1" fill="#F5B840"/>`
    +`<circle cx="-22" cy="15" r="3.4" fill="#FBF3E4" opacity=".9"/>`
    +`<circle cx="-22.5" cy="15.5" r="1.5" fill="#F5B840"/>`
    +`<circle cx="-11" cy="-24" r="2.2" fill="#FBF3E4" opacity=".75"/>`
    +`<circle cx="-15" cy="11" r="1.8" fill="#FBF3E4" opacity=".65"/>`;
  return `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${s})">`
    +`<defs>`
    +`<linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c,.22)}"/><stop offset="1" stop-color="${sc}"/></linearGradient>`
    +`<radialGradient id="${uid}b" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#3D5379"/><stop offset="1" stop-color="#151F36"/></radialGradient>`
    +`</defs>`
    +`<g transform="scale(${fl.toFixed(2)} 1)"><g>${wing}</g><g transform="scale(-1 1)">${wing}</g></g>`
    +`<g transform="translate(0 -9)">`
    +`<path fill="none" stroke="#22335C" stroke-width="1.7" stroke-linecap="round" d="M-2 -2Q${(-6+ant).toFixed(1)} -12 ${(-12+ant).toFixed(1)} -17"/>`
    +`<circle cx="${(-12+ant).toFixed(1)}" cy="-17" r="2.2" fill="#22335C"/>`
    +`<path fill="none" stroke="#22335C" stroke-width="1.7" stroke-linecap="round" d="M2 -2Q${(6+ant).toFixed(1)} -12 ${(12+ant).toFixed(1)} -17"/>`
    +`<circle cx="${(12+ant).toFixed(1)}" cy="-17" r="2.2" fill="#22335C"/>`
    +`</g>`
    +`<ellipse cy="2" rx="4.4" ry="10" fill="url(#${uid}b)"/>`
    +`<path fill="#3D5379" opacity=".8" d="M-1.6 -6C1 -6 1.6 4 1 12C0 14 -1 13 -1.4 10C-2 4 -2 -1 -1.6 -6Z"/>`
    +`<path fill="none" stroke="#141F36" stroke-width="1.1" stroke-linecap="round" d="M-3 2Q0 3.5 3 2M-3 6Q0 7.5 3 6M-3 10Q0 11.5 3 10"/>`
    +`<circle cy="-9" r="4.2" fill="url(#${uid}b)"/>`
    +`</g>`;
}




/* pigFront: cute chubby pink pig — upper-corner ears, oval snout with vertical nostrils, 4 legs + hooves, curly tail */
function pigFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),bob=Math.sin(f*1.6)*1.2,ew=Math.sin(f*2.1)*4,ts=Math.sin(f*2.0)*6;
  const body='#F4A4B8',legF='#EE93AA',legB='#D97892',snout='#FCD5DF',hoof='#9E4B63';
  const ear=`<path fill="url(#${uid}lf)" stroke="${legF}" stroke-width="2" stroke-linejoin="round" d="M-8 6C-13 -4 -12 -16 -5 -21C2 -18 7 -8 5 4Z"/><path fill="${legB}" d="M-4 3C-8 -3 -7 -11 -4 -15C0 -12 3 -5 2 2Z"/>`;
  const tr=bx=>`<path fill="${hoof}" d="M${(bx-4.2).toFixed(1)} -4.5L${(bx+4.2).toFixed(1)} -4.5L${(bx+4.2).toFixed(1)} -1.5Q${bx.toFixed(1)} .8 ${(bx-4.2).toFixed(1)} -1.5Z"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${rad(uid+'s',snout)}${lin(uid+'lf',legF)}${lin(uid+'lb',legB)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=`<g transform="translate(26 -34) rotate(${ts.toFixed(1)})"><path fill="none" stroke="${legB}" stroke-width="3.2" stroke-linecap="round" d="M0 0C10 -2 15 -10 11 -15C7 -19 2 -14 5 -10C8 -6 15 -8 17 -14"/></g>`;
  o+=legP(-20,8.5,-26,`url(#${uid}lb)`)+legP(20,8.5,-26,`url(#${uid}lb)`)+tr(-20)+tr(20);
  o+=legP(-8.5,9,-26,`url(#${uid}lf)`)+legP(8.5,9,-26,`url(#${uid}lf)`)+tr(-8.5)+tr(8.5);
  o+=`<ellipse cx="0" cy="-35" rx="31" ry="25" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="0" cy="-33" rx="18" ry="15" fill="#FADCE4" opacity=".55"/>`;
  o+=`<g transform="translate(-16 -74) rotate(${(-10-ew).toFixed(1)})">${ear}</g>`;
  o+=`<g transform="translate(16 -74) scale(-1 1) rotate(${(-10-ew).toFixed(1)})">${ear}</g>`;
  o+=`<path fill="url(#${uid}b)" d="M-24 -57C-25 -72 -15 -82 0 -82C15 -82 25 -72 24 -57C24 -45 14 -39 0 -39C-14 -39 -24 -45 -24 -57Z"/>`;
  o+=`<ellipse cx="-16" cy="-54" rx="3.4" ry="2.2" fill="#E06D8B" opacity=".45"/><ellipse cx="16" cy="-54" rx="3.4" ry="2.2" fill="#E06D8B" opacity=".45"/>`;
  o+=eyes(0,-65,8.5,2.7,f,1);
  o+=`<circle cx="-9.2" cy="-66" r=".9" fill="#fff" opacity=".85"/><circle cx="7.8" cy="-66" r=".9" fill="#fff" opacity=".85"/>`;
  o+=`<ellipse cx="0" cy="-53.5" rx="10.5" ry="7.5" fill="${legB}" opacity=".45"/>`;
  o+=`<ellipse cx="0" cy="-55" rx="10.5" ry="7.2" fill="url(#${uid}s)"/>`;
  o+=`<ellipse cx="-3.6" cy="-55" rx="1.7" ry="2.4" fill="#8E3E55"/><ellipse cx="3.6" cy="-55" rx="1.7" ry="2.4" fill="#8E3E55"/>`;
  o+=`<path fill="none" stroke="${hoof}" stroke-width="1.5" stroke-linecap="round" d="M-4.5 -45.2Q0 -42 4.5 -45.2"/>`;
  return o+`</g></g>`;
}

/* rabbitFront: cute warm-cream bunny — tall spoon ears, chubby mochi cheeks, Y-mouth, pear torso, 4 legs */
function rabbitFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),body='#F2E5D5',hind='#DFCEBA',cream='#FCF8F2',pink='#F2A2B8';
  const bob=Math.sin(f*1.8)*1.3,ew=Math.sin(f*2.2)*3.5;
  const ear=`<path fill="url(#${uid}b)" d="M-4.5 6C-8 -10 -8.5 -30 -4 -41C-1.5 -46 2.5 -46 4.5 -41C8.5 -30 8 -10 4.5 6Z"/><path fill="url(#${uid}p)" d="M-2.2 3C-4.8 -9 -5 -25 -2 -34C-.5 -38 1.5 -38 2.5 -34C5 -25 4.8 -9 2.2 3Z"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'h',hind)}${rad(uid+'c',cream)}${lin(uid+'p',pink)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=`<circle cx="21" cy="-16" r="7" fill="url(#${uid}c)"/>`;
  o+=legP(-17,10,-24,`url(#${uid}h)`)+legP(17,10,-24,`url(#${uid}h)`);
  o+=`<ellipse cx="-18" cy="-3" rx="6.5" ry="3" fill="url(#${uid}h)"/><ellipse cx="18" cy="-3" rx="6.5" ry="3" fill="url(#${uid}h)"/>`;
  o+=`<path fill="url(#${uid}b)" d="M-22 -17C-24 -36 -14 -54 0 -54C14 -54 24 -36 22 -17C22 -8 15 -4 7 -4L-7 -4C-15 -4 -22 -8 -22 -17Z"/>`;
  o+=`<ellipse cx="0" cy="-27" rx="13" ry="17" fill="url(#${uid}c)"/>`;
  o+=legP(-7.5,8.5,-24,`url(#${uid}b)`)+legP(7.5,8.5,-24,`url(#${uid}b)`);
  o+=`<path fill="none" stroke="#CBB8A0" stroke-width="1.2" stroke-linecap="round" d="M-7.5 -3.5L-7.5 -.5M7.5 -3.5L7.5 -.5"/>`;
  o+=`<g transform="translate(-8.5 -72) rotate(${(-7-ew).toFixed(1)})">${ear}</g>`;
  o+=`<g transform="translate(8.5 -72) scale(-1 1) rotate(${(-7-ew).toFixed(1)})">${ear}</g>`;
  o+=`<path fill="url(#${uid}b)" d="M-22 -54C-23 -68 -14 -76 0 -76C14 -76 23 -68 22 -54C22 -44 13 -40 0 -40C-13 -40 -22 -44 -22 -54Z"/>`;
  o+=`<ellipse cx="0" cy="-49.5" rx="8.5" ry="5.5" fill="url(#${uid}c)"/>`;
  o+=`<ellipse cx="-14" cy="-52" rx="3.2" ry="2" fill="${pink}" opacity=".5"/><ellipse cx="14" cy="-52" rx="3.2" ry="2" fill="${pink}" opacity=".5"/>`;
  o+=eyes(0,-59,8,2.7,f,2);
  o+=`<circle cx="-8.7" cy="-60" r=".9" fill="#fff" opacity=".85"/><circle cx="7.3" cy="-60" r=".9" fill="#fff" opacity=".85"/>`;
  o+=`<path fill="#E889A2" d="M-3.2 -53.5Q0 -56 3.2 -53.5Q2.2 -50 0 -49.2Q-2.2 -50 -3.2 -53.5Z"/>`;
  o+=`<path fill="none" stroke="#9E6B55" stroke-width="1.4" stroke-linecap="round" d="M0 -49.2L0 -46.8M0 -46.8Q-3 -44 -5.5 -46M0 -46.8Q3 -44 5.5 -46"/>`;
  return o+`</g></g>`;
}

/* monkeyFront: cute monkey — heart-browed face mask, big round ears, 2 arms + 2 legs, curly tail */
function monkeyFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),body='#C9825F',dark='#A3603E',face='#F6C19E';
  const bob=Math.sin(f*1.7)*1.2,ew=Math.sin(f*2.1)*3,aw=Math.sin(f*1.8)*3,ts=Math.sin(f*1.6)*5;
  const arm=`<path fill="url(#${uid}d)" d="M2 -2C-9 0 -15 13 -11 26C-9 31 -3 31 -2 25C0 16 2 7 4 1Z"/><circle cx="-6.5" cy="27" r="4.6" fill="url(#${uid}f)"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'d',dark)}${rad(uid+'f',face)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=`<g transform="translate(16 -22) rotate(${ts.toFixed(1)})"><path fill="none" stroke="url(#${uid}d)" stroke-width="5" stroke-linecap="round" d="M0 0C18 2 30 -14 27 -32C25 -42 15 -43 13 -35C11 -28 18 -25 21 -30"/></g>`;
  o+=legP(-12.5,10.5,-26,`url(#${uid}d)`)+legP(12.5,10.5,-26,`url(#${uid}d)`);
  o+=`<ellipse cx="-13" cy="-3" rx="6" ry="3" fill="url(#${uid}f)"/><ellipse cx="13" cy="-3" rx="6" ry="3" fill="url(#${uid}f)"/>`;
  o+=`<path fill="url(#${uid}b)" d="M-22 -18C-25 -38 -15 -55 0 -55C15 -55 25 -38 22 -18C22 -8 16 -3 8 -3L-8 -3C-16 -3 -22 -8 -22 -18Z"/>`;
  o+=`<ellipse cx="0" cy="-28" rx="13.5" ry="17" fill="url(#${uid}f)"/>`;
  o+=`<g transform="translate(-19 -46) rotate(${(-aw).toFixed(1)})">${arm}</g>`;
  o+=`<g transform="translate(19 -46) scale(-1 1) rotate(${(-aw).toFixed(1)})">${arm}</g>`;
  o+=`<g transform="translate(-23 -67) rotate(${(-ew).toFixed(1)})"><circle r="9.5" fill="url(#${uid}b)"/><circle r="5.8" fill="url(#${uid}f)"/></g>`;
  o+=`<g transform="translate(23 -67) rotate(${ew.toFixed(1)})"><circle r="9.5" fill="url(#${uid}b)"/><circle r="5.8" fill="url(#${uid}f)"/></g>`;
  o+=`<ellipse cx="0" cy="-68" rx="23" ry="20" fill="url(#${uid}b)"/>`;
  o+=`<path fill="url(#${uid}b)" stroke="${body}" stroke-width="1.5" stroke-linejoin="round" d="M-4 -86Q-1 -94 2 -88Q5 -93 6 -86Z"/>`;
  o+=`<path fill="url(#${uid}f)" d="M0 -75C-3 -81.5 -16.5 -80.5 -16.5 -70C-16.5 -66 -14.5 -64 -13 -63C-16 -61 -16.5 -53 -10 -50C-4 -47.5 4 -47.5 10 -50C16.5 -53 16 -61 13 -63C14.5 -64 16.5 -66 16.5 -70C16.5 -80.5 3 -81.5 0 -75Z"/>`;
  o+=`<ellipse cx="-11" cy="-57" rx="2.8" ry="1.8" fill="#F0876B" opacity=".45"/><ellipse cx="11" cy="-57" rx="2.8" ry="1.8" fill="#F0876B" opacity=".45"/>`;
  o+=eyes(0,-69,7.2,2.7,f,3);
  o+=`<circle cx="-7.9" cy="-70" r=".9" fill="#fff" opacity=".85"/><circle cx="6.5" cy="-70" r=".9" fill="#fff" opacity=".85"/>`;
  o+=`<ellipse cx="-2" cy="-59.5" rx="1.3" ry="1.6" fill="#5A3320"/><ellipse cx="2" cy="-59.5" rx="1.3" ry="1.6" fill="#5A3320"/>`;
  o+=`<path fill="none" stroke="#5A3320" stroke-width="1.6" stroke-linecap="round" d="M-6 -54.5Q0 -50 6 -54.5"/>`;
  return o+`</g></g>`;
}

/* pandaFront: cute giant panda — black shoulder saddle, 2 black arms + 2 black legs, droopy eye patches with visible blinking eyes */
function pandaFront(x,y,s,flip,t){
  const f=t||0,uid='af'+(++AID.n),cream='#F6F1E7',black='#253047';
  const bob=Math.sin(f*1.5)*1.2,ew=Math.sin(f*2.0)*3,aw=Math.sin(f*1.6)*2.5,bk=blink(f,4);
  const arm=`<path fill="url(#${uid}d)" d="M2 -3C-10 -2 -16 12 -10 26C-7 32 0 31 2 25C4 16 5 6 2 -3Z"/><ellipse cx="-5" cy="24" rx="4.5" ry="3.4" fill="#E8B8C2" opacity=".75"/>`;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'w',cream)}${lin(uid+'d',black)}</defs>`;
  o+=`<g transform="translate(0 ${(bob*.3).toFixed(1)})">`;
  o+=legP(-17,15.5,-28,`url(#${uid}d)`)+legP(17,15.5,-28,`url(#${uid}d)`);
  o+=`<ellipse cx="-17" cy="-5.5" rx="5.2" ry="3.2" fill="#E8B8C2" opacity=".8"/><ellipse cx="17" cy="-5.5" rx="5.2" ry="3.2" fill="#E8B8C2" opacity=".8"/>`;
  o+=`<path fill="url(#${uid}w)" d="M-31 -18C-35 -43 -21 -62 0 -62C21 -62 35 -43 31 -18C31 -8 25 -2 15 -2L-15 -2C-25 -2 -31 -8 -31 -18Z"/>`;
  o+=`<path fill="#DFD8CA" opacity=".65" d="M-29 -13C-22 -6 22 -6 29 -13C27 -5 21 -2 15 -2L-15 -2C-21 -2 -27 -5 -29 -13Z"/>`;
  o+=`<path fill="url(#${uid}d)" d="M-27 -38C-30 -50 -18 -61 0 -61C18 -61 30 -50 27 -38C18 -43 9 -44 0 -44C-9 -44 -18 -43 -27 -38Z"/>`;
  o+=`<g transform="translate(-25 -45) rotate(${(-aw).toFixed(1)})">${arm}</g>`;
  o+=`<g transform="translate(25 -45) scale(-1 1) rotate(${(-aw).toFixed(1)})">${arm}</g>`;
  o+=`<g transform="translate(-20 -88) rotate(${(-ew).toFixed(1)})"><circle r="10" fill="url(#${uid}d)"/></g>`;
  o+=`<g transform="translate(20 -88) rotate(${ew.toFixed(1)})"><circle r="10" fill="url(#${uid}d)"/></g>`;
  o+=`<ellipse cx="0" cy="-71" rx="27" ry="24" fill="url(#${uid}w)"/>`;
  o+=`<ellipse cx="-18" cy="-65" rx="3.2" ry="2.1" fill="#F2A2B8" opacity=".5"/><ellipse cx="18" cy="-65" rx="3.2" ry="2.1" fill="#F2A2B8" opacity=".5"/>`;
  o+=`<ellipse cx="-9.5" cy="-72" rx="6.2" ry="8" fill="url(#${uid}d)" transform="rotate(22 -9.5 -72)"/>`;
  o+=`<ellipse cx="9.5" cy="-72" rx="6.2" ry="8" fill="url(#${uid}d)" transform="rotate(-22 9.5 -72)"/>`;
  o+=`<ellipse cx="-9" cy="-73" rx="3.3" ry="${(3.3*bk).toFixed(2)}" fill="#FFFFFF"/><ellipse cx="9" cy="-73" rx="3.3" ry="${(3.3*bk).toFixed(2)}" fill="#FFFFFF"/>`;
  o+=`<ellipse cx="-8.8" cy="-73" rx="2.1" ry="${(2.1*bk).toFixed(2)}" fill="#141C2E"/><ellipse cx="8.8" cy="-73" rx="2.1" ry="${(2.1*bk).toFixed(2)}" fill="#141C2E"/>`;
  o+=`<ellipse cx="-9.5" cy="-73.8" rx=".8" ry="${(.8*bk).toFixed(2)}" fill="#FFFFFF"/><ellipse cx="8.1" cy="-73.8" rx=".8" ry="${(.8*bk).toFixed(2)}" fill="#FFFFFF"/>`;
  o+=`<ellipse cx="0" cy="-62" rx="9.5" ry="7" fill="#EFE9DC"/>`;
  o+=`<path fill="#1E273B" d="M-4.5 -65Q0 -68.5 4.5 -65Q3.5 -60.5 0 -59.5Q-3.5 -60.5 -4.5 -65Z"/>`;
  o+=`<path fill="none" stroke="#1E273B" stroke-width="1.5" stroke-linecap="round" d="M0 -59.5Q0 -55.5 -3.8 -54.5M0 -59.5Q0 -55.5 3.8 -54.5"/>`;
  return o+`</g></g>`;
}

return{sheepFront,birdFront,bearFront,elephantFront,lionFront,foxFront,giraffeFront,zebraFront,butterflyFront,pigFront,rabbitFront,monkeyFront,pandaFront};
})());
