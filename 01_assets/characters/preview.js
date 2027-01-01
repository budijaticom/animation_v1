/* preview.js — shared renderer for character focused preview pages.
   Usage: after loading engine + rig + character file, call
   CharacterPreview.init({defs:[Assets.characters.adults]}).
   A def is any object with { name, rig, make() } (character definition or a rig wrapper). */
window.CharacterPreview=(function(){
'use strict';
const root=document.getElementById('root');
const STYLE=`<style>
.cp-stageWrap{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start;margin:8px 0 18px}
.cp-stageBox{background:#fff;border:1px solid #dfe3ec;border-radius:14px;overflow:hidden;flex:0 0 300px;max-width:100%}
.cp-stageBox svg{display:block;width:100%;height:auto;background:linear-gradient(160deg,#eef0ff,#fff3ea)}
.cp-stageSide{flex:1;min-width:280px}
.cp-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}
.cp-stageSide button{font:inherit;font-size:13px;color:inherit;background:#fff;border:1px solid #c5ccd8;border-radius:8px;padding:6px 11px;cursor:pointer}
.cp-stageSide button:hover{background:#dfe6f2}
.cp-stageSide button.on{background:#2b5fd9;border-color:#2b5fd9;color:#fff}
.cp-stageSide label{font-size:13px;color:#5a6572}
.cp-stageSide select{font:inherit;font-size:13px;padding:4px 6px;border-radius:6px;border:1px solid #c5ccd8;background:#fff}
.cp-h{font-size:13px;text-transform:uppercase;letter-spacing:.5px;color:#5a6572;margin:0 0 8px;font-weight:700}
.cp-state{font-size:12.5px;color:#5a6572;margin:2px 0 0}
.cp-persona{margin-top:14px;padding-top:12px;border-top:1px solid #e2e7f0}
.cp-persona p{margin:0 0 8px;font-size:13px;line-height:1.45;color:#2a3341}
.cp-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.cp-chips span{font-size:12px;font-weight:600;color:#22335C;background:#e8eefc;border-radius:999px;padding:3px 9px}
.cp-pmeta{display:grid;grid-template-columns:72px 1fr;gap:3px 10px;font-size:12.5px;line-height:1.4}
.cp-pmeta dt{color:#5a6572;font-weight:600}
.cp-pmeta dd{margin:0;color:#2a3341}
.cp-quote{margin:8px 0 0;padding:8px 11px;border-left:3px solid #2b5fd9;background:#f4f7fd;border-radius:0 8px 8px 0;font-size:12.5px;font-style:italic;color:#2a3341}
.cp-swatchRow{gap:8px;margin-bottom:7px}
.cp-lab{min-width:44px;color:#5a6572;font-size:12.5px}
.cp-stageSide button.cp-swatch{width:24px;height:24px;min-width:24px;padding:0;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #c5ccd8}
.cp-stageSide button.cp-swatch.on{box-shadow:0 0 0 2px #2b5fd9;border-color:#fff}
.cp-stageSide button.cp-preset.on{background:#2b5fd9;border-color:#2b5fd9;color:#fff}
</style>`;
if(!document.getElementById('cp-style')){const st=document.createElement('style');st.id='cp-style';st.textContent=STYLE.replace(/<\/?style>/g,'');document.head.append(st);}
const STAGE_MOODS=[['netral','neutral'],['senang','happy'],['kaget','surprised'],['sedih','sad'],['marah','angry'],['tertawa','laugh'],['bingung','confused']];
const STAGE_HANDS=[['down','down'],['relax','relax'],['up','up'],['wave','wave'],['hips','hips'],['thumb','thumb'],['peace','peace'],['ok','ok'],['point','point']];
const STAGE_LOOPS=[['','idle'],['jalan','walk'],['run','run'],['joget','dance']];
const STAGE_DEMOS=[
  {mood:'senang',pose:{l:'down',r:'down'},loop:null},
  {mood:'senang',pose:{l:'wave',r:'down'},loop:null},
  {mood:'senang',pose:{l:'up',r:'up'},loop:null},
  {mood:'senang',pose:{l:'relax',r:'relax'},loop:'jalan'},
  {mood:'tertawa',pose:{l:'hips',r:'hips'},loop:'joget'},
  {mood:'senang',pose:{l:'thumb',r:'down'},loop:null},
  {mood:'netral',pose:{l:'peace',r:'down'},loop:null},
  {mood:'kaget',pose:{l:'up',r:'up'},loop:null},
  {mood:'senang',pose:{l:'point',r:'down'},loop:null},
];

function freeze(a,seconds){
  const n=Math.max(1,Math.round((seconds||0)*240));
  for(let i=0;i<n;i++)a.step(1/240);
  return a.f;
}
function cellActor(def,cell){
  const a=def.make();
  const S=cell.S||{};
  for(const k of ['mood','loop'])if(S[k]!==undefined)a.S[k]=S[k];
  if(S.pose)a.S.pose={...S.pose};
  ['talkUntil','jumpAt','nodAt','shakeAt'].forEach(k=>{if(S[k]!==undefined)a.S[k]=S[k];});
  return a;
}

const EXPRESSIONS=[
  {label:'neutral',S:{mood:'netral'}},
  {label:'happy',S:{mood:'senang'}},
  {label:'surprised',S:{mood:'kaget'}},
  {label:'sad',S:{mood:'sedih'}},
  {label:'angry',S:{mood:'marah'}},
  {label:'talking',S:{mood:'senang',talkUntil:10},t:.135},
  {label:'laugh',S:{mood:'tertawa'},t:.15},
  {label:'confused',S:{mood:'bingung'}},
];
const HANDS=[
  {label:'relax (down)',S:{}},
  {label:'hands up',S:{pose:{l:'up',r:'up'}}},
  {label:'wave right',S:{pose:{l:'down',r:'wave'}}},
  {label:'wave left',S:{pose:{l:'wave',r:'down'}}},
  {label:'hips',S:{pose:{l:'hips',r:'hips'}}},
  {label:'thumbs up',S:{pose:{l:'down',r:'thumb'}}},
  {label:'peace',S:{pose:{l:'down',r:'peace'}}},
  {label:'point',S:{pose:{l:'down',r:'point'}}},
];
const BODY=[
  {label:'idle',S:{}},
  {label:'walk',S:{loop:'jalan'},t:.209},
  {label:'jump (air)',S:{jumpAt:0},t:.45},
  {label:'nod',S:{nodAt:-.121}},
  {label:'shake head',S:{shakeAt:-.105}},
  {label:'dance',S:{loop:'joget',pose:{l:'down',r:'down'}},t:.45},
];
const ROWS=[
  {title:'Expressions',cells:EXPRESSIONS},
  {title:'Hands',cells:HANDS},
  {title:'Body / Actions',cells:BODY},
];

function drawSheet(def){
  const CW=200,CH=400,maxCells=Math.max(...ROWS.map(r=>r.cells.length));
  const W=CW*maxCells+44,H=56+ROWS.length*(CH+42)+8;
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
  s+=`<rect width="${W}" height="${H}" rx="18" fill="#ffffff"/>`;
  const titleStr=`${def.name}${def.age?` (${def.age}y)`:''}`;
  const mc=document.createElement('canvas').getContext('2d');
  mc.font='700 17px system-ui,-apple-system,sans-serif';
  const titleW=mc.measureText(titleStr).width;
  s+=`<text x="24" y="34" font-family="system-ui,-apple-system,sans-serif" font-size="17" font-weight="700" fill="#1d1e24">${titleStr}</text>`;
  const meta=[def.persona&&def.persona.role,def.gender,def.heightCm?def.heightCm+'cm':null,def.weightKg?def.weightKg+'kg':null,def.ethnicity,(def.style||[]).join(', ')].filter(Boolean).join(' \u00b7 ');
  s+=`<text x="${(24+titleW+16).toFixed(1)}" y="34" font-family="system-ui,-apple-system,sans-serif" font-size="13" fill="#5a6572">${def.rig} \u00b7 ${meta}</text>`;
  ROWS.forEach((row,ri)=>{
    const y0=56+ri*(CH+42);
    s+=`<text x="24" y="${y0+16}" font-family="system-ui,-apple-system,sans-serif" font-size="12" font-weight="600" letter-spacing="1" fill="#5a6572">${row.title.toUpperCase()}</text>`;
    row.cells.forEach((cell,ci)=>{
      const x0=20+ci*CW,by=y0+26,bw=CW-12;
      s+=`<rect x="${x0}" y="${by}" width="${bw}" height="${CH}" rx="14" fill="#F4F6FB"/>`;
      const a=cellActor(def,cell),f=freeze(a,cell.t);
      const cx=x0+bw/2,anchor=by+CH-42;
      s+=`<g transform="translate(${cx} ${anchor}) scale(.52) translate(-210 -670)">${a.draw(f)}</g>`;
      s+=`<text x="${cx}" y="${by+CH-10}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="12.5" font-weight="600" fill="#22335C">${cell.label}</text>`;
    });
  });
  s+='</svg>';
  Engine.stage(canvas).draw(s);
  root.append(canvas);
  return canvas;
}

const animators=[];

function buildPersona(def){
  const p=def.persona;
  if(!p||typeof p!=='object')return null;
  const el=document.createElement('div');el.className='cp-persona';
  const h=document.createElement('div');h.className='cp-h';h.textContent='Persona';el.append(h);
  if(p.summary){const s=document.createElement('p');s.textContent=p.summary;el.append(s);}
  const chips=(p.traits&&p.traits.length)?p.traits:(def.style||[]);
  if(chips&&chips.length){
    const row=document.createElement('div');row.className='cp-chips';
    for(const t of chips){const c=document.createElement('span');c.textContent=t;row.append(c);}
    el.append(row);
  }
  const rows=[
    ['Role',p.role],
    ['Voice',p.voice],
    ['Likes',Array.isArray(p.likes)?p.likes.join(', '):p.likes],
    ['Dislikes',Array.isArray(p.dislikes)?p.dislikes.join(', '):p.dislikes],
    ['Do',Array.isArray(p.dos)?p.dos.join(', '):p.dos],
    ["Don't",Array.isArray(p.donts)?p.donts.join(', '):p.donts],
  ].filter(([,v])=>v);
  if(rows.length){
    const dl=document.createElement('dl');dl.className='cp-pmeta';
    for(const [k,v] of rows){
      const dt=document.createElement('dt');dt.textContent=k;
      const dd=document.createElement('dd');dd.textContent=v;
      dl.append(dt,dd);
    }
    el.append(dl);
  }
  if(p.catchphrase){const q=document.createElement('p');q.className='cp-quote';q.textContent='“'+p.catchphrase+'”';el.append(q);}
  return el;
}

function resolveOptions(def){
  const map=(window.Assets&&Assets.characterOptions)||{};
  if(def.key&&map[def.key])return map[def.key];
  for(const k in map)if(map[k]&&map[k].character===def.name)return map[k];
  return null;
}

function buildCustomPanel(opt,def,overrides,onChange){
  if(!opt||(!opt.palette&&!opt.presets))return null;
  const box=document.createElement('div');box.className='cp-persona cp-custom';
  const h=document.createElement('div');h.className='cp-h';h.textContent='Custom';box.append(h);
  const presetBtns=[],swatchBtns=[];
  function matchesPreset(preset){
    const base=def.palette||{},eff=Object.assign({},base,overrides.palette),target=Object.assign({},base,preset.palette||{});
    const keys=new Set([...Object.keys(eff),...Object.keys(target)]);
    for(const k of keys)if(String(eff[k]||'').toUpperCase()!==String(target[k]||'').toUpperCase())return false;
    return true;
  }
  function refresh(){
    for(const {key,btn} of swatchBtns){
      const cur=overrides.palette[key]||(def.palette&&def.palette[key])||'';
      btn.classList.toggle('on',btn.dataset.color.toUpperCase()===String(cur).toUpperCase());
    }
    for(const {preset,btn} of presetBtns)btn.classList.toggle('on',matchesPreset(preset));
  }
  if(opt.presets&&opt.presets.length){
    const row=document.createElement('div');row.className='cp-row';
    for(const preset of opt.presets){
      const b=document.createElement('button');b.type='button';b.className='cp-preset';b.textContent=preset.name;
      b.onclick=()=>{overrides.palette=Object.assign({},preset.palette||{});refresh();onChange();};
      row.append(b);presetBtns.push({preset,btn:b});
    }
    box.append(row);
  }
  for(const entry of opt.palette||[]){
    const row=document.createElement('div');row.className='cp-row cp-swatchRow';
    const lab=document.createElement('span');lab.className='cp-lab';lab.textContent=entry.label;row.append(lab);
    for(const color of entry.swatches||[]){
      const b=document.createElement('button');b.type='button';b.className='cp-swatch';
      b.style.background=color;b.title=entry.label+' '+color;b.dataset.color=color;
      b.onclick=()=>{overrides.palette[entry.key]=color;refresh();onChange();};
      row.append(b);swatchBtns.push({key:entry.key,btn:b});
    }
    box.append(row);
  }
  refresh();
  return {el:box,refresh};
}

function buildStage(def){
  const wrap=document.createElement('div');wrap.className='cp-stageWrap';
  const box=document.createElement('div');box.className='cp-stageBox';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 420 700');
  box.append(svg);
  const side=document.createElement('div');side.className='cp-stageSide';
  const head=document.createElement('div');head.className='cp-h';head.textContent='Live rig';
  side.append(head);

  const OPT=resolveOptions(def);

  const views=(def.views&&Object.keys(def.views).length>1)?def.views:null;
  let view=views?Object.keys(views)[0]:null;
  let overrides={palette:{},features:{}};
  function makeFreshActor(){
    return def.make({view:view||undefined,palette:Object.assign({},overrides.palette),features:Object.assign({},overrides.features)});
  }
  let a=makeFreshActor();
  a.S.mood=a.S.mood||'senang';
  a.S.pose=a.S.pose||{l:'down',r:'down'};
  a.S.loop=a.S.loop||null;
  a.step(0);
  let auto=false, autoSince=0, demoIdx=0, customRefresh=()=>{};

  function rebuildActor(){
    const old=a;
    const keep=old?{mood:old.S.mood,pose:{l:old.S.pose.l,r:old.S.pose.r},loop:old.S.loop,bones:!!old.S.bones,look:(old.S.look||[0,0]).slice()}:null;
    try{
      a=makeFreshActor();
      if(keep)Object.assign(a.S,keep);
      a.step(0);
    }catch(e){
      a=old;
      const st=document.querySelector('.cp-state');if(st)st.textContent='Actor error: '+e.message;
    }
  }

  /* mood buttons */
  const moodRow=document.createElement('div');moodRow.className='cp-row';
  const moodBtns={};
  for(const [k,label] of STAGE_MOODS){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.onclick=()=>{a.S.mood=k;autoSince=0;sync();};
    moodRow.append(b);moodBtns[k]=b;
  }
  side.append(moodRow);

  /* hand pose selects + loop + view */
  const poseRow=document.createElement('div');poseRow.className='cp-row';
  function mkPoseSel(label,key){
    const lab=document.createElement('label');lab.textContent=label+' ';
    const sel=document.createElement('select');
    for(const [v,l] of STAGE_HANDS){const o=document.createElement('option');o.value=v;o.textContent=l;sel.append(o);}
    sel.onchange=()=>{a.S.pose[key]=sel.value;autoSince=0;sync();};
    lab.append(sel);poseRow.append(lab);
    return sel;
  }
  const selL=mkPoseSel('Left hand','l'), selR=mkPoseSel('Right hand','r');
  const loopLab=document.createElement('label');loopLab.textContent='Loop ';
  const loopSel=document.createElement('select');
  for(const [v,l] of STAGE_LOOPS){const o=document.createElement('option');o.value=v;o.textContent=l;loopSel.append(o);}
  loopSel.onchange=()=>{a.S.loop=loopSel.value||null;actEnd=-1;autoSince=0;sync();};
  loopLab.append(loopSel);poseRow.append(loopLab);
  let viewSel=null;
  if(views){
    const vLab=document.createElement('label');vLab.textContent='View ';
    viewSel=document.createElement('select');
    for(const k of Object.keys(views)){const o=document.createElement('option');o.value=k;o.textContent=k;viewSel.append(o);}
    viewSel.onchange=()=>{view=viewSel.value;rebuildActor();sync();};
    vLab.append(viewSel);poseRow.append(vLab);
  }
  /* gender + hairstyle options (front-view adult rigs: man_hair / woman_hair) */
  const hasHair=def.rig==='reference_adult'&&window.Assets&&Assets.rigs&&(Assets.rigs.man_hair||Assets.rigs.woman_hair);
  let genderSel=null,hairSel=null;
  function hairList(){
    const g=(overrides.features.gender||def.gender||'male');
    const lib=g==='female'?Assets.rigs.woman_hair:Assets.rigs.man_hair;
    return (lib&&lib.NAMES)||[];
  }
  if(hasHair){
    const gLab=document.createElement('label');gLab.textContent='Gender ';
    genderSel=document.createElement('select');
    for(const [v,l] of [['male','man'],['female','woman']]){const o=document.createElement('option');o.value=v;o.textContent=l;genderSel.append(o);}
    genderSel.onchange=()=>{
      const g=genderSel.value;overrides.features.gender=g;
      overrides.features.hair=g==='female'?'straight':'curly';
      fillHair();rebuildActor();sync();
    };
    gLab.append(genderSel);poseRow.append(gLab);
    const hLab=document.createElement('label');hLab.textContent='Hair ';
    hairSel=document.createElement('select');
    hairSel.onchange=()=>{overrides.features.hair=hairSel.value;rebuildActor();sync();};
    hLab.append(hairSel);poseRow.append(hLab);
  }
  function fillHair(){
    if(!hairSel)return;
    const list=hairList();hairSel.innerHTML='';
    for(const k of list){const o=document.createElement('option');o.value=k;o.textContent=k;hairSel.append(o);}
  }
  fillHair();
  side.append(poseRow);

  /* generic feature selects from the character options schema (e.g. kids gender + hair) */
  const featureSels=[];
  function fOpts(f){
    if(f.optionsBy&&f.follows){
      const pv=overrides.features[f.follows]||(def.features&&def.features[f.follows])||'';
      return (f.optionsBy[pv]||[]).map(v=>typeof v==='string'?{value:v,label:v}:v);
    }
    return (f.options||[]).map(v=>typeof v==='string'?{value:v,label:v}:v);
  }
  function fVal(f){
    let v=overrides.features[f.key];
    if(v===undefined&&def.features&&def.features[f.key]!==undefined)v=def.features[f.key];
    if(v===undefined&&f.defaults&&f.follows){
      const pv=overrides.features[f.follows]||(def.features&&def.features[f.follows])||'';
      v=f.defaults[pv];
    }
    if(v===undefined)v=f.default;
    if(v===undefined){const o=fOpts(f);v=o.length?o[0].value:'';}
    return v;
  }
  function fillFeatureSel(f,sel){
    const cur=fVal(f),opts=fOpts(f);
    sel.innerHTML='';
    for(const o of opts){const el=document.createElement('option');el.value=o.value;el.textContent=o.label;sel.append(el);}
    if(opts.some(o=>o.value===cur))sel.value=cur;
  }
  if(OPT&&Array.isArray(OPT.features)){
    for(const f of OPT.features){
      const lab=document.createElement('label');lab.textContent=(f.label||f.key)+' ';
      const sel=document.createElement('select');
      fillFeatureSel(f,sel);
      sel.onchange=()=>{
        overrides.features[f.key]=sel.value;
        for(const g of OPT.features){
          if(g.follows===f.key){
            const gv=(g.defaults&&g.defaults[sel.value])||g.default;
            if(gv!==undefined)overrides.features[g.key]=gv;
            const pair=featureSels.find(x=>x.f===g);
            if(pair)fillFeatureSel(g,pair.sel);
          }
        }
        rebuildActor();sync();
      };
      lab.append(sel);poseRow.append(lab);
      featureSels.push({f,sel});
    }
  }

  /* action triggers (Jump/Nod/Shake one-shot, Talk = sustained toggle) */
  const actRow=document.createElement('div');actRow.className='cp-row';
  function trigger(label,fn){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.onclick=()=>{fn();autoSince=0;};
    actRow.append(b);return b;
  }
  trigger('Jump',()=>{a.S.jumpAt=a.t;});
  /* Walk/Run = one-shot gait bursts (play a cycle, then return to the previous loop) */
  let actEnd=-1, actRestore=null;
  function startAct(loop,dur){
    if(actEnd<0)actRestore=a.S.loop;
    a.S.loop=loop;actEnd=a.t+dur;autoSince=0;
  }
  function tickAct(){
    if(actEnd>=0&&a.t>=actEnd){a.S.loop=actRestore||null;actEnd=-1;sync();}
  }
  trigger('Walk',()=>startAct('jalan',2.4));
  trigger('Run',()=>startAct('run',1.7));
  trigger('Nod',()=>{a.S.nodAt=a.t;});
  trigger('Shake head',()=>{a.S.shakeAt=a.t;});
  let talkOn=false;
  const talkBtn=trigger('Talk',()=>{talkOn=!talkOn;sync();});
  function applyTalk(){if(talkOn)a.S.talkUntil=a.t+0.35;}
  side.append(actRow);

  /* options */
  const optRow=document.createElement('div');optRow.className='cp-row';
  const bonesLab=document.createElement('label');bonesLab.innerHTML='<input type="checkbox"> Skeleton';
  const bonesEl=bonesLab.querySelector('input');
  bonesEl.onchange=()=>{a.S.bones=bonesEl.checked;};
  const autoLab=document.createElement('label');autoLab.innerHTML='<input type="checkbox"> Auto play';
  const autoEl=autoLab.querySelector('input');
  autoEl.onchange=()=>{auto=autoEl.checked;autoSince=0;};
  const speedLab=document.createElement('label');speedLab.textContent='Speed ';
  const speedEl=document.createElement('input');speedEl.type='range';speedEl.min='0.2';speedEl.max='1.8';speedEl.step='0.1';speedEl.value='1';
  speedLab.append(speedEl);
  const resetBtn=document.createElement('button');resetBtn.type='button';resetBtn.textContent='Reset';
  resetBtn.onclick=()=>{
    a.S.mood='senang';a.S.pose={l:'down',r:'down'};a.S.loop=null;
    a.S.talkUntil=0;a.S.jumpAt=a.S.nodAt=a.S.shakeAt=-9;
    overrides.features={};fillHair();
    for(const {f,sel} of featureSels)fillFeatureSel(f,sel);
    rebuildActor();
    auto=false;autoEl.checked=false;talkOn=false;actEnd=-1;autoSince=0;sync();
  };
  optRow.append(bonesLab,autoLab,speedLab,resetBtn);
  side.append(optRow);

  const custom=OPT?buildCustomPanel(OPT,def,overrides,()=>{rebuildActor();sync();}):null;
  if(custom)customRefresh=custom.refresh;

  const stateEl=document.createElement('p');stateEl.className='cp-state';
  side.append(stateEl);
  if(custom)side.append(custom.el);
  const personaEl=buildPersona(def);
  if(personaEl)side.append(personaEl);
  wrap.append(box,side);root.append(wrap);

  function sync(){
    for(const k in moodBtns)moodBtns[k].classList.toggle('on',a.S.mood===k);
    selL.value=a.S.pose.l;selR.value=a.S.pose.r;
    loopSel.value=a.S.loop||'';
    if(viewSel)viewSel.value=view;
    if(genderSel)genderSel.value=overrides.features.gender||def.gender||'male';
    if(hairSel)hairSel.value=overrides.features.hair||((overrides.features.gender||def.gender)==='female'?'straight':'curly');
    for(const {f,sel} of featureSels){
      const cur=fVal(f);
      if([...sel.options].some(o=>o.value===cur))sel.value=cur;
    }
    bonesEl.checked=!!a.S.bones;
    autoEl.checked=auto;
    talkBtn.classList.toggle('on',talkOn);
    customRefresh();
  }
  function applyDemo(d){
    a.S.mood=d.mood;a.S.pose={l:d.pose.l,r:d.pose.r};a.S.loop=d.loop;
    a.S.talkUntil=0;a.S.jumpAt=a.S.nodAt=a.S.shakeAt=-9;
    talkOn=false;actEnd=-1;
  }
  sync();

  animators.push({
    step(dt){
      const sp=parseFloat(speedEl.value)||1;
      tickAct();
      autoSince+=dt;
      if(auto&&autoSince>2.4){
        autoSince=0;demoIdx=(demoIdx+1)%STAGE_DEMOS.length;
        applyDemo(STAGE_DEMOS[demoIdx]);sync();
      }
      applyTalk();
      let rest=dt*sp;
      do{const h=Math.min(rest,1/120);a.step(h);rest-=h;}while(rest>1e-6);
    },
    draw(){
      let s='<rect x="0" y="664" width="420" height="36" fill="#DFF0E2"/>';
      s+='<g transform="translate(0 12)">'+a.draw(a.f)+'</g>';
      svg.innerHTML=s;
      stateEl.textContent=`${a.S.mood} · L ${a.S.pose.l} · R ${a.S.pose.r} · ${a.S.loop||'idle'}${view?' · '+view:''}${a.S.bones?' · skeleton':''}`;
    }
  });
}

function init(opt){
  const defs=(opt&&opt.defs)||[];
  try{
    for(const def of defs){
      const h=document.createElement('h2');
      h.textContent=`${def.name} (${def.rig})`;
      root.append(h);
      buildStage(def);
      drawSheet(def);
    }
  }catch(e){
    const d=document.createElement('pre');
    d.style.color='#c22';d.textContent='BUILD ERROR: '+e.stack;
    root.prepend(d);
  }
  (function loop(now){
    try{
      requestAnimationFrame(loop);
      const dt=Math.min(((now||0)-(loop.last||0))/1000||0.016,.1);loop.last=now;
      for(const an of animators){an.step(dt);an.draw();}
    }catch(e){document.title='LOOP ERR: '+e.message;}
  })(0);
}
return{init};
})();
