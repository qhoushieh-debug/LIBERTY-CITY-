const $=s=>document.querySelector(s),R=document.documentElement;
const h=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k.flat());return e};
const A=(href,c,txt)=>Object.assign(h('a',c,txt),{href});
let L=localStorage.getItem('lang')==='en'?'en':'ar',S,I;
const x=o=>o[L]||o.en,ti=r=>r['t_'+L]||r.t_en||r.t_ar,bo=r=>r['b_'+L]||r.b_en||r.b_ar,ls=t=>I.filter(i=>i.type===t);
const ps=s=>s.split('\n').map(l=>h('p','',l));
const RL=t=>h('ol','rules',ls(t).map(r=>h('li','',h('div','',h('h3','',ti(r)),h('p','',bo(r))))));
const sec=(id,k,...c)=>Object.assign(h('section','sec',h('h2','',x(S[k])),...c),{id});
function paint(){
 R.lang=L;R.dir=L==='ar'?'rtl':'ltr';R.style.setProperty('--red',S.primary);R.style.setProperty('--bg',S.bg);
 $('#nlogo').onerror=function(){this.hidden=true};$('#nlogo').hidden=false;$('#nlogo').src=S.logo;$('#lang').textContent=L==='ar'?'English':'العربية';$('#foot').textContent=x(S.footer);
 $('#links').replaceChildren(...[['home','nav_home'],['about','about_title'],['rules','rules_title'],['roles','roles_title'],['departments','depts_title'],['join','join_title'],['faq','faq_title'],['contact','contact_title']].map(([i,k])=>A('#'+i,'',x(S[k]))));
 const mq=ls('dept').map(ti).concat('LIBERTY CITY'),half=[0,1,2].flatMap(()=>mq),marq=h('div','marq',h('div','',...[...half,...half].map(t=>h('span','',t))));
 const hero=Object.assign(h('section','hero',Object.assign(h('img','hero-bg'),{src:S.banner,alt:'',onerror(){this.remove()}}),
  h('div','hero-in',Object.assign(h('img','logo'),{src:S.logo,alt:'LIBERTY CITY',onerror(){this.remove()}}),h('h1','',...x(S.hero_title).split(' ').map((w,i)=>{const s=h('span','w',w);s.style.animationDelay=.3+i*.15+'s';return[s,' ']})),h('p','',x(S.hero_sub)),A('#join','btn',x(S.join_title))),h('div','scroll',h('i'))),{id:'home'});
 $('main').replaceChildren(hero,marq,
  sec('about','about_title',...ps(x(S.about_body))),
  sec('rules','rules_title',S.rules_link?Object.assign(A(S.rules_link,'btn',x(S.rules_btn)),{target:'_blank',rel:'noopener noreferrer'}):'',h('h3','sub',x(S.rules_general_title)),RL('rule'),h('h3','sub',x(S.rules_rp_title)),RL('rp')),
  sec('roles','roles_title',h('div','roles',ls('role').map(r=>h('div','role',h('h3','',ti(r)),h('p','',bo(r)))))),
  sec('departments','depts_title',h('div','depts',ls('dept').map(r=>Object.assign(h('div','dept',h('h3','',ti(r)),h('p','',bo(r))),{tabIndex:0})))),
  sec('join','join_title',h('ol','steps',ls('step').map(r=>h('li','',h('div','',h('h3','',ti(r)),h('p','',bo(r))))))),
  sec('faq','faq_title',ls('faq').map(r=>h('details','',h('summary','',ti(r)),h('p','',bo(r))))),
  sec('contact','contact_title',h('p','',x(S.contact_body)),Object.assign(A(S.discord,'btn big',x(S.join_cta)),{rel:'noopener noreferrer',target:'_blank'})));
}
let fxOn=0;
function embers(){const c=$('#embers'),g=c.getContext('2d');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;let W,H;const P=[],rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rs();addEventListener('resize',rs);
 for(let i=0;i<55;i++)P.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2+.6,v:Math.random()*.6+.2,d:Math.random()*6});
 (function f(){g.clearRect(0,0,W,H);for(const p of P){p.y-=p.v;p.x+=Math.sin(p.d+=.01)*.4;if(p.y<-5){p.y=H+5;p.x=Math.random()*W}g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fillStyle='rgba(255,70,45,'+(.25+p.r/5)+')';g.shadowBlur=10;g.shadowColor='#ff2a1a';g.fill()}requestAnimationFrame(f)})()}
function fx(){
 document.querySelectorAll('.sec h2,.sub,.rules li,.role,.dept,.steps li,details,#contact p,#contact .btn').forEach(e=>{e.classList.add('rv');e.style.transitionDelay=Math.min([...e.parentNode.children].indexOf(e),8)*70+'ms'});
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);setTimeout(()=>{e.target.style.transitionDelay=''},1500)}}),{threshold:.12});
  document.querySelectorAll('.rv').forEach(e=>io.observe(e));
  const lk=[...document.querySelectorAll('#links a')],so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)lk.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
  document.querySelectorAll('main section').forEach(s=>so.observe(s))}
 else document.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));
 if(fxOn)return;fxOn=1;
 const bar=$('#bar'),nav=$('.nav');let y0=0;
 addEventListener('scroll',()=>{const y=scrollY,m=R.scrollHeight-innerHeight;bar.style.transform='scaleX('+(m>0?y/m:0)+')';nav.classList.toggle('hide',y>y0&&y>200);y0=y},{passive:true});
 addEventListener('pointermove',e=>{const t=e.target.closest&&e.target.closest('.role');if(t){const r=t.getBoundingClientRect();t.style.setProperty('--mx',e.clientX-r.left+'px');t.style.setProperty('--my',e.clientY-r.top+'px')}});
 embers()}
$('#lang').onclick=()=>{L=L==='ar'?'en':'ar';localStorage.setItem('lang',L);paint();fx()};
fetch('/api/public').then(r=>r.json()).then(d=>{S=d.settings;I=d.items;paint();fx();setTimeout(()=>$('#load').classList.add('gone'),900)}).catch(()=>$('#load').classList.add('gone'));setTimeout(()=>$('#load').classList.add('gone'),5000);
