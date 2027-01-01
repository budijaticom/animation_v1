/* nature.js — nature elements (reusable props): palm tree, grass tuft, bush, flower, rock.
   All: (x,y=ground point, scale, flip, t). Flat 2-tone fills, organic curved paths, gentle sin motion. */
window.Assets=window.Assets||{};
Assets.props=Assets.props||{};
Object.assign(Assets.props,(function(){
'use strict';

/* rounded polygon path (soft corners, no solid angles) */
function roundedPath(pts,r){
  const n=pts.length,sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=v=>Math.hypot(v[0],v[1]);
  const norm=v=>{const l=len(v)||1;return[v[0]/l,v[1]/l];};
  let d='';
  for(let i=0;i<n;i++){
    const p=pts[i],pv=pts[(i+n-1)%n],nx=pts[(i+1)%n];
    const v1=norm(sub(pv,p)),v2=norm(sub(nx,p));
    const r1=Math.min(r,len(sub(pv,p))*.45),r2=Math.min(r,len(sub(nx,p))*.45);
    const a=[p[0]+v1[0]*r1,p[1]+v1[1]*r1],b=[p[0]+v2[0]*r2,p[1]+v2[1]*r2];
    d+=(i===0?'M':'L')+`${a[0].toFixed(1)} ${a[1].toFixed(1)}`
      +`Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return d+'Z';
}

/* tapered curved blade with rounded tip */
function blade(bx,bend,top,w,sw,color){
  const tipX=bx+bend+sw,ty=top;
  return `<path fill="${color}" d="M${(bx-w*.5).toFixed(1)} 0`
    +`Q${(bx+bend*.25-w*.2).toFixed(1)} ${(ty*.55).toFixed(1)} ${(tipX-.75).toFixed(1)} ${(ty+1).toFixed(1)}`
    +`Q${tipX.toFixed(1)} ${(ty-1.3).toFixed(1)} ${(tipX+.75).toFixed(1)} ${(ty+1).toFixed(1)}`
    +`Q${(bx+bend*.45+w*.35).toFixed(1)} ${(ty*.45).toFixed(1)} ${(bx+w*.5).toFixed(1)} 0Z"/>`;
}

/* palm tree: curved trunk + swaying fronds + coconuts; x,y = base */
function palmTree(x,y,s,flip,t){
  const f=t||0,sway=Math.sin(f*1.6)*2.4;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">`;
  o+=`<path fill="#C9925E" d="M-13 0C-14 -48 -9 -104 -5 -148L5 -148C9 -104 14 -48 12 0Z"/>`;
  o+=`<path fill="#B07A48" d="M2 0C5 -44 8 -100 5 -148L-5 -148C-9 -104 -14 -48 -13 0Z"/>`;
  for(let i=0;i<6;i++){
    const ry=-14-i*23;
    o+=`<path fill="none" stroke="#A66F3F" stroke-width="2.5" stroke-linecap="round" d="M-11 ${ry+5}Q0 ${ry+9} 11 ${ry+5}"/>`;
  }
  o+=`<g transform="translate(0 -148) rotate(${sway.toFixed(2)})">`;
  const fr=[-165,-125,-85,-45,-10,25,65,105,145,185];
  fr.forEach((ang,i)=>{
    const col=i%2?'#5DA968':'#7CC47F';
    o+=`<g transform="rotate(${ang})"><path fill="${col}" stroke="${col}" stroke-width="3" stroke-linejoin="round" d="M0 0C22 -17 56 -20 78 -4C56 9 22 9 0 0Z"/>`
      +`<path fill="none" stroke="#4E9A5A" stroke-width="1.5" stroke-linecap="round" d="M8 -1Q42 -3 70 -3" opacity=".55"/></g>`;
  });
  o+=`<circle cx="-8" cy="6" r="7" fill="#8E5A3A"/><circle cx="4" cy="8" r="7" fill="#7A4A30"/><circle cx="9" cy="-2" r="6.5" fill="#8E5A3A"/>`;
  o+=`</g></g>`;
  return o;
}

/* grass tuft: 6 organic curved blades, soft rounded tips; x,y = base */
function grass(x,y,s,flip,t){
  const f=t||0;
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">`;
  const blades=[
    [-8,-6,-21,4.0,0,'#5DA968'],
    [-4,-2,-29,4.4,.7,'#7CC47F'],
    [0,4,-36,4.8,.3,'#6DB541'],
    [4,1,-30,4.4,1.1,'#7CC47F'],
    [8,7,-22,3.8,1.5,'#5DA968'],
    [-1,-9,-26,3.6,1.9,'#8CCB66']
  ];
  blades.forEach(([bx,bend,top,w,ph,col],i)=>{
    const sw=Math.sin(f*2+i*.8)*2.4;
    o+=blade(bx,bend,top,w,sw,col);
  });
  return o+`</g>`;
}

/* bush: organic scalloped silhouette, soft shading, leaves + buds; x,y = base */
function bush(x,y,s,flip,t){
  const f=t||0,bob=Math.sin(f*1.8)*.8,br=1+Math.sin(f*1.8)*.012;
  let o=`<g transform="translate(${x} ${(y+bob).toFixed(1)}) scale(${(flip?-s:s)*br} ${s*br})">`;
  o+=`<path fill="#7CC47F" d="M-46 0C-50 -10 -47 -22 -37 -27C-40 -39 -27 -46 -16 -41C-11 -54 6 -55 13 -43C25 -50 38 -43 39 -31C49 -27 52 -13 46 -4C47 -2 45 0 42 0Z"/>`;
  o+=`<path fill="#5DA968" d="M-46 0C-45 -7 -38 -12 -28 -14C-19 -19 -7 -15 3 -17C14 -22 26 -17 34 -19C41 -17 45 -11 46 -4C47 -2 45 0 42 0Z"/>`;
  o+=`<path fill="#8FD48F" d="M-24 -33C-21 -40 -12 -43 -7 -40C-11 -34 -18 -31 -24 -33Z"/>`;
  o+=`<path fill="#8FD48F" d="M2 -45C7 -51 16 -51 20 -46C14 -42 7 -41 2 -45Z"/>`;
  o+=`<path fill="#6DB541" d="M18 -32C24 -37 32 -35 34 -29C28 -26 21 -27 18 -32Z"/>`;
  const sprig=Math.sin(f*2.1)*1.6;
  o+=`<path fill="#6DB541" d="M${(-6+sprig).toFixed(1)} -51C${(-9+sprig).toFixed(1)} -57 ${(-5+sprig).toFixed(1)} -61 ${(-1+sprig).toFixed(1)} -60C${(-1+sprig).toFixed(1)} -56 ${(-3+sprig).toFixed(1)} -53 ${(-6+sprig).toFixed(1)} -51Z"/>`;
  o+=`<circle cx="-12" cy="-27" r="2.3" fill="#F2A2B8"/><circle cx="10" cy="-23" r="2.2" fill="#FBF3E4"/><circle cx="22" cy="-26" r="2" fill="#F2A2B8"/>`;
  return o+`</g>`;
}

/* flower: curved stem, leaf paths, 5 petal paths, center; optional color, default rose; x,y = base */
function flower(x,y,s,flip,t,color){
  const f=t||0,sway=Math.sin(f*2.2)*4.5,petal=color||'#F2A2B8';
  let o=`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">`;
  let o2=`<g transform="rotate(${sway.toFixed(2)})">`;
  o2+=`<path fill="none" stroke="#5DA968" stroke-width="2.6" stroke-linecap="round" d="M0 0C2 -8 -1 -15 0 -22"/>`;
  o2+=`<path fill="#6DB541" stroke="#6DB541" stroke-width="1.4" stroke-linejoin="round" d="M0 -8C-4 -10 -8 -14 -7 -19C-2 -18 1 -13 0 -8Z"/>`;
  o2+=`<path fill="#7CC47F" stroke="#7CC47F" stroke-width="1.4" stroke-linejoin="round" d="M0 -13C4 -15 8 -19 8 -24C3 -23 0 -18 0 -13Z"/>`;
  for(let k=0;k<5;k++){
    o2+=`<g transform="translate(0 -27) rotate(${k*72})">`
      +`<path fill="${petal}" stroke="${petal}" stroke-width="1.4" stroke-linejoin="round" d="M0 -1.6C-3.4 -4 -4.2 -9 0 -11.4C4.2 -9 3.4 -4 0 -1.6Z"/>`
      +`<path fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".4" d="M0 -4L0 -8"/>`
      +`</g>`;
  }
  o2+=`<circle cy="-27" r="3.2" fill="#F5B840"/><circle cx="-.8" cy="-27.8" r="1" fill="#FFE7A3"/>`;
  return o+o2+`</g></g>`;
}

/* rock: irregular rounded boulder with facets, moss and cracks; x,y = base */
const ROCK=roundedPath([[-34,0],[-38,-15],[-27,-29],[-9,-35],[12,-32],[29,-22],[35,-7],[31,0]],6);
const ROCK_SHADE=roundedPath([[8,-30],[29,-22],[35,-7],[31,0],[6,0],[10,-14]],5);
const ROCK_LIGHT=roundedPath([[-30,-18],[-22,-28],[-8,-33],[-4,-26],[-16,-18]],4);
const ROCK_MOSS=roundedPath([[10,-33],[22,-29],[26,-22],[14,-24],[8,-28]],4);
function rock(x,y,s,flip,t){
  const f=t||0,br=1+Math.sin(f*1.4)*.008;
  let o=`<g transform="translate(${x} ${y}) scale(${(flip?-s:s)*br} ${s*br})">`;
  o+=`<path fill="#AEB7C4" d="${ROCK}"/>`;
  o+=`<path fill="#8E99AB" d="${ROCK_SHADE}"/>`;
  o+=`<path fill="#C7CFDA" d="${ROCK_LIGHT}"/>`;
  o+=`<path fill="#7CC47F" d="${ROCK_MOSS}"/>`;
  o+=`<path fill="none" stroke="#7E8A9C" stroke-width="1.5" stroke-linecap="round" d="M-12 -24Q-4 -18 2 -16"/>`;
  o+=`<path fill="none" stroke="#7E8A9C" stroke-width="1.3" stroke-linecap="round" d="M-24 -13Q-18 -11 -13 -6"/>`;
  return o+`</g>`;
}

return{palmTree,grass,bush,flower,rock};
})());
