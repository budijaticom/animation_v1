/* objects.js — object elements (reusable props): alarm clock, bottle, night window, moon. */
window.Assets=window.Assets||{};
Assets.props=Assets.props||{};
Object.assign(Assets.props,(function(){
'use strict';

/* alarm clock: y = ground point; minute hand rotates with t */
function clock(x,y,s,t){
  const f=t||0,minute=(f*24)%360,hour=(f*2)%360;
  let o=`<g transform="translate(${x} ${y}) scale(${s})">`;
  o+=`<rect x="-26" y="-10" width="8" height="12" rx="3" fill="#4A5D8A"/><rect x="18" y="-10" width="8" height="12" rx="3" fill="#4A5D8A"/>`;
  o+=`<circle cx="-36" cy="-74" r="11" fill="#4A5D8A"/><circle cx="36" cy="-74" r="11" fill="#4A5D8A"/>`;
  o+=`<rect x="-5" y="-88" width="10" height="10" rx="3" fill="#22335C"/>`;
  o+=`<circle cy="-50" r="46" fill="#F2A48C"/><circle cy="-50" r="39" fill="#FBF3E4"/>`;
  for(let i=0;i<12;i++){const a=i*30*Math.PI/180;
    o+=`<circle cx="${(Math.sin(a)*32).toFixed(1)}" cy="${(-50-Math.cos(a)*32).toFixed(1)}" r="2" fill="#C9A98F"/>`;}
  o+=`<line x1="0" y1="-50" x2="0" y2="-74" stroke="#22335C" stroke-width="4" stroke-linecap="round" transform="rotate(${hour.toFixed(1)} 0 -50)"/>`;
  o+=`<line x1="0" y1="-50" x2="0" y2="-80" stroke="#22335C" stroke-width="3" stroke-linecap="round" transform="rotate(${minute.toFixed(1)} 0 -50)"/>`;
  o+=`<circle cy="-50" r="3.5" fill="#22335C"/>`;
  return o+`</g>`;
}

/* bottle with label. label text optional */
function bottle(x,y,s,label){
  const txt=label?`<text x="0" y="4" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="10" font-weight="700" fill="#22335C">${label.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`:'';
  let o=`<g transform="translate(${x} ${y}) scale(${s})">`;
  o+=`<rect x="-20" y="-96" width="40" height="18" rx="4" fill="#8E4A5E"/>`;
  for(let i=0;i<5;i++)o+=`<rect x="${(-15+i*7)}" y="-96" width="4" height="18" fill="#6E3548"/>`;
  o+=`<rect x="-13" y="-84" width="26" height="16" fill="#F2927C"/>`;
  o+=`<rect x="-33" y="-68" width="66" height="68" rx="10" fill="#F2927C"/>`;
  o+=`<rect x="-27" y="-58" width="54" height="38" rx="5" fill="#FBF3E4"/>`;
  o+=txt;
  return o+`</g>`;
}

/* night window: dark panes + twinkling stars. w,h in px */
function nightWindow(x,y,w,h,t){
  const f=t||0;
  let o=`<g transform="translate(${x} ${y})">`;
  o+=`<rect width="${w}" height="${h}" fill="#1B2A4E"/>`;
  const pw=(w-24)/2,ph=(h-18)/2;
  [[12,9],[pw+12,9],[12,ph+9],[pw+12,ph+9]].forEach(([px,py])=>{
    o+=`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#12203C"/>`;});
  const stars=[[24,18],[pw+22,26],[30,ph+20],[pw+40,ph+30],[pw*.9,h*.3]];
  stars.forEach(([sx,sy],i)=>{
    const tw=.4+.6*Math.abs(Math.sin(f*2+i*1.7));
    o+=`<path d="M${sx} ${sy-6}L${sx+2} ${sy-2}L${sx+6} ${sy}L${sx+2} ${sy+2}L${sx} ${sy+6}L${sx-2} ${sy+2}L${sx-6} ${sy}L${sx-2} ${sy-2}Z" fill="#A9DBD2" opacity="${tw.toFixed(2)}"/>`;});
  return o+`</g>`;
}

/* crescent moon. bg = the sky color behind it */
function moon(x,y,r,bg){
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#FBF3E4"/><circle cx="${r*.45}" cy="${-r*.25}" r="${r*.92}" fill="${bg}"/></g>`;
}

/* kawaii heart, center point. pulses like a heartbeat; opts: {freq (beats/s), beat (pulse size), glow, face, phase}
   phase overrides t for the pulse (keeps the beat continuous when freq changes mid-video).
   fresh gradient ids per instance, safe to draw many times in one frame */
let __heartUid=0;
function heart(x,y,s,t,o){
  o=o||{}; const f=t||0;
  const ph=o.phase!==undefined?o.phase:f;
  const freq=o.freq||1.2, amp=o.beat!==undefined?o.beat:.07;
  const p=1+amp*Math.pow(Math.abs(Math.sin(ph*freq*Math.PI)),1.4);
  const u='heart'+(++__heartUid);
  let out='';
  if(o.glow){
    out+=`<defs><radialGradient id="${u}-glow"><stop offset="0" stop-color="#FFB9CB" stop-opacity=".55"/><stop offset="1" stop-color="#FFB9CB" stop-opacity="0"/></radialGradient></defs>`;
    out+=`<circle r="${165*p.toFixed(3)}" fill="url(#${u}-glow)" opacity="${(.4+.2*Math.sin(ph*freq*Math.PI)).toFixed(2)}"/>`;
  }
  out+=`<defs><radialGradient id="${u}-b" cx=".32" cy=".28" r=".95"><stop offset="0" stop-color="#FFB9CB"/><stop offset=".55" stop-color="#F26D8D"/><stop offset="1" stop-color="#E05A7E"/></radialGradient></defs>`;
  out+=`<g transform="translate(${x} ${y}) scale(${(s*p).toFixed(4)})">`;
  out+=`<path d="M 0 65 C -14 45 -85 5 -85 -38 C -85 -70 -60 -84 -38 -76 C -24 -71 -8 -58 0 -44 C 8 -58 24 -71 38 -76 C 60 -84 85 -70 85 -38 C 85 5 14 45 0 65 Z" fill="url(#${u}-b)" stroke="#F26D8D" stroke-width="8" stroke-linejoin="round"/>`;
  out+=`<path d="M -58 -52 C -56 -66 -46 -72 -36 -70" stroke="#FFD3DE" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/>`;
  if(o.face!==false){
    out+=`<circle cx="-28" cy="-22" r="7.5" fill="#22335C"/><circle cx="-25.5" cy="-24.5" r="2.4" fill="#FBF3E4"/>`;
    out+=`<circle cx="28" cy="-22" r="7.5" fill="#22335C"/><circle cx="30.5" cy="-24.5" r="2.4" fill="#FBF3E4"/>`;
    out+=`<path d="M -11 -6 Q 0 4 11 -6" stroke="#22335C" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    out+=`<ellipse cx="-48" cy="-4" rx="11" ry="6.5" fill="#FF9FB4" opacity=".75"/><ellipse cx="48" cy="-4" rx="11" ry="6.5" fill="#FF9FB4" opacity=".75"/>`;
  }
  return out+`</g>`;
}

return{clock,bottle,nightWindow,moon,heart};
})());
