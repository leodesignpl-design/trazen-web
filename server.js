'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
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
 {id:'bohater-trazen',name:'Bohater TRAZEN',price:2200,colors:['#d7263d','#14213d']},
 {id:'nocny-bohater',name:'Nocny Bohater',price:2200,colors:['#050505','#444']},
];
const PACKS=[{trazki:450,price:'4,99 zł'},{trazki:650,price:'6,99 zł'},{trazki:1400,price:'13,99 zł'},{trazki:2600,price:'22,99 zł'},{trazki:5800,price:'44,99 zł'}];
const BAD_WORDS=['kurw','chuj','pizd','jeb','hitler','stalin','fuck','shit','bitch','nigger'];
let pool=null,mem=null;
function emptyState(){return{users:[],sessions:{},presence:{},activities:[],zoneTotals:{},friendRequests:[],friendships:[],kudos:[],comments:[],bonusCodes:[],zoneHistory:[],notifications:[]};}
function normalize(){
 mem={...emptyState(),...(mem||{})};
 for(const k of['users','activities','friendRequests','friendships','kudos','comments','bonusCodes','zoneHistory','notifications'])if(!Array.isArray(mem[k]))mem[k]=[];
 for(const k of['sessions','presence','zoneTotals'])if(!mem[k]||typeof mem[k]!=='object')mem[k]={};
 mem.users.forEach((u,i)=>{u.gender=u.gender||'nie_podaje';u.character=u.character||(u.gender==='kobieta'?'dziewczyna':'chlopak');u.avatar=u.avatar||'';u.age=u.age??null;u.heightCm=u.heightCm??null;u.weightKg=u.weightKg??null;u.nationality=u.nationality||'Polska';u.language=u.language||'pl';u.country=u.country||'Polska';u.city=u.city||'';u.playerId=u.playerId||(u.username==='Sztunia13'?'TRZ-SZTUNIA13':'TRZ-'+String(u.id||i).slice(0,8).toUpperCase());u.moderator=u.username==='Sztunia13';u.xp=u.xp||0;u.trazki=u.moderator?Math.max(u.trazki||0,80000):(u.trazki||0);u.ownedSkins=Array.isArray(u.ownedSkins)?u.ownedSkins:['podstawowy','zolty','niebieski','czerwony'];u.skin=u.skin||'podstawowy';u.premiumUntil=u.premiumUntil||0;u.referralCode=u.referralCode||('TRZ-'+String(u.id||uid()).slice(0,6).toUpperCase());u.referredBy=u.referredBy||null;u.redeemedCodes=Array.isArray(u.redeemedCodes)?u.redeemedCodes:[];u.adViews=u.adViews||{};u.challengeClaims=Array.isArray(u.challengeClaims)?u.challengeClaims:[];u.settings={voice:true,vibration:true,routePrivate:false,marketing:false,...(u.settings||{})};u.createdAt=u.createdAt||now();});
 mem.activities.forEach(a=>{a.kudosCount=mem.kudos.filter(k=>k.activityId===a.id).length;});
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
function statsFor(userId){const acts=mem.activities.filter(a=>a.userId===userId);const km=acts.reduce((s,a)=>s+(a.creditedKm||0),0);const days=new Set(acts.map(a=>new Date(a.createdAt).toDateString()));let streak=0;const d=new Date();if(!days.has(d.toDateString()))d.setDate(d.getDate()-1);while(days.has(d.toDateString())){streak++;d.setDate(d.getDate()-1);}return{activities:acts.length,totalKm:+km.toFixed(2),streak,badges:badgesFor(acts,km,streak)};}
function badgesFor(acts,km,streak){const b=[];if(acts.length)b.push('Pierwszy trening');if(km>=10)b.push('10 km');if(km>=50)b.push('50 km');if(km>=100)b.push('100 km');if(streak>=3)b.push('Seria 3 dni');if(streak>=7)b.push('Seria 7 dni');if(acts.some(a=>a.tookOver))b.push('Zdobywca strefy');return b;}
function publicUser(u,me){const lv=levelOf(u.xp);const out={id:u.id,username:u.username,team:u.team,teamLabel:TEAM_LABEL[u.team],gender:u.gender,character:u.character,avatar:u.avatar||'',nationality:u.nationality,language:u.language,country:u.country,city:u.city,skin:u.skin,level:lv.level,premium:isPremium(u),moderator:!!u.moderator,...statsFor(u.id)};if(me&&me.id===u.id)Object.assign(out,{email:u.email,playerId:u.playerId,age:u.age,heightCm:u.heightCm,weightKg:u.weightKg,xp:u.xp,...lv,trazki:u.trazki,ownedSkins:u.ownedSkins,referralCode:u.referralCode,settings:u.settings,premiumUntil:u.premiumUntil,adViewsToday:u.adViews[new Date().toISOString().slice(0,10)]||0});return out;}
function zoneOwner(k){const t=mem.zoneTotals[k];if(!t)return null;let best=null;for(const team of TEAMS){const km=t.totals[team]||0;if(km>0&&(!best||km>best.km))best={team,km};}return best;}
function zoneView(k){const t=mem.zoneTotals[k],o=zoneOwner(k);return{zoneKey:k,name:t.name,city:t.city,country:t.country||'',lat:t.lat??null,lng:t.lng??null,totals:Object.fromEntries(TEAMS.map(x=>[x,+(t.totals[x]||0).toFixed(3)])),owner:o?o.team:null,ownerLabel:o?TEAM_LABEL[o.team]:null};}
function areFriends(a,b){return mem.friendships.some(f=>(f.a===a&&f.b===b)||(f.a===b&&f.b===a));}
function notify(userId,text){mem.notifications.unshift({id:uid(),userId,text,read:false,createdAt:now()});mem.notifications=mem.notifications.slice(0,1000);}
function send(res,code,obj,headers={}){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8',...headers});res.end(JSON.stringify(obj));}
function readBody(req){return new Promise((resolve,reject)=>{let d='';req.on('data',c=>{d+=c;if(d.length>4e6)req.destroy();});req.on('end',()=>{try{resolve(d?JSON.parse(d):{});}catch{reject(new Error('bad json'));}});req.on('error',reject);});}
function sessionUser(req){const m=(req.headers.cookie||'').match(/trazen_session=([a-f0-9]+)/);if(!m)return null;const s=mem.sessions[m[1]];if(!s||s.expires<now())return null;return mem.users.find(u=>u.id===s.userId)||null;}
function setSession(userId){const token=uid()+uid();mem.sessions[token]={userId,expires:now()+30*24*3600e3};saveSoon();return{'Set-Cookie':`trazen_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${30*24*3600}`};}
function needUser(req,res){const u=sessionUser(req);if(!u)send(res,401,{error:'Zaloguj się.'});return u;}
function activityView(a,me){const owner=mem.users.find(u=>u.id===a.userId);const {points,...rest}=a;return{...rest,avatar:owner?owner.avatar:'',skin:owner?owner.skin:'podstawowy',character:owner?owner.character:'chlopak',kudosCount:mem.kudos.filter(k=>k.activityId===a.id).length,kudoed:mem.kudos.some(k=>k.activityId===a.id&&k.userId===me.id),comments:mem.comments.filter(c=>c.activityId===a.id).slice(-20)};}
function periodStart(period){const d=new Date();if(period==='week'){d.setDate(d.getDate()-((d.getDay()+6)%7));d.setHours(0,0,0,0);return d.getTime();}if(period==='month')return new Date(d.getFullYear(),d.getMonth(),1).getTime();return 0;}
function challengesFor(u){const startW=periodStart('week'),startM=periodStart('month');const sum=(from,disc)=>mem.activities.filter(a=>a.userId===u.id&&a.createdAt>=from&&(!disc||a.discipline===disc)).reduce((s,a)=>s+(a.creditedKm||0),0);const count=from=>mem.activities.filter(a=>a.userId===u.id&&a.createdAt>=from).length;const defs=[
 {id:'w-km5',period:'week',name:'Zrób 5 km w tym tygodniu',target:5,value:sum(startW),reward:5,xp:30},
 {id:'w-3',period:'week',name:'3 treningi w tym tygodniu',target:3,value:count(startW),reward:5,xp:30},
 {id:'w-bieg3',period:'week',name:'3 km biegu w tym tygodniu',target:3,value:sum(startW,'bieg'),reward:5,xp:30},
 {id:'m-km25',period:'month',name:'Zrób 25 km w tym miesiącu',target:25,value:sum(startM),reward:15,xp:100},
 {id:'m-10',period:'month',name:'10 treningów w tym miesiącu',target:10,value:count(startM),reward:15,xp:100},
 {id:'m-km50',period:'month',name:'Zrób 50 km w tym miesiącu',target:50,value:sum(startM),reward:25,xp:180}];
 const keyBase=new Date().toISOString().slice(0,7)+'-W'+Math.ceil(new Date().getDate()/7);
 return defs.map(c=>({...c,value:+c.value.toFixed(2),done:c.value>=c.target,claimed:u.challengeClaims.includes(c.id+'|'+(c.period==='week'?keyBase:keyBase.slice(0,7))),claimKey:c.id+'|'+(c.period==='week'?keyBase:keyBase.slice(0,7))}));}


const boundaryCache=new Map();
function stitchRings(ways){
 const segs=ways.filter(w=>w.length>1).map(w=>w.slice()),rings=[];
 while(segs.length){
  let ring=segs.shift();let guard=0;
  while(guard++<500){
   const a=ring[0],b=ring[ring.length-1];
   if(ring.length>3&&Math.abs(a[0]-b[0])<1e-7&&Math.abs(a[1]-b[1])<1e-7)break;
   let idx=-1,rev=false;
   for(let i=0;i<segs.length;i++){const w=segs[i],f=w[0],l=w[w.length-1];
    if(Math.abs(f[0]-b[0])<1e-7&&Math.abs(f[1]-b[1])<1e-7){idx=i;break;}
    if(Math.abs(l[0]-b[0])<1e-7&&Math.abs(l[1]-b[1])<1e-7){idx=i;rev=true;break;}}
   if(idx<0)break;
   const w=segs.splice(idx,1)[0];ring=ring.concat((rev?w.slice().reverse():w).slice(1));
  }
  if(ring.length>3)rings.push(ring);
 }
 return rings;
}
function simplifyRing(ring,max=400){
 if(ring.length<=max)return ring;
 const step=Math.ceil(ring.length/max),out=ring.filter((_,i)=>i%step===0);
 if(out[out.length-1]!==ring[ring.length-1])out.push(ring[ring.length-1]);
 return out;
}
async function fetchBoundaries(lat,lng){
 const key=`${lat.toFixed(2)},${lng.toFixed(2)}`;
 const hit=boundaryCache.get(key);
 if(hit&&Date.now()-hit.at<24*3600e3)return hit.data;
 const q=`[out:json][timeout:25];(relation["boundary"="administrative"]["admin_level"~"^(8|9|10)$"](around:25000,${lat},${lng}););out geom;`;
 const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','User-Agent':'TRAZEN-web/1.0'},body:'data='+encodeURIComponent(q)});
 if(!r.ok)throw new Error('overpass '+r.status);
 const data=await r.json(),features=[],seen=new Set();
 for(const el of data.elements||[]){
  const name=el.tags?.name;if(!name||seen.has(name.toLowerCase()))continue;
  const outer=[],inner=[];
  for(const m of el.members||[]){if(m.type!=='way'||!m.geometry)continue;const coords=m.geometry.map(g=>[+g.lon.toFixed(6),+g.lat.toFixed(6)]);(m.role==='inner'?inner:outer).push(coords);}
  const rings=stitchRings(outer).map(r=>simplifyRing(r));
  if(!rings.length)continue;
  seen.add(name.toLowerCase());
  features.push({type:'Feature',properties:{name,adminLevel:el.tags.admin_level||'',osmId:el.id},geometry:{type:rings.length>1?'MultiPolygon':'Polygon',coordinates:rings.length>1?rings.map(r=>[r]):rings}});
  if(features.length>=400)break;
 }
 features.sort((a,b)=>(+b.properties.adminLevel||0)-(+a.properties.adminLevel||0));const out={type:'FeatureCollection',features:features.slice(0,180),source:'OpenStreetMap Overpass, admin_level 8/9/10, 25 km'};
 boundaryCache.set(key,{at:Date.now(),data:out});
 return out;
}
const routes={
 'POST /api/register':async(req,res,body)=>{
  const email=String(body.email||'').trim(),username=String(body.username||'').trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return send(res,400,{error:'Podaj poprawny e-mail.'});
  if(!body.password||String(body.password).length<8)return send(res,400,{error:'Hasło musi mieć co najmniej 8 znaków.'});
  if(!/^[\p{L}\p{N}_.-]{3,24}$/u.test(username))return send(res,400,{error:'Nazwa użytkownika: 3-24 znaki, litery, cyfry, _ . -'});
  if(BAD_WORDS.some(w=>username.toLowerCase().includes(w)))return send(res,400,{error:'Nie można użyć takich słów w nicku.'});
  if(!TEAMS.includes(body.team))return send(res,400,{error:'Wybierz drużynę.'});
  if(mem.users.some(u=>u.email.toLowerCase()===email.toLowerCase()))return send(res,409,{error:'Ten e-mail jest już zajęty.'});
  if(mem.users.some(u=>u.username.toLowerCase()===username.toLowerCase()))return send(res,409,{error:'Ta nazwa użytkownika jest już zajęta.'});
  const{salt,hash}=hashPassword(String(body.password));
  const user={id:uid(),email,username,gender:['mezczyzna','kobieta','nie_podaje'].includes(body.gender)?body.gender:'nie_podaje',character:body.character==='dziewczyna'?'dziewczyna':'chlopak',team:body.team,salt,hash,createdAt:now(),avatar:'',age:body.age?+body.age:null,heightCm:body.heightCm?+body.heightCm:null,weightKg:body.weightKg?+body.weightKg:null,nationality:String(body.nationality||'Polska').slice(0,40),language:body.language==='en'?'en':'pl',country:String(body.country||'Polska').slice(0,60),city:String(body.city||'').slice(0,60),xp:0,trazki:username==='Sztunia13'?80000:0,ownedSkins:['podstawowy','zolty','niebieski','czerwony'],skin:'podstawowy',premiumUntil:0,redeemedCodes:[],adViews:{},challengeClaims:[],settings:{voice:true,vibration:true,routePrivate:false,marketing:body.marketing===true}};
  user.playerId=username==='Sztunia13'?'TRZ-SZTUNIA13':'TRZ-'+user.id.slice(0,8).toUpperCase();user.moderator=username==='Sztunia13';user.referralCode='TRZ-'+user.id.slice(0,6).toUpperCase();
  mem.users.push(user);
  const code=String(body.code||'').trim().toUpperCase();
  if(code)redeemCode(user,code);
  send(res,201,{user:publicUser(user,user)},setSession(user.id));
 },
 'POST /api/login':async(req,res,body)=>{const u=mem.users.find(x=>x.email.toLowerCase()===String(body.email||'').toLowerCase());if(!u||!checkPassword(String(body.password||''),u))return send(res,401,{error:'Zły e-mail albo hasło.'});send(res,200,{user:publicUser(u,u)},setSession(u.id));},
 'POST /api/logout':async(req,res)=>{const u=sessionUser(req);const m=(req.headers.cookie||'').match(/trazen_session=([a-f0-9]+)/);if(m)delete mem.sessions[m[1]];if(u)delete mem.presence[u.id];saveSoon();send(res,200,{ok:true},{'Set-Cookie':'trazen_session=; HttpOnly; Path=/; Max-Age=0'});},
 'GET /api/me':async(req,res)=>{const u=sessionUser(req);send(res,200,{user:u?publicUser(u,u):null});},
 'POST /api/profile':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;
  if(body.avatar!==undefined){if(typeof body.avatar!=='string'||body.avatar.length>900000||(body.avatar&&!body.avatar.startsWith('data:image/')))return send(res,400,{error:'Zdjęcie jest za duże albo ma zły format.'});u.avatar=body.avatar;}
  if(['mezczyzna','kobieta','nie_podaje'].includes(body.gender))u.gender=body.gender;
  if(['chlopak','dziewczyna'].includes(body.character))u.character=body.character;
  for(const[k,min,max]of[['age',5,120],['heightCm',80,250],['weightKg',20,350]])if(body[k]!==undefined)u[k]=body[k]===''?null:Math.max(min,Math.min(max,+body[k]||0))||null;
  if(body.nationality!==undefined)u.nationality=String(body.nationality).slice(0,40);
  if(body.country!==undefined)u.country=String(body.country).slice(0,60);
  if(body.city!==undefined)u.city=String(body.city).slice(0,60);
  if(['pl','en'].includes(body.language))u.language=body.language;
  if(body.settings&&typeof body.settings==='object')for(const k of['voice','vibration','routePrivate','marketing'])if(body.settings[k]!==undefined)u.settings[k]=body.settings[k]===true;
  saveSoon();send(res,200,{user:publicUser(u,u)});},
 'POST /api/profile/paid-change':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;send(res,402,{error:body.kind==='team'?'Zmiana drużyny kosztuje 29,99 zł. Płatności nie są jeszcze podłączone, nic nie pobrano.':'Zmiana nazwy użytkownika kosztuje 12,99 zł. Płatności nie są jeszcze podłączone, nic nie pobrano.'});},
 'POST /api/account/delete':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(!checkPassword(String(body.password||''),u))return send(res,401,{error:'Złe hasło.'});
  mem.users=mem.users.filter(x=>x.id!==u.id);mem.activities=mem.activities.filter(a=>a.userId!==u.id);mem.friendships=mem.friendships.filter(f=>f.a!==u.id&&f.b!==u.id);mem.friendRequests=mem.friendRequests.filter(r=>r.from!==u.id&&r.to!==u.id);delete mem.presence[u.id];for(const t of Object.keys(mem.sessions))if(mem.sessions[t].userId===u.id)delete mem.sessions[t];saveSoon();send(res,200,{ok:true},{'Set-Cookie':'trazen_session=; HttpOnly; Path=/; Max-Age=0'});},
 'POST /api/presence':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(body.share!==true){delete mem.presence[u.id];saveSoon();return send(res,200,{ok:true,sharing:false});}
  const lat=+body.lat,lng=+body.lng;if(!isFinite(lat)||!isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return send(res,400,{error:'Brak pozycji GPS.'});
  mem.presence[u.id]={lat,lng,city:String(body.city||'').slice(0,80),country:String(body.country||'').slice(0,80),training:!!body.training,discipline:DISCIPLINES.includes(body.discipline)?body.discipline:null,updatedAt:now()};
  if(body.city)u.city=String(body.city).slice(0,60);if(body.country)u.country=String(body.country).slice(0,60);saveSoon();send(res,200,{ok:true,sharing:true});},
 'GET /api/presence':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const fresh=Object.entries(mem.presence).filter(([,p])=>p.updatedAt>now()-60e3);const cLat=parseFloat(url.searchParams.get('lat')),cLng=parseFloat(url.searchParams.get('lng')),has=isFinite(cLat)&&isFinite(cLng);const players=[];
  for(const[userId,p]of fresh){if(has&&haversineKm({lat:cLat,lng:cLng},p)>25)continue;if(!has&&userId!==u.id)continue;const pu=mem.users.find(x=>x.id===userId);if(!pu)continue;players.push({userId,username:pu.username,team:pu.team,avatar:pu.avatar,skin:pu.skin,character:pu.character,lat:p.lat,lng:p.lng,city:p.city,country:p.country,training:p.training,discipline:p.discipline,self:userId===u.id});}
  send(res,200,{totalLive:fresh.length,radiusKm:25,players});},
 'POST /api/activities':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(!DISCIPLINES.includes(body.discipline))return send(res,400,{error:'Wybierz dyscyplinę.'});
  const points=Array.isArray(body.points)?body.points.filter(p=>isFinite(+p.lat)&&isFinite(+p.lng)).slice(0,5000):[];
  const durationSec=Math.max(0,Math.min(+body.durationSec||0,12*3600));let distanceKm=0,creditedKm=0;
  for(let i=1;i<points.length;i++){const d=haversineKm(points[i-1],points[i]);const dtH=Math.max(((points[i].t||0)-(points[i-1].t||0))/3600e3,0.0001);distanceKm+=d;if(d/dtH<=SPEED_LIMIT[body.discipline])creditedKm+=d;}
  if(points.length<2){distanceKm=0;creditedKm=0;}
  const zoneKey=String(body.zoneKey||'').slice(0,160),zoneName=String(body.zoneName||'').slice(0,120),city=String(body.city||'').slice(0,80),country=String(body.country||u.country||'').slice(0,80);
  let zone=null,tookOver=false;
  if(zoneKey&&creditedKm>0){if(!mem.zoneTotals[zoneKey])mem.zoneTotals[zoneKey]={name:zoneName||zoneKey,city,country,lat:points[0]?+points[0].lat:null,lng:points[0]?+points[0].lng:null,totals:{}};const before=zoneOwner(zoneKey);mem.zoneTotals[zoneKey].totals[u.team]=(mem.zoneTotals[zoneKey].totals[u.team]||0)+creditedKm;const after=zoneOwner(zoneKey);tookOver=!!after&&after.team===u.team&&(!before||before.team!==u.team);zone=zoneView(zoneKey);if(tookOver){mem.zoneHistory.unshift({id:uid(),zoneKey,zoneName:zone.name,city,country,team:u.team,username:u.username,createdAt:now()});notify(u.id,`Przejąłeś strefę ${zone.name} dla drużyny ${TEAM_LABEL[u.team]}.`);}}
  const xpGain=Math.round(creditedKm*10)+(tookOver?25:0);u.xp+=xpGain;
  const activity={id:uid(),userId:u.id,username:u.username,team:u.team,discipline:body.discipline,distanceKm:+distanceKm.toFixed(3),creditedKm:+creditedKm.toFixed(3),durationSec,zoneKey:zoneKey||null,zoneName:zoneName||null,city:city||null,country,tookOver,routePrivate:u.settings.routePrivate,points:u.settings.routePrivate?[]:points.map(p=>({lat:+p.lat,lng:+p.lng})),createdAt:now()};
  mem.activities.unshift(activity);mem.activities=mem.activities.slice(0,3000);saveSoon();
  send(res,201,{activity:activityView(activity,u),zone,tookOver,xpGain,user:publicUser(u,u)});},
 'GET /api/feed':async(req,res)=>{const u=needUser(req,res);if(!u)return;const ids=new Set(mem.friendships.flatMap(f=>f.a===u.id?[f.b]:f.b===u.id?[f.a]:[]));send(res,200,{feed:mem.activities.filter(a=>ids.has(a.userId)).slice(0,50).map(a=>activityView(a,u)),mine:mem.activities.filter(a=>a.userId===u.id).slice(0,30).map(a=>activityView(a,u))});},
 'POST /api/activities/kudos':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const a=mem.activities.find(x=>x.id===body.activityId);if(!a||(a.userId!==u.id&&!areFriends(u.id,a.userId)))return send(res,404,{error:'Nie ma takiej aktywności.'});const i=mem.kudos.findIndex(k=>k.activityId===a.id&&k.userId===u.id);if(i>=0)mem.kudos.splice(i,1);else{mem.kudos.push({activityId:a.id,userId:u.id,createdAt:now()});if(a.userId!==u.id)notify(a.userId,`${u.username} dał Ci kudos.`);}saveSoon();send(res,200,{activity:activityView(a,u)});},
 'POST /api/activities/comment':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const a=mem.activities.find(x=>x.id===body.activityId);const text=String(body.text||'').trim().slice(0,300);if(!a||(a.userId!==u.id&&!areFriends(u.id,a.userId)))return send(res,404,{error:'Nie ma takiej aktywności.'});if(!text)return send(res,400,{error:'Wpisz komentarz.'});mem.comments.push({id:uid(),activityId:a.id,userId:u.id,username:u.username,text,createdAt:now()});if(a.userId!==u.id)notify(a.userId,`${u.username} skomentował Twój trening.`);saveSoon();send(res,201,{activity:activityView(a,u)});},
 'GET /api/zone-boundaries':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const lat=parseFloat(url.searchParams.get('lat')),lng=parseFloat(url.searchParams.get('lng'));if(!isFinite(lat)||!isFinite(lng))return send(res,400,{error:'Brak środka mapy.'});try{send(res,200,await fetchBoundaries(lat,lng));}catch(e){send(res,502,{error:'Nie udało się pobrać granic z OpenStreetMap.',features:[]});}},
 'GET /api/zones':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const city=(url.searchParams.get('city')||'').toLowerCase(),country=(url.searchParams.get('country')||'').toLowerCase();const zones=Object.keys(mem.zoneTotals).filter(k=>(!city||(mem.zoneTotals[k].city||'').toLowerCase()===city)&&(!country||(mem.zoneTotals[k].country||'').toLowerCase()===country)).map(zoneView).sort((a,b)=>(b.totals.plomien+b.totals.fala+b.totals.blysk)-(a.totals.plomien+a.totals.fala+a.totals.blysk));send(res,200,{zones,history:mem.zoneHistory.slice(0,30)});},
 'GET /api/rankings':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const scope=url.searchParams.get('scope')||'global',period=url.searchParams.get('period')||'all',disc=url.searchParams.get('discipline')||'all',city=(url.searchParams.get('city')||u.city||'').toLowerCase(),country=(url.searchParams.get('country')||u.country||'').toLowerCase(),from=periodStart(period);
  const rows=mem.users.map(x=>{const km=mem.activities.filter(a=>a.userId===x.id&&a.createdAt>=from&&(disc==='all'||a.discipline===disc)).reduce((s,a)=>s+(a.creditedKm||0),0);return{...publicUser(x,u),km:+km.toFixed(2)};})
   .filter(x=>scope==='global'||(scope==='local'&&((x.city||'').toLowerCase()===city||(x.country||'').toLowerCase()===country)))
   .sort((a,b)=>b.km-a.km).slice(0,100);send(res,200,{rankings:rows,podium:rows.slice(0,3),scope,period,discipline:disc});},
 'GET /api/challenges':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,200,{challenges:challengesFor(u)});},
 'POST /api/challenges/claim':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const c=challengesFor(u).find(x=>x.claimKey===body.claimKey);if(!c||!c.done)return send(res,400,{error:'Misja nie jest ukończona.'});if(c.claimed)return send(res,409,{error:'Nagroda już odebrana.'});u.challengeClaims.push(c.claimKey);u.trazki+=c.reward;u.xp+=c.xp;saveSoon();send(res,200,{ok:true,reward:c.reward,xp:c.xp,user:publicUser(u,u),challenges:challengesFor(u)});},
 'GET /api/shop':async(req,res)=>{const u=needUser(req,res);if(!u)return;const today=new Date().toISOString().slice(0,10);send(res,200,{skins:SKINS.map(s=>({...s,owned:u.moderator||u.ownedSkins.includes(s.id),equipped:u.skin===s.id,pricePremium:Math.round(s.price*0.8)})),packs:PACKS,ad:{reward:5,limit:5,used:u.adViews[today]||0},premium:{monthly:'19,99 zł',yearly:'149,99 zł',trialDays:3,active:isPremium(u),until:u.premiumUntil},user:publicUser(u,u)});},
 'POST /api/shop/skin':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const s=SKINS.find(x=>x.id===body.skinId);if(!s)return send(res,404,{error:'Nie ma takiego stroju.'});const price=isPremium(u)&&!u.moderator?Math.round(s.price*0.8):s.price;
  if(!u.moderator&&!u.ownedSkins.includes(s.id)){if(u.trazki<price)return send(res,402,{error:`Brakuje Ci TRAZKÓW. Strój kosztuje ${price}.`});u.trazki-=price;u.ownedSkins.push(s.id);}
  u.skin=s.id;saveSoon();send(res,200,{ok:true,user:publicUser(u,u)});},
 'POST /api/shop/ad':async(req,res)=>{const u=needUser(req,res);if(!u)return;const today=new Date().toISOString().slice(0,10);u.adViews[today]=u.adViews[today]||0;if(u.adViews[today]>=5)return send(res,429,{error:'Limit reklam na dziś wyczerpany: 5.'});u.adViews[today]++;u.trazki+=5;saveSoon();send(res,200,{ok:true,reward:5,used:u.adViews[today],limit:5,user:publicUser(u,u)});},
 'POST /api/shop/pack':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,402,{error:'Płatności nie są jeszcze podłączone. Nic nie pobrano i nie zebrano karty.'});},
 'POST /api/premium':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,402,{error:'Premium: 19,99 zł miesięcznie albo 149,99 zł rocznie, 3 dni za darmo po podpięciu płatności. Płatności nie są jeszcze podłączone, nic nie pobrano.'});},
 'POST /api/codes/redeem':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const r=redeemCode(u,String(body.code||'').trim().toUpperCase());if(!r.ok)return send(res,400,{error:r.error});saveSoon();send(res,200,{ok:true,message:r.message,user:publicUser(u,u)});},
 'POST /api/codes/create':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;if(!u.moderator)return send(res,403,{error:'Tylko moderator Sztunia13 może tworzyć kody bonusowe.'});const code=String(body.code||'').trim().toUpperCase();if(!/^[A-Z0-9-]{4,24}$/.test(code))return send(res,400,{error:'Kod: 4-24 znaki, wielkie litery, cyfry i -.'});if(mem.bonusCodes.some(c=>c.code===code))return send(res,409,{error:'Taki kod już istnieje.'});const c={code,trazki:Math.max(0,Math.min(100000,+body.trazki||0)),premiumDays:Math.max(0,Math.min(365,+body.premiumDays||0)),limit:Math.max(1,Math.min(10000,+body.limit||1)),uses:0,createdAt:now()};mem.bonusCodes.push(c);saveSoon();send(res,201,{code:c});},
 'GET /api/notifications':async(req,res)=>{const u=needUser(req,res);if(!u)return;send(res,200,{notifications:mem.notifications.filter(n=>n.userId===u.id).slice(0,50)});},
 'POST /api/notifications/read':async(req,res)=>{const u=needUser(req,res);if(!u)return;mem.notifications.forEach(n=>{if(n.userId===u.id)n.read=true;});saveSoon();send(res,200,{ok:true});},
 'GET /api/users/search':async(req,res,body,url)=>{const u=needUser(req,res);if(!u)return;const q=(url.searchParams.get('q')||'').toLowerCase();if(q.length<2)return send(res,200,{users:[]});send(res,200,{users:mem.users.filter(x=>x.id!==u.id&&x.username.toLowerCase().includes(q)).slice(0,20).map(x=>({...publicUser(x,u),relation:areFriends(u.id,x.id)?'friends':mem.friendRequests.some(r=>r.from===u.id&&r.to===x.id&&r.status==='pending')?'sent':mem.friendRequests.some(r=>r.from===x.id&&r.to===u.id&&r.status==='pending')?'received':'none'}))});},
 'POST /api/friends/request':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const t=mem.users.find(x=>x.id===body.userId);if(!t||t.id===u.id)return send(res,404,{error:'Nie ma takiego użytkownika.'});if(areFriends(u.id,t.id))return send(res,409,{error:'Już jesteście znajomymi.'});if(mem.friendRequests.some(r=>r.status==='pending'&&((r.from===u.id&&r.to===t.id)||(r.from===t.id&&r.to===u.id))))return send(res,409,{error:'Zaproszenie już czeka.'});const r={id:uid(),from:u.id,to:t.id,status:'pending',createdAt:now()};mem.friendRequests.push(r);notify(t.id,`${u.username} chce dodać Cię do znajomych.`);saveSoon();send(res,201,{request:r});},
 'GET /api/friends':async(req,res)=>{const u=needUser(req,res);if(!u)return;const incoming=mem.friendRequests.filter(r=>r.to===u.id&&r.status==='pending').map(r=>({id:r.id,from:publicUser(mem.users.find(x=>x.id===r.from),u),createdAt:r.createdAt}));const outgoing=mem.friendRequests.filter(r=>r.from===u.id&&r.status==='pending').map(r=>({id:r.id,to:publicUser(mem.users.find(x=>x.id===r.to),u),createdAt:r.createdAt}));const friends=mem.friendships.flatMap(f=>f.a===u.id?[f.b]:f.b===u.id?[f.a]:[]).map(id=>publicUser(mem.users.find(x=>x.id===id),u));send(res,200,{incoming,outgoing,friends,pendingCount:incoming.length});},
 'POST /api/friends/respond':async(req,res,body)=>{const u=needUser(req,res);if(!u)return;const r=mem.friendRequests.find(x=>x.id===body.requestId&&x.to===u.id&&x.status==='pending');if(!r)return send(res,404,{error:'Nie ma takiego zaproszenia.'});if(body.accept===true){r.status='accepted';if(!areFriends(r.from,r.to))mem.friendships.push({a:r.from,b:r.to,createdAt:now()});notify(r.from,`${u.username} zaakceptował zaproszenie do znajomych.`);}else r.status='rejected';saveSoon();send(res,200,{ok:true,status:r.status});},
};
function redeemCode(u,code){
 if(!code)return{ok:false,error:'Wpisz kod.'};
 if(u.redeemedCodes.includes(code))return{ok:false,error:'Ten kod już wykorzystałeś.'};
 const owner=mem.users.find(x=>x.referralCode===code);
 if(owner){if(owner.id===u.id)return{ok:false,error:'Nie możesz użyć własnego kodu.'};u.trazki+=100;owner.trazki+=100;u.redeemedCodes.push(code);u.referredBy=owner.id;notify(owner.id,`${u.username} użył Twojego kodu polecającego. +100 TRAZKÓW.`);return{ok:true,message:'Kod polecający działa: +100 TRAZKÓW dla Ciebie i zapraszającego.'};}
 const c=mem.bonusCodes.find(x=>x.code===code);
 if(c){if(c.uses>=c.limit)return{ok:false,error:'Limit użyć kodu wyczerpany.'};c.uses++;u.trazki+=c.trazki||0;if(c.premiumDays)u.premiumUntil=Math.max(now(),u.premiumUntil||0)+c.premiumDays*24*3600e3;u.redeemedCodes.push(code);return{ok:true,message:`Kod bonusowy działa: +${c.trazki||0} TRAZKÓW${c.premiumDays?`, Premium na ${c.premiumDays} dni`:''}.`};}
 return{ok:false,error:'Nie ma takiego kodu.'};
}
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.glb':'model/gltf-binary'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/health')return send(res,200,{ok:true,storage:pool?'postgres':'file',version:'full-web-3d-zones'});
 const key=`${req.method} ${url.pathname}`;
 if(routes[key]){const body=req.method==='POST'?await readBody(req):{};return await routes[key](req,res,body,url);}
 if(url.pathname.startsWith('/api/'))return send(res,404,{error:'Nie ma takiego adresu.'});
 const file=url.pathname==='/'?'index.html':url.pathname.slice(1);const full=path.join(__dirname,'public',file);
 if(!full.startsWith(path.join(__dirname,'public'))||!fs.existsSync(full)||fs.statSync(full).isDirectory()){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Nie ma takiej strony.');}
 res.writeHead(200,{'Content-Type':MIME[path.extname(full)]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(full).pipe(res);
}catch(e){console.error(e);send(res,500,{error:'Błąd serwera.'});}});
if(require.main===module)initStorage().then(()=>server.listen(PORT,()=>console.log(`TRAZEN web działa na porcie ${PORT}, baza: ${pool?'Postgres':'plik lokalny'}`))).catch(e=>{console.error('Błąd bazy:',e);process.exit(1);});
module.exports={server,initStorage,haversineKm,SKINS,PACKS};
