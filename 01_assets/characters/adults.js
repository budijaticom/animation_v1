/* adults.js — generic adult character (default male, 24y, slim & friendly).
   Name/key are generic; gender (man/woman) will come from options once implemented.
   Artwork: 05_references/characters/14475313_2021flat_27.svg (curly navy hair, coral skin,
   mustard long-sleeve sweater, navy pants, slate-blue sneakers).
   Rig: reference_adult (rigs/reference_adult.js) — jointed springs, IK legs, shoulder/elbow/wrist arms,
   reference emotion heads, blink, talk mouth.
   Persona lives here (source of truth); the preview renders it automatically. */
window.Assets=window.Assets||{};
Assets.characters=Assets.characters||{};
Assets.characters.adults={
  rig:'reference_adult',name:'Adult',age:24,ageGroup:'adults',gender:'male',
  ethnicity:'southeast-asian',style:['friendly','calm'],
  heightCm:175,weightKg:65,
  palette:{skin:'#FE8572',hair:'#1E2D46',shirt:'#F5B02F',pants:'#1E2D46',shoe:'#7C91A8'},
  features:{hair:'curly',outfit:'sweater',shoes:'sneaker',height:1.32},
  views:{front:'reference_adult',side:'reference_adult_side'},
  key:'adults',
  persona:{
    role:'friendly neighbor',
    summary:'A calm young adult who explains things patiently and is always happy to lend a hand.',
    traits:['friendly','calm','patient','curious'],
    likes:['morning walks','terrible jokes','sharing snacks'],
    dislikes:['rushing','loud arguments'],
    voice:'warm, slow, upbeat',
    catchphrase:'Take your time — we’ll get there.',
    dos:['encouraging gestures','open-hand waves','gentle nods'],
    donts:['aggressive poses','angry shouting']
  },
  make(opts){
    opts=opts||{};
    const rig=(this.views&&opts.view&&this.views[opts.view])||this.rig;
    const palette=Object.assign({},this.palette,opts.palette||{});
    const features=Object.assign({},this.features,opts.features||{});
    return Assets.rigs[rig].make(palette,features,opts);
  }
};
