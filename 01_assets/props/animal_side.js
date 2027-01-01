/* animal_side.js — side-view animal elements (reusable props; facing left, walking/flying).
   Animals: sheep, bird, bear, elephant, lion, fox, giraffe, zebra, butterfly, pig, rabbit, monkey, panda.
   Style: flat with subtle gradients, soft rounded anatomy; 3/4 view animals show two eyes,
   strict side profile shows one eye; supple 4-beat diagonal walk.
   Ground animals: (x=ground point, y, scale, flip, t). Flying: bird(x,y,s,color,t,wingC),
   butterfly(x,y,s,flip,t,color,shade,phase). */
window.Assets=window.Assets||{};
Assets.props=Assets.props||{};
Object.assign.call(Object, Assets.props, (function(){
'use strict';
const tube=(d,w,fill)=>`<path fill="none" stroke-linecap="round" d="${d}" stroke="${fill}" stroke-width="${w}"/>`;
const AID={n:0};
const mix=(hex,amt)=>{const n=parseInt(hex.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  return '#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,amt>0?v+(255-v)*amt:v*(1+amt)))).toString(16).padStart(2,'0')).join('');};
const lin=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c,.12)}"/><stop offset="1" stop-color="${mix(c,-.12)}"/></linearGradient>`;
const rad=(id,c)=>`<radialGradient id="${id}" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="${mix(c,.16)}"/><stop offset="1" stop-color="${mix(c,-.1)}"/></radialGradient>`;
function dots(cx,cy,rx,ry,n,color,seed){
  let o='';for(let i=0;i<n;i++){
    const a=seed+i*2.399,rr=.45+((i*37)%10)/22;
    o+=`<circle cx="${(cx+Math.cos(a)*rx*rr).toFixed(1)}" cy="${(cy+Math.sin(a)*ry*rr).toFixed(1)}" r="${(2+((i*7)%3)*.7).toFixed(1)}" fill="${color}"/>`;}
  return o;
}
const eye=(cx,cy,r,bk,glint)=>`<ellipse cx=\"${cx}\" cy=\"${cy}\" rx=\"${r}\" ry=\"${(r*bk).toFixed(1)}\" fill=\"#22335C\"/>`+(glint?`<circle cx=\"${cx-0.8}\" cy=\"${cy-0.8}\" r=\"${(r*.36).toFixed(1)}\" fill=\"#fff\"/>`:'');
const blink=(t,seed)=>( (t+(seed||0))%3.7 < 0.11 ) ? 0.1 : 1;
function quadrupedGait(f) {
  return [Math.sin(f), Math.sin(f + Math.PI*1.5), Math.sin(f + Math.PI), Math.sin(f + Math.PI*0.5)];
}

/* sheep: fluffy unified wool cloud, cute 3/4 face with scalloped wool cap, slow 4-beat walk */
function sheep(x,y,s,flip,t){
  const f=(t||0)*4.5,bob=Math.abs(Math.sin(f))*2,tw=Math.sin(f*.5)*4,uid='as'+(++AID.n);
  const wool='#F5EDE0',woolShade='#DFD2BE',skin='#F2A48C',leg='#E8967C',legDark='#D07C64';
  const sw=quadrupedGait(f);
  const lx=[-30,-12,12,30];
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'w',wool)}${rad(uid+'s',skin)}${lin(uid+'l',leg)}${lin(uid+'d',legDark)}</defs>`;
  [0, 2].forEach(i=>{
    const kx=lx[i]+sw[i]*7, ky=-14;
    o+=tube(`M${lx[i]} -26Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,9,'url(#'+uid+'d)');
  });
  o+=`<g transform="translate(45 -39) rotate(${tw.toFixed(1)})"><path fill="url(#${uid}w)" d="M0 -5C7 -9 14 -5 12 2C14 8 6 12 0 7Z"/></g>`;
  o+=`<path fill="url(#${uid}w)" d="M-53 -34C-57 -43 -52 -53 -43 -55C-44 -66 -32 -73 -22 -67C-16 -78 2 -79 10 -68C21 -75 37 -68 38 -55C49 -52 54 -39 46 -29C44 -20 33 -16 23 -21C14 -14 -3 -14 -12 -21C-22 -14 -36 -15 -43 -22C-50 -21 -55 -27 -53 -34Z"/>`;
  o+=`<path fill="${woolShade}" opacity=".65" d="M-53 -34C-48 -27 -38 -25 -28 -28C-18 -23 -4 -23 6 -28C16 -23 30 -24 38 -29C43 -27 46 -28 46 -29C44 -20 33 -16 23 -21C14 -14 -3 -14 -12 -21C-22 -14 -36 -15 -43 -22C-50 -21 -55 -27 -53 -34Z"/>`;
  o+=`<path fill="#FFFDF7" opacity=".75" d="M-36 -59C-28 -69 -13 -73 -1 -68C-13 -67 -26 -64 -36 -59Z"/>`;
  [1, 3].forEach(i=>{
    const kx=lx[i]+sw[i]*7, ky=-14;
    o+=tube(`M${lx[i]} -26Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,9,'url(#'+uid+'l)');
  });
  const bk=blink(f/4.5,0);
  o+=`<g transform="rotate(${(Math.sin(f+1)*2).toFixed(1)} -44 -40)">`
    +`<ellipse cx="-75" cy="-52" rx="9" ry="4.5" fill="url(#${uid}s)" transform="rotate(-20 -75 -52)"/>`
    +`<ellipse cx="-41" cy="-52" rx="9" ry="4.5" fill="url(#${uid}s)" transform="rotate(20 -41 -52)"/>`
    +`<circle cx="-58" cy="-44" r="16" fill="url(#${uid}s)"/>`
    +`<path fill="url(#${uid}w)" d="M-70 -54C-73 -62 -66 -68 -60 -64C-58 -72 -48 -71 -47 -63C-41 -65 -38 -57 -43 -52C-47 -50 -52 -51 -55 -54C-58 -51 -63 -51 -66 -54C-68 -52 -70 -52 -70 -54Z"/>`
    +`<ellipse cx="-68" cy="-41" rx="2.6" ry="1.7" fill="#E57D66" opacity=".45"/><ellipse cx="-48" cy="-41" rx="2.6" ry="1.7" fill="#E57D66" opacity=".45"/>`
    +`<ellipse cx="-58" cy="-36" rx="8.5" ry="6" fill="#FBD9C8"/>`
    +`<ellipse cx="-58" cy="-39" rx="2.8" ry="2.1" fill="#22335C"/>`
    +`<path d="M-63 -34.5q5 4.5 10 0" fill="none" stroke="#22335C" stroke-width="1.4" stroke-linecap="round"/>`
    +eye(-64,-46.5,2.3,bk,true)+eye(-52,-46.5,2.3,bk,true)+`</g>`;
  return o+`</g>`;
}

/* bird: flying accent */
function bird(x,y,s,color,t,wingC){
  const f=t||0,flap=-14+Math.sin(f*9)*26,uid='as'+(++AID.n);
  const c=color||'#FBF3E4';
  const n=parseInt(c.slice(1),16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  const dk=v=>Math.round(v*.82);
  const wc=wingC||'#'+[dk(r),dk(g),dk(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})"><defs>${lin(uid+'b',c)}${lin(uid+'w',wc)}</defs>`
    +`<path d="M-13 -1C-20 -5 -27 -4 -30 0C-25 3 -20 4 -13 3Z" fill="url(#${uid}b)"/>`
    +`<ellipse rx="15" ry="9" fill="url(#${uid}b)"/>`
    +`<g transform="translate(-4 -6) rotate(${flap.toFixed(1)})"><path fill="url(#${uid}w)" d="M0 1C-5 -6 -15 -10 -21 -5C-23 -1 -17 4 -9 4C-5 4 -2 3 0 1Z"/></g>`
    +`<circle cx="13" cy="-5.5" r="6.8" fill="url(#${uid}b)"/>`
    +`<path d="M19 -7.5q7 1.5 9.5 4q-5 0.8-9.5-0.3z" fill="#F2825C"/>`
    +`<path d="M19 -3.2q4.5 1.8 7.5 0.8q-3.5 2.4-7.5 1.6z" fill="#D96A45"/>`
    +`<ellipse cx="13.5" cy="-7.2" rx="1.7" ry="${(1.7*blink(f,1)).toFixed(1)}" fill="#22335C"/>`
    +`</g>`;
}

/* bear: side profile, single eye with glint, slow 4-beat walk */
function bear(x,y,s,flip,t){
  const f=(t||0)*3.8,bob=Math.abs(Math.sin(f))*1.2,uid='as'+(++AID.n);
  const body='#9C7350',dark='#845D40',darker='#6D4C33',inner='#D8B896';
  const sw=quadrupedGait(f);
  const lx=[-34,-14,14,34];
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${rad(uid+'i',inner)}${lin(uid+'l',dark)}${lin(uid+'d',darker)}</defs>`;
  [0, 2].forEach(i=>{
    const kx=lx[i]+sw[i]*7,ky=-16;
    o+=tube(`M${lx[i]} -30Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,12,'url(#'+uid+'d)');
  });
  o+=`<ellipse cx="0" cy="-42" rx="42" ry="30" fill="url(#${uid}b)"/>`;
  o+=dots(2,-44,32,18,4,'#A88463',1);
  [1, 3].forEach(i=>{
    const kx=lx[i]+sw[i]*7,ky=-16;
    o+=tube(`M${lx[i]} -30Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,12,'url(#'+uid+'l)');
  });
  /* ears drawn BEFORE head so bases tuck behind it */
  o+=`<circle cx="-54" cy="-80" r="7.5" fill="url(#${uid}b)"/><circle cx="-27" cy="-82" r="7.5" fill="url(#${uid}b)"/>`
    +`<circle cx="-54" cy="-80" r="3.5" fill="url(#${uid}i)"/><circle cx="-27" cy="-82" r="3.5" fill="url(#${uid}i)"/>`;
  o+=`<circle cx="-40" cy="-64" r="21" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="-46" cy="-58" rx="10" ry="7" fill="url(#${uid}i)"/>`
    +`<ellipse cx="-48" cy="-60" rx="3.4" ry="2.6" fill="#22335C"/>`
    +`<path d="M-48 -57.4L-48 -55.2M-52.2 -55.2Q-48 -51.8 -43.8 -55.2" fill="none" stroke="#22335C" stroke-width="1.4" stroke-linecap="round"/>`
    +`<ellipse cx="-49" cy="-72" rx="3.2" ry="${(3.6*blink(f/3.8,2)).toFixed(1)}" fill="#22335C"/><circle cx="-48" cy="-73" r="1.3" fill="#fff"/>`
    +`<ellipse cx="-32" cy="-73" rx="3.2" ry="${(3.6*blink(f/3.8,2)).toFixed(1)}" fill="#22335C"/><circle cx="-31" cy="-74" r="1.3" fill="#fff"/>`;
  return o+`</g>`;
}

/* elephant: side profile, swinging trunk, slow walk */
function elephant(x,y,s,flip,t){
  const f=(t||0)*3.5,bob=Math.abs(Math.sin(f))*1.2,uid='as'+(++AID.n);
  const body='#8FBFC0',leg='#7FB0B2',legDark='#69999B',ear='#7FB0B2',inner='#E8A0A0';
  const sw=quadrupedGait(f);
  const lx=[-36,-14,16,36];
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'l',leg)}${lin(uid+'d',legDark)}${lin(uid+'e',ear)}${rad(uid+'i',inner)}</defs>`;
  [0, 2].forEach(i=>{
    const kx=lx[i]+sw[i]*7,ky=-20;
    o+=tube(`M${lx[i]} -36Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*4} 0`,16,'url(#'+uid+'d)');
  });
  const tsw=Math.sin(f*.9)*2.5,etw=Math.sin(f*.7)*8;
  o+=`<g transform="translate(42 -48) rotate(${etw.toFixed(1)})"><path fill="none" stroke="url(#${uid}b)" stroke-width="5.5" stroke-linecap="round" d="M0 0C14 -3 23 6 21 21"/><path fill="${legDark}" stroke="${legDark}" stroke-width="1.8" stroke-linejoin="round" d="M21 19C27 18 31 22 29 28C24 30 20 26 19 22Z"/></g>`;
  o+=`<ellipse cx="2" cy="-50" rx="46" ry="32" fill="url(#${uid}b)"/>`;
  o+=dots(4,-52,32,18,5,'#A4C8C7',3);
  [1, 3].forEach(i=>{
    const kx=lx[i]+sw[i]*7,ky=-20;
    o+=tube(`M${lx[i]} -36Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*4} 0`,16,'url(#'+uid+'l)');
  });
  /* two ears drawn BEFORE head: far ear peeking on left + big near ear on right, bases tucked behind head */
  o+=`<g transform="rotate(${(-6).toFixed(1)} -66 -78)"><ellipse cx="-69" cy="-79" rx="9.5" ry="13" fill="url(#${uid}d)"/><ellipse cx="-69" cy="-79" rx="4.8" ry="7.5" fill="url(#${uid}i)"/></g>`;
  o+=`<g transform="rotate(${(Math.sin(f*.5)*5).toFixed(1)} -32 -64)"><ellipse cx="-20" cy="-64" rx="20" ry="23" fill="url(#${uid}e)"/><ellipse cx="-18" cy="-66" rx="11" ry="15" fill="url(#${uid}i)"/></g>`;
  o+=`<circle cx="-48" cy="-66" r="24" fill="url(#${uid}b)"/>`;
  /* two tusks flank the mouth (left and right) */
  o+=`<path d="M-62 -55C-67 -53 -69 -48 -67 -43C-64 -45 -61 -49 -59 -52Z" fill="#FBF3E4" stroke="#E8DCC8" stroke-width="1.2" stroke-linejoin="round"/>`;
  o+=`<path d="M-47 -54C-43 -53 -40 -49 -40 -44C-43 -46 -46 -49 -49 -51Z" fill="#FBF3E4" stroke="#E8DCC8" stroke-width="1.2" stroke-linejoin="round"/>`;
  /* mouth inside the face area */
  o+=`<path d="M-57 -52Q-53 -47 -49 -52" fill="none" stroke="#22335C" stroke-width="1.5" stroke-linecap="round"/>`;
  /* trunk hangs down with arrow tip at the bottom, small sway */
  o+=`<path fill="none" stroke="url(#${uid}l)" stroke-width="13" stroke-linecap="round" d="M-64 -62C${(-78+tsw*.5).toFixed(1)} -58 ${(-82+tsw).toFixed(1)} -48 ${(-76+tsw*.7).toFixed(1)} -42"/>`;
  o+=`<path fill="none" stroke="${mix(leg,.24)}" stroke-width="2.6" stroke-linecap="round" opacity=".55" d="M${(-68+tsw*.2).toFixed(1)} -60C${(-75+tsw*.4).toFixed(1)} -56 ${(-78+tsw*.6).toFixed(1)} -48 ${(-76+tsw*.7).toFixed(1)} -44"/>`;
  const tipX=(-76+tsw*.7).toFixed(1);
  o+=`<path fill="${legDark}" d="M${(Number(tipX)-5.5).toFixed(1)} -43C${(Number(tipX)-5.5).toFixed(1)} -38 ${(Number(tipX)-3).toFixed(1)} -33 ${tipX} -31C${(Number(tipX)+3).toFixed(1)} -33 ${(Number(tipX)+5.5).toFixed(1)} -38 ${(Number(tipX)+5.5).toFixed(1)} -43Z"/>`;
  o+=`<ellipse cx="-58" cy="-77" rx="2.6" ry="${(2.6*blink(f/3.5,3)).toFixed(1)}" fill="#22335C"/>`
    +`<ellipse cx="-46" cy="-78" rx="2.6" ry="${(2.6*blink(f/3.5,3)).toFixed(1)}" fill="#22335C"/>`;
  return o+`</g>`;
}

/* lion: side profile, mane, swaying tail, slow walk */
function lion(x,y,s,flip,t){
  const f=(t||0)*3.8,bob=Math.abs(Math.sin(f))*1.2,uid='as'+(++AID.n);
  const body='#E8A33D',mane='#C97B2D',leg='#D9942F',legDark='#BD7D25';
  const sw=quadrupedGait(f);
  const lx=[-34,-12,14,34];
  const tw=Math.sin(f*0.6)*18;
  let md='';
  for(let i=0;i<11;i++){
    const a0=i/11*Math.PI*2,a1=(i+.5)/11*Math.PI*2,a2=(i+1)/11*Math.PI*2;
    const x0=Math.cos(a0)*27,y0=Math.sin(a0)*27,cx=Math.cos(a1)*40,cy=Math.sin(a1)*40,x1=Math.cos(a2)*27,y1=Math.sin(a2)*27;
    md+=(i===0?'M':'L')+x0.toFixed(1)+' '+y0.toFixed(1)+`Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  md+='Z';
  const tx=65+tw;
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'m',mane)}${lin(uid+'l',leg)}${lin(uid+'d',legDark)}</defs>`;
  o+=`<path d="M34 -46Q${(50+tw*.5).toFixed(1)} ${(-68+tw*.2).toFixed(1)} ${tx.toFixed(1)} -75" fill="none" stroke="url(#${uid}d)" stroke-width="5" stroke-linecap="round"/><path fill="url(#${uid}m)" stroke="${mane}" stroke-width="1.8" stroke-linejoin="round" d="M${(tx-2).toFixed(1)} -74C${(tx+3).toFixed(1)} -83 ${(tx+12).toFixed(1)} -83 ${(tx+11).toFixed(1)} -74C${(tx+8).toFixed(1)} -67 ${(tx+1).toFixed(1)} -68 ${(tx-2).toFixed(1)} -74Z"/>`;
  [0, 2].forEach(i=>{
    const kx=lx[i]+sw[i]*7,ky=-18;
    o+=tube(`M${lx[i]} -32Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,13,'url(#'+uid+'d)');
  });
  o+=`<ellipse cx="2" cy="-38" rx="40" ry="25" fill="url(#${uid}b)"/>`;
  o+=dots(4,-40,28,15,4,'#DDA03A',5);
  [1, 3].forEach(i=>{
    const kx=lx[i]+sw[i]*7,ky=-18;
    o+=tube(`M${lx[i]} -32Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,13,'url(#'+uid+'l)');
  });
  o+=`<g transform="translate(-42 -60)"><path fill="url(#${uid}m)" d="${md}"/><path fill="${mix(mane,-.14)}" opacity=".3" d="${md}" transform="scale(.78)"/></g>`;
  o+=`<circle cx="-54" cy="-74" r="5.6" fill="url(#${uid}b)"/><circle cx="-54" cy="-74" r="2.8" fill="#F0C98A"/>`;
  o+=`<circle cx="-30" cy="-74" r="5.6" fill="url(#${uid}b)"/><circle cx="-30" cy="-74" r="2.8" fill="#F0C98A"/>`;
  o+=`<circle cx="-42" cy="-60" r="17" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="-46" cy="-54" rx="8" ry="6" fill="#F0C98A"/>`;
  o+=`<path d="M-50 -57.5l8 0-4 4.8z" fill="#8A5A20" stroke="#8A5A20" stroke-width="2" stroke-linejoin="round"/>`;
  o+=`<path d="M-49.5 -50.8Q-46 -48.2 -42.5 -50.8" fill="none" stroke="#8A5A20" stroke-width="1.4" stroke-linecap="round"/>`;
  o+=`<ellipse cx="-48" cy="-65" rx="2.4" ry="${(2.4*blink(f/3.8,4)).toFixed(1)}" fill="#22335C"/>`
    +`<ellipse cx="-36" cy="-65" rx="2.4" ry="${(2.4*blink(f/3.8,4)).toFixed(1)}" fill="#22335C"/>`;
  return o+`</g>`;
}

/* fox: side profile, pointed snout, bushy tail, slow walk */
function fox(x,y,s,flip,t){
  const f=(t||0)*4.5,bob=Math.abs(Math.sin(f))*1.2,uid='as'+(++AID.n);
  const body='#E2703A',dark='#4A3428',darker='#32231A',cream='#FBF3E4';
  const sw=quadrupedGait(f);
  const lx=[-28,-10,10,28];
  const tw=Math.sin(f*0.7)*22;
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'d',dark)}${lin(uid+'k',darker)}${rad(uid+'c',cream)}</defs>`;
  [0, 2].forEach(i=>{
    const kx=lx[i]+sw[i]*6,ky=-14;
    o+=tube(`M${lx[i]} -22Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*2} 0`,9,'url(#'+uid+'k)');
  });
  o+=`<g transform="translate(22 -31) rotate(${(tw*.45).toFixed(1)})"><path fill="url(#${uid}b)" stroke="${body}" stroke-width="1.5" stroke-linejoin="round" d="M0 2C18 0 34 -14 33 -33C32 -43 21 -44 16 -34C11 -23 6 -14 -2 -9Z"/><path fill="url(#${uid}c)" d="M16 -34C21 -44 32 -43 33 -32C28 -27 24 -29 21 -25C19 -28 18 -31 16 -34Z"/></g>`;
  o+=`<ellipse cx="0" cy="-30" rx="31" ry="19" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="-14" cy="-27" rx="14" ry="13" fill="url(#${uid}c)"/>`;
  [1, 3].forEach(i=>{
    const kx=lx[i]+sw[i]*6,ky=-14;
    o+=tube(`M${lx[i]} -22Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*2} 0`,9,'url(#'+uid+'d)');
  });
  /* ears attached to head (drawn before head so bases overlap cleanly) */
  o+=`<path d="M-44 -55L-47 -76L-35 -62Z" fill="url(#${uid}b)" stroke="${body}" stroke-width="4" stroke-linejoin="round"/><path d="M-42 -57L-44 -70L-37 -62Z" fill="#C9532A" stroke="#C9532A" stroke-width="3" stroke-linejoin="round"/>`;
  o+=`<path d="M-28 -60L-22 -79L-21 -56Z" fill="url(#${uid}b)" stroke="${body}" stroke-width="4" stroke-linejoin="round"/><path d="M-26 -60L-23 -72L-22 -58Z" fill="#C9532A" stroke="#C9532A" stroke-width="3" stroke-linejoin="round"/>`;
  /* head */
  o+=`<circle cx="-32" cy="-48" r="15" fill="url(#${uid}b)"/>`;
  /* snout attached to head, pointing left */
  o+=`<path d="M-40 -54L-58 -47L-40 -39Z" fill="url(#${uid}b)" stroke="${body}" stroke-width="3" stroke-linejoin="round"/>`;
  o+=`<path d="M-40 -46L-55 -46L-40 -39Z" fill="url(#${uid}c)" stroke="${cream}" stroke-width="3" stroke-linejoin="round"/>`;
  o+=`<ellipse cx="-57" cy="-47" rx="2.6" ry="2.2" fill="#22335C"/>`;
  o+=`<path d="M-55 -43.5q3.5 3.5 8 2" fill="none" stroke="#22335C" stroke-width="1.4" stroke-linecap="round"/>`;
  /* eyes on head */
  o+=`<ellipse cx="-38" cy="-53" rx="2.3" ry="${(2.3*blink(f/4.5,5)).toFixed(1)}" fill="#22335C"/>`
    +`<ellipse cx="-27" cy="-53" rx="2.3" ry="${(2.3*blink(f/4.5,5)).toFixed(1)}" fill="#22335C"/>`;
  return o+`</g>`;
}

/* giraffe: side profile facing left, shorter legs (no hooves), tiny patches, attached face */
function giraffe(x,y,s,flip,t){
  const f=(t||0)*3.2,bob=Math.abs(Math.sin(f))*1.2,uid='as'+(++AID.n);
  const body='#E8B84B',patch='#C9862E',leg='#E8B84B',legDark='#CA993A';
  const sw=quadrupedGait(f);
  const lx=[-18,-4,14,30];
  const nw=Math.sin(f*.5)*3;
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'l',leg)}${lin(uid+'d',legDark)}</defs>`;
  [0, 2].forEach(i=>{
    const kx=lx[i]+sw[i]*6,ky=-24;
    o+=tube(`M${lx[i]} -50Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,10,'url(#'+uid+'d)');
  });
  const gtw=Math.sin(f*.6)*7;
  o+=`<g transform="translate(30 -62) rotate(${gtw.toFixed(1)})"><path fill="none" stroke="url(#${uid}l)" stroke-width="4" stroke-linecap="round" d="M0 0Q9 2 15 18"/><path fill="${patch}" stroke="${patch}" stroke-width="1.6" stroke-linejoin="round" d="M14 16C20 14 24 17 23 22C19 25 14 23 13 19Z"/></g>`;
  /* body first, then neck in front of body (leaning left, profile view) */
  o+=`<ellipse cx="4" cy="-58" rx="32" ry="19" fill="url(#${uid}b)"/>`;
  o+=`<path fill="url(#${uid}b)" d="M-22 -68Q${(-34+nw).toFixed(1)} -90 ${(-40+nw*1.2).toFixed(1)} -114L-26 -118Q${(-20+nw).toFixed(1)} -94 -6 -72Z"/>`;
  [1, 3].forEach(i=>{
    const kx=lx[i]+sw[i]*6,ky=-24;
    o+=tube(`M${lx[i]} -50Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,10,'url(#'+uid+'l)');
  });
  /* tiny neck patches */
  o+=`<ellipse cx="${(-26+nw).toFixed(1)}" cy="-98" rx="3" ry="4" fill="${patch}" transform="rotate(8 ${(-26+nw).toFixed(1)} -98)"/>`;
  o+=`<ellipse cx="${(-24+nw).toFixed(1)}" cy="-86" rx="2.6" ry="3.5" fill="${patch}"/>`;
  /* tiny body patches */
  o+=`<ellipse cx="-12" cy="-60" rx="3.8" ry="3.4" fill="${patch}"/>`;
  o+=`<ellipse cx="4" cy="-52" rx="3.2" ry="3" fill="${patch}"/>`;
  o+=`<ellipse cx="20" cy="-62" rx="3.6" ry="3.2" fill="${patch}"/>`;
  o+=`<ellipse cx="28" cy="-54" rx="2.8" ry="2.6" fill="${patch}"/>`;
  /* head - side profile facing left */
  const hx=-36+nw*1.2, hy=-116;
  o+=`<line x1="${(hx-7).toFixed(1)}" y1="${hy-6}" x2="${(hx-9).toFixed(1)}" y2="${hy-20}" stroke="url(#${uid}b)" stroke-width="3.5" stroke-linecap="round"/><circle cx="${(hx-9).toFixed(1)}" cy="${hy-22}" r="3" fill="${patch}"/>`;
  o+=`<line x1="${(hx+6).toFixed(1)}" y1="${hy-7}" x2="${(hx+9).toFixed(1)}" y2="${hy-20}" stroke="url(#${uid}b)" stroke-width="3.5" stroke-linecap="round"/><circle cx="${(hx+9).toFixed(1)}" cy="${hy-22}" r="3" fill="${patch}"/>`;
  o+=`<ellipse cx="${(hx-13).toFixed(1)}" cy="${hy-3}" rx="6" ry="3.5" fill="${patch}" transform="rotate(-26 ${(hx-13).toFixed(1)} ${hy-3})"/>`;
  o+=`<ellipse cx="${(hx+13).toFixed(1)}" cy="${hy-4}" rx="6" ry="3.5" fill="${patch}" transform="rotate(26 ${(hx+13).toFixed(1)} ${hy-4})"/>`;
  o+=`<ellipse cx="${hx.toFixed(1)}" cy="${hy}" rx="15" ry="11" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="${(hx-12).toFixed(1)}" cy="${hy+1}" rx="8" ry="6.5" fill="#F0D08A"/>`;
  o+=`<ellipse cx="${(hx-17).toFixed(1)}" cy="${hy}" rx="2.1" ry="1.8" fill="#22335C"/>`;
  o+=`<path d="M${(hx-18).toFixed(1)} ${hy+4}q4 3 8 0" fill="none" stroke="#22335C" stroke-width="1.4" stroke-linecap="round"/>`;
  o+=`<ellipse cx="${(hx-6).toFixed(1)}" cy="${hy-5}" rx="2.1" ry="${(2.1*blink(f/3.2,6)).toFixed(1)}" fill="#22335C"/>`
    +`<ellipse cx="${(hx+5).toFixed(1)}" cy="${hy-5}" rx="2.1" ry="${(2.1*blink(f/3.2,6)).toFixed(1)}" fill="#22335C"/>`;
  return o+`</g>`;
}

/* zebra: short legs (no shoes), profile facing left, attached face parts, clipped stripes */
function zebra(x,y,s,flip,t){
  const f=(t||0)*3.8,bob=Math.abs(Math.sin(f))*1.2;
  const body='#F4F1EA',stripe='#22335C',leg='#F4F1EA',legDark='#DCD8CE',muzzle='#E8E4DA';
  const sw=quadrupedGait(f);
  const lx=[-18,-4,14,30];
  const tw=Math.sin(f*0.6)*16;
  const uid='z'+(++AID.n);
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})">`;
  [0, 2].forEach(i=>{
    const kx=lx[i]+sw[i]*6,ky=-22;
    o+=tube(`M${lx[i]} -44Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,10,'url(#'+uid+'d)');
  });
  o+=`<g transform="translate(32 -56) rotate(${(tw*.5).toFixed(1)})"><path fill="none" stroke="url(#${uid}b)" stroke-width="4.5" stroke-linecap="round" d="M0 0Q10 2 16 18"/><path fill="${stripe}" stroke="${stripe}" stroke-width="2" stroke-linejoin="round" d="M15 16C21 14 27 17 26 23C22 28 16 26 14 21Z"/></g>`;
  const neckD=`M-26 -64Q-38 -84 -44 -106L-30 -110Q-26 -88 -12 -68Z`;
  o+=`<ellipse cx="4" cy="-52" rx="36" ry="22" fill="url(#${uid}b)"/>`;
  o+=`<path fill="url(#${uid}b)" d="${neckD}"/>`;
  [1, 3].forEach(i=>{
    const kx=lx[i]+sw[i]*6,ky=-22;
    o+=tube(`M${lx[i]} -44Q${kx.toFixed(1)} ${ky} ${lx[i]+sw[i]*3} 0`,10,'url(#'+uid+'l)');
  });
  o+=`<path d="M-14 -66Q-22 -88 -28 -108L-34 -104Q-28 -86 -22 -64Z" fill="${stripe}"/>`;
  /* clipped stripes on body + neck */
  o+=`<defs>${rad(uid+'b',body)}${lin(uid+'l',leg)}${lin(uid+'d',legDark)}${rad(uid+'m',muzzle)}<clipPath id="${uid}bc"><ellipse cx="4" cy="-52" rx="36" ry="22"/></clipPath><clipPath id="${uid}nc"><path d="${neckD}"/></clipPath></defs>`;
  o+=`<g clip-path="url(#${uid}bc)">`
    +[-18,-2,14,28].map((sx,i)=>`<rect x="${sx}" y="-78" width="7" height="56" fill="${stripe}" transform="rotate(${(-6+i*4).toFixed(0)} ${sx} -52)"/>`).join('')
    +`</g><g clip-path="url(#${uid}nc)">`
    +[-34,-22,-10].map((sx,i)=>`<rect x="${sx}" y="-112" width="6" height="50" fill="${stripe}" transform="rotate(${(12-i*8).toFixed(0)} -30 -90)"/>`).join('')+'</g>';
  /* ears attached (before head) */
  o+=`<path d="M-50 -119L-55 -132L-43 -122Z" fill="url(#${uid}b)" stroke="${body}" stroke-width="4" stroke-linejoin="round"/><path d="M-48 -121L-52 -128L-45 -122Z" fill="${stripe}" stroke="${stripe}" stroke-width="2.5" stroke-linejoin="round"/>`;
  o+=`<path d="M-35 -120L-27 -133L-29 -115Z" fill="url(#${uid}b)" stroke="${body}" stroke-width="4" stroke-linejoin="round"/><path d="M-33 -120L-29 -128L-30 -118Z" fill="${stripe}" stroke="${stripe}" stroke-width="2.5" stroke-linejoin="round"/>`;
  /* head */
  o+=`<ellipse cx="-40" cy="-112" rx="15" ry="11" fill="url(#${uid}b)"/>`;
  /* muzzle attached front-left */
  o+=`<ellipse cx="-51" cy="-112" rx="8" ry="6.5" fill="url(#${uid}m)"/>`;
  o+=`<ellipse cx="-57" cy="-112" rx="2.1" ry="1.8" fill="#22335C"/>`;
  o+=`<path d="M-58 -108q4 3 8 0" fill="none" stroke="#22335C" stroke-width="1.4" stroke-linecap="round"/>`;
  o+=`<ellipse cx="-46" cy="-117" rx="2.1" ry="${(2.1*blink(f/3.8,7)).toFixed(1)}" fill="#22335C"/>`
    +`<ellipse cx="-35" cy="-117" rx="2.1" ry="${(2.1*blink(f/3.8,7)).toFixed(1)}" fill="#22335C"/>`;
  return o+`</g>`;
}


/* butterfly: side-profile flying butterfly facing left, wings sweep up/back and flap up/down.
   x,y = body/thorax center; flip mirrors; color/shade optional; phase offsets flap/bob.
   Main wing + body use per-instance gradients (unique id via AID counter). */
function butterfly(x,y,s,flip,t,color,shade,phase){
  const f=t||0,ph=phase||0,flap=-45+20*Math.sin(f*4.2+ph);
  const c=color||'#F2A2B8';
  const sc=shade||mix(c,-.16);
  const uid='bf'+(++AID.n);
  const bx=x+Math.sin(f*.6+ph)*8,by=y+Math.sin(f*1.8+ph)*4;
  const ant=Math.sin(f*2.2+ph)*1.8;
  const fore=`
    <path fill="url(#${uid}w)" stroke="${sc}" stroke-width="1.3" stroke-linejoin="round" d="M0 0C-2 -22 10 -46 30 -48C48 -49 56 -34 48 -18C40 -3 20 4 0 0Z"/>
    <path fill="${mix(c,-.1)}" d="M3 -3C6 -20 16 -36 32 -41C42 -34 43 -22 38 -14C28 -4 14 0 3 -3Z"/>
    <path fill="none" stroke="${sc}" stroke-width="1.3" stroke-linecap="round" d="M2 -2Q18 -22 38 -38M3 0Q22 -10 44 -16"/>
    <circle cx="31" cy="-28" r="5.2" fill="#FBF3E4"/><circle cx="30" cy="-28" r="2.4" fill="#F5B840"/>
    <circle cx="17" cy="-19" r="2.6" fill="#FBF3E4"/>
    <circle cx="13" cy="-34" r="2.2" fill="#FBF3E4"/>`;
  const hind=`
    <path fill="url(#${uid}w)" stroke="${sc}" stroke-width="1.3" stroke-linejoin="round" d="M0 2C14 0 32 4 40 16C46 28 36 40 22 36C10 32 -2 18 -4 8Z"/>
    <path fill="${mix(c,-.1)}" d="M4 5C16 6 28 10 34 19C36 27 29 33 22 32C14 30 4 19 4 5Z"/>
    <path fill="none" stroke="${sc}" stroke-width="1.3" stroke-linecap="round" d="M2 4Q18 10 31 25"/>
    <circle cx="24" cy="20" r="4.6" fill="#FBF3E4"/><circle cx="24" cy="20" r="2.1" fill="#F5B840"/>`;
  const farFore=`
    <path fill="url(#${uid}f)" stroke="${sc}" stroke-width="1.2" stroke-linejoin="round" d="M0 0C-2 -22 10 -46 30 -48C48 -49 56 -34 48 -18C40 -3 20 4 0 0Z"/>`;
  const farHind=`
    <path fill="url(#${uid}f)" stroke="${sc}" stroke-width="1.2" stroke-linejoin="round" d="M0 2C14 0 32 4 40 16C46 28 36 40 22 36C10 32 -2 18 -4 8Z"/>`;
  return `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${flip?-s:s} ${s})">`
    +`<defs>`
    +`<linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c,.18)}"/><stop offset="1" stop-color="${sc}"/></linearGradient>`
    +`<linearGradient id="${uid}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc}"/><stop offset="1" stop-color="${mix(c,-.32)}"/></linearGradient>`
    +`<radialGradient id="${uid}b" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#3D5379"/><stop offset="1" stop-color="#151F36"/></radialGradient>`
    +`</defs>`
    +`<g transform="translate(-6 -5) rotate(${(-4+flap*.94).toFixed(1)})">${farHind}${farFore}</g>`
    +`<path fill="none" stroke="#22335C" stroke-width="1.5" stroke-linecap="round" d="M-20 -6Q${(-28+ant).toFixed(1)} -18 ${(-37+ant).toFixed(1)} -21"/>`
    +`<circle cx="${(-37+ant).toFixed(1)}" cy="-21" r="2.1" fill="#22335C"/>`
    +`<path fill="none" stroke="#22335C" stroke-width="1.5" stroke-linecap="round" d="M-18 -7Q${(-24+ant).toFixed(1)} -20 ${(-31+ant).toFixed(1)} -25"/>`
    +`<circle cx="${(-31+ant).toFixed(1)}" cy="-25" r="2.1" fill="#22335C"/>`
    +`<path fill="url(#${uid}b)" d="M-4 0C4 0 14 1 23 5C26 6 26 9 23 9C14 10 5 8 -4 7Z"/>`
    +`<path fill="none" stroke="#141F36" stroke-width="1.1" stroke-linecap="round" d="M6 1Q6 5 5 8M13 3Q13 7 12 9M19 4Q19 8 18 9"/>`
    +`<path fill="#3D5379" d="M-2 1C5 1 14 3 21 6C14 6 5 5 -2 4Z"/>`
    +`<ellipse cx="-8" cy="0" rx="7" ry="6" fill="url(#${uid}b)"/>`
    +`<circle cx="-19" cy="-1" r="5.4" fill="url(#${uid}b)"/>`
    +`<ellipse cx="-21.5" cy="-2.5" rx="1.7" ry="${(1.7*( ((f+ph*1.3)%3.7<.11)?0.15:1 )).toFixed(2)}" fill="#A9DBD2"/>`
    +`<g transform="translate(-4 -3) rotate(${flap.toFixed(1)})">${hind}${fore}</g>`
    +`</g>`;
}




/* pig: cute chubby 3/4 side profile, 2 perky upper ears, protruding snout with 2 nostrils, curly tail, 4-beat walk */
function pig(x,y,s,flip,t){
  const f=(t||0)*4.0,bob=Math.abs(Math.sin(f))*1.4,uid='as'+(++AID.n);
  const body='#F4A4B8',leg='#EA8DA5',legDark='#D4728C',snout='#FCD5DF',nostril='#8E3E55';
  const sw=quadrupedGait(f),lx=[-30,-12,12,30],tw=Math.sin(f*0.6)*6,bk=blink(f/4.0,8);
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'l',leg)}${lin(uid+'d',legDark)}${rad(uid+'s',snout)}</defs>`;
  [0,2].forEach(i=>{const kx=lx[i]+sw[i]*6; o+=tube(`M${lx[i]} -26Q${kx.toFixed(1)} -14 ${(lx[i]+sw[i]*2.5).toFixed(1)} 0`,10.5,'url(#'+uid+'d)');});
  o+=`<g transform="translate(35 -42) rotate(${tw.toFixed(1)})"><path fill="none" stroke="${legDark}" stroke-width="3.2" stroke-linecap="round" d="M0 0C10 -2 15 -11 10 -15C6 -18 2 -13 6 -9C10 -5 17 -8 19 -15"/></g>`;
  o+=`<ellipse cx="2" cy="-37" rx="38" ry="25" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="0" cy="-23" rx="28" ry="8" fill="${leg}" opacity=".35"/>`;
  [1,3].forEach(i=>{const kx=lx[i]+sw[i]*6; o+=tube(`M${lx[i]} -26Q${kx.toFixed(1)} -14 ${(lx[i]+sw[i]*2.5).toFixed(1)} 0`,10.5,'url(#'+uid+'l)');});
  /* 2 perky pig ears drawn BEFORE head so bases tuck cleanly behind it */
  o+=`<g transform="translate(-36 -48) scale(1.12) translate(36 48)">`
    +`<path fill="url(#${uid}d)" stroke="${legDark}" stroke-width="2" stroke-linejoin="round" d="M-44 -58C-49 -64 -50 -71 -46 -74C-41 -72 -37 -66 -36 -60Z"/>`
    +`<path fill="url(#${uid}l)" stroke="${leg}" stroke-width="2" stroke-linejoin="round" d="M-33 -61C-33 -69 -28 -75 -23 -75C-20 -71 -20 -63 -23 -57Z"/><path fill="${legDark}" d="M-30 -61C-30 -66 -27 -70 -24 -70C-22 -67 -22 -62 -24 -58Z"/></g>`;
  o+=`<g transform="translate(-36 -48) rotate(${(Math.sin(f*2)*1.5).toFixed(1)}) translate(36 48)">`;
  o+=`<circle cx="-36" cy="-48" r="17" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="-30" cy="-43" rx="3.2" ry="2" fill="#E06D8B" opacity=".45"/>`;
  o+=`<ellipse cx="-49.5" cy="-44" rx="8.5" ry="6.8" fill="${legDark}" opacity=".4"/>`;
  o+=`<ellipse cx="-50" cy="-45" rx="8.5" ry="6.6" fill="url(#${uid}s)"/>`;
  o+=`<ellipse cx="-53.5" cy="-45.5" rx="1.4" ry="2.1" fill="${nostril}"/><ellipse cx="-49" cy="-45" rx="1.4" ry="2.1" fill="${nostril}"/>`;
  o+=`<path d="M-47 -38q4.5 3 8.5 .5" fill="none" stroke="${nostril}" stroke-width="1.4" stroke-linecap="round"/>`;
  o+=eye(-44,-53,2.3,bk,true)+eye(-33,-53,2.3,bk,true)+`</g>`;
  return o+`</g>`;
}

/* rabbit: warm oat-cream bunny (matches rabbitFront), 2 long spoon ears, fluffy cotton tail & chest, bouncy walk */
function rabbit(x,y,s,flip,t){
  const f=(t||0)*4.4,bob=Math.abs(Math.sin(f))*2.2,uid='as'+(++AID.n);
  const body='#F2E5D5',leg='#E6D5C1',legDark='#D2BFA8',cream='#FCF8F2',pink='#F2A2B8';
  const sw=quadrupedGait(f),lx=[-23,-9,9,23],ew=Math.sin(f*0.5)*3,bk=blink(f/4.4,9);
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'l',leg)}${lin(uid+'d',legDark)}${rad(uid+'c',cream)}${lin(uid+'p',pink)}</defs>`;
  [0,2].forEach(i=>{const kx=lx[i]+sw[i]*5; o+=tube(`M${lx[i]} -22Q${kx.toFixed(1)} -11 ${(lx[i]+sw[i]*2).toFixed(1)} 0`,8.5,'url(#'+uid+'d)');});
  o+=`<g transform="translate(29 -32) rotate(${(Math.sin(f*.8)*5).toFixed(1)})"><path fill="url(#${uid}c)" d="M-8 1C-10 -5 -5 -9 0 -7C3 -10 8 -7 7 -2C9 3 4 7 0 5C-4 7 -7 5 -8 1Z"/></g>`;
  o+=`<path fill="url(#${uid}b)" d="M-28 -28C-28 -43 -12 -51 5 -51C22 -51 33 -41 32 -27C31 -17 19 -13 2 -13C-14 -13 -28 -18 -28 -28Z"/>`;
  o+=`<ellipse cx="-16" cy="-26" rx="11.5" ry="10.5" fill="url(#${uid}c)"/>`;
  [1,3].forEach(i=>{const kx=lx[i]+sw[i]*5; o+=tube(`M${lx[i]} -22Q${kx.toFixed(1)} -11 ${(lx[i]+sw[i]*2).toFixed(1)} 0`,8.5,'url(#'+uid+'l)');});
  /* 2 long spoon-shaped ears drawn BEFORE head */
  o+=`<g transform="translate(-27 -54) rotate(${(12+ew).toFixed(1)})"><path fill="url(#${uid}d)" d="M-4 4C-7 -10 -7 -26 -3 -35C-1 -39 3 -39 4.5 -35C7.5 -26 7 -10 3.5 4Z"/></g>`;
  o+=`<g transform="translate(-19 -54) rotate(${(19+ew).toFixed(1)})"><path fill="url(#${uid}b)" d="M-4.5 4C-8 -10 -8 -27 -3.5 -37C-1 -41 3 -41 5 -37C8.5 -27 8 -10 4 4Z"/><path fill="url(#${uid}p)" d="M-2 2C-4.5 -9 -4.5 -22 -1.8 -30C-.3 -33 1.7 -33 2.5 -30C4.8 -22 4.5 -9 2 2Z"/></g>`;
  o+=`<path fill="url(#${uid}b)" d="M-41 -43C-42 -54 -34 -60 -24 -60C-14 -60 -8 -53 -9 -43C-9 -34 -16 -30 -26 -30C-35 -30 -41 -35 -41 -43Z"/>`;
  o+=`<ellipse cx="-21" cy="-40" rx="3" ry="1.9" fill="${pink}" opacity=".5"/>`;
  o+=`<ellipse cx="-36" cy="-40" rx="7.5" ry="5.5" fill="url(#${uid}c)"/>`;
  o+=`<ellipse cx="-41.5" cy="-42" rx="2.4" ry="1.9" fill="#E889A2"/>`;
  o+=`<path d="M-41 -38.5q3.5 3 7.5 .5" fill="none" stroke="#9E6B55" stroke-width="1.4" stroke-linecap="round"/>`;
  o+=eye(-34,-47,2.3,bk,true)+eye(-23,-47,2.3,bk,true);
  return o+`</g>`;
}

/* monkey: 3/4 side profile, spiral prehensile tail, heart-browed tan face mask + muzzle, side ears, 4 limbs */
function monkey(x,y,s,flip,t){
  const f=(t||0)*3.8,bob=Math.abs(Math.sin(f))*1.4,uid='as'+(++AID.n);
  const body='#C9825F',leg='#B8714E',dark='#9E5A3A',face='#F6C19E';
  const sw=quadrupedGait(f),lx=[-28,-11,11,28],tw=Math.sin(f*0.6)*12,bk=blink(f/3.8,10);
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'b',body)}${lin(uid+'l',leg)}${lin(uid+'d',dark)}${rad(uid+'f',face)}</defs>`;
  [0,2].forEach(i=>{const kx=lx[i]+sw[i]*6; o+=tube(`M${lx[i]} -26Q${kx.toFixed(1)} -13 ${(lx[i]+sw[i]*2.5).toFixed(1)} 0`,9.5,'url(#'+uid+'d)');});
  o+=`<path fill="none" stroke="url(#${uid}d)" stroke-width="5" stroke-linecap="round" d="M26 -38C${(42+tw*.4).toFixed(1)} -42 ${(56+tw).toFixed(1)} -58 ${(51+tw).toFixed(1)} -70C${(47+tw).toFixed(1)} -78 ${(37+tw).toFixed(1)} -76 ${(37+tw).toFixed(1)} -68C${(37+tw).toFixed(1)} -62 ${(44+tw).toFixed(1)} -60 ${(46+tw).toFixed(1)} -65"/>`;
  o+=`<ellipse cx="1" cy="-34" rx="31" ry="20" fill="url(#${uid}b)"/>`;
  o+=`<ellipse cx="-8" cy="-27" rx="17" ry="10" fill="url(#${uid}f)"/>`;
  [1,3].forEach(i=>{const kx=lx[i]+sw[i]*6; o+=tube(`M${lx[i]} -26Q${kx.toFixed(1)} -13 ${(lx[i]+sw[i]*2.5).toFixed(1)} 0`,9.5,'url(#'+uid+'l)');});
  /* far ear behind left of head; head + hair tuft; near ear on right side of head */
  o+=`<circle cx="-47" cy="-54" r="6.8" fill="url(#${uid}d)"/><circle cx="-47" cy="-54" r="3.8" fill="url(#${uid}f)"/>`;
  o+=`<circle cx="-32" cy="-52" r="16.5" fill="url(#${uid}b)"/>`;
  o+=`<path fill="url(#${uid}b)" stroke="${body}" stroke-width="1.5" stroke-linejoin="round" d="M-35 -67Q-33 -74 -30 -69Q-27 -73 -26 -67Z"/>`;
  o+=`<circle cx="-18" cy="-51" r="7.5" fill="url(#${uid}b)"/><circle cx="-18.6" cy="-51" r="4.4" fill="url(#${uid}f)"/>`;
  o+=`<path fill="url(#${uid}f)" d="M-36.5 -58.5C-38.5 -63 -47.5 -62.5 -47.5 -55C-47.5 -53 -46.5 -51.5 -45.5 -51C-50.5 -49.5 -51.5 -42 -45 -39.5C-39 -37.5 -30 -38.5 -28.5 -44C-27.5 -47.5 -29 -50 -31 -51C-26.5 -52 -25.5 -62 -32.5 -62.5C-34.5 -62.5 -35.8 -60.5 -36.5 -58.5Z"/>`;
  o+=`<ellipse cx="-32" cy="-46" rx="2.6" ry="1.7" fill="#F0876B" opacity=".45"/>`;
  o+=`<ellipse cx="-45.5" cy="-47.5" rx="1.1" ry="1.4" fill="#5A3320"/><ellipse cx="-42" cy="-47.5" rx="1.1" ry="1.4" fill="#5A3320"/>`;
  o+=`<path d="M-46.5 -43Q-40.5 -39.5 -34.5 -43" fill="none" stroke="#5A3320" stroke-width="1.5" stroke-linecap="round"/>`;
  o+=eye(-42,-55.5,2.3,bk,true)+eye(-31.5,-55.5,2.3,bk,true);
  return o+`</g>`;
}

/* panda: bear-proportioned giant panda — black shoulder saddle, 4 black legs, 2 eye patches with visible blinking eyes */
function panda(x,y,s,flip,t){
  const f=(t||0)*3.6,bob=Math.abs(Math.sin(f))*1.2,uid='as'+(++AID.n);
  const cream='#F6F1E7',black='#253047',blackFar='#1A2234';
  const sw=quadrupedGait(f),lx=[-34,-14,14,34],bk=blink(f/3.6,11);
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${flip?-s:s} ${s})"><defs>${rad(uid+'w',cream)}${lin(uid+'d',black)}${lin(uid+'k',blackFar)}<clipPath id="${uid}bc"><ellipse cx="0" cy="-42" rx="41" ry="29"/></clipPath></defs>`;
  [0,2].forEach(i=>{const kx=lx[i]+sw[i]*7; o+=tube(`M${lx[i]} -30Q${kx.toFixed(1)} -16 ${(lx[i]+sw[i]*3).toFixed(1)} 0`,12.5,'url(#'+uid+'k)');});
  o+=`<circle cx="41" cy="-46" r="6" fill="url(#${uid}w)"/>`;
  o+=`<ellipse cx="0" cy="-42" rx="41" ry="29" fill="url(#${uid}w)"/>`;
  o+=`<g clip-path="url(#${uid}bc)"><ellipse cx="4" cy="-15" rx="38" ry="9" fill="#DFD8CA"/><path fill="url(#${uid}d)" d="M-34 -72L-9 -72C-5 -52 -6 -30 -10 -12L-32 -12C-37 -30 -37 -52 -34 -72Z"/></g>`;
  [1,3].forEach(i=>{const kx=lx[i]+sw[i]*7; o+=tube(`M${lx[i]} -30Q${kx.toFixed(1)} -16 ${(lx[i]+sw[i]*3).toFixed(1)} 0`,12.5,'url(#'+uid+'d)');});
  /* 2 round black ears drawn BEFORE head (matching bear) */
  o+=`<circle cx="-54" cy="-80" r="8" fill="url(#${uid}d)"/><circle cx="-27" cy="-82" r="8" fill="url(#${uid}d)"/>`;
  o+=`<circle cx="-40" cy="-64" r="21" fill="url(#${uid}w)"/>`;
  o+=`<ellipse cx="-25" cy="-61" rx="3" ry="2" fill="#F2A2B8" opacity=".5"/>`;
  o+=`<ellipse cx="-49.5" cy="-70" rx="5.2" ry="6.8" fill="url(#${uid}d)" transform="rotate(18 -49.5 -70)"/>`;
  o+=`<ellipse cx="-32.5" cy="-71" rx="5.6" ry="7.2" fill="url(#${uid}d)" transform="rotate(-18 -32.5 -71)"/>`;
  o+=`<ellipse cx="-49" cy="-70.8" rx="2.9" ry="${(2.9*bk).toFixed(2)}" fill="#FFFFFF"/><ellipse cx="-33" cy="-71.8" rx="3" ry="${(3*bk).toFixed(2)}" fill="#FFFFFF"/>`;
  o+=`<ellipse cx="-49.3" cy="-70.8" rx="1.8" ry="${(1.8*bk).toFixed(2)}" fill="#141C2E"/><ellipse cx="-33.3" cy="-71.8" rx="1.9" ry="${(1.9*bk).toFixed(2)}" fill="#141C2E"/>`;
  o+=`<ellipse cx="-49.9" cy="-71.5" rx=".75" ry="${(.75*bk).toFixed(2)}" fill="#FFFFFF"/><ellipse cx="-33.9" cy="-72.5" rx=".75" ry="${(.75*bk).toFixed(2)}" fill="#FFFFFF"/>`;
  o+=`<ellipse cx="-46" cy="-57.5" rx="9.5" ry="6.5" fill="#EFE9DC"/>`;
  o+=`<ellipse cx="-48.5" cy="-60" rx="3.2" ry="2.3" fill="#1E273B"/>`;
  o+=`<path d="M-52 -55.5Q-48.5 -53 -45 -55.5" fill="none" stroke="#1E273B" stroke-width="1.4" stroke-linecap="round"/>`;
  return o+`</g>`;
}

return{sheep,bird,bear,elephant,lion,fox,giraffe,zebra,butterfly,pig,rabbit,monkey,panda};
})());
