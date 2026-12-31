'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
const appJs=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
class ClassList{constructor(el){this.el=el}add(...c){c.forEach(x=>this.el._classes.add(x))}remove(...c){c.forEach(x=>this.el._classes.delete(x))}toggle(c,force){if(force===undefined)force=!this.el._classes.has(c);force?this.el._classes.add(c):this.el._classes.delete(c);return force}contains(c){return this.el._classes.has(c)}}
class El{
 constructor(tag='div',attrs={}){this.tagName=tag.toUpperCase();this.id=attrs.id||'';this._classes=new Set((attrs.class||'').split(/\s+/).filter(Boolean));this.classList=new ClassList(this);this.dataset={};this.style={};this.children=[];this.parentNode=null;this.value=attrs.value||'';this.textContent='';this.innerHTML='';this.checked=false;this.disabled=false;this.options=[];this.files=[];this.scrollTop=0;this.scrollHeight=0;
  for(const [k,v] of Object.entries(attrs)){if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;else if(k!=='id'&&k!=='class'&&k!=='style')this[k]=v;}
 }
 get className(){return [...this._classes].join(' ')}set className(v){this._classes=new Set(String(v).split(/\s+/).filter(Boolean))}
 appendChild(c){c.parentNode=this;this.children.push(c);return c}remove(){this.removed=true}focus(){}select(){}scrollIntoView(){}
 addEventListener(type,fn){(this._listeners??={})[type]=fn}removeEventListener(){}
 click(){if(this.onclick)return this.onclick({preventDefault(){},target:this});if(this._listeners?.click)return this._listeners.click({preventDefault(){},target:this});}
 querySelector(){return null}querySelectorAll(){return[]}
 closest(){return null}getAttribute(k){return this[k]}setAttribute(k,v){this[k]=v}
}
const byId=new Map(),all=[];
function parseAttrs(s){const o={};for(const m of s.matchAll(/([\w-]+)(?:="([^"]*)")?/g))o[m[1]]=m[2]??'';return o}
for(const m of html.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*)>/g)){
 const attrs=parseAttrs(m[2]);if(!attrs.id&&!attrs.class&&!Object.keys(attrs).some(k=>k.startsWith('data-')))continue;
 const el=new El(m[1],attrs);all.push(el);if(el.id)byId.set(el.id,el);
 if(el.tagName==='SELECT'){const rest=html.slice(m.index,m.index+3000);const end=rest.indexOf('</select>');const body=rest.slice(0,end<0?1000:end);el.options=[...body.matchAll(/<option[^>]*value="([^"]*)"[^>]*>([^<]*)/g)].map(x=>({value:x[1],textContent:x[2]}));el.value=el.options[0]?.value||'';}
}
// Ensure dynamic ids referenced in JS exist as stubs, like a complete DOM would.
for(const m of appJs.matchAll(/\$\('([^']+)'\)/g))if(!byId.has(m[1])){const el=new El('div',{id:m[1]});byId.set(m[1],el);all.push(el)}
const navButtons=all.filter(e=>e.dataset.tab);
const document={
 body:new El('body'),documentElement:new El('html'),visibilityState:'visible',addEventListener(){},removeEventListener(){},
 getElementById:id=>byId.get(id)||null,
 createElement:tag=>new El(tag),
 querySelector(sel){
   if(sel.startsWith('#nav button[data-tab=')){const tab=sel.match(/"([^"]+)"/)[1];return navButtons.find(e=>e.dataset.tab===tab)||null}
   if(sel==='.today-card .muted')return byId.get('todaySub')||new El('p',{class:'muted'});
   if(sel==='.ad-card')return all.find(e=>e._classes.has('ad-card'))||null;
   if(sel==='.train-discs')return all.find(e=>e._classes.has('train-discs'))||null;
   return null;
 },
 querySelectorAll(sel){
   if(sel==='#nav button')return navButtons;
   if(sel.startsWith('.'))return all.filter(e=>e._classes.has(sel.slice(1)));
   const dm=sel.match(/^\[data-([\w-]+)\]$/);if(dm){const key=dm[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return all.filter(e=>e.dataset[key]!==undefined)}
   return [];
 }
};
const storage=new Map([['trazen_seen','1']]);
const localStorage={getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k),key:i=>[...storage.keys()][i],get length(){return storage.size}};
Object.defineProperty(localStorage,'length',{get:()=>storage.size});
const user={id:'u1',username:'SztuniaArt',team:'fala',teamLabel:'Fala',character:'chlopak',skin:'podstawowy',avatar:'',city:'Mielec',country:'Polska',language:'pl',weeklyGoalKm:20,weeklyGoal:{goalKm:20,doneKm:0,remainingKm:20,percent:0},playerId:'TRZ-TEST',referralCode:'TRZ-TEST',trazki:0,xp:0,level:1,xpInLevel:0,xpForNext:100,streak:0,bestStreak:0,activities:0,totalKm:0,settings:{voice:true,vibration:true,routePrivate:false,location:false,notifications:false,marketing:false,wakeLock:false}};
let mapCreated=0,tileLayers=0,boundaryLayers=0,mapView=null;
function layer(){return{addTo(){return this},eachLayer(){},bringToFront(){},bindTooltip(){return this},bindPopup(){return this},setLatLng(){return this},setIcon(){return this},getBounds(){return{pad(){return{}}}}}}
const L={
 map(){mapCreated++;return{setView(v,z){mapView={v,z};return this},createPane(){},getPane(){return{style:{}}},on(){},invalidateSize(){},zoomIn(){},zoomOut(){},getZoom(){return mapView?.z||11},getCenter(){return{lat:mapView?.v[0]||52.1,lng:mapView?.v[1]||19.4}},panTo(){},removeLayer(){},fitBounds(){}}},
 tileLayer(){tileLayers++;return layer()},layerGroup(){boundaryLayers++;return layer()},
 geoJSON(){return layer()},marker(){return layer()},polyline(){return layer()},divIcon:o=>o
};
const calls=[];
async function fetchStub(url,opts={}){
 const u=String(url);calls.push(u);
 const json=data=>({ok:true,status:200,json:async()=>data});
 if(u.includes('nominatim.openstreetmap.org/search'))return json([{lat:'50.0647',lon:'19.9450',display_name:'Kraków, Polska',class:'place',address:{city:'Kraków',country:'Polska'}}]);
 if(u.startsWith('/api/me'))return json({user});
 if(u.startsWith('/api/goal/weekly')&&opts.method==='POST')return json({weeklyGoal:{goalKm:20},user});
 if(u.startsWith('/api/goal/weekly'))return json({weeklyGoal:{goalKm:20,doneKm:0,remainingKm:20,percent:0}});
 if(u.startsWith('/api/zone-boundaries'))return json({features:Array.from({length:18},(_,i)=>({type:'Feature',properties:{name:'Dzielnica '+(i+1),adminLevel:'9'},geometry:{type:'Polygon',coordinates:[[[19.9,50],[19.91,50],[19.91,50.01],[19.9,50.01],[19.9,50]]]}})),count:18,center:{lat:50.0647,lng:19.945}});
 if(u.startsWith('/api/zones'))return json({zones:[],history:[]});
 if(u.startsWith('/api/presence'))return json({totalLive:1,players:[]});
 if(u.startsWith('/api/activities'))return json({activities:[],feed:[]});
 if(u.startsWith('/api/friends')||u.startsWith('/api/feed'))return json({friends:[],incoming:[],outgoing:[],pendingCount:0,feed:[],mine:[]});
 if(u.startsWith('/api/rankings'))return json({rankings:[{id:'u1',username:'SztuniaArt',team:'fala',teamLabel:'Fala',km:0,level:1,character:'chlopak',skin:'podstawowy'}]});
 if(u.startsWith('/api/challenges'))return json({weekly:[],monthly:[],premiumWeekly:[],premiumMonthly:[],wallet:{trazki:0},cityRanking:{rows:[]},countryRanking:{rows:[]}});
 if(u.startsWith('/api/shop'))return json({user,skins:[{id:'podstawowy',name:'Strój podstawowy',price:0,owned:true,equipped:true}],packs:[{trazki:450,price:'4,99 zł'}],ad:{limit:5,used:0,enabled:true}});
 if(u.startsWith('/api/notifications'))return json({notifications:[]});
 if(u.startsWith('/api/followers'))return json({followers:[],following:[]});
 if(u.startsWith('/api/plan/today'))return json({planToday:{suggestedKm:3.3,message:'Dziś lekko.',weeklyGoal:{goalKm:20}}});
 if(u.startsWith('/api/teams/podium'))return json({teams:['plomien','fala','blysk'].map(team=>({team,teamLabel:team,km:0}))});
 if(u.startsWith('/api/weather'))return json({weather:{current:{tempC:10,windKmh:5}}});
 return json({ok:true,user,notifications:[],followers:[],following:[]});
}
const sandbox={
 console,document,localStorage,fetch:fetchStub,L,URLSearchParams,AbortController,DOMParser:class{parseFromString(){return{querySelector:()=>null,querySelectorAll:()=>[]}}},
 navigator:{geolocation:{getCurrentPosition:(ok,err)=>err({code:1}),watchPosition:()=>1,clearWatch(){}},clipboard:{writeText:async()=>{}},vibrate:()=>true},
 location:{reload(){}},scrollTo(){},addEventListener(){},removeEventListener(){},innerWidth:390,innerHeight:844,alert:msg=>{throw new Error('alert: '+msg)},confirm:()=>false,
 setTimeout,clearTimeout,setInterval:()=>0,clearInterval:()=>{},requestAnimationFrame:fn=>fn(),
 speechSynthesis:{cancel(){},speak(){}},SpeechSynthesisUtterance:class{},
};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
vm.createContext(sandbox);
vm.runInContext(appJs.replace(".catch(()=>setTimeout(hideSplash,900));",".catch(e=>{console.error('BOOT',e);setTimeout(hideSplash,900)});"),sandbox,{filename:'public/app.js'});
const flush=async()=>{for(let i=0;i<12;i++)await new Promise(r=>setImmediate(r))};
(async()=>{
 await flush();
 const assert=(cond,msg)=>{if(!cond)throw new Error(msg);console.log('OK:',msg)};
 assert(mapCreated===1,'mapa utworzona przy wejściu');
 assert(tileLayers===1,'kafle mapy dodane');
 assert(byId.get('planSummary').innerHTML.includes('20 km'),'cel tygodniowy 20 km na Dziś');
 // Bez zgody: trening i Strefy ten sam ukryty stan, przyciski map nie odsłaniają własnego regionu.
 assert(byId.get('mapWrap')._classes.has('consent-hidden'),'bez zgody mapa ukryta');
 const viewBefore=mapView&&JSON.stringify(mapView);
 byId.get('zoomIn').click();byId.get('defaultViewBtn').click();byId.get('myCityBtn').click();await flush();
 assert(byId.get('mapWrap')._classes.has('consent-hidden'),'przyciski map bez zgody nie odsłaniają regionu');
 assert(JSON.stringify(mapView)===viewBefore,'zoom i widok domyślny bez zgody nie ruszają ukrytej mapy');
 assert(byId.get('mapToast').textContent.includes('Mapa ukryta bez zgody'),'komunikat mapy bez zgody');
 assert(html.indexOf('Spójność trening/Strefy bez zgody')>html.indexOf('.map-wrap.zones-mode.consent-hidden{background:#0a0a0a}'),'finalna kaskada zgody wygrywa z czarną mapą Stref');
 assert(html.includes('nav{left:50%;right:auto;transform:translateX(-50%);width:min(560px,100%)'),'dolna nawigacja w kolumnie treści');
 assert(navButtons.map(b=>b.dataset.tab).join(',')==='home,activities,friends,train,zones,challenges,profile','kolejność dolnej nawigacji');
 const coinSvg=fs.readFileSync(path.join(root,'public/coin-z.svg'),'utf8');
 assert(html.includes("background:url('/coin-z.svg') center/contain no-repeat"),'moneta TRAZKÓW używa wektorowego SVG');
 assert(html.lastIndexOf('.coin-z{')>html.lastIndexOf('.coin-z{background:radial-gradient'),'finalna moneta wygrywa ze starą płaską żółtą ikoną');
 assert(coinSvg.includes('id="gold"')&&coinSvg.includes('id="zgreen"')&&coinSvg.includes('M61 21'),'moneta ma złoto, zielone Z i błyskawicę z logo');
 assert(html.includes('.challenge .chal-ic{border-radius:14px}'),'ikony misji squircle jak w Muse');
 assert(html.includes('grid-template-columns:repeat(3,minmax(0,1fr)) 56px'),'nav grid jak nagranie');
 assert(html.lastIndexOf('header .logoimg{position:static')>html.lastIndexOf('header .logoimg{position:absolute'),'logo Dziś w siatce nagłówka, nie absolutnie nad dzwonkiem i awatarem');
 assert(html.includes('header{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);column-gap:8px}'),'nagłówek Dziś trzy kolumny bez nachodzenia');
 assert(html.includes('.week-bars .bar{min-height:4px!important}'),'słupki planu proporcjonalne');
 assert(html.includes('input,select,textarea{font-size:16px!important}'),'inputy 16px bez zoomu iOS');
 assert(html.includes('.map-wrap.train-mode #defaultViewBtn,.map-wrap.train-mode #myCityBtn,.map-wrap.zones-mode #centerBtn'),'mapy mają zestawy przycisków jak nagranie');
 assert(html.includes('.map-wrap.consent-hidden .map-tools{display:none!important}'),'bez zgody brak przycisków mapy jak w Muse');
 // Kraków preview
 byId.get('zoneCitySearch').value='Kraków';byId.get('zoneCountrySearch').value='Polska';
 await byId.get('zoneCityBtn').click();await flush();
 assert(mapView&&Math.abs(mapView.v[0]-50.0647)<0.001&&Math.abs(mapView.v[1]-19.945)<0.001,'podgląd ustawiony na Kraków');
 assert(!byId.get('mapWrap')._classes.has('consent-hidden'),'podgląd Krakowa odsłania mapę');
 assert(boundaryLayers>0,'granice Krakowa narysowane');
 assert(byId.get('zones').innerHTML.includes('Dzielnica 1'),'lista dzielnic Krakowa');
 // Every tab
 for(const tab of ['home','activities','friends','train','zones','challenges','profile']){
   const b=navButtons.find(x=>x.dataset.tab===tab);assert(b,'zakładka '+tab);b.click();await flush();
   assert(!byId.get('tab-'+tab)._classes.has('hidden'),'ekran '+tab+' widoczny');
 }
 // Safe buttons: click handlers that do not need GPS/payment/delete.
 const skip=new Set(['gpsBtn','trainGpsBtn','mapHiddenGps','deleteBtn','logoutBtn','stepNext','loginBtn','adBtn','finishBtn','startBtn']);
 let clicked=0;
 for(const el of all.filter(e=>e.tagName==='BUTTON'&&e.id&&e.onclick&&!skip.has(e.id))){
   try{await el.click();clicked++}catch(e){console.log('WARN przycisk',el.id,e.message)}
   await flush();
 }
 console.log('Kliknięte przyciski:',clicked);
 console.log('Wywołania API:',calls.length);
})().catch(e=>{console.error(e);process.exit(1)});
