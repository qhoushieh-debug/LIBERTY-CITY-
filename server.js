const express=require('express'),session=require('express-session'),helmet=require('helmet'),rl=require('express-rate-limit'),multer=require('multer'),bcrypt=require('bcryptjs'),{DatabaseSync:DB}=require('node:sqlite'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'data'),U=path.join(D,'uploads');fs.mkdirSync(U,{recursive:true});
const db=new DB(path.join(D,'site.db'));
db.exec(`create table if not exists settings(k text primary key,v text not null);
create table if not exists items(id integer primary key,type text not null,t_en text default '',t_ar text default '',b_en text default '',b_ar text default '',pos integer default 0);
create table if not exists users(id integer primary key,name text unique not null,hash text not null);`);
if(process.argv[2]==='create-admin'){const u=process.env.ADMIN_USER,p=process.env.ADMIN_PASS;
 if(!/^[\w.-]{3,32}$/.test(u||'')||(p||'').length<12){console.error('Set ADMIN_USER (3-32 chars) and ADMIN_PASS (12+ chars).');process.exit(1)}
 db.prepare('insert or replace into users(name,hash) values(?,?)').run(u,bcrypt.hashSync(p,12));console.log('Admin saved.');process.exit(0)}
if(!db.prepare('select 1 from users').get()&&/^[\w.-]{3,32}$/.test(process.env.ADMIN_USER||'')&&(process.env.ADMIN_PASS||'').length>=12)db.prepare('insert into users(name,hash) values(?,?)').run(process.env.ADMIN_USER,bcrypt.hashSync(process.env.ADMIN_PASS,12));
const t=(en,ar)=>({en,ar}),IMG=['logo','banner'],COL=['primary','bg'];
const DEF={
logo:'https://cdn.discordapp.com/attachments/1449339182966116443/1583850383384780950/121F3294-1659-4EE2-9EAD-191070B1C89A-1.png?ex=6b27e31d&is=6b26919d&hm=b272b5b8aac2f6325ec69ff12f5d35cb910ce6882ed4ad35bc45b0c1ed698322&',
banner:'https://cdn.discordapp.com/attachments/1449339182966116443/1583851111268356186/liberty-city-banner.gif?ex=6b27e3cb&is=6b26924b&hm=b4c30ebd0c3f9f91bde022a82f7f0f112ac16b224f77a77543bb148e36ebe31f&',
primary:'#8B0000',bg:'#090909',discord:'https://discord.gg/your-invite',
nav_home:t('Home','الرئيسية'),hero_title:t('Welcome to LIBERTY CITY','مرحباً بكم في ليبرتي سيتي'),
hero_sub:t('Serious roleplay. Real consequences. Your story starts on the next corner.','رول بلاي جاد. عواقب حقيقية. قصتك تبدأ من الزاوية القادمة.'),
about_title:t('About Us','من نحن'),about_body:t('LIBERTY CITY is a community built around grounded, story-first roleplay.\nEvery character has a past, every decision has weight, and every scene is shared.','ليبرتي سيتي مجتمع قائم على رول بلاي واقعي تقوده القصة.'),
rules_title:t('Server Rules','قوانين السيرفر'),roles_title:t('Role Guide','دليل الرتب'),depts_title:t('Departments','الأقسام'),
join_title:t('How to Join','كيف تنضم'),faq_title:t('FAQ','الأسئلة الشائعة'),contact_title:t('Contact','تواصل معنا'),
contact_body:t('Join our Discord to apply, ask questions and meet the community.','انضم إلى ديسكورد للتقديم وطرح الأسئلة.'),
footer:t('© LIBERTY CITY. Not affiliated with Rockstar Games.','© ليبرتي سيتي.'),
rules_link:'',rules_btn:t('Full rules on Discord','القوانين الكاملة في ديسكورد'),rules_general_title:t('General rules','القوانين العامة'),rules_rp_title:t('Roleplay rules','قوانين الرول بلاي'),join_cta:t('Join the Discord','انضم إلى ديسكورد')};
const SV='2';
if((db.prepare("select v from settings where k='_seed'").get()||{}).v!==SV){db.exec('delete from items');const s=db.prepare('insert into items(type,t_ar,b_ar,pos) values(?,?,?,?)');
[["rule","الاحترام المتبادل","يمنع السب والقذف والتنمر والعنصرية والتمييز، داخل اللعبة وخارجها."],
["rule","ممنوع الغش","يمنع استخدام الهاكات أو البرامج المساعدة أو استغلال الثغرات، والعقوبة حظر نهائي."],
["rule","احترام الإدارة","قرار الإدارة نهائي أثناء المشهد، والاعتراض يكون عبر فتح تذكرة في الديسكورد فقط."],
["rule","حساب واحد لكل لاعب","يمنع مشاركة الحساب أو فتح حساب جديد للهروب من العقوبة."],
["rule","الميكروفون إلزامي","التواصل صوتي داخل اللعبة. يمنع الأصوات المزعجة وتشغيل الموسيقى في الصوت العام."],
["rule","حماية الخصوصية","يمنع نشر معلومات اللاعبين الشخصية أو صورهم أو تسريب المحادثات الخاصة."],
["rule","ممنوع الإعلان","يمنع الترويج لأي سيرفر أو مجتمع آخر داخل السيرفر أو الديسكورد."],
["rule","المحتوى المسيء","يمنع المحتوى الجنسي أو الدموي المبالغ فيه أو الإساءة للأديان والمعتقدات."],
["rule","الالتزام بقوانين الديسكورد","قوانين الديسكورد جزء من قوانين السيرفر، والمخالفة فيه تعاقب كالمخالفة داخل اللعبة."],
["rp","الالتزام بالشخصية","لا تخرج من الشخصية إلا للضرورة، والكلام خارج الشخصية يكون بأضيق الحدود."],
["rp","RDM - القتل العشوائي","يمنع قتل أي لاعب دون سبب رول بلاي واضح ومسبق."],
["rp","VDM - الدهس المتعمد","يمنع استخدام المركبة كسلاح أو دهس اللاعبين دون سبب رول بلاي."],
["rp","Fail RP","يمنع التصرف بشكل غير واقعي، مثل النجاة من سقوط قاتل أو تجاهل الإصابات."],
["rp","Power Gaming","يمنع فرض أفعال على الآخرين دون إعطائهم فرصة للرد والتفاعل."],
["rp","Meta Gaming","يمنع استخدام معلومات من خارج اللعبة، كالديسكورد أو البثوث، داخل المشهد."],
["rp","قيمة الحياة","تصرف كمن يخاف على حياته. عند تهديدك بالسلاح يجب أن تنفذ الأوامر ولا تقاوم."],
["rp","قانون الحياة الجديدة NLR","بعد موت شخصيتك تنسى كل ما جرى، ولا تعود لمكان موتك قبل مرور 15 دقيقة."],
["rp","الخروج أثناء المشهد","يمنع الخروج من السيرفر أثناء مشهد رول بلاي أو مطاردة أو اعتقال."],
["rp","المناطق الآمنة","يمنع الجرائم والقتال داخل المستشفى ومراكز الشرطة والمناطق الآمنة المحددة."],
["rp","الجرائم والسطو","يلزم رول بلاي كافٍ وسبب منطقي، وعدد شرطة كافٍ قبل أي سطو أو خطف."],
["rp","استفزاز الشرطة","يمنع استفزاز الشرطة لإشعال مطاردة أو اشتباك دون سبب رول بلاي."],
["rp","مراقبة البثوث","يمنع متابعة بث لاعب آخر لمعرفة موقعه أو خططه."],
["rp","أسماء الشخصيات","يجب أن يكون اسم الشخصية واقعياً، ويمنع أسماء المشاهير والأسماء الساخرة."],
["role","مواطن","يعيش حياته في المدينة: وظيفة أو تجارة أو نشاط، ويلتزم بقوانين السيرفر وقانون المدينة."],
["role","صاحب عمل","يدير متجراً أو شركة ويوظف اللاعبين، ويصنع قصصاً اقتصادية للمدينة."],
["role","عضو عصابة أو منظمة","يلعب في إطار قصة جماعية منظمة، ويلتزم بقواعد الجرائم والصراعات."],
["role","مشرف","يراقب الشات والمشاهد ويحل المشاكل البسيطة ويرفع التقارير للإدارة."],
["role","إداري","يتخذ قرارات العقوبات ويدير الفعاليات ويراجع التقديمات والشكاوى."],
["role","المالك","المسؤول عن رؤية السيرفر وتطويره والقرارات العليا."],
["dept","الشرطة","حفظ الأمن والتحقيق والدوريات. يحتاج تقديماً وتدريباً قبل بدء الخدمة."],
["dept","الإسعاف","الاستجابة للحالات الطارئة وإنقاذ المصابين في كل أنحاء المدينة."],
["dept","الإدارة","تنظم المجتمع وتتابع الشكاوى والتذاكر وتصنع فعاليات السيرفر."],
["dept","الميكانيكيون","صيانة وتعديل السيارات وسحب المركبات العالقة."],
["dept","الإعلام","تغطية أحداث المدينة ونقل الأخبار والمقابلات والإعلانات."],
["step","ادخل الديسكورد","استخدم رابط الدعوة الموجود في قسم التواصل."],
["step","اقرأ القوانين","اقرأ قوانين السيرفر كاملة ثم وافق عليها في روم التفعيل."],
["step","قدّم على الشخصية","املأ نموذج التقديم بقصة شخصية واقعية وانتظر رد الإدارة."],
["step","حضّر لعبتك","ثبّت ملفات الاتصال بالسيرفر وجهّز الميكروفون."],
["step","ادخل المدينة","اتصل بالسيرفر وابدأ قصتك."],
["faq","هل أحتاج ميكروفون؟","نعم، الرول بلاي صوتي والميكروفون إلزامي."],
["faq","هل السيرفر مجاني؟","نعم، والدعم المالي اختياري ولا يعطي أي أفضلية في اللعب."],
["faq","كم يستغرق قبول التقديم؟","عادة من يوم إلى ثلاثة أيام، وسيصلك الرد في الديسكورد."],
["faq","كيف أقدم شكوى؟","افتح تذكرة في الديسكورد مع الأدلة كالمقاطع والتوقيت."],
["faq","كيف أنضم للشرطة أو الإسعاف؟","بعد قبولك في السيرفر قدّم على القسم من روم التقديمات."]
].forEach((r,i)=>s.run(...r,i));db.prepare("insert or replace into settings values('_seed',?)").run(SV)}
const sf=path.join(D,'.secret');if(!fs.existsSync(sf))fs.writeFileSync(sf,crypto.randomBytes(48).toString('hex'),{mode:0o600});
const SECRET=process.env.SESSION_SECRET||fs.readFileSync(sf,'utf8'),DUMMY=bcrypt.hashSync('x',12);
class SS extends session.Store{constructor(d){super();this.d=d;d.exec('create table if not exists s(id text primary key,data text,exp integer)');setInterval(()=>{try{d.prepare('delete from s where exp<?').run(Date.now())}catch{}},36e5).unref()}
get(i,cb){try{const r=this.d.prepare('select data,exp from s where id=?').get(i);cb(null,r&&r.exp>Date.now()?JSON.parse(r.data):null)}catch(e){cb(e)}}
set(i,s,cb){try{const e=s.cookie&&s.cookie.expires?new Date(s.cookie.expires).getTime():Date.now()+864e5;this.d.prepare('insert or replace into s values(?,?,?)').run(i,JSON.stringify(s),e);cb&&cb()}catch(x){cb&&cb(x)}}
destroy(i,cb){try{this.d.prepare('delete from s where id=?').run(i);cb&&cb()}catch(x){cb&&cb(x)}}}
const app=express();app.set('trust proxy',process.env.TRUST_PROXY==='1'?1:false);app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'","https://fonts.googleapis.com"],fontSrc:["https://fonts.gstatic.com"],imgSrc:["'self'","data:","https:"],objectSrc:["'none'"],frameAncestors:["'none'"],formAction:["'self'"],upgradeInsecureRequests:null}}}));
app.use(express.json({limit:'100kb'}));app.use('/api',(q,s,n)=>{s.set('Cache-Control','no-store');n()});
app.use(session({name:'lc.sid',secret:SECRET,resave:false,saveUninitialized:false,store:new SS(new DB(path.join(D,'sessions.db'))),cookie:{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:2*3600e3}}));
const csrf=(q,s,n)=>{const a=Buffer.from(q.get('x-csrf-token')||''),b=Buffer.from(q.session.csrf||'');if(!b.length||a.length!==b.length||!crypto.timingSafeEqual(a,b))return s.status(403).json({error:'Invalid security token. Reload the page.'});n()};
const auth=(q,s,n)=>q.session.user?n():s.status(401).json({error:'Please log in.'});
app.get('/api/me',(q,s)=>{q.session.csrf??=crypto.randomBytes(24).toString('hex');s.json({user:q.session.user||null,csrf:q.session.csrf})});
app.post('/api/login',rl({windowMs:15*60e3,limit:8,skipSuccessfulRequests:true,standardHeaders:true,message:{error:'Too many attempts. Try again in 15 minutes.'}}),csrf,(q,s)=>{
 const{username,password}=q.body||{},ok=typeof username=='string'&&typeof password=='string',u=ok&&db.prepare('select * from users where name=?').get(username);
 const good=bcrypt.compareSync(ok?password:'',u?u.hash:DUMMY);
 if(!u||!good)return s.status(401).json({error:'Wrong username or password.'});
 q.session.regenerate(()=>{q.session.user=u.name;q.session.csrf=crypto.randomBytes(24).toString('hex');s.json({user:u.name,csrf:q.session.csrf})})});
app.post('/api/logout',csrf,auth,(q,s)=>q.session.destroy(()=>s.json({ok:1})));
const settings=()=>Object.fromEntries(Object.keys(DEF).map(k=>{const r=db.prepare('select v from settings where k=?').get(k);return[k,r?JSON.parse(r.v):DEF[k]]}));
app.get('/api/public',(q,s)=>s.json({settings:settings(),items:db.prepare('select * from items order by pos,id').all()}));
const okv=(k,v)=>IMG.includes(k)?typeof v=='string'&&/^(https:\/\/[^\s"'<>]{4,1500}|\/uploads\/[a-f0-9]{32}\.(png|jpg|gif|webp))$/.test(v):COL.includes(k)?/^#[0-9a-f]{6}$/i.test(v):k=='rules_link'?typeof v=='string'&&(v===''||/^https:\/\/[^\s"'<>]{4,300}$/.test(v)):k=='discord'?typeof v=='string'&&/^https:\/\/[^\s"'<>]{4,300}$/.test(v):!!v&&typeof v.en=='string'&&typeof v.ar=='string'&&v.en.length<4000&&v.ar.length<4000;
app.put('/api/admin/settings',auth,csrf,(q,s)=>{const e=Object.entries(q.body||{});if(!e.length||e.some(([k,v])=>!Object.hasOwn(DEF,k)||!okv(k,v)))return s.status(400).json({error:'Invalid value.'});
 e.forEach(([k,v])=>db.prepare('insert or replace into settings values(?,?)').run(k,JSON.stringify(v)));s.json({ok:1})});
const TY=['rule','rp','role','dept','faq','step'],F=['t_en','t_ar','b_en','b_ar'];
const clean=b=>b&&F.every(f=>b[f]==null||typeof b[f]=='string'&&b[f].length<3000)?[...F.map(f=>b[f]||''),Number.isInteger(b.pos)?b.pos:0]:null;
app.post('/api/admin/items',auth,csrf,(q,s)=>{const c=clean(q.body);if(!c||!TY.includes(q.body.type))return s.status(400).json({error:'Invalid entry.'});
 s.json({id:db.prepare('insert into items(t_en,t_ar,b_en,b_ar,pos,type) values(?,?,?,?,?,?)').run(...c,q.body.type).lastInsertRowid})});
app.put('/api/admin/items/:id',auth,csrf,(q,s)=>{const c=clean(q.body);if(!c)return s.status(400).json({error:'Invalid entry.'});db.prepare('update items set t_en=?,t_ar=?,b_en=?,b_ar=?,pos=? where id=?').run(...c,+q.params.id||0);s.json({ok:1})});
app.delete('/api/admin/items/:id',auth,csrf,(q,s)=>{db.prepare('delete from items where id=?').run(+q.params.id||0);s.json({ok:1})});
const NAME=/^[a-f0-9]{32}\.(png|jpg|gif|webp)$/,up=multer({storage:multer.memoryStorage(),limits:{fileSize:5e6,files:1}});
const kind=b=>b[0]==0x89&&b.slice(1,4).toString()=='PNG'?'png':b[0]==0xff&&b[1]==0xd8&&b[2]==0xff?'jpg':b.slice(0,4).toString()=='GIF8'?'gif':b.slice(0,4).toString()=='RIFF'&&b.slice(8,12).toString()=='WEBP'?'webp':null;
app.post('/api/admin/upload',auth,csrf,up.single('file'),(q,s)=>{const e=q.file&&kind(q.file.buffer);if(!e)return s.status(400).json({error:'Only PNG, JPG, GIF or WebP files up to 5 MB.'});
 const n=crypto.randomBytes(16).toString('hex')+'.'+e;fs.writeFileSync(path.join(U,n),q.file.buffer);s.json({url:'/uploads/'+n})});
app.get('/api/admin/uploads',auth,(q,s)=>s.json(fs.readdirSync(U).filter(f=>NAME.test(f)).map(f=>'/uploads/'+f)));
app.delete('/api/admin/uploads/:n',auth,csrf,(q,s)=>{if(!NAME.test(q.params.n))return s.status(400).json({error:'Invalid file.'});fs.rmSync(path.join(U,q.params.n),{force:true});s.json({ok:1})});
app.use('/uploads',express.static(U,{index:false,setHeaders:r=>r.setHeader('X-Content-Type-Options','nosniff')}));
app.use(express.static(path.join(__dirname,'public')));
app.get('/admin',(q,s)=>s.sendFile(path.join(__dirname,'public/admin.html')));
app.use((e,q,s,n)=>s.status(400).json({error:'Request failed.'}));
app.listen(process.env.PORT||3000,()=>console.log('LIBERTY CITY running'));
