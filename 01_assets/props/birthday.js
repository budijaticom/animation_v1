/* birthday.js — props tema ulang tahun (reusable): bendera, balon, kado, kue, gelembung bicara */
window.Assets=window.Assets||{};
Assets.props=Assets.props||{};
const API=(function(){
'use strict';
const INK='#1E2A4A';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,u)=>a+(b-a)*u;
const easeOut=u=>1-Math.pow(1-u,3);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

function bunting(y){
  const cols=['#f94144','#f9c74f','#43aa8b','#577590','#f9844a','#f6a5c0'];
  function swag(x0,x1,y0,y1,yc){
    const n=9;let o=`<path d="M${x0} ${y0}Q${(x0+x1)/2} ${yc} ${x1} ${y1}" fill="none" stroke="#5a6572" stroke-width="3.6"/>`;
    for(let i=1;i<n;i++){
      const u=i/n,om=1-u,yy=om*om*y0+2*om*u*yc+u*u*y1,xx=lerp(x0,x1,u),c=cols[(i+Math.round(x0/40))%cols.length];
      o+=`<path d="M${(xx-15).toFixed(0)} ${yy.toFixed(0)}L${(xx+15).toFixed(0)} ${yy.toFixed(0)}L${xx.toFixed(0)} ${(yy+30).toFixed(0)}Z" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`;
    }
    return o;
  }
  return swag(-10,650,y,y+6,y+72)+swag(630,1290,y+6,y,y+72);
}

function balloon(c,x,y,t,t0){
  const u=easeOut(clamp((t-t0)/2.8,0,1));
  if(u<=0)return'';
  const yy=lerp(790,y,u)+u*Math.sin(t*1.5)*4+7*Math.sin(t*1.15+x*.013);
  const s1=Math.sin(t*4.2)*6,s2=Math.cos(t*3.8)*7,s3=Math.sin(t*4.8)*5;
  const xx=x+11*Math.sin(t*.85+x*.021)+s1*.4;
  return `<g transform="translate(${xx.toFixed(1)} ${yy.toFixed(1)})"><path d="M0 34q${(6+s1).toFixed(1)} 16 ${(s2).toFixed(1)} 30q${(-6+s3).toFixed(1)} 12 ${(2+s1*.7).toFixed(1)} 24" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><ellipse rx="27" ry="33" fill="${c}" stroke="${INK}" stroke-width="2.4"/><ellipse cx="-8" cy="-12" rx="7" ry="10" fill="#fff" opacity=".5"/><path d="M-6 32h12l-6 9z" fill="${c}" stroke="${INK}" stroke-width="1.8"/></g>`;
}

function gift(pop,x,c1,c2,t,y){
  const p=pop===undefined?1:pop;
  const bob=t?Math.sin(t*2.2)*3:0;
  const yy=(y===undefined?700:y)+bob;
  if(pop<=0)return'';
  return `<g transform="translate(${x} ${yy.toFixed(1)}) scale(${p.toFixed(3)})"><rect x="-52" y="-64" width="104" height="64" rx="6" fill="${c1}" stroke="${INK}" stroke-width="2.6"/><rect x="-60" y="-76" width="120" height="18" rx="6" fill="${c2}" stroke="${INK}" stroke-width="2.6"/><rect x="-9" y="-76" width="18" height="76" fill="${c2}" stroke="${INK}" stroke-width="2"/><path d="M0 -76q-20-26-32-12q-8 10 10 14zM0 -76q20-26 32-12q8 10-10 14z" fill="${c2}" stroke="${INK}" stroke-width="2.2"/></g>`;
}

function cake(pop,lit,t,x,y){
  const p=pop===undefined?1:pop;
  const px=x===undefined?640:x,py=y===undefined?700:y;
  if(p<=0)return'';
  let o=`<g transform="translate(${px} ${py}) scale(${p.toFixed(3)})">`;
  o+=`<ellipse rx="118" ry="16" fill="#cfd6e4" stroke="${INK}" stroke-width="2.4"/>`;
  o+=`<rect x="-86" y="-58" width="172" height="56" rx="10" fill="#f4a7b9" stroke="${INK}" stroke-width="2.6"/>`;
  o+=`<rect x="-86" y="-58" width="172" height="16" rx="8" fill="#fff6ec" stroke="${INK}" stroke-width="2"/>`;
  o+=`<rect x="-62" y="-106" width="124" height="50" rx="10" fill="#ffe27a" stroke="${INK}" stroke-width="2.6"/>`;
  o+=`<rect x="-62" y="-106" width="124" height="14" rx="7" fill="#fff6ec" stroke="${INK}" stroke-width="2"/>`;
  for(let i=-1;i<2;i++){
    const cx=i*26,cc=i===0?'#f94144':'#43aa8b';
    o+=`<rect x="${cx-4}" y="-132" width="8" height="26" rx="3" fill="${cc}" stroke="${INK}" stroke-width="1.8"/>`;
    if(lit){
      const fl=1+.18*Math.sin(t*13+i*2.1);
      o+=`<g transform="translate(${cx} -135) scale(${fl.toFixed(2)})"><path d="M0 2q-7-8 0-18q7 10 0 18z" fill="#ffb703" stroke="#f3722c" stroke-width="1.6"/><circle cy="-6" r="2.4" fill="#fff6ec"/></g>`;
    }else{
      o+=`<path d="M${cx} -138q4-7 0-13q-4-6 0-11" fill="none" stroke="#9aa3b2" stroke-width="2" opacity=".55" stroke-linecap="round"/>`;
    }
  }
  return o+'</g>';
}

function bubble(x,y,text){
  const w=Math.round(9.4*text.length+34),h=42,t=esc(text);
  return `<g><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" rx="16" fill="#FBF3E4" stroke="${INK}" stroke-width="2.6"/><path d="M${x-11} ${y-2}L${x} ${y+22}L${x+11} ${y-2}" fill="#FBF3E4" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x-11} ${y+1}h22" stroke="#FBF3E4" stroke-width="5"/><text x="${x}" y="${y-13}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="19" font-weight="600" fill="#22335C">${t}</text></g>`;
}

Object.assign(Assets.props,{bunting,balloon,gift,cake,bubble});return Assets.props;
})();
