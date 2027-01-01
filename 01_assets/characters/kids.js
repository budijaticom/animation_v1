/* kids.js — generic kid character (7y, big-head friendly proportions).
   Rig: reference_kid (rigs/reference_kid.js) — procedural flat-design kid, shared hand rig,
   IK legs/arms, head/hair springs, 7 moods, blink, talk, look, jump, skeleton.
   Persona lives here (source of truth); the preview renders it automatically. */
window.Assets=window.Assets||{};
Assets.characters=Assets.characters||{};
Assets.characters.kids={
  rig:'reference_kid',name:'Kid',age:7,ageGroup:'kids',gender:'male',
  ethnicity:'southeast-asian',style:['playful','curious'],
  heightCm:120,weightKg:22,
  palette:{skin:'#FE8572',hair:'#22335C',shirt:'#F5B840',pants:'#22335C',shoe:'#8FB7D4'},
  features:{gender:'male',hair:'short'},
  key:'kids',
  persona:{
    role:'curious little kid',
    summary:'A bright, bouncy seven-year-old who loves asking questions and turning every walk into an adventure.',
    traits:['playful','curious','cheerful','friendly'],
    likes:['puddles','cartoons','ice cream','making friends'],
    dislikes:['waiting in line','loud noises'],
    voice:'bright, quick, giggly',
    catchphrase:'Wait for me — I want to see!',
    dos:['bouncy walk cycles','big open-hand waves','curious head tilts','jumpy celebrations'],
    donts:['stiff poses','aggressive gestures','adult proportions']
  },
  make(opts){
    opts=opts||{};
    const palette=Object.assign({},this.palette,opts.palette||{});
    const features=Object.assign({},this.features,opts.features||{});
    return Assets.rigs[this.rig].make(palette,features,opts);
  }
};
