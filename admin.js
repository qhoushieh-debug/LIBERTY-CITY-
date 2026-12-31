const $=s=>document.querySelector(s);
const h=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k.flat());return e};
let C,S,I,tab='text';const root=$('#app');
const TABS={text:'Texts',look:'Appearance',rule:'General rules',rp:'Roleplay rules',role:'Roles',dept:'Departments',step:'Join steps',faq:'FAQ'};
const api=async(m,u,b)=>{const r=await fetch(u,{method:m,headers:{'content-type':'application/json','x-csrf-token':C},body:b&&JSON.stringify(b)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Request failed');return j};
const toast=(t,bad)=>{const m=$('#msg');if(m){m.textContent=t;m.className=bad?'bad':''}};
const btn=(l,f,c)=>Object.assign(h('button',c||'',l),{type:'button',onclick:f});
const inp=(v,tag='input',type)=>{const e=h(tag);if(type)e.type=type;e.value=v??'';return e};
const save=o=>api('PUT','/api/admin/settings',o).then(()=>toast('Saved.')).catch(e=>toast(e.message,1));
async function load(){const d=await(await fetch('/api/public')).json();S=d.settings;I=d.items}
async function boot(){const m=await(await fetch('/api/me')).json();C=m.csrf;if(m.user){await load();draw()}else loginView()}
function loginView(){const u=inp('','input'),p=inp('','input','password'),e=h('p','');u.autocomplete='username';p.autocomplete='current-password';
 const go=async()=>{try{const r=await api('POST','/api/login',{username:u.value,password:p.value});C=r.csrf;await load();draw()}catch(x){e.textContent=x.message}};
 p.onkeydown=k=>k.key==='Enter'&&go();
 root.replaceChildren(h('h1','','Admin login'),h('div','row',h('label','','Username'),u,h('label','','Password'),p,btn('Log in',go),e))}
function texts(){const ks=Object.keys(S).filter(k=>S[k]&&S[k].en!==undefined),r={};
 return[...ks.map(k=>{const en=inp(S[k].en,'textarea'),ar=inp(S[k].ar,'textarea');ar.dir='rtl';r[k]=[en,ar];return h('div','row',h('b','',k.replace(/_/g,' ')),en,ar)}),
 btn('Save texts',()=>save(Object.fromEntries(ks.map(k=>[k,{en:r[k][0].value,ar:r[k][1].value}]))))]}
async function look(){const up=await(await fetch('/api/admin/uploads')).json(),f={};
 const col=k=>{f[k]=inp(S[k],'input','color');return h('div','row',h('b','',k==='primary'?'Main red':'Background'),f[k])};
 const img=k=>{f[k]=inp(S[k]);const p=h('img','prev');p.src=S[k];const fi=inp('','input','file');fi.accept='image/png,image/jpeg,image/gif,image/webp';
  fi.onchange=async()=>{const fd=new FormData();fd.append('file',fi.files[0]);const r=await fetch('/api/admin/upload',{method:'POST',headers:{'x-csrf-token':C},body:fd}),j=await r.json();if(!r.ok)return toast(j.error,1);f[k].value=j.url;p.src=j.url;toast('Uploaded. Press Save to apply.')};
  return h('div','row',h('b','',k==='logo'?'Logo':'Hero banner'),p,f[k],fi)};
 f.discord=inp(S.discord);f.rules_link=inp(S.rules_link);
 const lib=h('div','lib',up.map(u=>h('div','',Object.assign(h('img'),{src:u,alt:''}),btn('Use as logo',()=>{f.logo.value=u;toast('Press Save to apply.')}),btn('Use as banner',()=>{f.banner.value=u;toast('Press Save to apply.')}),
  btn('Delete file',async()=>{if(confirm('Delete this file?')){try{await api('DELETE','/api/admin'+u.replace('/uploads/','/uploads/'));draw()}catch(e){toast(e.message,1)}}},'danger'))));
 return[col('primary'),col('bg'),img('logo'),img('banner'),h('div','row',h('b','','Discord invite link'),f.discord),h('div','row',h('b','','Rules link (Discord rules channel or page)'),f.rules_link),h('h3','','Uploaded files'),lib,
  btn('Save appearance',()=>save(Object.fromEntries(Object.keys(f).map(k=>[k,f[k].value]))))]}
function row(t,r){const f=['t_en','t_ar','b_en','b_ar'].map(k=>{const e=inp(r[k],k[0]==='t'?'input':'textarea');e.placeholder=({t_en:'Title (English)',t_ar:'Title (Arabic)',b_en:'Text (English)',b_ar:'Text (Arabic)'})[k];if(k.endsWith('ar'))e.dir='rtl';return e}),pos=inp(r.pos||0,'input','number');
 const body=()=>({type:t,t_en:f[0].value,t_ar:f[1].value,b_en:f[2].value,b_ar:f[3].value,pos:parseInt(pos.value)||0});
 return h('div','row',...f,h('label','','Order'),pos,btn('Save',async()=>{try{r.id?await api('PUT','/api/admin/items/'+r.id,body()):await api('POST','/api/admin/items',body());await load();draw()}catch(e){toast(e.message,1)}}),
  r.id?btn('Delete',async()=>{if(confirm('Delete this entry?')){await api('DELETE','/api/admin/items/'+r.id);await load();draw()}},'danger'):'')}
async function draw(){
 const body=tab==='text'?texts():tab==='look'?await look():[...I.filter(i=>i.type===tab).map(r=>row(tab,r)),h('h3','','Add new'),row(tab,{})];
 root.replaceChildren(h('h1','','LIBERTY CITY Admin'),btn('Log out',async()=>{await api('POST','/api/logout');location.reload()}),
  h('div','tabs',Object.entries(TABS).map(([k,l])=>btn(l,()=>{tab=k;draw()},k===tab?'on':''))),h('p','','').appendChild(Object.assign(document.createElement('span'),{id:'msg'}))&&h('p','',Object.assign(h('span'),{id:'msg'})),...body)}
boot();
