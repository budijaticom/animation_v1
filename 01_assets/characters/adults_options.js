/* adults_options.js — custom appearance schema + presets for the generic adult character.
   Preview renders these controls generically; overrides are passed to make({palette, features}). */
window.Assets=window.Assets||{};
Assets.characterOptions=Assets.characterOptions||{};
Assets.characterOptions.adults={
  character:'Adult',
  gender:['male','female'],
  palette:[
    {key:'skin', label:'Skin', swatches:['#FE8572','#F2A48C','#F6B29A','#C9825F']},
    {key:'hair', label:'Hair', swatches:['#1E2D46','#22335C','#8E4A5E','#7C4A32','#3D5379'],note:'style via the Hair select in the live stage'},
    {key:'shirt',label:'Shirt',swatches:['#F5B02F','#F2A2B8','#A9DBD2','#8FB7D4','#FBF3E4']},
    {key:'pants',label:'Pants',swatches:['#1E2D46','#2E3D66','#8E4A5E','#4A5D8A']},
    {key:'shoe', label:'Shoes',swatches:['#7C91A8','#F2825C','#A9DBD2','#FBF3E4']},
  ],
  presets:[
    {name:'Default', palette:null},
    {name:'Sunny', palette:{skin:'#F6B29A',hair:'#7C4A32',shirt:'#A9DBD2',pants:'#2E3D66',shoe:'#F2825C'}},
    {name:'Plum',  palette:{skin:'#C9825F',hair:'#8E4A5E',shirt:'#F2A2B8',pants:'#22335C',shoe:'#FBF3E4'}},
    {name:'Sky',   palette:{skin:'#F2A48C',hair:'#1E2D46',shirt:'#8FB7D4',pants:'#1E2D46',shoe:'#FBF3E4'}},
  ],
};
