/* kids_options.js — custom appearance schema + presets for the generic kid character.
   Preview renders feature selects, palette swatches and presets generically;
   overrides are passed to make({palette, features}). */
window.Assets=window.Assets||{};
Assets.characterOptions=Assets.characterOptions||{};
Assets.characterOptions.kids={
  character:'Kid',
  features:[
    {key:'gender',label:'Gender',options:[{value:'male',label:'boy'},{value:'female',label:'girl'}],default:'male'},
    {key:'hair',label:'Hair',follows:'gender',
      optionsBy:{
        male:['short','spiky','buzz','sidepart','curly','messy','crop','quiff'],
        female:['bob','ponytail','twintails','bun','bangs','pixie','braids','sideswept']
      },
      defaults:{male:'short',female:'bob'}},
  ],
  palette:[
    {key:'skin', label:'Skin', swatches:['#FE8572','#F2A48C','#F6B29A','#C9825F']},
    {key:'hair', label:'Hair', swatches:['#1E2D46','#22335C','#8E4A5E','#7C4A32','#3D5379'],note:'style via the Hair select in the live stage'},
    {key:'shirt',label:'Shirt',swatches:['#F5B840','#F2A2B8','#A9DBD2','#8FB7D4','#FBF3E4']},
    {key:'pants',label:'Pants',swatches:['#22335C','#2E3D66','#8E4A5E','#4A5D8A']},
    {key:'shoe', label:'Shoes',swatches:['#8FB7D4','#F2825C','#A9DBD2','#FBF3E4']},
  ],
  presets:[
    {name:'Default', palette:null},
    {name:'Sunny', palette:{skin:'#F6B29A',hair:'#7C4A32',shirt:'#A9DBD2',pants:'#2E3D66',shoe:'#F2825C'}},
    {name:'Plum',  palette:{skin:'#C9825F',hair:'#8E4A5E',shirt:'#F2A2B8',pants:'#22335C',shoe:'#FBF3E4'}},
    {name:'Sky',   palette:{skin:'#F2A48C',hair:'#1E2D46',shirt:'#8FB7D4',pants:'#1E2D46',shoe:'#FBF3E4'}},
  ],
};
