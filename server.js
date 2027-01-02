'use strict';
const http=require('http'),https=require('https'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const polygonClipping=require('polygon-clipping');
const {Delaunay}=require('d3-delaunay');
const zonesGeometry=require('./zones-geometry');
const PORT=process.env.PORT||3000;
const DATA_FILE=process.env.DATA_FILE||path.join(__dirname,'data.json');
const TEAMS=['plomien','fala','blysk'];
const TEAM_LABEL={plomien:'Płomień',fala:'Fala',blysk:'Błysk'};
const DISCIPLINES=['marsz','bieg','rower'];
const SPEED_LIMIT={marsz:9,bieg:27,rower:65};
const SKINS=[
 {id:'podstawowy',name:'Strój podstawowy',price:0,colors:['#111','#91f423']},
 {id:'zolty',name:'Żółty strój',price:0,colors:['#ffd60a','#111']},
 {id:'niebieski',name:'Niebieski strój',price:0,colors:['#3da9fc','#fff']},
 {id:'czerwony',name:'Czerwony strój',price:0,colors:['#ff4d4d','#fff']},
 {id:'bohater-trazen',name:'Bohater TRAZEN',price:600,colors:['#d7263d','#14213d']},
 {id:'nocny-bohater',name:'Nocny Bohater',price:600,colors:['#050505','#444']},
];
const PACKS=[{trazki:450,price:'4,99 zł'},{trazki:650,price:'6,99 zł'},{trazki:1400,price:'13,99 zł'},{trazki:2600,price:'22,99 zł'},{trazki:5800,price:'44,99 zł'}];
// Czarna lista tylko do nickow przy rejestracji (Dawid 29.12.2026):
// polskie i angielskie przeklenstwa oraz nazwiska zbrodniarzy wojennych.
// Komentarze nie sa filtrowane, tam mozna przeklnac.
const BAD_WORDS=[
 // PL przeklenstwa (rdzenie, lapia odmiany)
 'kurw','chuj','huj','pizd','jeb','pierdol','spierdal','wypierdal','odpierdol',
 'skurwysyn','skurwiel','suka','dziwk','szmat','kurtyzan','cipa','cipk','kutas',
 'fiut','palant','dupsko','gowno','gowniarz','srac','sraka','zesrac','posrac',
 'wyruch','ruchac','ruchanie','pedal','ciota','debil','idiot','kretyn','imbecyl',
 'zjeb','wyjeb','najeb','ujeb','dojeb','przyjeb','rozjeb','wjeb','odjeb','zajeb',
 'matkojeb','pedofil','gwalciciel','nekrofil','zoofil','nazista','nazizm','faszyst',
 'rasista','zydek','czarnuch','ciapaty','pedalsk','lesba','transwestyt',
 // EN przeklenstwa i obelgi
 'fuck','fucker','fucking','motherfucker','shit','bullshit','bitch','bastard',
 'asshole','dickhead','dick','cock','pussy','cunt','whore','slut','nigger','nigga',
 'faggot','retard','moron','idiot','stupid','wanker','twat','prick','bollocks',
 'pedophile','paedophile','rapist','nazi','fascist','racist','terrorist',
 // Zbrodniarze wojenni i dyktatorzy
 'hitler','stalin','himmler','goebbels','mengele','eichmann','heydrich','goering',
 'goring','hess','bormann','ribbentrop','keitel','jodl','donitz','speer',
 'globocnik','stangl','demjanjuk','milosevic','mladic','karadzic','polpot','idiamin',
 'saddamhussein','saddam','binladen','osamabinladen','mussolini','franco','pinochet',
 'ceausescu','kimdzong','kimjong','maozedong','lenin','trocki','beria','jezhov',
 'jezow','dzierzynski','bandera','szuchewycz','shukhevych','quisling','petain',
 'laval','horthy','antonescu','pavelic','tiso','szalasi','degrelle','mussert',
];
function normalizeNick(name){
 return String(name||'').toLowerCase()
  .replace(/ł/g,'l').replace(/đ/g,'d').replace(/ß/g,'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a')
  .replace(/5/g,'s').replace(/7/g,'t').replace(/@/g,'a').replace(/\$/g,'s')
  .replace(/[^a-z]/g,'');
}
function isBadUsername(name){
 const n=normalizeNick(name);
 return BAD_WORDS.some(w=>n.includes(w));
}
let pool=null,mem=null;
function emptyState(){return{users:[],sessions:{},presence:{},activities:[],zoneTotals:{},friendRequests:[],friendships:[],kudos:[],comments:[],bonusCodes:[],zoneHistory:[],notifications:[],premiumAwards:[],cityAwards:[],follows:[]};}
function emptyTeamTotals(){return Object.fromEntries(TEAMS.map(t=>[t,0]));}
// Strefa to jedna dzielnica/wies, takze gdy stare dane w bazie maja ja pod
// kilkoma kluczami ("Złotniki", "Złotniki 2", "Wola Mielecka 8" z dawnych
// nazw granic/Nominatim). Numer na koncu nazwy nie tworzy nowej strefy;
// legitne "Osiedle 1" / "Dzielnica 1" zostaja osobne.
const ZONE_GENERIC=['osiedle','dzielnica','strefa','sektor','blok','etap'];
function normZoneText(s){return String(s||'').toLowerCase().replace(/ł/g,'l').replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();}
function zoneBaseName(s){const n=normZoneText(s).replace(/^(osiedle|dzielnica)\s+/,'');const b=n.replace(/\s+\d+$/,'');return ZONE_GENERIC.includes(b)?n:b;}
function zoneDisplayName(s){const t=String(s||'').trim().replace(/\s+/g,' ');const b=t.replace(/\s+\d+$/,'');return ZONE_GENERIC.includes(normZoneText(b))?t:b;}
// Scala wpisy zoneTotals o tej samej nazwie bazowej w tym samym miescie
// i kraju, sumujac totals i byDiscipline. Zwraca mape stary klucz -> klucz
// kanoniczny (wpis bez numeru na koncu nazwy), zeby przepiac aktywnosci
// i historie przejęć. Nic nie kasuje kilometrow.
function mergeDuplicateZones(){
 const groups=new Map(),remap={};
 for(const [k,z] of Object.entries(mem.zoneTotals)){
  let gk=[normZoneText(z.country),normZoneText(z.city),zoneBaseName(z.name)].join('|');
  if(!normZoneText(z.city))for(const ek of groups.keys()){const p=ek.split('|');
   if(p[0]===normZoneText(z.country)&&p[2]===zoneBaseName(z.name)){gk=ek;break;}}
  if(!groups.has(gk)){groups.set(gk,{key:k,zone:z});continue;}
  let keep=groups.get(gk),drop={key:k,zone:z};
  const keepNum=/\s\d+$/.test(String(keep.zone.name||'').trim()),dropNum=/\s\d+$/.test(String(z.name||'').trim());
  if(keepNum&&!dropNum){drop=keep;keep={key:k,zone:z};groups.set(gk,keep);}
  for(const tm of TEAMS){keep.zone.totals[tm]=(+keep.zone.totals[tm]||0)+(+drop.zone.totals?.[tm]||0);
   for(const d of DISCIPLINES)keep.zone.byDiscipline[d][tm]=(+keep.zone.byDiscipline[d][tm]||0)+(+drop.zone.byDiscipline?.[d]?.[tm]||0);}
  if(!keep.zone.city&&drop.zone.city)keep.zone.city=drop.zone.city;
  if(!keep.zone.country&&drop.zone.country)keep.zone.country=drop.zone.country;
  if(keep.zone.lat==null)keep.zone.lat=drop.zone.lat??null;
  if(keep.zone.lng==null)keep.zone.lng=drop.zone.lng??null;
  remap[drop.key]=keep.key;
  for(const rk of Object.keys(remap))if(remap[rk]===drop.key)remap[rk]=keep.key;
 }
 const merged={};
 for(const {key,zone} of groups.values()){zone.name=zoneDisplayName(zone.name);merged[key]=zone;}
 mem.zoneTotals=merged;
 return remap;
}
function normalize(){
 mem={...emptyState(),...(mem||{})};
 for(const k of['users','activities','friendRequests','friendships','kudos','comments','bonusCodes','zoneHistory','notifications','premiumAwards','cityAwards','follows'])if(!Array.isArray(mem[k]))mem[k]=[];
 for(const k of['sessions','presence','zoneTotals'])if(!mem[k]||typeof mem[k]!=='object')mem[k]={};
 mem.users.forEach((u,i)=>{u.gender=u.gender||'nie_podaje';u.character=u.character||(u.gender==='kobieta'?'dziewczyna':'chlopak');u.avatar=u.avatar||'';u.age=u.age??null;u.heightCm=u.heightCm??null;u.weightKg=u.weightKg??null;u.nationality=u.nationality||'Polska';u.language=u.language||'pl';u.country=u.country||'Polska';u.city=u.city||'';u.district=u.district||'';u.firstName=u.firstName||'';u.lastName=u.lastName||'';u.dateOfBirth=u.dateOfBirth||null;u.weeklyGoalKm=(isFinite(+u.weeklyGoalKm)&&+u.weeklyGoalKm>0?Math.min(500,+u.weeklyGoalKm):20);u.trainingPlan=u.trainingPlan||null;u.routePlans=Array.isArray(u.routePlans)?u.routePlans:[];u.coachHistory=Array.isArray(u.coachHistory)?u.coachHistory:[];u.streakNotified=u.streakNotified||{};u.playerId=u.username==='Sztunia13'?'TRZ-SZTUNIA13':(!u.playerId||u.playerId==='TRZ-'+String(u.id||'').slice(0,8).toUpperCase()?'TRZ-'+uid().slice(0,8).toUpperCase():u.playerId);u.moderator=u.username==='Sztunia13';u.xp=u.xp||0;u.trazki=u.moderator?Math.max(u.trazki||0,80000):(u.trazki||0);u.ownedSkins=Array.isArray(u.ownedSkins)?u.ownedSkins:['podstawowy','zolty','niebieski','czerwony'];u.skin=u.skin||'podstawowy';u.premiumUntil=u.premiumUntil||0;u.referralCode=u.referralCode||('TRZ-'+uid().slice(0,6).toUpperCase());u.referredBy=u.referredBy||null;u.redeemedCodes=Array.isArray(u.redeemedCodes)?u.redeemedCodes:[];u.adViews=u.adViews||{};u.challengeClaims=Array.isArray(u.challengeClaims)?u.challengeClaims:[];u.settings={voice:true,vibration:true,routePrivate:false,marketing:false,location:false,notifications:false,wakeLock:false,...(u.settings||{})};u.createdAt=u.createdAt||now();});
 // Migracja stref: stare wspólne totals zostają (nic nie kasujemy) i trafiają
 // dodatkowo do dyscypliny "bieg"; od teraz każda dyscyplina ma osobne sumy,
 // a totals jest sumą wszystkich dyscyplin (kompatybilność wsteczna).
 for(const k of Object.keys(mem.zoneTotals)){const z=mem.zoneTotals[k]||{};z.totals={...emptyTeamTotals(),...(z.totals||{})};
  if(!z.byDiscipline||typeof z.byDiscipline!=='object')z.byDiscipline={marsz:emptyTeamTotals(),bieg:{...z.totals},rower:emptyTeamTotals()};
  for(const d of DISCIPLINES)z.byDiscipline[d]={...emptyTeamTotals(),...(z.byDiscipline[d]||{})};
  z.name=z.name||String(k).split('|').pop();z.city=z.city||'';z.country=z.country||'';mem.zoneTotals[k]=z;}
 // Stare duplikaty z bazy ("Złotniki 2", "Wola Mielecka 8") scal w jedna
 // strefe i przepnij na nia aktywnosci oraz historie przejęć, inaczej lista
 // stref bierze surowe wpisy z bazy i pokazuje te sama strefe kilka razy.
 const zoneRemap=mergeDuplicateZones();
 mem.activities.forEach(a=>{a.manual=a.manual===true||a.source==='manual';a.source=a.source||(a.manual?'manual':'gps');if(a.manual){a.creditedKm=0;a.published=false;a.routePrivate=true;}if(a.zoneKey&&zoneRemap[a.zoneKey])a.zoneKey=zoneRemap[a.zoneKey];if(a.zoneName)a.zoneName=zoneDisplayName(a.zoneName);a.kudosCount=mem.kudos.filter(k=>k.activityId===a.id).length;});
 mem.zoneHistory.forEach(h=>{if(h.zoneKey&&zoneRemap[h.zoneKey])h.zoneKey=zoneRemap[h.zoneKey];if(h.zoneName)h.zoneName=zoneDisplayName(h.zoneName);});
}
async function initStorage(){
 if(process.env.DATABASE_URL){const{Pool}=require('pg');pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false}});await pool.query('CREATE TABLE IF NOT EXISTS trazen_state (id int PRIMARY KEY, data jsonb NOT NULL)');const r=await pool.query('SELECT data FROM trazen_state WHERE id=1');mem=r.rows[0]?r.rows[0].data:emptyState();normalize();await save();}
 else{try{mem=JSON.parse(fs.readFileSync(DATA_FILE,'utf8'));}catch{mem=emptyState();}normalize();}
}
let saveTimer=null;
async function save(){if(pool)await pool.query('INSERT INTO trazen_state(id,data) VALUES(1,$1) ON CONFLICT(id) DO UPDATE SET data=$1',[JSON.stringify(mem)]);else fs.writeFileSync(DATA_FILE,JSON.stringify(mem,null,1));}
function saveSoon(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>save().catch(e=>console.error('save',e)),120);}
const now=()=>Date.now(),uid=()=>crypto.randomBytes(12).toString('hex');
function hashPassword(pw,salt=crypto.randomBytes(16).toString('hex')){return{salt,hash:crypto.scryptSync(pw,salt,64).toString('hex')};}
function checkPassword(pw,u){try{return crypto.timingSafeEqual(Buffer.from(hashPassword(pw,u.salt).hash),Buffer.from(u.hash));}catch{return false;}}
function haversineKm(a,b){const R=6371,dLat=(b.lat-a.lat)*Math.PI/180,dLng=(b.lng-a.lng)*Math.PI/180,s=Math.sin(dLat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(s));}
function levelOf(xp){let level=1,need=100,rest=xp||0;while(rest>=need){rest-=need;level++;need=Math.round(100*Math.pow(level,1.35));}return{level,xpInLevel:rest,xpForNext:need};}
function isPremium(u){return u.moderator||(u.premiumUntil||0)>now();}
function creditedActs(userId){return mem.activities.filter(a=>a.userId===userId&&!a.manual);}
function statsFor(userId){const acts=creditedActs(userId);const km=acts.reduce((s,a)=>s+(a.creditedKm||0),0);const days=new Set(acts.filter(a=>(a.creditedKm||0)>0).map(a=>new Date(a.createdAt).toDateString()));let streak=0;const d=new Date();if(!days.has(d.toDateString()))d.setDate(d.getDate()-1);while(days.has(d.toDateString())){streak++;d.setDate(d.getDate()-1);}
 const sorted=[...days].map(x=>new Date(x)).sort((a,b)=>a-b);let bestStreak=0,run=0,prev=null;for(const day of sorted){run=prev&&Math.round((day-prev)/864e5)===1?run+1:1;bestStreak=Math.max(bestStreak,run);prev=day;}
 const u=mem.users.find(x=>x.id===userId);const ownerUser=mem.users.find(x=>x.id===userId);const zonesHeld=ownerUser?Object.keys(mem.zoneTotals).filter(k=>zoneOwner(k)?.team===ownerUser.team).length:0;return{activities:acts.length,totalKm:+km.toFixed(2),totalSec:acts.reduce((s,a)=>s+(a.durationSec||0),0),zonesHeld,streak,bestStreak:Math.max(bestStreak,streak),badges:badgesFor(acts,km,bestStreak),premiumBadges:u?premiumBadgesFor(u,acts,km,bestStreak):[]};}
function badgesFor(acts,km,streak){const b=[];if(acts.length)b.push('Pierwszy trening');if(km>=10)b.push('10 km');if(km>=50)b.push('50 km');if(km>=100)b.push('100 km');if(streak>=3)b.push('Seria 3 dni');if(streak>=7)b.push('Seria 7 dni');if(acts.some(a=>a.tookOver))b.push('Zdobywca strefy');return b;}
const PREMIUM_BADGES=[
 {id:'p-100km',name:'Premium: 100 km',test:(acts,km)=>km>=100},
 {id:'p-500km',name:'Premium: 500 km',test:(acts,km)=>km>=500},
 {id:'p-seria14',name:'Premium: seria 14 dni',test:(acts,km,streak)=>streak>=14},
 {id:'p-3dyscypliny',name:'Premium: marsz, bieg i rower',test:acts=>DISCIPLINES.every(d=>acts.some(a=>a.discipline===d))},
 {id:'p-strefy5',name:'Premium: 5 przejęć stref',test:acts=>acts.filter(a=>a.tookOver).length>=5},
];
function premiumBadgesFor(u,acts,km,streak){if(!isPremium(u))return[];return PREMIUM_BADGES.filter(b=>b.test(acts,km,streak)).map(b=>b.name);}
function weeklyProgress(u){const from=periodStart('week');const km=creditedActs(u.id).filter(a=>a.createdAt>=from).reduce((s,a)=>s+(a.creditedKm||0),0);const goal=u.weeklyGoalKm||0;return{goalKm:goal,doneKm:+km.toFixed(2),remainingKm:+Math.max(0,goal-km).toFixed(2),percent:goal?Math.min(100,Math.round(km/goal*100)):0,weekStart:from};}
function publicUser(u,me){const lv=levelOf(u.xp);const out={id:u.id,username:u.username,team:u.team,teamLabel:TEAM_LABEL[u.team],character:u.character,avatar:u.avatar||'',country:u.country,city:u.city,skin:u.skin,level:lv.level,premium:isPremium(u),moderator:!!u.moderator,adsEnabled:!isPremium(u),...statsFor(u.id)};if(me&&me.id===u.id)Object.assign(out,{email:u.email,playerId:u.playerId,gender:u.gender,nationality:u.nationality,language:u.language,district:u.district||'',firstName:u.firstName||'',lastName:u.lastName||'',dateOfBirth:u.dateOfBirth||null,age:u.age,heightCm:u.heightCm,weightKg:u.weightKg,xp:u.xp,...lv,trazki:u.trazki,ownedSkins:u.ownedSkins,referralCode:u.referralCode,settings:u.settings,premiumUntil:u.premiumUntil,weeklyGoalKm:u.weeklyGoalKm,weeklyGoal:weeklyProgress(u),followersCount:mem.follows.filter(f=>f.followingId===u.id).length,followingCount:mem.follows.filter(f=>f.followerId===u.id).length,adViewsToday:u.adViews[(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})()]||0});return out;}
// Publiczny profil gracza: bez e-maila, ID gracza, wewnętrznego id i danych prywatnych.
function publicProfile(u,me){const lv=levelOf(u.xp);const recent=(me&&(me.id===u.id||areFriends(me.id,u.id))?creditedActs(u.id).filter(a=>a.published!==false).sort((x,y)=>y.createdAt-x.createdAt):[]).slice(0,10).map(a=>activityView(a,me));const out={username:u.username,team:u.team,teamLabel:TEAM_LABEL[u.team],character:u.character,avatar:u.avatar||'',country:u.country,city:u.city,skin:u.skin,level:lv.level,premium:isPremium(u),moderator:!!u.moderator,relation:me?(me.id===u.id?'self':areFriends(me.id,u.id)?'friends':mem.friendRequests.some(r=>r.from===me.id&&r.to===u.id&&r.status==='pending')?'sent':mem.friendRequests.some(r=>r.from===u.id&&r.to===me.id&&r.status==='pending')?'received':'none'):'none',recentActivities:recent,followersCount:mem.follows.filter(f=>f.followingId===u.id).length,followingCount:mem.follows.filter(f=>f.followerId===u.id).length,isFollowing:me?mem.follows.some(f=>f.followerId===me.id&&f.followingId===u.id):false,...statsFor(u.id)};if(me&&(me.moderator||me.id===u.id))out.playerId=u.playerId;return out;}
function zoneOwner(k,discipline){const t=mem.zoneTotals[k];if(!t)return null;const totals=discipline&&DISCIPLINES.includes(discipline)?(t.byDiscipline?.[discipline]||{}):t.totals;const prev=discipline&&DISCIPLINES.includes(discipline)?t.ownerByDiscipline?.[discipline]:t.owner;let best=null;for(const team of TEAMS){const km=totals[team]||0;if(km>0&&(!best||km>best.km||(km===best.km&&team===prev)))best={team,km:+km.toFixed(3)};}return best;}
function roundTotals(t){return Object.fromEntries(TEAMS.map(x=>[x,+((t||{})[x]||0).toFixed(3)]));}
function zoneView(k,discipline){const t=mem.zoneTotals[k];const disc=DISCIPLINES.includes(discipline)?discipline:null;const o=zoneOwner(k,disc);const ownersByDiscipline={},totalsByDiscipline={};for(const d of DISCIPLINES){const od=zoneOwner(k,d);ownersByDiscipline[d]=od?{team:od.team,teamLabel:TEAM_LABEL[od.team],km:od.km}:null;totalsByDiscipline[d]=roundTotals(t.byDiscipline?.[d]);}
 return{zoneKey:k,name:t.name,city:t.city,country:t.country||'',lat:t.lat??null,lng:t.lng??null,discipline:disc,totals:roundTotals(disc?t.byDiscipline[disc]:t.totals),totalsAll:roundTotals(t.totals),totalsByDiscipline,ownersByDiscipline,owner:o?o.team:null,ownerLabel:o?TEAM_LABEL[o.team]:null};}
function areFriends(a,b){return mem.friendships.some(f=>(f.a===a&&f.b===b)||(f.a===b&&f.b===a));}
function notify(userId,text,type='info',meta={}){mem.notifications.unshift({id:uid(),userId,text,type,...meta,read:false,createdAt:now()});mem.notifications=mem.notifications.slice(0,1000);}
function send(res,code,obj,headers={}){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8',...headers});res.end(JSON.stringify(obj));}
function readBody(req){return new Promise((resolve,reject)=>{let d='';req.on('data',c=>{d+=c;if(d.length>4e6)req.destroy();});req.on('end',()=>{try{resolve(d?JSON.parse(d):{});}catch{reject(new Error('bad json'));}});req.on('error',reject);});}
function readRaw(req){return new Promise((resolve,reject)=>{let d='';req.on('data',c=>{d+=c;if(d.length>4e6)req.destroy();});req.on('end',()=>resolve(d));req.on('error',reject);});}
function sessionUser(req){const bearer=String(req.headers.authorization||'').match(/^Bearer\s+([a-f0-9]+)$/i);const m=bearer||(req.headers.cookie||'').match(/trazen_session=([a-f0-9]+)/);if(!m)return null;const s=mem.sessions[m[1]];if(!s||s.expires<now())return null;return mem.users.find(u=>u.id===s.userId)||null;}
function createSession(userId){const token=uid()+uid();mem.sessions[token]={userId,expires:now()+30*24*3600e3};saveSoon();return token;}
function setSession(userId,token=createSession(userId)){return{'Set-Cookie':`trazen_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${30*24*3600}`};}
function needUser(req,res){const u=sessionUser(req);if(!u)send(res,401,{error:'Zaloguj się.'});return u;}
// Konta testowe agentow nie pokazuja sie w rankingach ani wyszukiwarce.
function isTestAccount(x){return !!x&&(/^(test[_-]|audit)/i.test(x.username||'')||/@example\.com$/i.test(x.email||''));}
// Lekka trasa na karte aktywnosci: max 80 punktow, tylko wlasciciel albo
// trasa nieprywatna. Wpis reczny nigdy nie ma trasy. Pelne punkty zostaja
// tylko w szczegolach aktywnosci.
function routePreview(a,me){
 if(a.manual||!Array.isArray(a.points)||a.points.length<2)return[];
 if(a.userId!==me.id&&a.routePrivate)return[];
 const step=Math.max(1,Math.ceil(a.points.length/80));
 const out=[];
 for(let i=0;i<a.points.length;i+=step)out.push({lat:+a.points[i].lat.toFixed(5),lng:+a.points[i].lng.toFixed(5)});
 const last=a.points[a.points.length-1];
 if((a.points.length-1)%step!==0)out.push({lat:+last.lat.toFixed(5),lng:+last.lng.toFixed(5)});
 return out;
}
function activityView(a,me){const owner=mem.users.find(u=>u.id===a.userId);const {points,...rest}=a;return{...rest,routePreview:routePreview(a,me),avatar:owner?owner.avatar:'',skin:owner?owner.skin:'podstawowy',character:owner?owner.character:'chlopak',kudosCount:mem.kudos.filter(k=>k.activityId===a.id).length,kudoed:mem.kudos.some(k=>k.activityId===a.id&&k.userId===me.id),commentsCount:mem.comments.filter(c=>c.activityId===a.id).length,comments:mem.comments.filter(c=>c.activityId===a.id).slice(-20).map(c=>{const cu=mem.users.find(x=>x.id===c.userId);return{...c,avatar:cu?cu.avatar:'',team:cu?cu.team:null,character:cu?cu.character:'chlopak',skin:cu?cu.skin:'podstawowy'};})};}
function periodStart(period){const d=new Date();if(period==='week'){d.setDate(d.getDate()-((d.getDay()+6)%7));d.setHours(0,0,0,0);return d.getTime();}if(period==='month')return new Date(d.getFullYear(),d.getMonth(),1).getTime();return 0;}
function challengesFor(u){const startW=periodStart('week'),startM=periodStart('month');
 const acts=creditedActs(u.id);
 const runKm=from=>acts.filter(a=>a.createdAt>=from&&a.discipline==='bieg').reduce((s,a)=>s+(a.creditedKm||0),0);
 const totalKm=from=>acts.filter(a=>a.createdAt>=from).reduce((s,a)=>s+(a.creditedKm||0),0);
 const count1km=from=>acts.filter(a=>a.createdAt>=from&&(a.creditedKm||0)>=1).length;
 const activeDays=from=>{const byDay={};acts.filter(a=>a.createdAt>=from).forEach(a=>{const k=new Date(a.createdAt).toDateString();byDay[k]=(byDay[k]||0)+(a.creditedKm||0);});
  return Object.values(byDay).filter(km=>km>=1).length;};
 const runDesc='Sam bieg',actDesc='Bieg, marsz albo rower, każda min. 1 km',totDesc='Wszystkie dyscypliny razem.',dayDesc='Dzień liczy się od 1 km aktywności';
 const defs=[
 {id:'w-bieg5',period:'week',name:'Przebiegnij 5 km',description:runDesc+', w tym tygodniu',target:5,value:runKm(startW),reward:15,xp:30},
 {id:'w-akt3',period:'week',name:'3 aktywności',description:actDesc,target:3,value:count1km(startW),reward:15,xp:30},
 {id:'w-km20',period:'week',name:'20 km łącznie',description:totDesc,target:20,value:totalKm(startW),reward:20,xp:40},
 {id:'m-bieg40',period:'month',name:'Przebiegnij 40 km',description:runDesc+', w tym miesiącu',target:40,value:runKm(startM),reward:60,xp:120},
 {id:'m-dni12',period:'month',name:'12 aktywnych dni',description:dayDesc,target:12,value:activeDays(startM),reward:50,xp:100},
 {id:'m-km100',period:'month',name:'100 km łącznie',description:totDesc,target:100,value:totalKm(startM),reward:70,xp:150},
 {id:'p-w-bieg15',period:'week',premium:true,name:'Przebiegnij 15 km',description:'Wyzwanie premium: sam bieg, w tym tygodniu.',target:15,value:runKm(startW),reward:40,xp:80},
 {id:'p-w-akt5',period:'week',premium:true,name:'5 aktywności',description:'Wyzwanie premium: '+actDesc,target:5,value:count1km(startW),reward:35,xp:70},
 {id:'p-w-km40',period:'week',premium:true,name:'40 km łącznie',description:'Wyzwanie premium: wszystkie dyscypliny razem.',target:40,value:totalKm(startW),reward:45,xp:90},
 {id:'p-m-bieg80',period:'month',premium:true,name:'Przebiegnij 80 km',description:'Wyzwanie premium: sam bieg, w tym miesiącu.',target:80,value:runKm(startM),reward:130,xp:260},
 {id:'p-m-dni20',period:'month',premium:true,name:'20 aktywnych dni',description:'Wyzwanie premium: '+dayDesc,target:20,value:activeDays(startM),reward:120,xp:240},
 {id:'p-m-km200',period:'month',premium:true,name:'200 km łącznie',description:'Wyzwanie premium: wszystkie dyscypliny razem.',target:200,value:totalKm(startM),reward:150,xp:300}];
 const localDate=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
 const weekKey='W'+localDate(startW),monthKey=localDate(startM).slice(0,7);
 return defs.map(c=>({...c,premium:!!c.premium,locked:!!c.premium&&!isPremium(u),value:+c.value.toFixed(2),done:c.value>=c.target,claimed:u.challengeClaims.includes(c.id+'|'+(c.period==='week'?weekKey:monthKey)),claimKey:c.id+'|'+(c.period==='week'?weekKey:monthKey)}));}
// ---------- pomocnicze: statystyki, rekordy, Premium, anti-cheat ----------
function dayStart(ts=now()){const d=new Date(ts);d.setHours(0,0,0,0);return d.getTime();}
function summarizeActs(acts){const byDiscipline={};for(const d of DISCIPLINES){const x=acts.filter(a=>a.discipline===d);byDiscipline[d]={activities:x.length,km:+x.reduce((s,a)=>s+(a.creditedKm||0),0).toFixed(2),durationSec:x.reduce((s,a)=>s+(a.durationSec||0),0)};}
 return{activities:acts.length,km:+acts.reduce((s,a)=>s+(a.creditedKm||0),0).toFixed(2),durationSec:acts.reduce((s,a)=>s+(a.durationSec||0),0),byDiscipline};}
function recordsFor(u){const acts=creditedActs(u.id);const byDay={};acts.forEach(a=>{const k=new Date(a.createdAt).toDateString();byDay[k]=(byDay[k]||0)+(a.creditedKm||0);});
 const pick=(fn)=>acts.length?acts.reduce((best,a)=>fn(a)>fn(best)?a:best):null;
 const longest=pick(a=>a.creditedKm||0),longestTime=pick(a=>a.durationSec||0);
 const pace=a=>(a.creditedKm>0.2&&a.durationSec>0)?a.durationSec/60/a.creditedKm:Infinity;
 const fastest=acts.filter(a=>pace(a)<Infinity).sort((x,y)=>pace(x)-pace(y))[0]||null;
 const perDiscipline={};for(const d of DISCIPLINES){const x=acts.filter(a=>a.discipline===d);const l=x.length?x.reduce((b,a)=>(a.creditedKm||0)>(b.creditedKm||0)?a:b):null;const f=x.filter(a=>pace(a)<Infinity).sort((p,q)=>pace(p)-pace(q))[0]||null;perDiscipline[d]={longestKm:l?+(l.creditedKm||0).toFixed(2):0,bestPaceMinPerKm:f?+pace(f).toFixed(2):null,totalKm:+x.reduce((s,a)=>s+(a.creditedKm||0),0).toFixed(2)};}
 return{longestKm:longest?+(longest.creditedKm||0).toFixed(2):0,longestDurationSec:longestTime?longestTime.durationSec||0:0,bestPaceMinPerKm:fastest?+pace(fastest).toFixed(2):null,bestDayKm:+Math.max(0,...Object.values(byDay)).toFixed(2),zoneTakeovers:acts.filter(a=>a.tookOver).length,perDiscipline};}
function statsSummary(u){const acts=creditedActs(u.id);return{today:summarizeActs(acts.filter(a=>a.createdAt>=dayStart())),week:summarizeActs(acts.filter(a=>a.createdAt>=periodStart('week'))),month:summarizeActs(acts.filter(a=>a.createdAt>=periodStart('month'))),total:summarizeActs(acts),streak:statsFor(u.id).streak,weeklyGoal:weeklyProgress(u),records:recordsFor(u),badges:statsFor(u.id).badges,premiumBadges:statsFor(u.id).premiumBadges};}
function requirePremium(req,res){const u=needUser(req,res);if(!u)return null;if(!isPremium(u)){send(res,403,{error:'Ta funkcja jest tylko dla Premium.',premiumRequired:true,adsEnabled:true});return null;}return u;}
// Anti-cheat: distanceKm to surowy dystans z punktów (zachowany zawsze),
// creditedKm pomija segmenty ponad limit prędkości, teleporty (>10 km
// między punktami), cofnięty/zerowy czas i punkty o słabej dokładności GPS.
function analyzePoints(points,discipline,durationSec){
 const pts=(Array.isArray(points)?points:[]).filter(p=>p&&isFinite(+p.lat)&&isFinite(+p.lng)&&Math.abs(+p.lat)<=90&&Math.abs(+p.lng)<=180).slice(0,10000).map(p=>({lat:+p.lat,lng:+p.lng,t:p.t?+p.t:(p.time?Date.parse(p.time):null),accuracy:p.accuracy!==undefined?+p.accuracy:null,break:p.break===true,alt:p.alt!==undefined?+p.alt:(p.ele!==undefined?+p.ele:(p.altitude!==undefined?+p.altitude:null))}));
 let distanceKm=0,creditedKm=0,rejectedKm=0,rejectedSegments=0,maxSpeedKmh=0;
 const spanSec=pts.length>1&&pts[0].t&&pts[pts.length-1].t?Math.max(0,(pts[pts.length-1].t-pts[0].t)/1000):0;
 const effDuration=Math.max(0,Math.min(+durationSec||0,12*3600))||Math.min(spanSec,12*3600);
 for(let i=1;i<pts.length;i++){const d=haversineKm(pts[i-1],pts[i]);
  /* Segment przez pauze/skok GPS (break) nigdy nie liczy sie do dystansu
     ani strefy: przemieszczenie w pauzie nie jest treningiem. */
  if(pts[i].break)continue;
  distanceKm+=d;
  let dtSec=null;
  if(pts[i].t&&pts[i-1].t)dtSec=(pts[i].t-pts[i-1].t)/1000;
  else if(effDuration>0&&pts.length>1)dtSec=effDuration/(pts.length-1);
  const speed=dtSec&&dtSec>0?d/(dtSec/3600):Infinity;
  const badAccuracy=(pts[i].accuracy!==null&&pts[i].accuracy>60)||(pts[i-1].accuracy!==null&&pts[i-1].accuracy>60);
  if(d>10||!dtSec||dtSec<=0||speed>SPEED_LIMIT[discipline]||badAccuracy){rejectedKm+=d;if(d>0.001)rejectedSegments++;}
  else{creditedKm+=d;if(isFinite(speed))maxSpeedKmh=Math.max(maxSpeedKmh,speed);}}
 if(effDuration>0)creditedKm=Math.min(creditedKm,SPEED_LIMIT[discipline]*effDuration/3600);
 const alts=pts.map(p=>p.alt).filter(v=>v!==null&&isFinite(v));
 let elevationGainM=0,elevationLossM=0;
 for(let i=1;i<pts.length;i++){if(pts[i].alt===null||pts[i-1].alt===null)continue;const d=pts[i].alt-pts[i-1].alt;if(d>0)elevationGainM+=d;else elevationLossM-=d;}
 return{points:pts,distanceKm,creditedKm,rejectedKm,rejectedSegments,maxSpeedKmh:+maxSpeedKmh.toFixed(1),durationSec:Math.round(effDuration),
  elevationGainM:Math.round(elevationGainM),elevationLossM:Math.round(elevationLossM),
  elevationMinM:alts.length?Math.round(Math.min(...alts)):null,elevationMaxM:alts.length?Math.round(Math.max(...alts)):null};}

// Klucz strefy: istniejacy wpis o tej samej nazwie bazowej w tym
// miescie i kraju wygrywa, zeby nie tworzyc duplikatow stref.
function resolveZoneKey(zoneName,city,country,fallbackKey=''){
 const base=zoneBaseName(zoneName||String(fallbackKey||'').split('|').pop());
 const existing=Object.entries(mem.zoneTotals).find(([,z])=>zoneBaseName(z.name)===base
  &&(!city||!z.city||normZoneText(z.city)===normZoneText(city))
  &&(!country||!z.country||normZoneText(z.country)===normZoneText(country)));
 if(existing)return existing[0];
 if(fallbackKey)return fallbackKey;
 return zoneName?`${country}|${city}|${zoneName}`.toLowerCase():'';
}
// Kilometry treningu podzielone na granice stref. Klient przysyla
// zoneBreakdown (udzial kazdej dzielnicy/wsi z przeciecia trasy
// z granicami), a serwer pilnuje anti-cheat: suma udzialow nigdy
// nie przekracza zaliczonych km policzonych z punktow GPS, wiec
// klient nie moze dopisac km do stref. Bez podzialu dziala stary
// tryb jednej strefy (zoneKey/zoneName, np. import GPX).
function zoneSharesFor(u,body,an,legacy){
 let shares=[];
 if(Array.isArray(body.zoneBreakdown)){
  const byKey=new Map();
  for(const raw of body.zoneBreakdown.slice(0,50)){
   if(!raw||typeof raw!=='object')continue;
   const name=zoneDisplayName(String(raw.zoneName||raw.name||'').slice(0,120));
   const km=+raw.km;
   if(!name||!isFinite(km)||km<=0)continue;
   const sCity=String(raw.city||legacy.city||'').slice(0,80);
   const sCountry=String(raw.country||legacy.country||u.country||'').slice(0,80);
   const key=resolveZoneKey(name,sCity,sCountry,String(raw.zoneKey||'').slice(0,160));
   if(!key)continue;
   const lat=isFinite(+raw.lat)&&Math.abs(+raw.lat)<=90?+raw.lat:null;
   const lng=isFinite(+raw.lng)&&Math.abs(+raw.lng)<=180?+raw.lng:null;
   const prev=byKey.get(key);
   if(prev)prev.km+=km;
   else byKey.set(key,{zoneKey:key,zoneName:name,city:sCity,country:sCountry,km,lat,lng});
  }
  shares=[...byKey.values()];
 }
 if(!shares.length&&legacy.zoneKey&&an.creditedKm>0)
  shares=[{zoneKey:legacy.zoneKey,zoneName:legacy.zoneName,city:legacy.city,country:legacy.country,km:an.creditedKm,lat:an.points[0]?.lat??null,lng:an.points[0]?.lng??null}];
 const total=shares.reduce((sum,x)=>sum+x.km,0);
 if(total>an.creditedKm&&total>0){const scale=an.creditedKm/total;shares.forEach(x=>{x.km*=scale;});}
 return shares.filter(x=>x.km>0.005).sort((a,b)=>b.km-a.km);
}
function createActivity(u,body,source='gps'){
 const discipline=body.discipline;
 let zoneKey=String(body.zoneKey||'').slice(0,160);
 const zoneName=zoneDisplayName(String(body.zoneName||body.district||'').slice(0,120)),city=String(body.city||'').slice(0,80),country=String(body.country||u.country||'').slice(0,80);
 // Klient moze przyslac nazwe z numerem ("Złotniki 2") albo inny klucz tej
 // samej strefy: dolicz kilometry do istniejacego wpisu o tej samej nazwie
 // bazowej w tym miescie, zamiast tworzyc kolejny duplikat w bazie.
 if(zoneKey||zoneName){
  const base=zoneBaseName(zoneName||zoneKey.split('|').pop());
  const existing=Object.entries(mem.zoneTotals).find(([,z])=>zoneBaseName(z.name)===base
   &&(!city||!z.city||normZoneText(z.city)===normZoneText(city))
   &&(!country||!z.country||normZoneText(z.country)===normZoneText(country)));
  if(existing)zoneKey=existing[0];
  else if(!zoneKey&&zoneName)zoneKey=`${country}|${city}|${zoneName}`.toLowerCase();
 }
 if(source==='manual'){
  const distanceKm=Math.max(0,Math.min(+body.distanceKm||0,1000));
  const activity={id:uid(),userId:u.id,username:u.username,team:u.team,discipline,source:'manual',manual:true,title:String(body.title||'').slice(0,120),distanceKm:+distanceKm.toFixed(3),creditedKm:0,durationSec:Math.max(0,Math.min(+body.durationSec||0,12*3600)),zoneKey:null,zoneName:zoneName||null,city:city||null,country,tookOver:false,routePrivate:true,published:false,points:[],createdAt:body.date&&isFinite(Date.parse(body.date))?Math.min(Date.parse(body.date),now()):now()};
  mem.activities.unshift(activity);mem.activities=mem.activities.slice(0,3000);saveSoon();
  return{activity,zone:null,zones:[],tookOver:false,tookOverZones:[],xpGain:0};}
 const an=analyzePoints(body.points,discipline,body.durationSec);
 // Kazda strefa z podzialu dostaje tylko swoje kilometry z trasy,
 // przejmowanie i historia licza sie osobno dla kazdej z nich.
 const shares=body.published!==false&&an.creditedKm>0
  ?zoneSharesFor(u,body,an,{zoneKey,zoneName,city,country}):[];
 let zone=null,tookOver=false;
 const zones=[],tookOverZones=[];
 for(const share of shares){
  const key=share.zoneKey;
  if(!mem.zoneTotals[key])mem.zoneTotals[key]={name:share.zoneName||key,city:share.city,country:share.country,lat:share.lat,lng:share.lng,totals:emptyTeamTotals(),byDiscipline:{marsz:emptyTeamTotals(),bieg:emptyTeamTotals(),rower:emptyTeamTotals()},owner:null,ownerByDiscipline:{marsz:null,bieg:null,rower:null}};
  const z=mem.zoneTotals[key];
  if(share.zoneName)z.name=share.zoneName;
  if(share.city)z.city=share.city;
  if(share.country)z.country=share.country;
  if(z.lat==null)z.lat=share.lat;
  if(z.lng==null)z.lng=share.lng;
  const before=zoneOwner(key,discipline);
  const beforeMine=z.byDiscipline[discipline][u.team]||0;
  const beforeGap=before&&before.team!==u.team?before.km-beforeMine:null;
  z.byDiscipline[discipline][u.team]=beforeMine+share.km;
  z.totals[u.team]=(z.totals[u.team]||0)+share.km;
  const after=zoneOwner(key,discipline);
  z.ownerByDiscipline=z.ownerByDiscipline||{};
  if(after)z.ownerByDiscipline[discipline]=after.team;
  const allOwner=zoneOwner(key);
  if(allOwner)z.owner=allOwner.team;
  const shareTookOver=!!after&&after.team===u.team&&(!before||before.team!==u.team);
  const view={...zoneView(key,discipline),creditedKm:+share.km.toFixed(3),tookOver:shareTookOver};
  zones.push(view);
  if(shareTookOver){tookOver=true;tookOverZones.push(view.name);}
  if(shareTookOver){mem.zoneHistory.unshift({id:uid(),zoneKey:key,zoneName:view.name,city:share.city,country:share.country,team:u.team,discipline,username:u.username,character:u.character,skin:u.skin,createdAt:now()});
   notify(u.id,`Przejąłeś strefę ${view.name} (${discipline}) dla drużyny ${TEAM_LABEL[u.team]}.`,'zone_takeover',{zoneKey:key,discipline});
   if(before)mem.users.filter(x=>x.team===before.team&&x.id!==u.id).forEach(x=>notify(x.id,`Drużyna ${TEAM_LABEL[u.team]} przejęła strefę ${view.name} (${discipline}).`,'zone_lost',{zoneKey:key,discipline}));}
  else if(before&&before.team!==u.team&&after&&after.team===before.team){
   const afterGap=after.km-(z.byDiscipline[discipline][u.team]||0);
   for(const threshold of[5,1])if(beforeGap>threshold&&afterGap<=threshold&&afterGap>0)
    mem.users.filter(x=>x.team===before.team&&x.id!==u.id).forEach(x=>notify(x.id,`Atak na strefę ${view.name} (${discipline}): drużynie ${TEAM_LABEL[u.team]} brakuje ok. ${afterGap.toFixed(1)} km do przejęcia.`,'zone_attack',{zoneKey:key,discipline,gapKm:+afterGap.toFixed(2)}));}
 }
 zone=zones[0]||null;
 const zoneCreditedKm=shares.reduce((sum,x)=>sum+x.km,0);
 const XP_RATE={bieg:10,marsz:6,rower:3};
 const xpGain=Math.min(250,Math.round(an.creditedKm*(XP_RATE[discipline]||10))+Math.floor((an.elevationGainM||0)/10)+(tookOver?25:0));u.xp+=xpGain;
 const activity={id:uid(),userId:u.id,username:u.username,team:u.team,discipline,source,manual:false,title:String(body.title||'').slice(0,120),distanceKm:+an.distanceKm.toFixed(3),creditedKm:+an.creditedKm.toFixed(3),rejectedKm:+an.rejectedKm.toFixed(3),rejectedSegments:an.rejectedSegments,durationSec:an.durationSec,zoneKey:shares[0]?.zoneKey||zoneKey||null,zoneName:shares[0]?.zoneName||zoneName||null,city:city||null,country,tookOver,tookOverZones,zoneBreakdown:shares.map(x=>({zoneKey:x.zoneKey,zoneName:x.zoneName,city:x.city,country:x.country,km:+x.km.toFixed(3)})),zoneCredited:shares.length>0,zoneCreditedKm:+zoneCreditedKm.toFixed(3),published:body.published!==false,routePrivate:u.settings.routePrivate,xpGain,calories:Math.max(1,Math.round(an.creditedKm*(u.weightKg||70)*(discipline==='rower'?0.45:discipline==='marsz'?0.75:1.05))),maxSpeedKmh:an.maxSpeedKmh,elevationGainM:an.elevationGainM,elevationLossM:an.elevationLossM,elevationMinM:an.elevationMinM,elevationMaxM:an.elevationMaxM,points:an.points.map(p=>({lat:p.lat,lng:p.lng,t:p.t||null,alt:p.alt??null})),createdAt:source==='import'?(body.date&&isFinite(Date.parse(body.date))?Math.min(Date.parse(body.date),now()):(an.points.find(p=>p.t)?.t?Math.min(an.points.find(p=>p.t).t,now()):now())):now()};
 mem.activities.unshift(activity);mem.activities=mem.activities.slice(0,3000);
 // Powiadomienie o serii: raz dziennie, gdy seria rośnie.
 const streak=statsFor(u.id).streak,todayKey=new Date().toISOString().slice(0,10);
 if(an.creditedKm>0&&streak>=2&&u.streakNotified[todayKey]!==streak){u.streakNotified={[todayKey]:streak};notify(u.id,`Seria ${streak} dni z rzędu. Tak trzymaj!`,'streak',{streak});}
 saveSoon();
 return{activity,zone,zones,tookOver,tookOverZones,xpGain};}
// Parsowanie GPX/TCX po stronie serwera (treść pliku z klienta).
function parseGpx(content){const pts=[];const re=/<trkpt\b[^>]*\blat="([-\d.]+)"[^>]*\blon="([-\d.]+)"[^>]*>([\s\S]*?)<\/trkpt>|<trkpt\b[^>]*\blon="([-\d.]+)"[^>]*\blat="([-\d.]+)"[^>]*>([\s\S]*?)<\/trkpt>|<trkpt\b[^>]*\blat="([-\d.]+)"[^>]*\blon="([-\d.]+)"[^>]*\/>/g;let m;
 while((m=re.exec(content))){const lat=+(m[1]||m[5]||m[7]),lng=+(m[2]||m[4]||m[8]);const inner=m[3]||m[6]||'';const tm=inner.match(/<time>([^<]+)<\/time>/);const ele=inner.match(/<ele>([-\d.]+)<\/ele>/);if(isFinite(lat)&&isFinite(lng))pts.push({lat,lng,t:tm?Date.parse(tm[1]):null,alt:ele?+ele[1]:null});}
 const type=(content.match(/<type>([^<]+)<\/type>/)||[])[1]||'';return{points:pts,sport:type};}
function parseTcx(content){const pts=[];const re=/<Trackpoint>([\s\S]*?)<\/Trackpoint>/g;let m;
 while((m=re.exec(content))){const b=m[1];const lat=(b.match(/<LatitudeDegrees>([-\d.]+)<\/LatitudeDegrees>/)||[])[1];const lng=(b.match(/<LongitudeDegrees>([-\d.]+)<\/LongitudeDegrees>/)||[])[1];const tm=(b.match(/<Time>([^<]+)<\/Time>/)||[])[1];const alt=(b.match(/<AltitudeMeters>([-\d.]+)<\/AltitudeMeters>/)||[])[1];if(lat!==undefined&&lng!==undefined)pts.push({lat:+lat,lng:+lng,t:tm?Date.parse(tm):null,alt:alt!==undefined?+alt:null});}
 const sport=(content.match(/<Activity Sport="([^"]+)"/)||[])[1]||'';return{points:pts,sport};}
function disciplineFromSport(s){s=String(s||'').toLowerCase();if(/bik|cycl|rower/.test(s))return'rower';if(/walk|hik|marsz/.test(s))return'marsz';if(/run|bieg/.test(s))return'bieg';return null;}
function validDateOfBirth(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v||'')))return false;const d=new Date(v+'T00:00:00Z');return !isNaN(d)&&d.getTime()<now()&&d.getUTCFullYear()>1900;}
// Plan treningowy Premium 5K-42K (regułowy, deterministyczny).
function trainingPlan(body,u){const raw=String(body.goal||body.distanceKm||'10k').toLowerCase().replace(',','.');const num=parseFloat(raw);
 const goalKm=[5,10,21.1,42.2].reduce((b,x)=>Math.abs(x-num)<Math.abs(b-num)?x:b,10);
 const weeks=Math.max(4,Math.min(24,+body.weeks||(goalKm<=5?6:goalKm<=10?8:goalKm<=21.1?12:16)));
 const daysPerWeek=Math.max(2,Math.min(6,+body.daysPerWeek||(goalKm>=42?5:4)));
 const level=['poczatkujacy','sredni','zaawansowany'].includes(body.level)?body.level:'sredni';
 const base=level==='poczatkujacy'?0.7:level==='zaawansowany'?1.3:1;
 const planWeeks=[];
 for(let w=1;w<=weeks;w++){const taper=w>weeks-2;const progress=w/weeks;
  const longKm=+(Math.min(goalKm*(goalKm>=42?0.75:0.9),goalKm*0.35+goalKm*0.6*progress)*base*(taper?0.6:1)).toFixed(1);
  const easyKm=+(Math.max(2,goalKm*0.25*base*(taper?0.7:1))).toFixed(1);
  const qualityKm=+(Math.max(2,goalKm*0.3*base*(taper?0.6:1))).toFixed(1);
  const sessions=[{type:'łatwy bieg/marsz',km:easyKm,note:'Spokojne tempo, możesz rozmawiać.'},{type:w%2?'interwały':'tempo',km:qualityKm,note:w%2?'6-10 x 400 m szybko, przerwa 200 m truchtu.':'Środek w tempie startowym.'}];
  if(daysPerWeek>=4)sessions.push({type:'łatwy bieg',km:easyKm,note:'Regeneracja, bez ścigania.'});
  if(daysPerWeek>=5)sessions.push({type:'siła / mobilność',km:0,note:'20-30 min: przysiady, wykroki, core.'});
  if(daysPerWeek>=6)sessions.push({type:'łatwy bieg',km:+(easyKm*0.8).toFixed(1),note:'Krótko i lekko.'});
  sessions.push({type:'długi bieg',km:longKm,note:taper?'Skracamy przed startem.':'Najdłuższy trening tygodnia, spokojnie.'});
  planWeeks.push({week:w,totalKm:+sessions.reduce((s,x)=>s+x.km,0).toFixed(1),sessions});}
 return{goalKm,goalLabel:goalKm>=42?'42K (maraton)':goalKm>=21?'21K (półmaraton)':goalKm+'K',weeks,daysPerWeek,level,planWeeks,createdAt:now(),note:'Plan regułowy TRAZEN Premium. Przy bólu odpuść i skonsultuj się z lekarzem lub fizjoterapeutą.'};}
// Czat AI Premium: regułowy trener/dieta (bez zewnętrznego modelu).
function coachReply(u,message){const m=String(message||'').toLowerCase();const st=statsSummary(u);
 const has=(...ws)=>ws.some(w=>m.includes(w));
 if(has('diet',' eat','eating','food','protein','calorie','jedz','kalori','bialk','białk','posiłek','posilek'))return`Dieta pod trening: celuj w ok. ${u.weightKg?Math.round(u.weightKg*1.6)+' g białka dziennie':'1,6 g białka na kg masy ciała dziennie'}, węglowodany głównie wokół treningu, warzywa do każdego posiłku i woda przez cały dzień. Po długim treningu zjedz białko + węglowodany w ciągu godziny. To ogólne wskazówki, nie porada medyczna.`;
 if(has('pain','hurt','knee','injur','bol','ból','kolan','kontuzj','uraz'))return'Przy bólu nie trenuj przez ból. Zrób 2-3 dni przerwy, lód i lekką mobilność; jeśli ból wraca albo jest ostry, idź do lekarza lub fizjoterapeuty. Wróć od marszu i krótkich, łatwych treningów.';
 if(has('pace','faster','speed','record','tempo','szybciej','prędkość','predkosc','rekord'))return`Żeby biegać szybciej: 80% kilometrów spokojnie, raz w tygodniu interwały (np. 8 x 400 m), raz długi bieg. Twój najlepszy pace to ${st.records.bestPaceMinPerKm?st.records.bestPaceMinPerKm+' min/km':'jeszcze nieznany, zrób trening z GPS'}. Nie dokładaj wszystkiego naraz, max +10% kilometrów tygodniowo.`;
 if(has('plan','marathon','maraton','polmaraton','półmaraton','5k','10k','21k','42k','przygotow'))return'Masz w Premium plan treningowy 5K, 10K, 21K i 42K: otwórz plan, wybierz dystans i liczbę dni w tygodniu. Klucz: regularność, jeden długi trening tygodniowo i taper przed startem.';
 if(has('bike','cycl','rower'))return'Na rowerze buduj bazę długimi, spokojnymi jazdami i dokładaj podjazdy raz w tygodniu. Pamiętaj o kasku, światłach i piciu co 15-20 minut.';
 if(has('walk','marsz','chodzeni','krok'))return'Marsz też liczy się w TRAZEN i przejmuje strefy w swojej dyscyplinie. Celuj w 30-45 minut żwawego marszu, dokładaj 5 minut tygodniowo.';
 if(has('goal','week','cel','tydzien','tydzień'))return`Twój cel tygodniowy: ${st.weeklyGoal.goalKm} km, zrobione ${st.weeklyGoal.doneKm} km (${st.weeklyGoal.percent}%). Zostało ${st.weeklyGoal.remainingKm} km. Rozłóż to na 2-3 spokojne treningi.`;
 if(has('streak','motivat','lazy','seria','motywac','nie chce','lenistw'))return`Masz serię ${st.streak} dni. Dziś wystarczy krótki, łatwy trening, żeby ją utrzymać. Najtrudniejsze jest wyjście z domu, reszta idzie sama.`;
 return`Cześć ${u.username}! W tym tygodniu masz ${st.week.km} km, seria ${st.streak} dni, cel ${st.weeklyGoal.doneKm}/${st.weeklyGoal.goalKm} km. Zapytaj mnie o plan, tempo, dietę, rower, marsz albo ból, a podpowiem konkretnie.`;}
function routePlanCalc(u,body){const pts=(Array.isArray(body.points)?body.points:[]).filter(p=>p&&isFinite(+p.lat)&&isFinite(+p.lng)&&Math.abs(+p.lat)<=90&&Math.abs(+p.lng)<=180).slice(0,500).map(p=>({lat:+p.lat,lng:+p.lng,name:String(p.name||'').slice(0,80)}));
 if(pts.length<2)return null;const segments=[];let total=0;
 for(let i=1;i<pts.length;i++){const d=haversineKm(pts[i-1],pts[i]);total+=d;segments.push({from:i-1,to:i,km:+d.toFixed(3)});}
 const discipline=DISCIPLINES.includes(body.discipline)?body.discipline:'bieg';
 const speedKmh=Math.max(1,Math.min(SPEED_LIMIT[discipline],+body.speedKmh||(discipline==='rower'?22:discipline==='marsz'?5.5:10)));
 return{id:uid(),name:String(body.name||'Moja trasa').slice(0,80),discipline,points:pts,segments,distanceKm:+total.toFixed(3),speedKmh,estimatedDurationSec:Math.round(total/speedKmh*3600),createdAt:now()};}
// Top 3 kraju miesięcznie: Premium 30 dni, idempotentnie per miesiąc+kraj+gracz.
function runTop3Awards(month){const [y,mo]=month.split('-').map(Number);const from=new Date(y,mo-1,1).getTime(),to=new Date(y,mo,1).getTime();
 const byCountry={};
 for(const u of mem.users){if(u.moderator||isTestAccount(u))continue;const km=creditedActs(u.id).filter(a=>a.createdAt>=from&&a.createdAt<to&&normZoneText(a.country||u.country)===normZoneText(u.country||'Polska')).reduce((s,a)=>s+(a.creditedKm||0),0);if(km<=0)continue;const key=(u.country||'Polska').trim().toLowerCase();(byCountry[key]=byCountry[key]||{country:u.country||'Polska',rows:[]}).rows.push({u,km:+km.toFixed(2)});}
 const granted=[],skipped=[];
 for(const{country,rows}of Object.values(byCountry)){rows.sort((a,b)=>b.km-a.km);const already=mem.premiumAwards.filter(a=>a.month===month&&a.country.toLowerCase()===country.toLowerCase());
  rows.slice(0,3).forEach((row,i)=>{const rank=i+1;if(already.length>=3&&!already.some(a=>a.userId===row.u.id)){skipped.push({username:row.u.username,country,rank,km:row.km,reason:'lista zwycięzców miesiąca zamknięta'});return;}
   if(mem.premiumAwards.some(a=>a.month===month&&a.country.toLowerCase()===country.toLowerCase()&&a.userId===row.u.id)){skipped.push({username:row.u.username,country,rank,km:row.km,reason:'już przyznane'});return;}
   row.u.premiumUntil=Math.max(now(),row.u.premiumUntil||0)+30*24*3600e3;
   const award={id:uid(),month,country,userId:row.u.id,username:row.u.username,rank,km:row.km,days:30,grantedAt:now(),premiumUntil:row.u.premiumUntil};
   mem.premiumAwards.push(award);granted.push(award);
   notify(row.u.id,`Top ${rank} rankingu miesięcznego (${country}): Premium na 30 dni za darmo.`,'premium_award',{month,rank,country});});}
 saveSoon();return{month,granted,skipped};}

function runCityRankingAwards(){
 const periods=[];
 const weekFrom=periodStart('week')-7*24*3600e3;
 periods.push({kind:'week',key:'W'+new Date(weekFrom).toISOString().slice(0,10),from:weekFrom,to:weekFrom+7*24*3600e3,rewards:[20,12,8]});
 const d=new Date();const monthFrom=new Date(d.getFullYear(),d.getMonth()-1,1).getTime(),monthTo=new Date(d.getFullYear(),d.getMonth(),1).getTime();
 periods.push({kind:'month',key:new Date(monthFrom).getFullYear()+'-'+String(new Date(monthFrom).getMonth()+1).padStart(2,'0'),from:monthFrom,to:monthTo,rewards:[250,150,100,40,40,40,40,40,40,40]});
 const granted=[];
 for(const per of periods){
  const byCity={};
  for(const u of mem.users){if(u.moderator||isTestAccount(u)||!u.city)continue;
   const km=creditedActs(u.id).filter(a=>a.createdAt>=per.from&&a.createdAt<per.to&&normZoneText(a.city||u.city)===normZoneText(u.city)).reduce((sum,a)=>sum+(a.creditedKm||0),0);
   if(km<=0)continue;const key=normZoneText(u.country||'Polska')+'|'+normZoneText(u.city);
   (byCity[key]=byCity[key]||{city:u.city,country:u.country||'Polska',rows:[]}).rows.push({u,km:+km.toFixed(2)});}
  for(const{city,country,rows}of Object.values(byCity)){rows.sort((a,b)=>b.km-a.km);
   const already=mem.cityAwards.filter(a=>a.kind===per.kind&&a.periodKey===per.key&&normZoneText(a.city)===normZoneText(city)&&normZoneText(a.country)===normZoneText(country));
   rows.slice(0,per.rewards.length).forEach((row,i)=>{
    if(already.some(a=>a.userId===row.u.id)||already.length>=per.rewards.length)return;
    const reward=per.rewards[i];row.u.trazki+=reward;
    const award={id:uid(),kind:per.kind,periodKey:per.key,city,country,userId:row.u.id,username:row.u.username,rank:i+1,km:row.km,reward,grantedAt:now()};
    mem.cityAwards.push(award);granted.push(award);
    notify(row.u.id,`Ranking miasta ${city} (${per.kind==='week'?'tydzień':'miesiąc'}): #${i+1}, +${reward} TRAZKÓW.`,'city_ranking_award',{city,rank:i+1,reward});});}}
 if(granted.length)saveSoon();return granted;}
function runDueAwards(){try{runCityRankingAwards();const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-1);runTop3Awards(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'));}catch{}}
const availabilityHits=new Map();
function availabilityLimited(req){const ip=req.socket?.remoteAddress||'unknown';const limit=Math.max(5,+process.env.AVAILABILITY_LIMIT||30);const t=now();const hits=(availabilityHits.get(ip)||[]).filter(x=>t-x<60e3);hits.push(t);availabilityHits.set(ip,hits);return hits.length>limit;}


// Region ogladany w Strefach (miasto + 25 km), nie miasto konta:
// podglad Krakowa ma podium i ranking Krakowa, tak jak gracze na zywo.
function regionFilter(url){const city=(url.searchParams.get('city')||'').trim(),country=(url.searchParams.get('country')||'').trim();
 const lat=parseFloat(url.searchParams.get('lat')),lng=parseFloat(url.searchParams.get('lng'));
 const center=isFinite(lat)&&isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180?{lat,lng}:null;
 const near=pt=>!!(center&&pt&&isFinite(+pt.lat)&&isFinite(+pt.lng)&&haversineKm(center,{lat:+pt.lat,lng:+pt.lng})<=25);
 const cityOk=v=>!city||normZoneText(v)===normZoneText(city);
 const countryOk=v=>!country||normZoneText(v)===normZoneText(country)||(city&&!v);
 return{city,country,center,
  activity:a=>(!city&&!country&&!center)||near(a.points?.[0])||(cityOk(a.city)&&countryOk(a.country)),
  zone:z=>(!city&&!country&&!center)||near(z)||(cityOk(z.city)&&countryOk(z.country)),
  profile:x=>(!city&&!country)||(cityOk(x.city)&&countryOk(x.country))};}
function teamPodium(url){const period=url.searchParams.get('period')||'all',disc=url.searchParams.get('discipline')||'all',from=periodStart(period);
 const region=regionFilter(url);
 const acts=mem.activities.filter(a=>!a.manual&&a.createdAt>=from&&region.activity(a));
 const perDiscipline={};
 for(const d of DISCIPLINES){perDiscipline[d]=TEAMS.map(team=>{const km=acts.filter(a=>a.team===team&&a.discipline===d).reduce((sum,a)=>sum+(a.creditedKm||0),0);
  const players=new Set(acts.filter(a=>a.team===team&&a.discipline===d).map(a=>a.userId)).size;
  const zonesHeld=Object.keys(mem.zoneTotals).filter(k=>region.zone(mem.zoneTotals[k])&&zoneOwner(k,d)?.team===team).length;
  return{team,teamLabel:TEAM_LABEL[team],discipline:d,km:+km.toFixed(2),players,zonesHeld};}).sort((a,b)=>b.km-a.km).map((x,i)=>({...x,rank:i+1}));}
 const teams=disc!=='all'&&DISCIPLINES.includes(disc)?perDiscipline[disc]:TEAMS.map(team=>{const km=acts.filter(a=>a.team===team).reduce((sum,a)=>sum+(a.creditedKm||0),0);return{team,teamLabel:TEAM_LABEL[team],km:+km.toFixed(2)};}).sort((a,b)=>b.km-a.km).map((x,i)=>({...x,rank:i+1}));
 return{teams,podium:teams.slice(0,3),perDiscipline,period,discipline:disc,city:region.city||null,country:region.country||null};}
function deleteActivity(u,activityId){const a=mem.activities.find(x=>x.id===activityId);if(!a)return{ok:false,status:404,error:'Nie ma takiej aktywności.'};
 if(a.userId!==u.id)return{ok:false,status:403,error:'Możesz usunąć tylko własną aktywność.'};
 if(!a.manual&&a.zoneCredited!==false){
  const shares=Array.isArray(a.zoneBreakdown)&&a.zoneBreakdown.length
   ?a.zoneBreakdown.map(x=>({zoneKey:x.zoneKey,km:+x.km||0})).filter(x=>x.zoneKey&&x.km>0)
   :(a.zoneKey&&((a.zoneCreditedKm??a.creditedKm)||0)>0?[{zoneKey:a.zoneKey,km:a.zoneCreditedKm??a.creditedKm}]:[]);
  for(const share of shares){const z=mem.zoneTotals[share.zoneKey];if(!z)continue;
   z.byDiscipline[a.discipline][u.team]=Math.max(0,(z.byDiscipline[a.discipline][u.team]||0)-share.km);
   z.totals[u.team]=Math.max(0,(z.totals[u.team]||0)-share.km);
   z.ownerByDiscipline=z.ownerByDiscipline||{};const od=zoneOwner(share.zoneKey,a.discipline);z.ownerByDiscipline[a.discipline]=od?od.team:null;const ao=zoneOwner(share.zoneKey);z.owner=ao?ao.team:null;}}
 if(!a.manual)u.xp=Math.max(0,u.xp-(a.xpGain??(Math.round((a.creditedKm||0)*({bieg:10,marsz:6,rower:3}[a.discipline]||10))+(a.tookOver?25:0))));
 mem.activities=mem.activities.filter(x=>x.id!==a.id);
 mem.kudos=mem.kudos.filter(k=>k.activityId!==a.id);mem.comments=mem.comments.filter(c=>c.activityId!==a.id);
 saveSoon();return{ok:true};}
function canViewActivity(u,a){return a.userId===u.id||(!a.manual&&a.published!==false&&areFriends(u.id,a.userId));}
function activityDetail(a,u){const view=activityView(a,u);const owner=mem.users.find(x=>x.id===a.userId);
 const showPoints=a.userId===u.id||!a.routePrivate;
 return{...view,points:showPoints?(a.points||[]):[],routePrivate:!!a.routePrivate,paceMinPerKm:a.creditedKm>0&&a.durationSec?+(a.durationSec/60/a.creditedKm).toFixed(2):null,speedKmh:a.durationSec?+(((a.creditedKm||a.distanceKm||0)/(a.durationSec/3600))).toFixed(2):null,owner:owner?publicProfile(owner,u):null};}
function activityGpx(a){const esc=x=>String(x).replace(/[<>&"]/g,'');const pts=(a.points||[]).map(p=>`    <trkpt lat="${p.lat}" lon="${p.lng}">${p.alt!=null?`<ele>${p.alt}</ele>`:''}${p.t?`<time>${new Date(p.t).toISOString()}</time>`:''}</trkpt>`).join('\n');
 return`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="TRAZEN" xmlns="http://www.topografix.com/GPX/1/1">\n  <trk><name>${esc(a.title||a.zoneName||'TRAZEN '+a.discipline)}</name><type>${a.discipline}</type><trkseg>\n${pts}\n  </trkseg></trk>\n</gpx>\n`;}
function availability(req,res,email,username){
 if(availabilityLimited(req))return send(res,429,{error:'Za dużo sprawdzeń. Poczekaj minutę.'});
 const out={};
 if(email!==undefined&&email!==null&&String(email).trim()!==''){const e=String(email).trim();const valid=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);out.email={value:e,valid,available:valid&&!mem.users.some(u=>u.email.toLowerCase()===e.toLowerCase())};}
 if(username!==undefined&&username!==null&&String(username).trim()!==''){const n=String(username).trim();const valid=/^[\p{L}\p{N}_.-]{3,24}$/u.test(n)&&!isBadUsername(n);out.username={value:n,valid,available:valid&&!mem.users.some(u=>u.username.toLowerCase()===n.toLowerCase())};}
 if(!out.email&&!out.username)return send(res,400,{error:'Podaj e-mail albo nazwę użytkownika.'});
 send(res,200,out);}

function httpsJson(url,opts={},timeoutMs=18000){return new Promise((resolve,reject)=>{
 const u=new URL(url);const body=opts.body||null;
 const req=https.request({hostname:u.hostname,path:u.pathname+u.search,method:opts.method||'GET',
  headers:{'User-Agent':'TRAZEN-web/1.0 (https://trazen-web.onrender.com)','Accept':'application/json',...(opts.headers||{}),...(body?{'Content-Length':Buffer.byteLength(body)}:{})},
  timeout:timeoutMs},res=>{const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>{
   const text=Buffer.concat(chunks).toString('utf8');
   if(res.statusCode<200||res.statusCode>=300)return reject(new Error('http '+res.statusCode+' '+u.hostname+' '+text.slice(0,120)));
   try{resolve(JSON.parse(text));}catch(e){reject(new Error('zly JSON z '+u.hostname));}});});
 req.on('timeout',()=>req.destroy(new Error('timeout '+u.hostname)));
 req.on('error',reject);if(body)req.write(body);req.end();});}
async function fetchJson(url,opts={},timeoutMs=18000,mode='both'){
 // Najpierw globalny fetch; gdy na Render odmawia od razu (granice i pogoda
 // padaly w ~1,6 s), zapasowo pobieramy przez https z Node.
 let e1=null;
 if(typeof fetch==='function'){
  const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),timeoutMs);
  try{const r=await fetch(url,{...opts,signal:ctrl.signal,headers:{'User-Agent':'TRAZEN-web/1.0 (https://trazen-web.onrender.com)',...(opts.headers||{})}});
   if(!r.ok)throw new Error('http '+r.status+' '+new URL(url).hostname);
   return await r.json();}catch(e){e1=e;}finally{clearTimeout(t);}}
 if(mode==='fetch')throw e1||new Error('fetch niedostępny');
 try{return await httpsJson(url,opts,timeoutMs);}
 catch(e2){throw new Error((e1?e1.message+' | ':'')+'https: '+e2.message);}}
const weatherCache=new Map();
async function fetchWeather(lat,lng){
 const key=lat.toFixed(2)+','+lng.toFixed(2);const hit=weatherCache.get(key);
 if(hit&&Date.now()-hit.at<30*60e3)return{...hit.data,cached:true};
 const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&forecast_days=3&timezone=auto`;
 const d=await fetchJson(url,{},Math.max(1000,+process.env.WEATHER_TIMEOUT_MS||10000));const c=d.current||{};
  const out={source:'Open-Meteo (bez klucza)',cached:false,lat,lng,current:{tempC:c.temperature_2m??null,apparentTempC:c.apparent_temperature??null,humidityPercent:c.relative_humidity_2m??null,precipitationMm:c.precipitation??null,weatherCode:c.weather_code??null,windKmh:c.wind_speed_10m??null,time:c.time||null},daily:(d.daily?.time||[]).map((date,i)=>({date,tempMaxC:d.daily.temperature_2m_max?.[i]??null,tempMinC:d.daily.temperature_2m_min?.[i]??null,precipitationProbabilityPercent:d.daily.precipitation_probability_max?.[i]??null,weatherCode:d.daily.weather_code?.[i]??null})),advice:weatherAdvice(c)};
  weatherCache.set(key,{at:Date.now(),data:out});return out;
}
function weatherAdvice(c){const t=c.temperature_2m,wind=c.wind_speed_10m,prec=c.precipitation;
 if(prec>1)return'Pada: wodoodporna kurtka, uważaj na śliskie nawierzchnie.';
 if(t!==undefined&&t<0)return'Mróz: warstwy, czapka i rękawiczki, rozgrzewka w domu.';
 if(t!==undefined&&t>28)return'Upał: woda, czapka, trening rano albo wieczorem.';
 if(wind>35)return'Silny wiatr: wybierz osłoniętą trasę, na rowerze uważaj na podmuchy.';
 return'Dobre warunki na trening. Pamiętaj o wodzie.';}
// Kuratorowane dzielnice miast, ktorych OSM nie ma jako admin_level 9/10
// (np. 18 osiedli Mielca zbudowanych z list ulic). Maja pierwszenstwo przed
// granicami OSM: cale miasto (level 8) znika, zostaja dzielnice. Kolejne
// miasta dopisuje sie jako plik zones/<miasto>.geojson i wpis tutaj.
const CURATED_DISTRICTS=[{city:'Mielec',country:'Polska',file:'mielec-osiedla.geojson',lat:50.288,lng:21.452,radiusKm:25}];
let curatedCache=null;
function loadCuratedDistricts(){
 if(curatedCache)return curatedCache;
 curatedCache=CURATED_DISTRICTS.map(c=>{
  try{
   const data=JSON.parse(fs.readFileSync(path.join(__dirname,'zones',c.file),'utf8'));
   const features=(data.features||[]).filter(f=>f?.properties?.name&&f.geometry).map(f=>({type:'Feature',properties:{name:zoneDisplayName(f.properties.name),adminLevel:'9',city:c.city,country:c.country,curated:true},geometry:f.geometry}));
   return {...c,features};
  }catch(e){console.error('curated districts',c.file,e.message);return {...c,features:[]};}
 });
 return curatedCache;
}
function curatedForCenter(lat,lng){
 const out=[];
 for(const c of loadCuratedDistricts()){
  if(c.features.length&&haversineKm({lat,lng},{lat:c.lat,lng:c.lng})<=c.radiusKm)out.push(c);
 }
 return out;
}
// Scala kuratorowane dzielnice z granicami OSM: usuwa cale miasto i duplikaty
// o tej samej nazwie bazowej, kuratorowane ida na poczatek listy.
function mergeCuratedDistricts(features,lat,lng){
 const curated=curatedForCenter(lat,lng);
 if(!curated.length)return features;
 const cityNames=new Set(curated.map(c=>zoneBaseName(c.city)));
 const curatedNames=new Set(curated.flatMap(c=>c.features.map(f=>zoneBaseName(f.properties.name))));
 const rest=(features||[]).filter(f=>{
  const base=zoneBaseName(f?.properties?.name||'');
  return !cityNames.has(base)&&!curatedNames.has(base);
 });
 return [...curated.flatMap(c=>c.features),...rest];
}
const boundaryCache=new Map(),boundaryInFlight=new Map();
let boundaryQueue=Promise.resolve();
function boundaryCacheSet(key,data){
 boundaryCache.set(key,{at:Date.now(),data});
 // Cache w pamieci tylko dla kilku regionow, reszta zyje w bazie.
 while(boundaryCache.size>4)boundaryCache.delete(boundaryCache.keys().next().value);
}
async function boundaryDbGet(key){if(!pool)return null;try{await pool.query('CREATE TABLE IF NOT EXISTS trazen_boundary_cache(key TEXT PRIMARY KEY,at BIGINT,data JSONB)');const r=await pool.query('SELECT at,data FROM trazen_boundary_cache WHERE key=$1',[key]);if(r.rows[0]&&Date.now()-Number(r.rows[0].at)<7*24*3600e3)return r.rows[0].data;}catch(e){console.error('boundary db get',e.message);}return null;}
async function boundaryDbSet(key,data){if(!pool)return;try{await pool.query('CREATE TABLE IF NOT EXISTS trazen_boundary_cache(key TEXT PRIMARY KEY,at BIGINT,data JSONB)');await pool.query('INSERT INTO trazen_boundary_cache(key,at,data) VALUES($1,$2,$3) ON CONFLICT(key) DO UPDATE SET at=$2,data=$3',[key,Date.now(),JSON.stringify(data)]);}catch(e){console.error('boundary db set',e.message);}}
const OVERPASS_ENDPOINTS=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.nchc.org.tw/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
function closePt(a,b){return Math.abs(a[0]-b[0])<2e-6&&Math.abs(a[1]-b[1])<2e-6;}
function stitchRings(ways){
 const segs=ways.filter(w=>w.length>1).map(w=>w.slice()),rings=[];
 while(segs.length){
  let ring=segs.shift();let guard=0;
  while(guard++<1000){
   const a=ring[0],b=ring[ring.length-1];
   if(ring.length>3&&closePt(a,b))break;
   let idx=-1,rev=false,prepend=false;
   for(let i=0;i<segs.length;i++){const w=segs[i],f=w[0],l=w[w.length-1];
    if(closePt(f,b)){idx=i;break;}
    if(closePt(l,b)){idx=i;rev=true;break;}
    if(closePt(l,a)){idx=i;prepend=true;break;}
    if(closePt(f,a)){idx=i;rev=true;prepend=true;break;}}
   if(idx<0)break;
   const w0=segs.splice(idx,1)[0],w=rev?w0.slice().reverse():w0;
   ring=prepend?w.slice(0,-1).concat(ring):ring.concat(w.slice(1));
  }
  if(ring.length>3){if(!closePt(ring[0],ring[ring.length-1]))ring.push(ring[0]);rings.push(ring);}
 }
 return rings;
}
// Upraszczanie granicy Douglas-Peucker w przeskalowanych stopniach
// (x = lng*cos(lat), y = lat, wiec tolerancja jest rowna w obu osiach).
// Wczesniej co n-ty punkt: proste ciecie przez zakrety robilo dziwne
// kwadraty i kliny na granicach stref (Dawid 1 stycznia 2027 r.:
// „Popraw te strefy żeby miały bardziej normalne granice, gdzieś są
// jakieś dziwne kwadraty i białe miejsce gdzie niby nic nie ma,
// tak jak w muse dzielnice, nie musi być dokładnie co do metra
// granica ale żeby to ładnie wyglądało,”).
function simplifyRing(ring,tol=0.00015){
 const pts=ring.slice(0,-1);if(pts.length<4)return ring;
 const keep=new Array(pts.length).fill(false);keep[0]=keep[pts.length-1]=true;
 const stack=[[0,pts.length-1]];
 while(stack.length){const[a,b]=stack.pop();let dmax=0,idx=-1;const A=pts[a],B=pts[b];
  const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1e-12;
  for(let i=a+1;i<b;i++){const d=Math.abs(dy*pts[i][0]-dx*pts[i][1]+B[0]*A[1]-B[1]*A[0])/len;
   if(d>dmax){dmax=d;idx=i;}}
  if(dmax>tol&&idx>0){keep[idx]=true;stack.push([a,idx],[idx,b]);}}
 const out=pts.filter((_,i)=>keep[i]);out.push(out[0]);return out;
}
function zoneRingArea(ring){let sum=0;for(let i=0;i<ring.length-1;i++)sum+=ring[i][0]*ring[i+1][1]-ring[i+1][0]*ring[i][1];return sum/2;}
function zoneGeomArea(geom){return geom.reduce((sum,poly)=>sum+Math.abs(zoneRingArea(poly[0]))-poly.slice(1).reduce((a,r)=>a+Math.abs(zoneRingArea(r)),0),0);}
function zoneGeomCentroid(geom){
 let best=null,bestArea=-1;
 for(const poly of geom){if(!poly.length||!poly[0].length)continue;const a=Math.abs(zoneRingArea(poly[0]));if(a>bestArea){bestArea=a;best=poly[0];}}
 if(!best)return[0,0];
 let x=0,y=0;for(const pt of best){x+=pt[0];y+=pt[1];}
 return[x/best.length,y/best.length];
}
function geomBbox(geom){
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(const poly of geom)for(const ring of poly)for(const pt of ring){
  if(pt[0]<minX)minX=pt[0];if(pt[0]>maxX)maxX=pt[0];
  if(pt[1]<minY)minY=pt[1];if(pt[1]>maxY)maxY=pt[1];}
 return[minX,minY,maxX,maxY];
}
function bboxOverlap(a,b){return a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3];}
function pointInGeom(pt,geom){
 let inside=false;
 for(const poly of geom)for(const ring of poly){
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const xi=ring[i][0],yi=ring[i][1],xj=ring[j][0],yj=ring[j][1];
   if(((yi>pt[1])!==(yj>pt[1]))&&(pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi))inside=!inside;
  }
 }
 return inside;
}
function segmentsCross(a,b,c,d){
 const o=(p,q,r)=>{const v=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return v>0?1:v<0?-1:0;};
 const o1=o(a,b,c),o2=o(a,b,d),o3=o(c,d,a),o4=o(c,d,b);
 return o1!==o2&&o3!==o4&&o1!==0&&o3!==0;
}
function ringSelfIntersects(ring){
 const n=ring.length-1;
 for(let i=0;i<n;i++){
  const a=ring[i],b=ring[i+1];
  for(let j=i+2;j<n;j++){
   if(i===0&&j===n-1)continue;
   const c=ring[j],d=ring[j+1];
   if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0])||
      Math.max(a[1],b[1])<Math.min(c[1],d[1])||Math.max(c[1],d[1])<Math.min(a[1],b[1]))continue;
   if(segmentsCross(a,b,c,d))return true;
  }
 }
 return false;
}
// Upraszczanie Douglas-Peucker potrafi przeciac waski ksztalt strefy
// samym soba, a polygon-clipping na takim pierscieniu zjada cala pamiec
// (Krakow: roznica Paczoltowice wzgledem Czernej, 56 punktow, OOM).
// Bierzemy najmocniejsze uproszczenie, ktore nie robi samoprzeciecia.
function simplifyRingSafe(ring){
 for(const tol of[0.0003,0.00015,0.00007]){
  const out=simplifyRing(ring,tol);
  if(!ringSelfIntersects(out))return out;
 }
 return ring;
}
// Przyciaganie wspolrzednych wejsciowych do siatki ok. 11 m. Bez tego
// polygon-clipping na prawie wspolliniowych wspolnych granicach
// sasiednich stref wpada w eksplozje pamieci (Krakow: Paczoltowice
// minus Czerna, 56 i 12 punktow, OOM przy 384 MB; po snapie ta sama
// operacja trwa 5 ms). Wynikow operacji cięcia NIE snapujemy: snap po
// kazdym cieciu odciagal wierzcholki przeciec od odcinkow sasiada i
// robil kliny, zeby oraz nakladki (v9: Mielec 0,52 km2, Krakow
// 0,65 km2). Bez snapa wynikow nakladki to ok. 0,0001 km2.
function snapGeom(geom){
 const grid=0.0001;
 return geom.map(poly=>poly.map(ring=>{
  const out=[];
  for(const pt of ring){
   const p=[Math.round(pt[0]/grid)*grid,Math.round(pt[1]/grid)*grid];
   if(!out.length||out[out.length-1][0]!==p[0]||out[out.length-1][1]!==p[1])out.push(p);
  }
  if(out.length>1&&(out[0][0]!==out[out.length-1][0]||out[0][1]!==out[out.length-1][1]))out.push(out[0]);
  return out;
 }).filter(ring=>ring.length>=4)).filter(poly=>poly.length);
}
function clipIntersection(a,b){return polygonClipping.intersection(a,b);}
function clipDifference(a,...rest){return polygonClipping.difference(a,...rest);}
function clipUnion(a,...rest){return polygonClipping.union(a,...rest);}
// Jedna mozaika stref bez bialych dziur i bez nachodzen, jak dzielnice
// w prototypie Muse (Dawid 1 stycznia 2027 r.: „Popraw te strefy żeby
// miały bardziej normalne granice, gdzieś są jakieś dziwne kwadraty i
// białe miejsce gdzie niby nic nie ma, tak jak w muse dzielnice, nie
// musi być dokładnie co do metra granica ale żeby to ładnie wyglądało,”).
// Wersja lokalna pod darmowy Render 512 MB: poprzednia robila jedna
// wielka unie wszystkich stref i roznice kazdej strefy wzgledem niej,
// co przy Krakowie konczylo sie OOM, a przy Mielcu przepelnieniem
// stosu rekurencji polygon-clipping. Tutaj kazda operacja jest lokalna:
// strefa odejmuje tylko sasiadow o nachodzacych bboxach, a luki wypelnia
// komorka Voronoia srodka strefy przycieta do kola regionu i pomniejszona
// o sasiadujace strefy. Komorki Voronoia dziela kolo bez reszty, wiec
// kazdy punkt kola nalezy do dokladnie jednej strefy: albo do strefy,
// ktora go pokrywa, albo do wlasciciela komorki. Nachodzenia rozstrzyga
// pierwszenstwo poziomu (dzielnice 9 przed wsiami 8 przed osiedlami 10,
// mniejsza przed wieksza), osiedla w srodku dzielnicy odpadaja od razu.
// Sasiedzi dziela wspolna krawedz, wypelnienie ma kazda strefa, a
// kilometry GPS licza sie po tej samej geometrii, ktora widac na mapie.
// Blad geometrii zwraca surowe strefy zamiast wywalac mape.
function buildZoneMosaic(features,lat,lng){
 const cosLat=Math.cos(lat*Math.PI/180);
 const scalePt=pt=>[pt[0]*cosLat,pt[1]];
 const unscalePt=pt=>[+(pt[0]/cosLat).toFixed(6),+pt[1].toFixed(6)];
 const radius=25/111.32,cx=lng*cosLat,cy=lat,cring=[];
 for(let i=0;i<=72;i++){const a=i/72*2*Math.PI;cring.push([cx+radius*Math.cos(a),cy+radius*Math.sin(a)]);}
 const circle=[[cring]];
 const circleBbox=[cx-radius,cy-radius,cx+radius,cy+radius];
 const zones=[];
 let inputVerts=0;
 for(const f of features){
  const g=f.geometry;if(!g)continue;
  const polys=g.type==='MultiPolygon'?g.coordinates:[g.coordinates];
  // Tylko snap do siatki ok. 11 m (bez niego polygon-clipping wpada
  // w OOM na prawie wspolliniowych granicach, Krakow). Upraszczanie
  // robi wspolny przebieg lancuchow nizej, raz dla obu sasiadow:
  // osobne upraszczanie kazdej strefy (v9, DP ok. 33 m na pierscien)
  // rozjezdzalo wspolna granice o metry i robilo kliny oraz zeby.
  let geom=snapGeom(polys.map(poly=>poly.map(ring=>ring.map(scalePt))).filter(poly=>poly.length&&poly[0].length>=4));
  if(!geom.length)continue;
  const bbox=geomBbox(geom);
  if(!bboxOverlap(bbox,circleBbox))continue;
  for(const poly of geom)for(const ring of poly)inputVerts+=ring.length-1;
  zones.push({properties:f.properties,geom,bbox});
 }
 if(zones.length<30)return null;
 // Granice od nowa pod wyglad (Dawid 1 stycznia 2027 r. 23:39:
 // granice proste fajne jak ulice, nie metr do metra): wspolne
 // lancuchy krawedzi sasiednich stref upraszczane raz, DP ok. 72 m,
 // scinanie ostrych zebow, lagodne sciecie ostrych naroznikow.
 // Walidacja w zones-geometry.js; przy bledzie mniejsza tolerancja,
 // na koncu stare upraszczanie osobno na pierscien, zawsze z logiem.
 // Bardzo gesty region (graf lancuchow za duzy na 512 MB Rendera)
 // idzie stara droga upraszczania, tez z logiem.
 let arcDone=false;
 if(inputVerts>240000)console.error('arc simplify pominiete: za duzo wierzcholkow wejscia',inputVerts);
 else for(const tol of[0.00065,0.0005,0.00035]){
  const res=zonesGeometry.simplifySharedArcs(zones.map(z=>z.geom),{tol,grid:0.0001,chamfer:0.00022,teethAngle:50,teethHeight:0.0022,shortSeg:0.0006,shortHeight:0.0007});
  if(res.geoms){
   zones.forEach((z,i)=>{z.geom=res.geoms[i];z.bbox=geomBbox(z.geom);});
   arcDone=true;
   if(process.env.ZONE_DEBUG)console.log('arc simplify tol',tol,JSON.stringify(res.stats),'rssMB',Math.round(process.memoryUsage().rss/1048576));
   break;
  }
  console.error('arc simplify odrzucone tol',tol,res.stats.fail);
 }
 if(!arcDone){
  console.error('arc simplify: powrot do upraszczania osobno na pierscien');
  for(const z of zones){z.geom=snapGeom(z.geom.map(poly=>poly.map(ring=>simplifyRingSafe(ring)))).filter(poly=>poly.length&&poly[0].length>=4);z.bbox=geomBbox(z.geom);}
 }
 const prio={'9':0,'8':1,'10':2};
 zones.sort((a,b)=>((prio[a.properties.adminLevel]??3)-(prio[b.properties.adminLevel]??3))||(zoneGeomArea(a.geom)-zoneGeomArea(b.geom)));
 const allCents=zones.map(z=>zoneGeomCentroid(z.geom));
 const allVoronoi=Delaunay.from(allCents).voronoi([cx-radius,cy-radius,cx+radius,cy+radius]);
 const kept=[];
 if(process.env.ZONE_DEBUG)console.log('mosaic zones',zones.length,'rssMB',Math.round(process.memoryUsage().rss/1048576));
 for(let zi=0;zi<zones.length;zi++){
  const zone=zones[zi];
  // Osiedle, ktorego srodek lezy w dzielnicy albo wsi o wyzszym
  // pierwszenstwie, i tak znikneloby po odjeciu sasiadow.
  if(zone.properties.adminLevel==='10'){
   const c=zoneGeomCentroid(zone.geom);
   if(kept.some(k=>bboxOverlap(k.bbox,[c[0],c[1],c[0],c[1]])&&pointInGeom(c,k.geom)))continue;
  }
  let geom;try{geom=clipIntersection(zone.geom,circle);}catch(e){continue;}
  zone.geom=null;
  if(!geom.length)continue;
  let bbox=geomBbox(geom);
  // Wielka strefa tla (cale miasto/gmina, np. Krakow 326 km2) odejmujaca
  // setki sasiadow fragmentowala geometrie i wywalala pamiec. Gdy jej
  // srodek lezy w strefie o wyzszym pierwszenstwie, jest tylko tlem
  // dzielnic i odpada, luki wypelni Voronoi sasiadow. Inaczej przycinamy
  // ja do jej komorki Voronoia, czyli terytorium najblizszego srodka.
  const overlaps=kept.reduce((n,k)=>n+(bboxOverlap(bbox,k.bbox)?1:0),0);
  if(zoneGeomArea(geom)*111.32*111.32>80||overlaps>60){
   const c=allCents[zi];
   if(kept.some(k=>bboxOverlap(k.bbox,[c[0],c[1],c[0],c[1]])&&pointInGeom(c,k.geom)))continue;
   const cell=allVoronoi.cellPolygon(zi);
   if(cell){try{geom=clipIntersection(geom,[cell]);}catch(e){continue;}}
   if(!geom.length)continue;
   bbox=geomBbox(geom);
  }
  for(const other of kept){
   if(!bboxOverlap(bbox,other.bbox))continue;
   try{geom=clipDifference(geom,other.geom);}catch(e){geom=[];break;}
   if(!geom.length)break;
   bbox=geomBbox(geom);
  }
  if(!geom.length)continue;
  kept.push({properties:zone.properties,geom,bbox});
 }
 if(kept.length<30)return null;
 if(process.env.ZONE_DEBUG)console.log('mosaic kept',kept.length,'rssMB',Math.round(process.memoryUsage().rss/1048576),'heapMB',Math.round(process.memoryUsage().heapUsed/1048576));
 const cents=kept.map(z=>zoneGeomCentroid(z.geom));
 const voronoi=Delaunay.from(cents).voronoi([cx-radius,cy-radius,cx+radius,cy+radius]);
 for(let i=0;i<kept.length;i++){
  const cell=voronoi.cellPolygon(i);
  if(!cell)continue;
  let piece;try{piece=clipIntersection([cell],circle);}catch(e){continue;}
  if(!piece.length)continue;
  let pieceBbox=geomBbox(piece);
  for(let j=0;j<kept.length&&piece.length;j++){
   if(j===i||!bboxOverlap(pieceBbox,kept[j].bbox))continue;
   try{piece=clipDifference(piece,kept[j].geom);}catch(e){piece=[];break;}
   if(piece.length)pieceBbox=geomBbox(piece);
  }
  if(!piece.length)continue;
  try{kept[i].geom=clipUnion(kept[i].geom,piece);}catch(e){}
  kept[i].bbox=geomBbox(kept[i].geom);
 }
 // Regula na caly swiat (Dawid 2 stycznia 2027 r. 03:01: jedna
 // wieksza strefa zamiast strefy i okolo 7 malych niepodpisanych
 // obok, na calym swiecie): oderwane czesci, skrawki, strefy bez
 // nazwy i male admin_level 10 ida do nazwanego sasiada o
 // najdluzszej wspolnej granicy. Progi i uzasadnienie liczbami w
 // zones-geometry.js (mergeSmallZones). Potem lekki przebieg
 // lancuchow na gotowej mozaice: scina zeby na styku wypelnienia
 // Voronoia z granica strefy. Przy nieudanej walidacji zostaje
 // geometria sprzed przebiegu, z logiem.
 {
  const mergedZones=zonesGeometry.mergeSmallZones(
   kept.map(z=>({name:z.properties.name,adminLevel:z.properties.adminLevel,curated:!!z.properties.curated,geom:z.geom,ref:z})),
   null,(a,b)=>polygonClipping.union(a,b));
  kept.length=0;
  for(const mz of mergedZones.zones){
   mz.ref.geom=mz.geom;mz.ref.bbox=geomBbox(mz.geom);
   if(mz.mergedNames&&mz.mergedNames.length)mz.ref.properties={...mz.ref.properties,mergedNames:mz.mergedNames};
   kept.push(mz.ref);
  }
  if(process.env.ZONE_DEBUG)console.log('merge small zones',JSON.stringify(mergedZones.stats),JSON.stringify(mergedZones.removed));
  let finalDone=false;
  // v12: v11 odrzucala cale koncowe wygadzanie, gdy powstaly 1-2
  // samoprzeciecia (srodek Dawida 50.290,21.415 i Berlin), wiec
  // granice zostawaly kanciaste jak przed zmiana. Teraz proby ida
  // od mocnych prostych linii jak ulice do slabszych, a pojedyncze
  // samoprzeciecia (do 3) naprawia czyszczenie pierscieni nizej
  // (repairRing), zamiast kasowac wygadzanie calego regionu.
  for(const attempt of[
   {tol:0.0005,chamfer:0.00025,teethAngle:55,teethHeight:0.0026,shortSeg:0.0007,shortHeight:0.0008,maxSelfXIncrease:3,maxTotalAreaLoss:0.0006},
   {tol:0.00035,chamfer:0.0002,teethAngle:50,teethHeight:0.0022,shortSeg:0.0006,shortHeight:0.0007,maxSelfXIncrease:3,maxTotalAreaLoss:0.0006},
   {tol:0.00022,chamfer:0.00015,maxSelfXIncrease:2,maxTotalAreaLoss:0.0006},
   {tol:0.00015,chamfer:0.0001,maxSelfXIncrease:1},
   {tol:0.0001,chamfer:0}]){
   const tol=attempt.tol;
   const res=zonesGeometry.simplifySharedArcs(kept.map(z=>z.geom),attempt);
   if(res.geoms){
    kept.forEach((z,i)=>{z.geom=res.geoms[i];z.bbox=geomBbox(z.geom);});
    finalDone=true;
    if(process.env.ZONE_DEBUG)console.log('final arc tol',tol,JSON.stringify(res.stats));
    break;
   }
   console.error('final arc odrzucone tol',tol,res.stats.fail);
  }
  if(!finalDone)console.error('final arc: zostaje geometria mozaiki bez wygadzania koncowego');
 }
 // Czyszczenie: drobne skrawki i zduplikowane punkty po zaokragleniu
 // robily samoprzeciecia pierscieni i biale kliny na wypelnieniu.
 for(const zone of kept){
  const cleaned=zone.geom
   .map(poly=>poly
    .map(ring=>{
     const clean=[];
     for(const pt of ring){
      const rounded=unscalePt(pt);
      if(!clean.length||clean[clean.length-1][0]!==rounded[0]||clean[clean.length-1][1]!==rounded[1])clean.push(rounded);
     }
     if(clean.length>1&&(clean[0][0]!==clean[clean.length-1][0]||clean[0][1]!==clean[clean.length-1][1]))clean.push(clean[0]);
     return zonesGeometry.repairRing(clean);
    })
    .filter((ring,index)=>ring.length>=4&&(index===0||Math.abs(zoneRingArea(ring.map(scalePt)))*111.32*111.32>0.005)))
   .filter(poly=>poly.length&&Math.abs(zoneRingArea(poly[0].map(scalePt)))*111.32*111.32>0.005);
  // Mala strefa w calosci ponizej progu skrawkow zostaje jako
  // najwiekszy fragment, inaczej znikalaby z mapy bez sladu.
  if(cleaned.length)zone.geom=cleaned;
  else{
   const parts=zone.geom.map(poly=>poly.map(ring=>ring.map(unscalePt))).filter(poly=>poly.length&&poly[0].length>=4);
   parts.sort((a,b)=>Math.abs(zoneRingArea(b[0].map(scalePt)))-Math.abs(zoneRingArea(a[0].map(scalePt))));
   zone.geom=parts.slice(0,1);
  }
 }
 // Dzielnice przed wsiami i osiedlami, w poziomie najblizsze srodka najpierw.
 kept.sort((a,b)=>{
  const pa=prio[a.properties.adminLevel]??3,pb=prio[b.properties.adminLevel]??3;
  if(pa!==pb)return pa-pb;
  const ca=zoneGeomCentroid(a.geom),cb=zoneGeomCentroid(b.geom);
  return(((ca[0]-lng)*cosLat)**2+(ca[1]-lat)**2)-(((cb[0]-lng)*cosLat)**2+(cb[1]-lat)**2);
 });
 return kept.filter(z=>z.geom.length).map(zone=>{
  // Kontrakt dla klienta do podpisow: kazda strefa ma nazwe, pole
  // areaKm2 i punkt podpisu labelPoint wewnatrz najwiekszej czesci;
  // strefa z wiekszym drugim kawalkiem ma dodatkowo parts z punktem
  // podpisu kazdej czesci, zeby zaden kawal nie byl niepodpisany.
  const info=zonesGeometry.zoneLabelInfo(zone.geom.map(poly=>poly.map(ring=>ring.map(scalePt))));
  const lp=pt=>({lat:+pt[1].toFixed(6),lng:+(pt[0]/cosLat).toFixed(6)});
  const properties={...zone.properties,areaKm2:info.areaKm2,labelPoint:lp(info.labelPoint)};
  if(info.parts.length>1)properties.parts=info.parts.map(p=>({areaKm2:p.areaKm2,labelPoint:lp(p.labelPoint)}));
  return{type:'Feature',properties,
   geometry:{
    type:zone.geom.length>1?'MultiPolygon':'Polygon',
    coordinates:zone.geom.length>1?zone.geom:zone.geom[0],
   }};
 });
}
// Ten sam kontrakt podpisow dla stref spoza mozaiki (surowe granice
// albo same kuratorowane, gdy Overpass niedostepny): areaKm2,
// labelPoint i parts dla stref wieloczesciowych.
function enrichZoneFeatures(features,lat){
 const cosLat=Math.cos(lat*Math.PI/180);
 for(const f of features||[]){
  if(!f.geometry||f.properties.areaKm2!=null)continue;
  const polys=f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates];
  const info=zonesGeometry.zoneLabelInfo(polys.map(poly=>poly.map(ring=>ring.map(pt=>[pt[0]*cosLat,pt[1]]))));
  const lp=pt=>({lat:+pt[1].toFixed(6),lng:+(pt[0]/cosLat).toFixed(6)});
  f.properties={...f.properties,areaKm2:info.areaKm2,labelPoint:lp(info.labelPoint)};
  if(info.parts.length>1)f.properties.parts=info.parts.map(p=>({areaKm2:p.areaKm2,labelPoint:lp(p.labelPoint)}));
 }
 return features;
}
async function overpassQuery(q,timeoutMs){
 // Sekwencyjnie, jeden serwer naraz: rownolegle pobieranie z 3 serwerow
 // trzymalo 3 kopie wielkiej odpowiedzi Overpass w pamieci i zabijalo
 // darmowa instancje Render 512 MB. Pierwszy, ktory odpowie, wygrywa,
 // nastepny probujemy dopiero po bledzie albo timeoucie poprzedniego.
 const errors=[];
 const perAttempt=Math.min(timeoutMs,20000);
 for(const mode of['fetch','https']){
  for(const endpoint of OVERPASS_ENDPOINTS){
   try{
    const data=mode==='fetch'
     ?await fetchJson(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q)},perAttempt,'fetch')
     :await httpsJson(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q)},perAttempt);
    if(!data||!Array.isArray(data.elements))throw new Error('overpass bez elements');
    return{data,endpoint};
   }catch(e){errors.push(mode+' '+endpoint.split('/')[2]+': '+e.message);}
  }
 }
 throw new Error('Overpass niedostępny ('+errors.join('; ')+')');
}
// Stary cache granic (baza/localStorage) mogl trzymac nazwy z numerami
// sprzed deduplikacji: czyscimy kazda odpowiedz, takze z cache.
function dedupeBoundaryFeatures(features){const seen=new Set(),out=[];
 for(const f of features||[]){const name=f?.properties?.name;if(!name)continue;
  const k=zoneBaseName(name);if(seen.has(k))continue;seen.add(k);
  out.push({...f,properties:{...f.properties,name:zoneDisplayName(name)}});}
 return out;}
async function fetchBoundaries(lat,lng){
 // Cache per zaokrąglony środek (Kraków 50.06,19.94 != Warszawa 52.23,21.01),
 // tylko udane odpowiedzi; błąd Overpass nie jest cache'owany.
 // v12: regula laczenia wzmocniona po screenie Dawida z 2 stycznia
 // 2027 r. 03:56 (male kawalki przy Kopernika, Lotnikow i centrum
 // Mielca): strefy ponizej 0,45 km2 i waskie kliny ponizej
 // 0,65 km2 lacza sie z wiekszym sasiadem na calym swiecie, takze
 // kuratorowane, a granice sa upraszczane mocniej pod proste linie
 // jak ulice. Stara geometria v11 nie moze wrocic z cache bazy ani
 // pamieci, wiec klucz jest nowy, a odpowiedz niesie
 // geometryVersion v12 i naglowek Cache-Control no-store.
 const key=`v12:${lat.toFixed(2)},${lng.toFixed(2)}`;
 const hit=boundaryCache.get(key);
 if(hit&&Date.now()-hit.at<24*3600e3)return{...hit.data,geometryVersion:'v12',features:dedupeBoundaryFeatures(hit.data.features),cached:true};
 const dbHit=await boundaryDbGet(key);
 if(dbHit){const clean={...dbHit,geometryVersion:'v12',features:dedupeBoundaryFeatures(dbHit.features)};boundaryCacheSet(key,clean);return{...clean,cached:true};}
 if(boundaryInFlight.has(key))return boundaryInFlight.get(key);
 // Jedno ciezkie obliczenie regionu naraz w calym procesie: rownolegle
 // regiony sumowaly szczyty pamieci i restartowaly darmowy Render.
 const work=boundaryQueue.then(()=>fetchBoundariesFresh(lat,lng,key));
 boundaryQueue=work.catch(()=>{});
 boundaryInFlight.set(key,work);
 try{return await work;}finally{boundaryInFlight.delete(key);}
}
async function fetchBoundariesFresh(lat,lng,key){
 const timeoutMs=Math.max(5000,+process.env.OVERPASS_TIMEOUT_MS||25000);
 // Dzielnice (9) i wsie/miasta (8) są strefami TRAZEN; osiedla (10) tylko
 // jako uzupełnienie. Wcześniej sortowanie malejąco po admin_level przy
 // limicie 180 wypychało 18 dzielnic Krakowa za setki osiedli (level 10).
 const attempts=[
  `[out:json][timeout:25];(relation["boundary"="administrative"]["admin_level"~"^(8|9|10)$"](around:25000,${lat},${lng}););out geom;`,
  `[out:json][timeout:25];(relation["boundary"="administrative"]["admin_level"~"^(8|9)$"](around:25000,${lat},${lng}););out geom;`];
 let result=null,lastErr=null;
 for(const q of attempts){try{result=await overpassQuery(q,timeoutMs);break;}catch(e){lastErr=e;}}
 if(!result){
  const only=mergeCuratedDistricts([],lat,lng);
  if(only.length)return{type:'FeatureCollection',geometryVersion:'v12',features:enrichZoneFeatures(only,lat),center:{lat,lng},count:only.length,totalFound:only.length,countsByAdminLevel:{'9':only.length},cached:false,source:'kuratorowane dzielnice (OSM niedostępne)'};
  throw lastErr||new Error('overpass niedostępny');
 }
 const features=[],seen=new Set();
 const prio={'9':0,'8':1,'10':2};
 const elements=[...(result.data.elements||[])].sort((a,b)=>(prio[a.tags?.admin_level]??3)-(prio[b.tags?.admin_level]??3));
 for(const el of elements){
  const name=el.tags?.name,level=String(el.tags?.admin_level||'');
  // Ta sama nazwa na kilku poziomach to jedna strefa: bez duplikatow.
  const dedup=name?zoneBaseName(name):null;
  if(!name||seen.has(dedup))continue;
  const outer=[],inner=[];
  for(const m of el.members||[]){if(m.type!=='way'||!m.geometry)continue;const coords=m.geometry.filter(g=>isFinite(+g.lat)&&isFinite(+(g.lon??g.lng))).map(g=>[+(+(g.lon??g.lng)).toFixed(6),+(+g.lat).toFixed(6)]);(m.role==='inner'?inner:outer).push(coords);}
  const rings=stitchRings(outer);
  if(!rings.length)continue;
  seen.add(dedup);
  // Pierścienie wewnętrzne (enklawy) odejmujemy od poligonu zamiast
  // je wyrzucać: wcześniej strefa przykrywała cudzą enklawę.
  let geom=rings.map(r=>[r]);
  const holes=stitchRings(inner).map(r=>[r]);
  if(holes.length){try{geom=clipDifference(geom,...holes);}catch(e){}}
  if(!geom.length)continue;
  features.push({type:'Feature',properties:{name:zoneDisplayName(name),adminLevel:level,osmId:el.id},geometry:{type:geom.length>1?'MultiPolygon':'Polygon',coordinates:geom.length>1?geom:geom[0]}});
 }
 result.data=null; // surowa odpowiedz Overpass nie moze wisiec w pamieci przy mozaice
 if(process.env.ZONE_DEBUG)console.log('zones extracted',features.length,'rssMB',Math.round(process.memoryUsage().rss/1048576),'heapMB',Math.round(process.memoryUsage().heapUsed/1048576));
 const merged=mergeCuratedDistricts(features,lat,lng);
 // Bez limitu alfabetycznego: dawne slice(0,250) po sortowaniu po nazwie
 // wycinało wsie od W do Ż i robiło białe dziury na mapie. Mozaika
 // domyka region 25 km w jedną mapę bez luk i nachodzeń; gdy geometria
 // się wysypie, wracają surowe strefy, ale dalej bez obcinania nazw.
 let sliced=null;
 try{sliced=buildZoneMosaic(merged,lat,lng);}catch(e){console.error('zone mosaic',e.stack||e.message);}
 if(!sliced)sliced=merged;
 enrichZoneFeatures(sliced,lat);
 const countsByAdminLevel={};sliced.forEach(f=>{countsByAdminLevel[f.properties.adminLevel]=(countsByAdminLevel[f.properties.adminLevel]||0)+1;});
 const out={type:'FeatureCollection',geometryVersion:'v12',features:sliced,center:{lat,lng},count:sliced.length,totalFound:merged.length,countsByAdminLevel,cached:false,endpoint:result.endpoint,source:'OpenStreetMap Overpass, admin_level 9 (dzielnice) > 8 (wsie/miasta) > 10 (osiedla), mozaika 25 km bez dziur, granice upraszczane wspolnie dla sasiadow'};
 boundaryCacheSet(key,out);boundaryDbSet(key,out);
 return out;
}
const routes={
 'POST /api/register':async(req,res,body)=>{
  const email=String(body.email||'').trim(),username=String(body.username||'').trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return send(res,400,{error:'Podaj poprawny e-mail.'});
  if(!body.password||String(body.password).length<8)return send(res,400,{error:'Hasło musi mieć co najmniej 8 znaków.'});
  if(!/^[\p{L}\p{N}_.-]{3,24}$/u.test(username))return send(res,400,{error:'Nazwa użytkownika: 3-24 znaki, litery, cyfry, _ . -'});
  if(isBadUsername(username))return send(res,400,{error:'Nie można użyć takich słów w nicku.'});
  if(!TEAMS.includes(body.team))return send(res,400,{error:'Wybierz drużynę.'});
  if(mem.users.some(u=>u.email.toLowerCase()===email.toLowerCase()))return send(res,409,{error:'Ten e-mail jest już zajęty.'});
  if(mem.users.some(u=>u.username.toLowerCase()===username.toLowerCase()))return send(res,409,{error:'Ta nazwa użytkownika jest już zajęta.'});
  const{salt,hash}=hashPassword(String(body.password));
  const user={id:uid(),email,username,gender:['mezczyzna','kobieta','nie_podaje'].includes(body.gender)?body.gender:'nie_podaje',character:body.character==='dziewczyna'?'dziewczyna':'chlopak',team:body.team,salt,hash,createdAt:now(),avatar:'',age:body.age?+body.age:null,heightCm:body.heightCm?+body.heightCm:null,weightKg:body.weightKg?+body.weightKg:null,nationality:String(body.nationality||'Polska').slice(0,40),language:body.language==='en'?'en':'pl',country:String(body.country||'Polska').slice(0,60),city:String(body.city||'').slice(0,60),district:String(body.district||'').slice(0,80),firstName:String(body.firstName||'').slice(0,60),lastName:String(body.lastName||'').slice(0,60),dateOfBirth:validDateOfBirth(body.dateOfBirth)?body.dateOfBirth:null,weeklyGoalKm:(isFinite(+body.weeklyGoalKm)&&+body.weeklyGoalKm>0?Math.min(500,+body.weeklyGoalKm):20),trainingPlan:null,routePlans:[],coachHistory:[],streakNotified:{},xp:0,trazki:username==='Sztunia13'?80000:0,ownedSkins:['podstawowy','zolty','niebieski','czerwony'],skin:'podstawowy',premiumUntil:0,redeemedCodes:[],adViews:{},challengeClaims:[],settings:{voice:true,vibration:true,routePrivate:false,marketing:body.marketing===true||body.settings?.marketing===true||body.consents?.marketing===true,location:body.settings?.location===true||body.consents?.liveLocation===true,notifications:body.settings?.notifications===true||body.consents?.notifications===true,wakeLock:false},consents:body.consents&&typeof body.consents==='object'?{terms:body.consents.terms===true,health:body.consents.health===true,liveLocation:body.consents.liveLocation===true,notifications:body.consents.notifications===true,marketing:body.consents.marketing===true,analytics:body.consents.analytics===true,tracking:body.consents.tracking===true,version:String(body.consents.version||'1').slice(0,20),at:now()}:null};
  user.playerId=username==='Sztunia13'?'TRZ-SZTUNIA13':'TRZ-'+uid().slice(0,8).toUpperCase();user.moderator=username==='Sztunia13';user.referralCode='TRZ-'+uid().slice(0,6).toUpperCase();
  mem.users.push(user);
  const code=String(body.code||'').trim().toUpperCase();
  if(code)redeemCode(user,code);
  const token=createSession(user.id);send(res,201,{user:publicUser(user,user),token},setSession(user.id,token));
 },
 'GET /api/auth/availability':async(req,res,body,url)=>availability(req,res,url.searchParams.get('email'),url.searchParams.get('username')),
 'POST /api/auth/check-availability':async(req,res,body)=>availability(req,res,body.email,body.username),
 'POST /api/login':async(req,res,body)=>{const u=mem.users.find(x=>x.email.toLowerCase()===String(body.email||'').toLowerCase());if(!u||!checkPassword(String(body.password||''),u))return send(res,401,{error:'Zły e-mail albo hasło.'});const token=createSession(u.id);send(res,200,{user:publicUser(u,u),token},setSession(u.id,token));},
 'POST /api/logout':async(req,res)=>{const u=sessionUser(req);const m=String(req.headers.authorization||'').match(/^Bearer\s+([a-f0-9]+)$/i)||(req.headers.cookie||'').match(/trazen_session=([a-f0-9]+)/);if(m)delete mem.sessions[m[1]];if(u)delete mem.presence[u.id];saveSoon();send(res,200,{ok:true},{'Set-Cookie':'trazen_session=; HttpOnly; Path=/; Max-Age=0'});},
 'GET /api/me':async(req,res)=>{const u=sessionUser(req);send(res,200,{user:u?publicUser(u,u):null});},
 'POST /api/profile':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;
  if(body.avatar!==undefined){if(typeof body.avatar!=='string'||body.avatar.length>900000||(body.avatar&&!body.avatar.startsWith('data:image/')))return send(res,400,{error:'Zdjęcie jest za duże albo ma zły format.'});u.avatar=body.avatar;}
  if(['mezczyzna','kobieta','nie_podaje'].includes(body.gender))u.gender=body.gender;
  if(['chlopak','dziewczyna'].includes(body.character))u.character=body.character;
  for(const[k,min,max]of[['age',5,120],['heightCm',80,250],['weightKg',20,350]])if(body[k]!==undefined)u[k]=body[k]===''?null:Math.max(min,Math.min(max,+body[k]||0))||null;
  if(body.nationality!==undefined)u.nationality=String(body.nationality).slice(0,40);
  if(body.country!==undefined)u.country=String(body.country).slice(0,60);
  if(body.city!==undefined)u.city=String(body.city).slice(0,60);
  if(body.district!==undefined)u.district=String(body.district).slice(0,80);
  if(body.firstName!==undefined)u.firstName=String(body.firstName).slice(0,60);
  if(body.lastName!==undefined)u.lastName=String(body.lastName).slice(0,60);
  if(body.dateOfBirth!==undefined){if(body.dateOfBirth&&!validDateOfBirth(body.dateOfBirth))return send(res,400,{error:'Data urodzenia: format RRRR-MM-DD, data z przeszłości.'});u.dateOfBirth=body.dateOfBirth||null;}
  if(body.weeklyGoalKm!==undefined&&isFinite(+body.weeklyGoalKm)&&+body.weeklyGoalKm>0)u.weeklyGoalKm=Math.min(500,+body.weeklyGoalKm);
  if(['pl','en'].includes(body.language))u.language=body.language;
  if(body.settings&&typeof body.settings==='object')for(const k of['voice','vibration','routePrivate','marketing','location','notifications','wakeLock'])if(body.settings[k]!==undefined)u.settings[k]=body.settings[k]===true;
  saveSoon();send(res,200,{user:publicUser(u,u)});},
 'POST /api/profile/paid-change':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;send(res,402,{error:body.kind==='team'?'Zmiana drużyny kosztuje 29,99 zł. Płatności nie są jeszcze podłączone, nic nie pobrano.':'Zmiana nazwy użytkownika kosztuje 12,99 zł. Płatności nie są jeszcze podłączone, nic nie pobrano.'});},
 'POST /api/account/delete':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(!checkPassword(String(body.password||''),u))return send(res,401,{error:'Złe hasło.'});
  mem.users=mem.users.filter(x=>x.id!==u.id);mem.activities=mem.activities.filter(a=>a.userId!==u.id);mem.friendships=mem.friendships.filter(f=>f.a!==u.id&&f.b!==u.id);mem.friendRequests=mem.friendRequests.filter(r=>r.from!==u.id&&r.to!==u.id);mem.follows=mem.follows.filter(f=>f.followerId!==u.id&&f.followingId!==u.id);delete mem.presence[u.id];for(const t of Object.keys(mem.sessions))if(mem.sessions[t].userId===u.id)delete mem.sessions[t];saveSoon();send(res,200,{ok:true},{'Set-Cookie':'trazen_session=; HttpOnly; Path=/; Max-Age=0'});},
 'POST /api/presence':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(body.share!==true||u.settings?.location!==true){delete mem.presence[u.id];saveSoon();return send(res,200,{ok:true,sharing:false,consent:u.settings?.location===true});}
  const lat=+body.lat,lng=+body.lng;if(!isFinite(lat)||!isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return send(res,400,{error:'Brak pozycji GPS.'});
  mem.presence[u.id]={lat,lng,city:String(body.city||'').slice(0,80),country:String(body.country||'').slice(0,80),training:!!body.training,discipline:DISCIPLINES.includes(body.discipline)?body.discipline:null,updatedAt:now()};
  if(body.city)u.city=String(body.city).slice(0,60);if(body.country)u.country=String(body.country).slice(0,60);if(body.district)u.district=String(body.district).slice(0,80);saveSoon();send(res,200,{ok:true,sharing:true});},
 'GET /api/presence':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const fresh=Object.entries(mem.presence).filter(([,p])=>p.updatedAt>now()-60e3);const cLat=parseFloat(url.searchParams.get('lat')),cLng=parseFloat(url.searchParams.get('lng')),has=isFinite(cLat)&&isFinite(cLng);const players=[];
  for(const[userId,p]of fresh){if(has&&haversineKm({lat:cLat,lng:cLng},p)>25)continue;if(!has&&userId!==u.id)continue;const pu=mem.users.find(x=>x.id===userId);if(!pu)continue;players.push({userId,username:pu.username,team:pu.team,avatar:pu.avatar,skin:pu.skin,character:pu.character,lat:p.lat,lng:p.lng,city:p.city,country:p.country,training:p.training,discipline:p.discipline,self:userId===u.id});}
  send(res,200,{totalLive:fresh.length,radiusKm:25,players});},
 'POST /api/activities':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(!DISCIPLINES.includes(body.discipline))return send(res,400,{error:'Wybierz dyscyplinę.'});
  const manual=body.manual===true||body.source==='manual';
  const r=createActivity(u,body,manual?'manual':'gps');
  send(res,201,{activity:activityView(r.activity,u),zone:r.zone,zones:r.zones||[],tookOver:r.tookOver,tookOverZones:r.tookOverZones||[],xpGain:r.xpGain,user:publicUser(u,u)});},
 'POST /api/activities/manual':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(!DISCIPLINES.includes(body.discipline))return send(res,400,{error:'Wybierz dyscyplinę.'});
  if(!(+body.distanceKm>0))return send(res,400,{error:'Podaj dystans ręcznej aktywności.'});
  const r=createActivity(u,body,'manual');
  send(res,201,{activity:activityView(r.activity,u),zone:null,tookOver:false,xpGain:0,user:publicUser(u,u),note:'Ręczna aktywność tylko w Aktywnościach: bez XP, TRAZKÓW, stref, rankingu i statystyk.'});},
 'POST /api/activities/import':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;
  let points=Array.isArray(body.points)?body.points:null,sport='';
  const content=typeof body.content==='string'?body.content:(typeof body.fileContent==='string'?body.fileContent:'');
  if(!points&&content){const fmt=String(body.format||body.filename||'').toLowerCase();
   const parsed=fmt.includes('tcx')||content.includes('<TrainingCenterDatabase')?parseTcx(content):parseGpx(content);
   points=parsed.points;sport=parsed.sport;}
  if(!points||points.length<2)return send(res,400,{error:'Nie znaleziono punktów GPS w pliku GPX/TCX.'});
  const discipline=DISCIPLINES.includes(body.discipline)?body.discipline:(disciplineFromSport(sport)||'bieg');
  const r=createActivity(u,{...body,discipline,points},'import');
  send(res,201,{activity:activityView(r.activity,u),zone:r.zone,zones:r.zones||[],tookOver:r.tookOver,tookOverZones:r.tookOverZones||[],xpGain:r.xpGain,importedPoints:points.length,discipline,user:publicUser(u,u)});},
 'GET /api/activities':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;
  const scope=url.searchParams.get('scope')||'mine',q=(url.searchParams.get('q')||'').toLowerCase(),disc=url.searchParams.get('discipline'),source=url.searchParams.get('source'),zone=(url.searchParams.get('zone')||'').toLowerCase();
  const from=url.searchParams.get('from')?Date.parse(url.searchParams.get('from')):null,to=url.searchParams.get('to')?Date.parse(url.searchParams.get('to')):null;
  const friendIds=new Set(mem.friendships.flatMap(f=>f.a===u.id?[f.b]:f.b===u.id?[f.a]:[]));
  let list=mem.activities.filter(a=>scope==='friends'?(friendIds.has(a.userId)&&!a.manual&&a.published!==false):scope==='all'?((a.userId===u.id)||(friendIds.has(a.userId)&&!a.manual&&a.published!==false)):a.userId===u.id);
  list=list.filter(a=>(!disc||a.discipline===disc)&&(!source||a.source===source)&&(!zone||(a.zoneName||'').toLowerCase().includes(zone))&&(!from||a.createdAt>=from)&&(!to||a.createdAt<=to)&&(!q||(a.title||'').toLowerCase().includes(q)||(a.zoneName||'').toLowerCase().includes(q)||(a.city||'').toLowerCase().includes(q)||a.username.toLowerCase().includes(q)||a.discipline.includes(q)));
  send(res,200,{activities:list.slice(0,200).map(a=>activityView(a,u)),total:list.length});},
 'POST /api/activities/title':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const a=mem.activities.find(x=>x.id===body.activityId&&x.userId===u.id);if(!a)return send(res,404,{error:'Nie ma takiej aktywności.'});const title=String(body.title||'').trim().slice(0,80);if(!title)return send(res,400,{error:'Podaj tytuł aktywności.'});a.title=title;saveSoon();send(res,200,{ok:true,activity:activityView(a,u)});},
 'POST /api/activities/delete':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const r=deleteActivity(u,body.activityId);if(!r.ok)return send(res,r.status,{error:r.error});send(res,200,{ok:true,user:publicUser(u,u)});},
 'GET /api/feed':async(req,res)=>{const u=needUser(req,res);if(!u)return;const ids=new Set(mem.friendships.flatMap(f=>f.a===u.id?[f.b]:f.b===u.id?[f.a]:[]));const byDate=(x,y)=>new Date(y.createdAt)-new Date(x.createdAt);send(res,200,{feed:mem.activities.filter(a=>ids.has(a.userId)&&!a.manual&&a.published!==false).sort(byDate).slice(0,100).map(a=>activityView(a,u)),mine:mem.activities.filter(a=>a.userId===u.id).sort(byDate).slice(0,200).map(a=>activityView(a,u))});},
 'POST /api/activities/kudos':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const a=mem.activities.find(x=>x.id===body.activityId);if(!a||!canViewActivity(u,a))return send(res,404,{error:'Nie ma takiej aktywności.'});if(a.manual)return send(res,400,{error:'Wpis ręczny nie ma kudosów.'});if(a.userId===u.id)return send(res,400,{error:'Nie możesz dać kudosa własnej aktywności.'});const i=mem.kudos.findIndex(k=>k.activityId===a.id&&k.userId===u.id);if(i>=0)mem.kudos.splice(i,1);else{mem.kudos.push({activityId:a.id,userId:u.id,createdAt:now()});if(a.userId!==u.id)notify(a.userId,`${u.username} dał Ci kudos.`);}saveSoon();send(res,200,{activity:activityView(a,u)});},
 'POST /api/activities/comment':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const a=mem.activities.find(x=>x.id===body.activityId);const text=String(body.text||'').trim().slice(0,300);if(!a||!canViewActivity(u,a))return send(res,404,{error:'Nie ma takiej aktywności.'});if(a.manual)return send(res,400,{error:'Wpis ręczny nie ma komentarzy.'});if(!text)return send(res,400,{error:'Wpisz komentarz.'});mem.comments.push({id:uid(),activityId:a.id,userId:u.id,username:u.username,text,createdAt:now()});if(a.userId!==u.id)notify(a.userId,`${u.username} skomentował Twój trening.`);saveSoon();send(res,201,{activity:activityView(a,u)});},
 'GET /api/zone-boundaries':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const lat=parseFloat(url.searchParams.get('lat')),lng=parseFloat(url.searchParams.get('lng'));const noStore={'Cache-Control':'no-store'};if(!isFinite(lat)||!isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return send(res,400,{error:'Brak środka mapy.',geometryVersion:'v12',features:[]},noStore);try{send(res,200,await fetchBoundaries(lat,lng),noStore);}catch(e){console.error('zone-boundaries',lat,lng,e.message);send(res,502,{error:'Nie udało się pobrać granic z OpenStreetMap.',detail:String(e.message||e).slice(0,400),geometryVersion:'v12',features:[],center:{lat,lng},count:0},noStore);}},
 'GET /api/zones':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const disc=url.searchParams.get('discipline'),region=regionFilter(url);
  const keys=Object.keys(mem.zoneTotals).filter(k=>region.zone(mem.zoneTotals[k]));
  const zones=keys.map(k=>zoneView(k,disc)).sort((a,b)=>(b.totals.plomien+b.totals.fala+b.totals.blysk)-(a.totals.plomien+a.totals.fala+a.totals.blysk));
  const keySet=new Set(keys);
  const history=mem.zoneHistory.filter(h=>(keySet.has(h.zoneKey)||region.zone(h))&&(!DISCIPLINES.includes(disc)||h.discipline===disc)).slice(0,30).map(h=>{const owner=mem.users.find(x=>x.username===h.username);return{...h,character:h.character||(owner?owner.character:'chlopak'),skin:h.skin||(owner?owner.skin:'podstawowy')};});
  send(res,200,{zones,history,discipline:DISCIPLINES.includes(disc)?disc:null,city:region.city||null,country:region.country||null});},
 'GET /api/rankings':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;
  const scope=['global','local','country','city','district'].includes(url.searchParams.get('scope'))?url.searchParams.get('scope'):'global';
  const period=url.searchParams.get('period')||'all',disc=url.searchParams.get('discipline')||'all';
  const q=(url.searchParams.get('q')||url.searchParams.get('search')||'').trim().toLowerCase();
  const explicitCity=(url.searchParams.get('city')||'').trim(),explicitCountry=(url.searchParams.get('country')||'').trim();
  const city=explicitCity||u.city||'',country=explicitCountry||u.country||'',district=(url.searchParams.get('district')||u.district||'').trim(),from=periodStart(period);
  const region=regionFilter(url);
  // Jawny region z podgladu Stref: gracz liczy sie, gdy mieszka tam albo
  // trenowal tam (miasto + 25 km), a km sa tylko z tego regionu.
  const regionActs=x=>creditedActs(x.id).filter(a=>a.createdAt>=from&&(disc==='all'||a.discipline===disc)&&region.activity(a));
  const useRegion=(scope==='city'||scope==='local')&&!!explicitCity||scope==='country'&&!!explicitCountry;
  const inScope=x=>{
   if(scope==='global')return true;
   if(useRegion)return region.profile(x)||regionActs(x).length>0;
   if(scope==='country')return normZoneText(x.country)===normZoneText(country);
   if(scope==='city')return normZoneText(x.city)===normZoneText(city);
   if(scope==='district')return district&&(normZoneText(x.district)===normZoneText(district)||creditedActs(x.id).some(a=>a.createdAt>=from&&normZoneText(a.zoneName)===normZoneText(district)));
   return city?normZoneText(x.city)===normZoneText(city):normZoneText(x.country)===normZoneText(country);};
  let rows=mem.users.filter(x=>!isTestAccount(x)||x.id===u.id).filter(inScope).map(x=>{const acts=useRegion?regionActs(x):creditedActs(x.id).filter(a=>a.createdAt>=from&&(disc==='all'||a.discipline===disc));const km=acts.reduce((sum,a)=>sum+(a.creditedKm||0),0);return{...publicUser(x,u),km:+km.toFixed(2)};})
   .filter(x=>!q||normZoneText(x.username).includes(normZoneText(q))||normZoneText(x.city).includes(normZoneText(q))||normZoneText(x.district).includes(normZoneText(q))||normZoneText(x.country).includes(normZoneText(q)))
   .sort((a,b)=>b.km-a.km||b.level-a.level);
  const total=rows.length;rows=rows.slice(0,100).map((x,i)=>{const row={...x,rank:i+1};if(u.moderator||x.id===u.id){const owner=mem.users.find(y=>y.id===x.id);if(owner)row.playerId=owner.playerId;}return row;});
  send(res,200,{rankings:rows,podium:rows.slice(0,3),scope,period,discipline:disc,q,city:city||null,country:country||null,district:district||null,total});},
 'GET /api/stats':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,200,{stats:statsSummary(u),user:publicUser(u,u)});},
 'GET /api/goal/weekly':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,200,{weeklyGoal:weeklyProgress(u)});},
 'POST /api/goal/weekly':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const goal=body.goalKm!==undefined?body.goalKm:body.weeklyGoalKm;if(goal===undefined||!isFinite(+goal)||+goal<1||+goal>500)return send(res,400,{error:'Cel tygodniowy: 1-500 km.'});u.weeklyGoalKm=+goal;clearTimeout(saveTimer);await save();send(res,200,{weeklyGoal:weeklyProgress(u),user:publicUser(u,u)});},
 'GET /api/users/profile':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const name=(url.searchParams.get('username')||'').toLowerCase();const t=mem.users.find(x=>x.username.toLowerCase()===name);if(!t)return send(res,404,{error:'Nie ma takiego gracza.'});send(res,200,{profile:publicProfile(t,u)});},
 'GET /api/challenges':async(req,res)=>{const u=needUser(req,res);if(!u)return;runDueAwards();send(res,200,{challenges:challengesFor(u),user:publicUser(u,u),cityAwards:mem.cityAwards.filter(a=>a.userId===u.id).slice(-20)});},
 'POST /api/challenges/claim':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const c=challengesFor(u).find(x=>x.claimKey===body.claimKey);if(c&&c.premium&&!isPremium(u))return send(res,403,{error:'Wyzwanie Premium: odbiór nagrody tylko dla Premium.',premiumRequired:true});if(!c||!c.done)return send(res,400,{error:'Misja nie jest ukończona.'});if(c.claimed)return send(res,409,{error:'Nagroda już odebrana.'});u.challengeClaims.push(c.claimKey);u.trazki+=c.reward;u.xp+=c.xp;saveSoon();send(res,200,{ok:true,reward:c.reward,xp:c.xp,user:publicUser(u,u),challenges:challengesFor(u)});},
 'GET /api/shop':async(req,res)=>{const u=needUser(req,res);if(!u)return;const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})();send(res,200,{skins:SKINS.map(s=>({...s,owned:u.moderator||u.ownedSkins.includes(s.id),equipped:u.skin===s.id,pricePremium:Math.round(s.price*0.8)})),packs:PACKS,ad:{reward:5,limit:5,used:u.adViews[today]||0,enabled:!isPremium(u)},premium:{monthly:'19,99 zł',yearly:'149,99 zł',trialDays:3,active:isPremium(u),until:u.premiumUntil},user:publicUser(u,u)});},
 'POST /api/shop/skin':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const s=SKINS.find(x=>x.id===body.skinId);if(!s)return send(res,404,{error:'Nie ma takiego stroju.'});const price=isPremium(u)&&!u.moderator?Math.round(s.price*0.8):s.price;
  if(!u.moderator&&!u.ownedSkins.includes(s.id)){if(u.trazki<price)return send(res,402,{error:`Brakuje Ci TRAZKÓW. Strój kosztuje ${price}.`});u.trazki-=price;u.ownedSkins.push(s.id);}
  u.skin=s.id;saveSoon();send(res,200,{ok:true,user:publicUser(u,u)});},
 'POST /api/shop/ad':async(req,res)=>{const u=needUser(req,res);if(!u)return;if(isPremium(u))return send(res,403,{error:'Premium: brak reklam, nie musisz oglądać reklam.',adsEnabled:false,premium:true});const today=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})();u.adViews[today]=u.adViews[today]||0;if(u.adViews[today]>=5)return send(res,429,{error:'Limit reklam na dziś wyczerpany: 5.'});u.adViews[today]++;u.trazki+=5;saveSoon();send(res,200,{ok:true,reward:5,used:u.adViews[today],limit:5,user:publicUser(u,u)});},
 'POST /api/shop/pack':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,402,{error:'Płatności nie są jeszcze podłączone. Nic nie pobrano i nie zebrano karty.'});},
 'POST /api/premium':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,402,{error:'Premium: 19,99 zł miesięcznie albo 149,99 zł rocznie, 3 dni za darmo po podpięciu płatności. Płatności nie są jeszcze podłączone, nic nie pobrano.'});},
 'GET /api/premium':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,200,{premium:{active:isPremium(u),until:u.premiumUntil,monthly:'19,99 zł',yearly:'149,99 zł',trialDays:3,adsEnabled:!isPremium(u),skinDiscountPercent:20,features:['plan treningowy 5K-42K','czat AI trenera i diety','zaawansowane statystyki','planowanie tras','wyzwania i odznaki premium','brak reklam','20% zniżki na skiny']},user:publicUser(u,u)});},
 'GET /api/premium/training-plan':async(req,res,body,url)=>{const u=requirePremium(req,res);if(!u)return;const goal=url.searchParams.get('goal');send(res,200,{plan:goal?trainingPlan({goal},u):(u.trainingPlan||trainingPlan({},u))});},
 'POST /api/premium/training-plan':async(req,res,body)=>{const u=requirePremium(req,res);if(!u)return;u.trainingPlan=trainingPlan(body,u);saveSoon();send(res,200,{plan:u.trainingPlan});},
 'GET /api/premium/coach':async(req,res)=>{const u=requirePremium(req,res);if(!u)return;send(res,200,{history:u.coachHistory.slice(-20)});},
 'POST /api/premium/coach':async(req,res,body)=>{const u=requirePremium(req,res);if(!u)return;const message=String(body.message||'').trim().slice(0,1000);if(!message)return send(res,400,{error:'Wpisz wiadomość do trenera.'});const reply=coachReply(u,message);u.coachHistory.push({message,reply,createdAt:now()});u.coachHistory=u.coachHistory.slice(-50);saveSoon();send(res,200,{reply,history:u.coachHistory.slice(-20)});},
 'GET /api/premium/stats':async(req,res)=>{const u=requirePremium(req,res);if(!u)return;const acts=creditedActs(u.id);const weeks=[];for(let i=7;i>=0;i--){const from=periodStart('week')-i*7*24*3600e3;weeks.push({weekStart:from,...summarizeActs(acts.filter(a=>a.createdAt>=from&&a.createdAt<from+7*24*3600e3))});}
  const zones={};acts.forEach(a=>{if(Array.isArray(a.zoneBreakdown)&&a.zoneBreakdown.length)a.zoneBreakdown.forEach(x=>{zones[x.zoneKey]=(zones[x.zoneKey]||0)+(+x.km||0);});else if(a.zoneKey)zones[a.zoneKey]=(zones[a.zoneKey]||0)+(a.zoneCreditedKm??a.creditedKm??0);});
  send(res,200,{stats:{...statsSummary(u),last8Weeks:weeks,topZones:Object.entries(zones).map(([zoneKey,km])=>({zoneKey,km:+km.toFixed(2)})).sort((a,b)=>b.km-a.km).slice(0,10),projectedMonthKm:+(statsSummary(u).week.km*4.33).toFixed(1)}});},
 'GET /api/premium/route-plans':async(req,res)=>{const u=requirePremium(req,res);if(!u)return;send(res,200,{routePlans:u.routePlans});},
 'POST /api/premium/route-plan':async(req,res,body)=>{const u=requirePremium(req,res);if(!u)return;const plan=routePlanCalc(u,body);if(!plan)return send(res,400,{error:'Podaj co najmniej 2 punkty trasy.'});if(body.save!==false){u.routePlans.unshift(plan);u.routePlans=u.routePlans.slice(0,20);saveSoon();}send(res,201,{routePlan:plan});},
 'POST /api/premium/routes':async(req,res,body)=>{const u=requirePremium(req,res);if(!u)return;const plan=routePlanCalc(u,body);if(!plan)return send(res,400,{error:'Podaj co najmniej 2 punkty trasy.'});u.routePlans.unshift(plan);u.routePlans=u.routePlans.slice(0,20);saveSoon();send(res,201,{routePlan:plan});},
 'GET /api/premium/challenges':async(req,res)=>{const u=requirePremium(req,res);if(!u)return;send(res,200,{challenges:challengesFor(u).filter(c=>c.premium)});},
 'GET /api/premium/badges':async(req,res)=>{const u=requirePremium(req,res);if(!u)return;const st=statsFor(u.id);send(res,200,{badges:PREMIUM_BADGES.map(b=>({id:b.id,name:b.name,earned:st.premiumBadges.includes(b.name)})),earned:st.premiumBadges});},
 'GET /api/premium/top3-awards':async(req,res)=>{const u=needUser(req,res);if(!u)return;const list=u.moderator?mem.premiumAwards:mem.premiumAwards.filter(a=>a.userId===u.id);send(res,200,{awards:list.slice(-100)});},
 'POST /api/premium/top3-awards/run':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(!u.moderator)return send(res,403,{error:'Naliczanie top 3 kraju uruchamia tylko moderator.'});
  let month=String(body.month||'').trim();
  if(!month){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-1);month=d.toISOString().slice(0,7);}
  const curMonth=new Date().getFullYear()+'-'+String(new Date().getMonth()+1).padStart(2,'0');if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month>=curMonth)return send(res,400,{error:'Miesiąc: format RRRR-MM, tylko zakończony miesiąc.'});
  send(res,200,runTop3Awards(month));},
 'GET /api/records':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,200,{records:recordsFor(u),stats:statsSummary(u)});},
 'GET /api/plan/today':async(req,res)=>{const u=needUser(req,res);if(!u)return;const st=statsSummary(u);const nowD=new Date();const daysLeft=7-((nowD.getDay()+6)%7);
  const remaining=st.weeklyGoal.remainingKm;const suggestedKm=remaining>0?+(remaining/daysLeft).toFixed(1):0;
  let session=null;
  if(isPremium(u)&&u.trainingPlan){const week=u.trainingPlan.planWeeks?.[0];session=week?.sessions?.[(nowD.getDay()+6)%Math.min(7,week.sessions.length)]||null;}
  send(res,200,{planToday:{date:nowD.toISOString().slice(0,10),doneTodayKm:st.today.km,streak:st.streak,weeklyGoal:st.weeklyGoal,daysLeftInWeek:daysLeft,suggestedKm,suggestedDiscipline:'bieg',session,message:st.today.km>0?'Dziś już masz trening. Możesz zrobić lekki marsz albo odpocząć.':remaining>0?`Dziś zrób ok. ${suggestedKm} km, żeby domknąć cel tygodniowy.`:'Cel tygodniowy zrobiony. Dziś lekko albo dzień wolny.'}});},
 'GET /api/calendar':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const month=/^\d{4}-\d{2}$/.test(url.searchParams.get('month')||'')?url.searchParams.get('month'):new Date().toISOString().slice(0,7);
  const [y,mo]=month.split('-').map(Number);const daysInMonth=new Date(y,mo,0).getDate();const days=[];
  for(let d=1;d<=daysInMonth;d++){const from=new Date(y,mo-1,d).getTime(),to=from+24*3600e3;
   const acts=mem.activities.filter(a=>a.userId===u.id&&a.createdAt>=from&&a.createdAt<to);
   days.push({date:`${month}-${String(d).padStart(2,'0')}`,km:+acts.filter(a=>!a.manual).reduce((s,a)=>s+(a.creditedKm||0),0).toFixed(2),activities:acts.filter(a=>!a.manual).length,manualActivities:acts.filter(a=>a.manual).length,byDiscipline:Object.fromEntries(DISCIPLINES.map(x=>[x,+acts.filter(a=>!a.manual&&a.discipline===x).reduce((s,a)=>s+(a.creditedKm||0),0).toFixed(2)]))});}
  send(res,200,{month,days,totalKm:+days.reduce((s,d)=>s+d.km,0).toFixed(2)});},
 'GET /api/weather':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const lat=parseFloat(url.searchParams.get('lat')),lng=parseFloat(url.searchParams.get('lng'));
  if(!isFinite(lat)||!isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return send(res,400,{error:'Podaj lat i lng.'});
  try{send(res,200,{weather:await fetchWeather(lat,lng)});}catch(e){send(res,502,{error:'Nie udało się pobrać pogody z Open-Meteo. Klient może wysłać dane przez POST /api/weather.',weather:null});}},
 'POST /api/weather':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;
  if(body.client&&typeof body.client==='object'){const c=body.client;return send(res,200,{weather:{source:'klient',current:{tempC:isFinite(+c.tempC)?+c.tempC:null,apparentTempC:isFinite(+c.apparentTempC)?+c.apparentTempC:null,humidityPercent:isFinite(+c.humidityPercent)?+c.humidityPercent:null,precipitationMm:isFinite(+c.precipitationMm)?+c.precipitationMm:null,weatherCode:c.weatherCode??null,windKmh:isFinite(+c.windKmh)?+c.windKmh:null,condition:String(c.condition||'').slice(0,80)},advice:weatherAdvice({temperature_2m:+c.tempC,wind_speed_10m:+c.windKmh,precipitation:+c.precipitationMm})}});}
  const lat=+body.lat,lng=+body.lng;if(!isFinite(lat)||!isFinite(lng))return send(res,400,{error:'Podaj lat/lng albo dane pogodowe klienta.'});
  try{send(res,200,{weather:await fetchWeather(lat,lng)});}catch(e){send(res,502,{error:'Nie udało się pobrać pogody z Open-Meteo.',weather:null});}},
 'GET /api/zones/mine':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const disc=url.searchParams.get('discipline');
  const mine={};creditedActs(u.id).forEach(a=>{const shares=Array.isArray(a.zoneBreakdown)&&a.zoneBreakdown.length?a.zoneBreakdown.map(x=>({zoneKey:x.zoneKey,km:+x.km||0})).filter(x=>x.zoneKey&&x.km>0):(a.zoneKey?[{zoneKey:a.zoneKey,km:a.zoneCreditedKm??a.creditedKm??0}]:[]);for(const share of shares){mine[share.zoneKey]=mine[share.zoneKey]||{km:0,byDiscipline:{marsz:0,bieg:0,rower:0},activities:0,lastAt:0};mine[share.zoneKey].km+=share.km;mine[share.zoneKey].byDiscipline[a.discipline]+=share.km;mine[share.zoneKey].activities++;mine[share.zoneKey].lastAt=Math.max(mine[share.zoneKey].lastAt,a.createdAt);}});
  const zones=Object.entries(mine).filter(([k])=>mem.zoneTotals[k]).map(([k,m])=>({...zoneView(k,disc),myKm:+m.km.toFixed(2),myKmByDiscipline:Object.fromEntries(DISCIPLINES.map(d=>[d,+m.byDiscipline[d].toFixed(2)])),myActivities:m.activities,lastAt:m.lastAt,heldByMyTeam:zoneOwner(k,disc)?.team===u.team})).sort((a,b)=>b.myKm-a.myKm);
  const heldByTeam=Object.keys(mem.zoneTotals).filter(k=>zoneOwner(k,disc)?.team===u.team).map(k=>zoneView(k,disc));
  send(res,200,{zones,heldByMyTeam:heldByTeam,team:u.team,discipline:DISCIPLINES.includes(disc)?disc:null});},
 'GET /api/teams/podium':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;send(res,200,teamPodium(url));},
 'GET /api/rankings/teams':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;send(res,200,teamPodium(url));},
 'GET /api/rankings/countries':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const period=url.searchParams.get('period')||'month',disc=url.searchParams.get('discipline')||'all',from=periodStart(period);const map={};
  for(const x of mem.users.filter(x=>!isTestAccount(x))){const km=creditedActs(x.id).filter(a=>a.createdAt>=from&&(disc==='all'||a.discipline===disc)).reduce((s,a)=>s+(a.creditedKm||0),0);const key=(x.country||'Polska').toLowerCase();map[key]=map[key]||{country:x.country||'Polska',km:0,players:0};map[key].km+=km;map[key].players++;}
  const countries=Object.values(map).map(c=>({...c,km:+c.km.toFixed(2)})).sort((a,b)=>b.km-a.km).map((c,i)=>({...c,rank:i+1}));
  send(res,200,{countries,podium:countries.slice(0,3),period,discipline:disc});},
 'POST /api/follow':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const t=mem.users.find(x=>x.id===body.userId||x.username.toLowerCase()===String(body.username||'').toLowerCase());if(!t||t.id===u.id)return send(res,404,{error:'Nie ma takiego gracza.'});
  if(!mem.follows.some(f=>f.followerId===u.id&&f.followingId===t.id)){mem.follows.push({followerId:u.id,followingId:t.id,createdAt:now()});notify(t.id,`${u.username} obserwuje Cię.`,'follow');saveSoon();}
  send(res,200,{ok:true,following:true,profile:publicProfile(t,u)});},
 'POST /api/unfollow':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const t=mem.users.find(x=>x.id===body.userId||x.username.toLowerCase()===String(body.username||'').toLowerCase());if(!t)return send(res,404,{error:'Nie ma takiego gracza.'});
  mem.follows=mem.follows.filter(f=>!(f.followerId===u.id&&f.followingId===t.id));saveSoon();send(res,200,{ok:true,following:false,profile:publicProfile(t,u)});},
 'GET /api/followers':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const name=(url.searchParams.get('username')||u.username).toLowerCase();const t=mem.users.find(x=>x.username.toLowerCase()===name);if(!t)return send(res,404,{error:'Nie ma takiego gracza.'});
  send(res,200,{followers:mem.follows.filter(f=>f.followingId===t.id).map(f=>publicProfile(mem.users.find(x=>x.id===f.followerId),u)).filter(Boolean),following:mem.follows.filter(f=>f.followerId===t.id).map(f=>publicProfile(mem.users.find(x=>x.id===f.followingId),u)).filter(Boolean)});},
 'GET /api/following':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,200,{following:mem.follows.filter(f=>f.followerId===u.id).map(f=>publicProfile(mem.users.find(x=>x.id===f.followingId),u)).filter(Boolean)});},
 'POST /api/codes/redeem':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const r=redeemCode(u,String(body.code||'').trim().toUpperCase());if(!r.ok)return send(res,400,{error:r.error});saveSoon();send(res,200,{ok:true,message:r.message,user:publicUser(u,u)});},
 'POST /api/codes/create':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(!u.moderator)return send(res,403,{error:'Tylko moderator Sztunia13 może tworzyć kody bonusowe.'});const code=String(body.code||'').trim().toUpperCase();if(!/^[A-Z0-9-]{4,24}$/.test(code))return send(res,400,{error:'Kod: 4-24 znaki, wielkie litery, cyfry i -.'});if(mem.bonusCodes.some(c=>c.code===code))return send(res,409,{error:'Taki kod już istnieje.'});const c={code,trazki:Math.max(0,Math.min(100000,+body.trazki||0)),premiumDays:Math.max(0,Math.min(365,+body.premiumDays||0)),limit:Math.max(1,Math.min(10000,+body.limit||1)),uses:0,createdAt:now()};mem.bonusCodes.push(c);saveSoon();send(res,201,{code:c});},
 'GET /api/notifications':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,200,{notifications:mem.notifications.filter(n=>n.userId===u.id).slice(0,50)});},
 'POST /api/notifications/read':async(req,res)=>{const u=needUser(req,res);if(!u)return;mem.notifications.forEach(n=>{if(n.userId===u.id)n.read=true;});saveSoon();send(res,200,{ok:true});},
 'GET /api/users/search':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const q=normZoneText(url.searchParams.get('q')||'');if(q.length<2)return send(res,200,{users:[]});send(res,200,{users:mem.users.filter(x=>x.id!==u.id&&!isTestAccount(x)&&normZoneText(x.username).includes(q)).slice(0,20).map(x=>({...publicUser(x,u),relation:areFriends(u.id,x.id)?'friends':mem.friendRequests.some(r=>r.from===u.id&&r.to===x.id&&r.status==='pending')?'sent':mem.friendRequests.some(r=>r.from===x.id&&r.to===u.id&&r.status==='pending')?'received':'none'}))});},
 'POST /api/friends/request':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const t=mem.users.find(x=>x.id===body.userId);if(!t||t.id===u.id)return send(res,404,{error:'Nie ma takiego użytkownika.'});if(areFriends(u.id,t.id))return send(res,409,{error:'Już jesteście znajomymi.'});if(mem.friendRequests.some(r=>r.status==='pending'&&((r.from===u.id&&r.to===t.id)||(r.from===t.id&&r.to===u.id))))return send(res,409,{error:'Zaproszenie już czeka.'});const r={id:uid(),from:u.id,to:t.id,status:'pending',createdAt:now()};mem.friendRequests.push(r);notify(t.id,`${u.username} chce dodać Cię do znajomych.`);saveSoon();send(res,201,{request:r});},
 'GET /api/friends':async(req,res)=>{const u=needUser(req,res);if(!u)return;const incoming=mem.friendRequests.filter(r=>r.to===u.id&&r.status==='pending').map(r=>({id:r.id,from:publicUser(mem.users.find(x=>x.id===r.from),u),createdAt:r.createdAt}));const outgoing=mem.friendRequests.filter(r=>r.from===u.id&&r.status==='pending').map(r=>({id:r.id,to:publicUser(mem.users.find(x=>x.id===r.to),u),createdAt:r.createdAt}));const rankOrder=mem.users.filter(x=>!isTestAccount(x)).map(x=>({id:x.id,km:creditedActs(x.id).reduce((sum,a)=>sum+(a.creditedKm||0),0)})).sort((a,b)=>b.km-a.km);
const rankPos=Object.fromEntries(rankOrder.map((x,i)=>[x.id,i+1]));
const friends=mem.friendships.flatMap(f=>f.a===u.id?[f.b]:f.b===u.id?[f.a]:[]).map(id=>({...publicUser(mem.users.find(x=>x.id===id),u),rankPos:rankPos[id]||null}));send(res,200,{incoming,outgoing,friends,pendingCount:incoming.length});},
 'POST /api/friends/respond':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const r=mem.friendRequests.find(x=>x.id===body.requestId&&x.to===u.id&&x.status==='pending');if(!r)return send(res,404,{error:'Nie ma takiego zaproszenia.'});if(body.accept===true){r.status='accepted';if(!areFriends(r.from,r.to))mem.friendships.push({a:r.from,b:r.to,createdAt:now()});notify(r.from,`${u.username} zaakceptował zaproszenie do znajomych.`);}else r.status='rejected';saveSoon();send(res,200,{ok:true,status:r.status});},
};
function redeemCode(u,code){
 if(!code)return{ok:false,error:'Wpisz kod.'};
 if(u.redeemedCodes.includes(code))return{ok:false,error:'Ten kod już wykorzystałeś.'};
 const owner=mem.users.find(x=>x.referralCode===code);
 if(owner){if(owner.id===u.id)return{ok:false,error:'Nie możesz użyć własnego kodu.'};if(u.referredBy)return{ok:false,error:'Kod polecający możesz wykorzystać tylko raz na konto.'};u.trazki+=100;owner.trazki+=100;u.redeemedCodes.push(code);u.referredBy=owner.id;notify(owner.id,`${u.username} użył Twojego kodu polecającego. +100 TRAZKÓW.`);return{ok:true,message:'Kod polecający działa: +100 TRAZKÓW dla Ciebie i zapraszającego.'};}
 const c=mem.bonusCodes.find(x=>x.code===code);
 if(c){if(c.uses>=c.limit)return{ok:false,error:'Limit użyć kodu wyczerpany.'};c.uses++;u.trazki+=c.trazki||0;if(c.premiumDays)u.premiumUntil=Math.max(now(),u.premiumUntil||0)+c.premiumDays*24*3600e3;u.redeemedCodes.push(code);return{ok:true,message:`Kod bonusowy działa: +${c.trazki||0} TRAZKÓW${c.premiumDays?`, Premium na ${c.premiumDays} dni`:''}.`};}
 return{ok:false,error:'Nie ma takiego kodu.'};
}
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.glb':'model/gltf-binary','.wasm':'application/wasm','.bin':'application/octet-stream','.ttf':'font/ttf','.otf':'font/otf','.frag':'text/plain','.shaderbundle':'application/octet-stream'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/health')return send(res,200,{ok:true,storage:pool?'postgres':'file',version:'full-web-3d-zones-v3'});
 const key=`${req.method} ${url.pathname}`;
 if(routes[key]){let body={};
  if(req.method==='POST'){const ct=req.headers['content-type']||'';
   if(url.pathname==='/api/activities/import'&&!ct.includes('application/json')){const raw=await readRaw(req);body={content:raw,format:url.searchParams.get('format')||'',discipline:url.searchParams.get('discipline')||undefined,zoneKey:url.searchParams.get('zoneKey')||'',zoneName:url.searchParams.get('zoneName')||'',city:url.searchParams.get('city')||'',country:url.searchParams.get('country')||''};}
   else body=await readBody(req);}
  return await routes[key](req,res,body,url);}
 // Trasy dynamiczne: szczegóły/GPX/usuwanie aktywności, publiczny profil.
 const actMatch=url.pathname.match(/^\/api\/activities\/([a-f0-9]+)(\/gpx)?$/);
 if(actMatch&&(req.method==='GET'||req.method==='DELETE')){
  const u=needUser(req,res);if(!u)return;const a=mem.activities.find(x=>x.id===actMatch[1]);
  if(!a||(req.method==='GET'&&!canViewActivity(u,a)))return send(res,404,{error:'Nie ma takiej aktywności.'});
  if(req.method==='DELETE'){const r=deleteActivity(u,a.id);if(!r.ok)return send(res,r.status,{error:r.error});return send(res,200,{ok:true,user:publicUser(u,u)});}
  if(actMatch[2]){if(a.routePrivate&&a.userId!==u.id)return send(res,403,{error:'Trasa jest prywatna.'});
   if(!a.points||!a.points.length)return send(res,404,{error:'Ta aktywność nie ma zapisanych punktów GPS.'});
   res.writeHead(200,{'Content-Type':'application/gpx+xml; charset=utf-8','Content-Disposition':`attachment; filename="trazen-${a.id}.gpx"`});return res.end(activityGpx(a));}
  return send(res,200,{activity:activityDetail(a,u)});}
 const userMatch=url.pathname.match(/^\/api\/users\/([^/]+)$/);
 if(userMatch&&req.method==='GET'){const u=needUser(req,res);if(!u)return;const t=mem.users.find(x=>x.username.toLowerCase()===decodeURIComponent(userMatch[1]).toLowerCase());if(!t)return send(res,404,{error:'Nie ma takiego gracza.'});return send(res,200,{profile:publicProfile(t,u)});}
 if(url.pathname.startsWith('/api/'))return send(res,404,{error:'Nie ma takiego adresu.'});
 const file=url.pathname==='/'?'index.html':(url.pathname.endsWith('/')?url.pathname.slice(1)+'index.html':url.pathname.slice(1));const full=path.join(__dirname,'public',file);
 if(!full.startsWith(path.join(__dirname,'public'))||!fs.existsSync(full)||fs.statSync(full).isDirectory()){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Nie ma takiej strony.');}
 res.writeHead(200,{'Content-Type':MIME[path.extname(full)]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(full).pipe(res);
}catch(e){console.error(e);send(res,500,{error:'Błąd serwera.'});}});
if(require.main===module)initStorage().then(()=>server.listen(PORT,()=>console.log(`TRAZEN web działa na porcie ${PORT}, baza: ${pool?'Postgres':'plik lokalny'}`))).catch(e=>{console.error('Błąd bazy:',e);process.exit(1);});
module.exports={server,initStorage,haversineKm,SKINS,PACKS,fetchBoundaries,mergeCuratedDistricts,curatedForCenter,stitchRings,fetchWeather,parseGpx,parseTcx,analyzePoints,_clearBoundaryCache:()=>boundaryCache.clear(),_clearWeatherCache:()=>weatherCache.clear(),_state:()=>mem,_normalize:normalize};
