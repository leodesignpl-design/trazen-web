'use strict';
const $=id=>document.getElementById(id);
const TEAM_COLOR={plomien:'#ff4d4d',fala:'#3da9fc',blysk:'#ffd60a'};
const SPEED_LIMIT={marsz:9,bieg:27,rower:65};
const SKIN_COLORS={'podstawowy':['#111','#91f423'],'zolty':['#ffd60a','#111'],'niebieski':['#3da9fc','#fff'],'czerwony':['#ff4d4d','#fff'],'bohater-trazen':['#d7263d','#14213d'],'nocny-bohater':['#050505','#555']};
const I18N={pl:{liveTotal:'Gracze na żywo łącznie',liveHere:'Na mapie (miasto + 25 km)',training:'Trening'},en:{liveTotal:'Live players total',liveHere:'On map (city + 25 km)',training:'Training'}};
let me=null,map=null,markers={},routeLine=null,zoneLayer=null,boundaryCache={},pos=null,watchId=null,sharing=false,city='',country='Polska',zone=null,viewCenter=null,viewCity='',viewCountry='';
let discipline='bieg',training=false,paused=false,points=[],startAt=0,pauseAt=0,pausedMs=0,timer=null,distanceKm=0,lastKmSpoken=0,intervals=[];
async function api(path,opts={}){const r=await fetch(path,{headers:{'Content-Type':'application/json'},...opts});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error||'Błąd połączenia.');return data;}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function haversineKm(a,b){const R=6371,dLat=(b.lat-a.lat)*Math.PI/180,dLng=(b.lng-a.lng)*Math.PI/180,s=Math.sin(dLat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(s));}
function speak(text){if(me?.settings?.voice&&'speechSynthesis'in window){const u=new SpeechSynthesisUtterance(text);u.lang=me.language==='en'?'en-US':'pl-PL';speechSynthesis.speak(u);}}
function vibrate(p=[200,100,200]){if(me?.settings?.vibration&&navigator.vibrate)navigator.vibrate(p);}
function trazekHtml(character,skin,opts={}){return `<canvas class="trazek3d ${opts.small?'small':''}" data-character="${character||'chlopak'}" data-skin="${skin||'podstawowy'}" data-anim="${opts.anim||'idle'}" data-live="${opts.live?1:0}" aria-label="TRAZEK 3D"></canvas>`;}
function avatarHtml(u,cls='avatar-sm'){return u.avatar?`<img class="${cls}" src="${u.avatar}" alt="">`:`<span class="player-pin" style="display:inline-flex;background:${TEAM_COLOR[u.team]||'#91f423'}">${esc((u.username||'?').slice(0,1).toUpperCase())}</span>`;}
function applyLanguage(){const d=I18N[me?.language]||I18N.pl;document.querySelectorAll('[data-i18n]').forEach(el=>{if(d[el.dataset.i18n])el.textContent=d[el.dataset.i18n];});document.documentElement.lang=me?.language||'pl';}
function showModal(html){$('modalBody').innerHTML=html;$('modal').classList.remove('hidden');}
$('modalClose').onclick=()=>$('modal').classList.add('hidden');
const TERMS=`<h2>Regulamin TRAZEN</h2><p>TRAZEN służy do treningu marszu, biegu i roweru oraz przejmowania stref przez drużyny. Nie oszukuj GPS, nie podszywaj się pod innych i nie używaj wulgarnych nicków. Kilometry ponad limit prędkości dyscypliny nie liczą się do stref. Płatności w wersji webowej nie są podłączone, przyciski płatne niczego nie pobierają.</p><h2>Polityka prywatności</h2><p>E-mail, ID gracza, wiek, wzrost i waga nie są publiczne. Lokalizacja na żywo działa tylko po Twoim włączeniu i jest widoczna dla graczy z miasta i 25 km dookoła albo miasta otwartego w Strefach. Wyłączenie lokalizacji usuwa pozycję. Możesz usunąć konto w Profilu.</p>`;
$('termsLink').onclick=e=>{e.preventDefault();showModal(TERMS);};
$('termsBtn').onclick=()=>showModal(TERMS);$('privacyBtn').onclick=()=>showModal(TERMS);

// auth
let mode='register';
$('authSwitch').onclick=()=>{mode=mode==='register'?'login':'register';$('regFields').classList.toggle('hidden',mode==='login');$('authTitle').textContent=mode==='register'?'Załóż konto':'Zaloguj się';$('authBtn').textContent=mode==='register'?'Załóż konto':'Zaloguj';$('authSwitch').textContent=mode==='register'?'Mam już konto, zaloguj':'Nie mam konta, załóż';};
$('authBtn').onclick=async()=>{$('authErr').textContent='';try{const body={email:$('email').value.trim(),password:$('password').value};
 if(mode==='register'){Object.assign(body,{username:$('username').value.trim(),gender:$('gender').value,character:$('character').value,age:$('age').value||null,heightCm:$('heightCm').value||null,weightKg:$('weightKg').value||null,nationality:$('nationality').value,country:$('country').value,city:$('city').value,language:$('language').value,code:$('code').value,marketing:$('marketing').checked,team:document.querySelector('input[name=team]:checked')?.value});if(!body.team)throw new Error('Wybierz drużynę.');}
 const data=await api(mode==='register'?'/api/register':'/api/login',{method:'POST',body:JSON.stringify(body)});me=data.user;enterApp();
}catch(e){$('authErr').textContent=e.message;}};
$('logoutBtn').onclick=async()=>{await api('/api/logout',{method:'POST',body:'{}'}).catch(()=>{});location.reload();};

function hideSplash(){const sp=$('splash');if(sp){sp.classList.add('gone');setTimeout(()=>sp.remove(),600);}}
function goTab(tab){document.querySelector(`#nav button[data-tab="${tab}"]`)?.click();window.scrollTo({top:0});}
function enterApp(){
 hideSplash();$('auth').classList.add('hidden');$('app').classList.remove('hidden');$('nav').classList.remove('hidden');$('topbar').classList.remove('hidden');
 applyLanguage();renderProfile();
 if(!map){map=L.map('map').setView([52.1,19.4],6);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);L.control.scale().addTo(map);}
 setTimeout(()=>map.invalidateSize(),200);
 refreshLive();refreshZones();refreshFriends();refreshRanking();refreshChallenges();refreshShop();refreshNotifications();
 intervals.forEach(clearInterval);intervals=[setInterval(refreshLive,5000),setInterval(refreshFriends,15000),setInterval(refreshNotifications,20000)];
}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));for(const t of['home','map','challenges','friends','profile'])$('tab-'+t).classList.toggle('hidden',t!==b.dataset.tab);
 if(b.dataset.tab==='map')setTimeout(()=>map.invalidateSize(),100);if(b.dataset.tab==='friends')refreshFriends();if(b.dataset.tab==='home'){refreshRanking();refreshFriends();}if(b.dataset.tab==='challenges')refreshChallenges();if(b.dataset.tab==='profile'){renderProfile();refreshShop();}});
$('plusBtn').onclick=()=>{goTab('friends');setTimeout(()=>$('friendSearch').focus(),150);};
$('friendPlus').onclick=()=>{window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>$('friendSearch').focus(),200);};
$('homeFriendsBtn').onclick=()=>goTab('friends');
$('profileRankBtn').onclick=()=>{goTab('home');setTimeout(()=>$('rankingAnchor').scrollIntoView({behavior:'smooth'}),120);};
document.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{document.querySelector(`.disc[data-d="${b.dataset.quick}"]`)?.click();goTab('map');});
$('bellBtn').onclick=async()=>{if(!me)return;const d=await api('/api/notifications');showModal('<h2>Powiadomienia</h2>'+(d.notifications.length?d.notifications.map(n=>`<p>${esc(n.text)}<br><span class="muted">${new Date(n.createdAt).toLocaleString('pl-PL')}</span></p>`).join(''):'<p>Brak powiadomień.</p>'));await api('/api/notifications/read',{method:'POST',body:'{}'});refreshNotifications();};
async function refreshNotifications(){if(!me)return;try{const d=await api('/api/notifications');const n=d.notifications.filter(x=>!x.read).length;$('bellBadge').textContent=n;$('bellBadge').classList.toggle('hidden',!n);}catch{}}

// GPS and zones
async function reverseGeocode(lat,lng){try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&accept-language=pl,en`);const d=await r.json();const a=d.address||{};city=a.city||a.town||a.village||a.municipality||'';country=a.country||country;const district=a.suburb||a.neighbourhood||a.city_district||a.borough||city;zone=city?{zoneKey:`${country}|${city}|${district}`.toLowerCase(),zoneName:district,city,country}:null;$('zoneNow').textContent=zone?`Strefa: ${district}, ${city}, ${country}`:'';}catch{}}
async function publishPresence(){if(!sharing||!pos)return;await api('/api/presence',{method:'POST',body:JSON.stringify({share:true,lat:pos.lat,lng:pos.lng,city,country,training:training&&!paused,discipline})}).catch(()=>{});}
$('gpsBtn').onclick=()=>{
 if(sharing){sharing=false;if(watchId!==null)navigator.geolocation.clearWatch(watchId);watchId=null;api('/api/presence',{method:'POST',body:JSON.stringify({share:false})}).catch(()=>{});$('gpsState').textContent='Lokalizacja wyłączona. Nikt Cię nie widzi na żywo.';$('gpsBtn').textContent='Włącz lokalizację';refreshLive();return;}
 if(!navigator.geolocation){$('gpsState').textContent='Ta przeglądarka nie ma GPS.';return;}
 $('gpsState').textContent='Pytam telefon o lokalizację...';
 navigator.geolocation.getCurrentPosition(async p=>{sharing=true;pos={lat:p.coords.latitude,lng:p.coords.longitude};$('gpsState').textContent='Lokalizacja włączona. Gracze z Twojego miasta i 25 km widzą Cię na żywo.';$('gpsBtn').textContent='Wyłącz lokalizację';viewCenter=null;viewCity='';viewCountry='';map.setView([pos.lat,pos.lng],15);await reverseGeocode(pos.lat,pos.lng);await publishPresence();refreshLive();refreshZones();
  if(watchId===null)watchId=navigator.geolocation.watchPosition(async p2=>{const np={lat:p2.coords.latitude,lng:p2.coords.longitude};
   if(training&&!paused&&points.length){const last=points[points.length-1],d=haversineKm(last,np),dtH=Math.max((Date.now()-last.t)/3600e3,0.0001),speed=d/dtH;
    if(d>0.003&&d<0.5){if(speed>SPEED_LIMIT[discipline])$('speedMsg').textContent=`Za szybko dla dyscypliny ${discipline}. Te metry nie liczą się do przejęcia strefy.`;else $('speedMsg').textContent='';distanceKm+=d;points.push({...np,t:Date.now()});drawRoute();const km=Math.floor(distanceKm);if(km>lastKmSpoken){lastKmSpoken=km;speak(`${km} kilometr. Dystans ${distanceKm.toFixed(2)} kilometra.`);vibrate([120]);}}}
   pos=np;publishPresence();},()=>{},{enableHighAccuracy:true,maximumAge:2000});
 },err=>{$('gpsState').textContent=err.code===1?'Telefon odmówił lokalizacji. W Safari: Ustawienia > Prywatność i ochrona > Usługi lokalizacji > Witryny Safari > Podczas używania.':'Nie udało się wykryć lokalizacji. Wyjdź na zewnątrz i spróbuj ponownie.';},{enableHighAccuracy:true,timeout:15000});};
async function refreshLive(){if(!me||!map)return;const center=viewCenter||pos;const q=center?`?lat=${center.lat}&lng=${center.lng}`:'';try{const data=await api('/api/presence'+q);$('liveTotal').textContent=data.totalLive;$('liveHere').textContent=data.players.length;const seen=new Set();
 for(const p of data.players){seen.add(p.userId);const sig=`${p.character}|${p.skin}|${p.training?p.discipline:'idle'}|${p.team}`;
  if(markers[p.userId]&&markers[p.userId]._sig===sig)markers[p.userId].setLatLng([p.lat,p.lng]);
  else{const icon=L.divIcon({className:'',html:`<div style="text-align:center"><canvas class="trazek3d map-pin" data-character="${p.character||'chlopak'}" data-skin="${p.skin||'podstawowy'}" data-anim="${p.training?(p.discipline||'bieg'):'idle'}" data-live="1"></canvas><div style="background:${TEAM_COLOR[p.team]};color:#000;font-weight:900;font-size:11px;border-radius:99px;padding:1px 7px;display:inline-block">${esc(p.username)}</div></div>`,iconSize:[64,84],iconAnchor:[32,78]});
  if(markers[p.userId])markers[p.userId].setLatLng([p.lat,p.lng]).setIcon(icon);else markers[p.userId]=L.marker([p.lat,p.lng],{icon}).addTo(map);markers[p.userId]._sig=sig;}
  markers[p.userId].bindPopup(`<b>${esc(p.username)}</b>${p.self?' (Ty)':''}<br>${p.training?'Trenuje: '+esc(p.discipline||''):'Na żywo'}${p.city?'<br>'+esc(p.city):''}`);}
 for(const id of Object.keys(markers))if(!seen.has(id)){map.removeLayer(markers[id]);delete markers[id];}}catch{}}
$('cityBtn').onclick=async()=>{const q=$('citySearch').value.trim(),c=$('countrySearch').value.trim();if(!q&&!c)return;try{const query=[q,c].filter(Boolean).join(', ');const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=pl,en&q=${encodeURIComponent(query)}`);const d=await r.json();if(!d[0]){$('gpsState').textContent='Nie znalazłem takiego regionu.';return;}viewCenter={lat:+d[0].lat,lng:+d[0].lon};viewCity=q;viewCountry=c;map.setView([viewCenter.lat,viewCenter.lng],q?12:6);$('gpsState').textContent=`Podgląd: ${query}${q?' i 25 km dookoła':''}. Gracze na żywo odświeżają się co 5 sekund.`;refreshLive();refreshZones();}catch{$('gpsState').textContent='Błąd wyszukiwania regionu.';}};
$('myCityBtn').onclick=()=>{viewCenter=null;viewCity='';viewCountry='';if(pos)map.setView([pos.lat,pos.lng],15);refreshLive();refreshZones();};
async function refreshZones(){if(!me)return;try{const c=viewCity||city,co=viewCountry||country;if(!$('zones').innerHTML||$('zones').innerHTML.startsWith('Brak'))$('zones').innerHTML='Ładuję strefy regionu...';const data=await api(`/api/zones?city=${encodeURIComponent(c||'')}&country=${encodeURIComponent(c?'':co||'')}`);
 const features=await drawBoundaries(data.zones);
 const taken={};for(const z of data.zones)taken[normName(z.name)]=z;
 const districts=(features||[]).filter(f=>String(f.properties.adminLevel)==='9');
 const listed=(districts.length?districts:(features||[]).slice(0,60)).map(f=>taken[normName(f.properties.name)]||{name:f.properties.name,city:c||'',country:co||'',totals:{plomien:0,fala:0,blysk:0},owner:null,ownerLabel:null});
 for(const z of data.zones)if(!listed.some(x=>normName(x.name)===normName(z.name)))listed.unshift(z);
 $('zones').innerHTML=listed.length?listed.map(z=>`<div class="zone-row"><span class="dot ${z.owner||''}" style="${z.owner?'':'background:#555'}"></span><b>${esc(z.name)}</b>${z.city?` (${esc(z.city)}${z.country?', '+esc(z.country):''})`:''}<br><span class="muted">Płomień ${z.totals.plomien} km · Fala ${z.totals.fala} km · Błysk ${z.totals.blysk} km${z.ownerLabel?' · trzyma: '+esc(z.ownerLabel):' · nieprzyjęta'}</span></div>`).join(''):'Brak stref dla tego regionu. Wybierz miasto albo włącz lokalizację.';
 $('zoneHistory').innerHTML=data.history.length?data.history.map(h=>`<div class="zone-row"><span class="dot ${h.team}"></span><b>${esc(h.zoneName)}</b> · ${esc(h.city)} · ${esc(h.username)}<br><span class="muted">${new Date(h.createdAt).toLocaleString('pl-PL')}</span></div>`).join(''):'Brak historii.';}catch{}}

const normName=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(osiedle|dzielnica)\s+/,'').trim();
async function drawBoundaries(zones){
 const center=viewCenter||pos;if(!center||!map)return [];
 const key=`${center.lat.toFixed(2)},${center.lng.toFixed(2)}`;
 try{
  if(!boundaryCache[key])boundaryCache[key]=await api(`/api/zone-boundaries?lat=${center.lat}&lng=${center.lng}`);
  const geo=boundaryCache[key],features=geo.features||[];
  const owners={};for(const z of zones||[])owners[normName(z.name)]=z;
  if(zoneLayer)map.removeLayer(zoneLayer);
  const districts=features.filter(f=>String(f.properties.adminLevel)==='9');
  const main=districts.length?districts:features;
  const around=districts.length?features.filter(f=>String(f.properties.adminLevel)!=='9'):[];
  const layers=[];
  if(around.length)layers.push(L.geoJSON({type:'FeatureCollection',features:around},{interactive:false,style:{color:'#ffffff',weight:1.5,opacity:.45,fillColor:'#888888',fillOpacity:.04}}));
  // ciemna obwódka pod linią strefy, żeby granica była czytelna na jasnej mapie
  layers.push(L.geoJSON({type:'FeatureCollection',features:main},{interactive:false,style:{color:'#000000',weight:7,opacity:.85,fill:false,lineJoin:'round'}}));
  layers.push(L.geoJSON({type:'FeatureCollection',features:main},{
   style:f=>{const z=owners[normName(f.properties.name)];const c=z&&z.owner?TEAM_COLOR[z.owner]:'#ffffff';return{color:c,weight:3.5,opacity:1,fillColor:z&&z.owner?c:'#888888',fillOpacity:z&&z.owner?.45:.16,lineJoin:'round'};},
   onEachFeature:(f,layer)=>{const z=owners[normName(f.properties.name)];layer.bindTooltip(esc(f.properties.name),{permanent:true,direction:'center',className:'zone-label'});
    layer.bindPopup(`<b>${esc(f.properties.name)}</b><br>${z&&z.ownerLabel?'Trzyma: '+esc(z.ownerLabel):'Nieprzyjęta'}${z?`<br><span class="muted">Płomień ${z.totals.plomien} km · Fala ${z.totals.fala} km · Błysk ${z.totals.blysk} km</span>`:''}`);
    layer.on('click',()=>{zone={zoneKey:`${viewCountry||country}|${viewCity||city}|${f.properties.name}`.toLowerCase(),zoneName:f.properties.name,city:viewCity||city,country:viewCountry||country};$('zoneNow').textContent=`Strefa: ${f.properties.name}`;});}
  }));
  zoneLayer=L.layerGroup(layers).addTo(map);
  return features;
 }catch(e){return [];}
}

// training
document.querySelectorAll('.disc').forEach(b=>b.onclick=()=>{discipline=b.dataset.d;document.querySelectorAll('.disc').forEach(x=>x.classList.toggle('on',x===b));});
function elapsedSec(){return Math.floor(((paused?pauseAt:Date.now())-startAt-pausedMs)/1000);}
function drawRoute(){$('dist').textContent=distanceKm.toFixed(2).replace('.',',');$('lockDist').textContent=$('dist').textContent+' km';const s=training?elapsedSec():0;$('time').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;$('pace').textContent=distanceKm>0.05?`${Math.floor(s/60/distanceKm)}:${String(Math.floor((s/distanceKm)%60)).padStart(2,'0')}`:'–';const kg=me?.weightKg||70,factor=discipline==='rower'?0.45:discipline==='marsz'?0.75:1.05;$('cal').textContent=Math.round(distanceKm*kg*factor);
 const latlngs=points.map(p=>[p.lat,p.lng]);if(routeLine)routeLine.setLatLngs(latlngs);else if(latlngs.length)routeLine=L.polyline(latlngs,{color:'#91f423',weight:5}).addTo(map);}
$('startBtn').onclick=()=>{if(!pos){$('trainMsg').textContent='Najpierw włącz lokalizację i zezwól telefonowi.';goTab('map');return;}let n=3;const cd=$('countdown');cd.textContent=n;cd.classList.remove('hidden');speak('Trzy');const ct=setInterval(()=>{n--;if(n>0){cd.textContent=n;speak(n===2?'Dwa':'Jeden');return;}clearInterval(ct);cd.classList.add('hidden');beginTraining();},800);};
function beginTraining(){training=true;paused=false;points=[{...pos,t:Date.now()}];distanceKm=0;lastKmSpoken=0;startAt=Date.now();pausedMs=0;$('startBtn').classList.add('hidden');$('trainBtns').classList.remove('hidden');$('trainMsg').textContent='Trening trwa. Trzymaj Safari otwarte.';speak('Start treningu.');drawRoute();publishPresence();timer=setInterval(drawRoute,500);};
$('pauseBtn').onclick=()=>{if(!training)return;if(!paused){paused=true;pauseAt=Date.now();$('pauseBtn').textContent='WZNÓW';speak('Pauza.');}else{paused=false;pausedMs+=Date.now()-pauseAt;if(pos)points.push({...pos,t:Date.now()});$('pauseBtn').textContent='PAUZA';speak('Wznowiono trening.');}publishPresence();drawRoute();};
$('lockBtn').onclick=()=>$('lockScreen').classList.remove('hidden');
let unlockTimer=null;
$('unlockBtn').addEventListener('pointerdown',()=>{unlockTimer=setTimeout(()=>$('lockScreen').classList.add('hidden'),900);});
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('unlockBtn').addEventListener(ev,()=>clearTimeout(unlockTimer)));
$('stopBtn').onclick=async()=>{if(!training)return;const dur=elapsedSec();training=false;paused=false;clearInterval(timer);$('startBtn').classList.remove('hidden');$('trainBtns').classList.add('hidden');$('lockScreen').classList.add('hidden');
 try{if(pos&&!zone)await reverseGeocode(pos.lat,pos.lng);const data=await api('/api/activities',{method:'POST',body:JSON.stringify({discipline,points,durationSec:dur,zoneKey:zone?.zoneKey,zoneName:zone?.zoneName,city:zone?.city||city,country:zone?.country||country})});me=data.user;renderProfile();
  $('trainMsg').textContent=data.tookOver?`Przejąłeś strefę ${data.zone.name} dla drużyny ${me.teamLabel}! Dystans: ${data.activity.creditedKm} km. +${data.xpGain} XP.`:`Zapisano ${data.activity.creditedKm} km${data.zone?` do strefy ${data.zone.name}`:''}. +${data.xpGain} XP.`;
  speak(data.tookOver?'Strefa przejęta. Trening zakończony.':'Trening zakończony.');if(data.tookOver)vibrate();publishPresence();refreshZones();refreshFriends();refreshRanking();refreshChallenges();
 }catch(e){$('trainMsg').textContent=e.message;}};

// ranking and challenges
async function refreshRanking(){if(!me)return;try{const q=`scope=${$('rankScope').value}&period=${$('rankPeriod').value}&discipline=${$('rankDisc').value}`;const d=await api('/api/rankings?'+q);
 $('podium').innerHTML=d.podium.map((u,i)=>`<div class="card ${i===0?'first':''}">${avatarHtml(u)}<div class="big">${i+1}</div><b>${esc(u.username)}</b><br><span class="dot ${u.team}"></span>${esc(u.teamLabel)}<br>${u.km} km<br><span class="muted">Poziom ${u.level}</span>${trazekHtml(u.character,u.skin,{small:true})}</div>`).join('')||'<p class="muted">Brak graczy.</p>';
 $('rankings').innerHTML=d.rankings.map((u,i)=>`<div class="rank-row"><span class="pos">${i+1}</span>${avatarHtml(u)}<div class="grow"><b>${esc(u.username)}</b><br><span class="muted"><span class="dot ${u.team}"></span>${esc(u.teamLabel)} · poziom ${u.level}${u.city?' · '+esc(u.city):''}</span></div><span class="km">${u.km} km</span></div>`).join('');}catch(e){$('rankings').innerHTML=`<p class="err">${esc(e.message)}</p>`;}}
$('rankBtn').onclick=refreshRanking;['rankScope','rankPeriod','rankDisc'].forEach(id=>$(id).onchange=refreshRanking);
async function refreshChallenges(){if(!me)return;try{const d=await api('/api/challenges');const render=list=>list.map(c=>{const pct=Math.min(100,Math.round(c.value/c.target*100));return `<div class="challenge"><b>${esc(c.name)}</b><p class="muted">${c.value} / ${c.target} · nagroda ${c.reward} TRAZKÓW i ${c.xp} XP</p><div class="progress"><i style="width:${pct}%"></i></div><button class="btn" data-claim="${esc(c.claimKey)}" ${c.done&&!c.claimed?'':'disabled'}>${c.claimed?'Odebrane':c.done?'Odbierz nagrodę':'W trakcie'}</button></div>`;}).join('');
 $('challenges').innerHTML='<h4>Tygodniowe</h4>'+render(d.challenges.filter(c=>c.period==='week'))+'<h4>Miesięczne</h4>'+render(d.challenges.filter(c=>c.period==='month'));
 document.querySelectorAll('[data-claim]').forEach(b=>b.onclick=async()=>{try{const r=await api('/api/challenges/claim',{method:'POST',body:JSON.stringify({claimKey:b.dataset.claim})});me=r.user;renderProfile();refreshChallenges();refreshShop();}catch(e){alert(e.message);}});}catch{}}

// friends, feed, kudos, comments
function activityHtml(a){return `<div class="card" style="margin:10px 0;border-radius:20px">${avatarHtml(a)} <b>${esc(a.username)}</b> · ${esc(a.discipline)} · ${a.creditedKm} km${a.zoneName?' · '+esc(a.zoneName):''}<br><span class="muted">${new Date(a.createdAt).toLocaleString('pl-PL')} · ${Math.floor(a.durationSec/60)} min</span>
 <div class="row" style="margin-top:8px"><button class="btn2 smallbtn" data-kudos="${a.id}">${a.kudoed?'♥':'♡'} Kudos (${a.kudosCount})</button></div>
 <div>${(a.comments||[]).map(c=>`<p class="comment"><b>${esc(c.username)}:</b> ${esc(c.text)}</p>`).join('')}</div>
 <div class="row"><input placeholder="Komentarz" id="comment-${a.id}" style="margin:0"><button class="btn2 smallbtn" data-comment="${a.id}" style="flex:0 0 110px">Dodaj</button></div></div>`;}
function bindActivityButtons(){document.querySelectorAll('[data-kudos]').forEach(b=>b.onclick=async()=>{await api('/api/activities/kudos',{method:'POST',body:JSON.stringify({activityId:b.dataset.kudos})}).catch(e=>alert(e.message));refreshFriends();});
 document.querySelectorAll('[data-comment]').forEach(b=>b.onclick=async()=>{const text=$('comment-'+b.dataset.comment).value.trim();if(!text)return;await api('/api/activities/comment',{method:'POST',body:JSON.stringify({activityId:b.dataset.comment,text})}).catch(e=>alert(e.message));refreshFriends();});}
async function refreshFriends(){if(!me)return;try{const[f,feed]=await Promise.all([api('/api/friends'),api('/api/feed')]);
 $('pendingBadge').textContent=f.pendingCount;$('pendingBadge').classList.toggle('hidden',!f.pendingCount);
 $('incoming').innerHTML=f.incoming.length?f.incoming.map(r=>`<p>${avatarHtml(r.from)} <b>${esc(r.from.username)}</b> chce dodać Cię do znajomych.</p><div class="row"><button class="btn" data-accept="${r.id}">Akceptuj</button><button class="btn2" data-reject="${r.id}">Odrzuć</button></div>`).join(''):'Brak zaproszeń.';
 $('friendsList').innerHTML=f.friends.length?f.friends.map(x=>`<div class="person">${avatarHtml(x)}<div class="grow"><b>${esc(x.username)}</b><br><span class="muted"><span class="dot ${x.team}"></span>${esc(x.teamLabel)} · poziom ${x.level}</span></div>${trazekHtml(x.character,x.skin,{small:true})}</div>`).join(''):'Brak znajomych.';
 $('feed').innerHTML=feed.feed.length?feed.feed.map(activityHtml).join(''):'Nie ma jeszcze postów.';
 $('mine').innerHTML=feed.mine.length?feed.mine.map(activityHtml).join(''):'Brak aktywności.';
 const recent=[...feed.mine,...feed.feed].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
 const discIcon={marsz:'🚶',bieg:'🏃',rower:'🚴'};
 $('homeRecent').innerHTML=recent.length?recent.map(a=>`<div class="act"><span style="font-size:26px">${discIcon[a.discipline]||'⚡'}</span><div class="grow"><b>${esc(a.username)} · ${esc(a.discipline)}</b><br><span class="muted">${a.zoneName?esc(a.zoneName)+' · ':''}${new Date(a.createdAt).toLocaleDateString('pl-PL')} · ${Math.floor(a.durationSec/60)} min</span></div><span class="km">${a.creditedKm} km</span></div>`).join(''):'<p class="muted">Brak aktywności. Zrób pierwszy trening.</p>';
 const today=new Date().toDateString();const todayKm=feed.mine.filter(a=>new Date(a.createdAt).toDateString()===today).reduce((sum,a)=>sum+(+a.creditedKm||0),0);
 $('homeToday').textContent=todayKm.toFixed(1).replace('.',',')+' km';
 document.querySelectorAll('[data-accept]').forEach(b=>b.onclick=()=>respond(b.dataset.accept,true));
 document.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>respond(b.dataset.reject,false));bindActivityButtons();}catch{}}
async function respond(requestId,accept){await api('/api/friends/respond',{method:'POST',body:JSON.stringify({requestId,accept})}).catch(e=>alert(e.message));refreshFriends();}
$('friendSearchBtn').onclick=async()=>{try{const data=await api('/api/users/search?q='+encodeURIComponent($('friendSearch').value.trim()));
 $('searchResults').innerHTML=data.users.length?data.users.map(u=>`<p>${avatarHtml(u)} <b>${esc(u.username)}</b> · ${esc(u.teamLabel)} ${u.relation==='none'?`<button class="btn2 smallbtn" data-add="${u.id}" style="float:right">Dodaj</button>`:`<span class="muted" style="float:right">${u.relation==='friends'?'Znajomy':u.relation==='sent'?'Zaproszenie wysłane':'Czeka na Twoją decyzję'}</span>`}</p>`).join(''):'<p class="muted">Nikogo nie znalazłem.</p>';
 document.querySelectorAll('[data-add]').forEach(b=>b.onclick=async()=>{await api('/api/friends/request',{method:'POST',body:JSON.stringify({userId:b.dataset.add})}).catch(e=>alert(e.message));$('friendSearchBtn').click();refreshFriends();});
}catch(e){$('searchResults').innerHTML=`<p class="err">${esc(e.message)}</p>`;}};

// profile, wardrobe, shop
function renderProfile(){if(!me)return;$('who').innerHTML=`<span class="dot ${me.team}"></span>${esc(me.username)}`;
 $('avatarImg').src=me.avatar||'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72"><rect width="72" height="72" fill="%23222"/><text x="36" y="45" font-size="32" text-anchor="middle" fill="%2391f423">Z</text></svg>';
 $('profileName').textContent=me.username;
 $('profileInfo').innerHTML=`<span class="dot ${me.team}"></span>Drużyna: ${esc(me.teamLabel)}${me.moderator?' · Moderator':''}${me.premium?' · Premium':''}<br><span class="muted">ID gracza (prywatne): ${esc(me.playerId||'')} · ${esc(me.city||'')} ${esc(me.country||'')}</span><br>${me.totalKm||0} km · ${me.activities||0} treningów`;
 $('myTrazek').innerHTML=trazekHtml(me.character,me.skin,{live:true,anim:training&&!paused?discipline:'idle'});
 $('wallet').textContent=`🪙 ${me.trazki||0} TRAZKÓW`;$('levelPill').textContent=`Poziom ${me.level||1}`;$('streakPill').textContent=`Seria ${me.streak||0} dni`;
 const pct=me.xpForNext?Math.round((me.xpInLevel||0)/me.xpForNext*100):0;$('xpBar').style.width=pct+'%';$('xpText').textContent=`XP: ${me.xp||0} · do następnego poziomu ${Math.max(0,(me.xpForNext||0)-(me.xpInLevel||0))} XP`;
 $('badges').innerHTML=(me.badges||[]).map(b=>`<span class="pill">🏅 ${esc(b)}</span>`).join('')||'<span class="muted">Brak odznak.</span>';
 $('pGender').value=me.gender;$('pCharacter').value=me.character;$('pAge').value=me.age||'';$('pHeight').value=me.heightCm||'';$('pWeight').value=me.weightKg||'';$('pNationality').value=me.nationality||'';$('pCountry').value=me.country||'';$('pCity').value=me.city||'';$('pLanguage').value=me.language||'pl';
 $('referralCode').textContent=me.referralCode||'';$('modCodes').classList.toggle('hidden',!me.moderator);
 $('setVoice').checked=!!me.settings?.voice;$('setVibration').checked=!!me.settings?.vibration;$('setRoutePrivate').checked=!!me.settings?.routePrivate;$('setMarketing').checked=!!me.settings?.marketing;
 $('premiumState').textContent=me.premium?'Premium aktywne.':'Premium nieaktywne. Płatności nie są jeszcze podłączone.';
 $('homeAvatar').src=$('avatarImg').src;$('homeName').textContent=me.username;
 $('homeHello').textContent='Cześć, poziom '+(me.level||1);
 $('homeTeam').innerHTML=`<span class="dot ${me.team}"></span><b>${esc(me.teamLabel)}</b>${me.premium?' · ⭐ Premium':''}${me.moderator?' · Moderator':''}`;
 $('homeTrazek').innerHTML=trazekHtml(me.character,me.skin,{live:true,anim:training&&!paused?discipline:'idle'});
 $('homeXpBar').style.width=pct+'%';$('homeXpText').textContent=`${me.xp||0} XP · do poziomu ${(me.level||1)+1} brakuje ${Math.max(0,(me.xpForNext||0)-(me.xpInLevel||0))} XP`;
 $('homeTotal').textContent=(me.totalKm||0)+' km';$('homeStreak').textContent=me.streak||0;$('homeWallet').textContent=me.trazki||0;}
let avatarData=null;
$('avatarFile').onchange=()=>{const f=$('avatarFile').files[0];if(!f)return;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');const s=Math.min(320,img.width,img.height);c.width=s;c.height=s;const ctx=c.getContext('2d');const side=Math.min(img.width,img.height);ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,s,s);avatarData=c.toDataURL('image/jpeg',0.82);$('avatarImg').src=avatarData;};img.src=URL.createObjectURL(f);};
$('saveProfile').onclick=async()=>{try{const body={gender:$('pGender').value,character:$('pCharacter').value,age:$('pAge').value,heightCm:$('pHeight').value,weightKg:$('pWeight').value,nationality:$('pNationality').value,country:$('pCountry').value,city:$('pCity').value,language:$('pLanguage').value};if(avatarData)body.avatar=avatarData;const d=await api('/api/profile',{method:'POST',body:JSON.stringify(body)});me=d.user;avatarData=null;applyLanguage();renderProfile();$('profileMsg').textContent='Profil zapisany.';}catch(e){$('profileMsg').textContent=e.message;}};
$('saveSettings').onclick=async()=>{try{const d=await api('/api/profile',{method:'POST',body:JSON.stringify({settings:{voice:$('setVoice').checked,vibration:$('setVibration').checked,routePrivate:$('setRoutePrivate').checked,marketing:$('setMarketing').checked}})});me=d.user;renderProfile();$('settingsMsg').textContent='Ustawienia zapisane.';}catch(e){$('settingsMsg').textContent=e.message;}};
$('changeNameBtn').onclick=async()=>{try{await api('/api/profile/paid-change',{method:'POST',body:JSON.stringify({kind:'username'})});}catch(e){$('profileMsg').textContent=e.message;}};
$('changeTeamBtn').onclick=async()=>{try{await api('/api/profile/paid-change',{method:'POST',body:JSON.stringify({kind:'team'})});}catch(e){$('profileMsg').textContent=e.message;}};
async function refreshShop(){if(!me)return;try{const d=await api('/api/shop');me=d.user;renderProfile();
 $('wardrobe').innerHTML=d.skins.map(s=>`<div class="card skin-card">${trazekHtml(me.character,s.id,{small:true,live:s.equipped})}<b>${esc(s.name)}</b><p class="muted">${s.owned?'Posiadasz':`${me.premium?s.pricePremium:s.price} TRAZKÓW${me.premium?' (Premium -20%)':''}`}</p><button class="${s.equipped?'btn2':'btn'}" data-skin="${s.id}">${s.equipped?'Założony':s.owned?'Załóż':'Kup i załóż'}</button></div>`).join('');
 document.querySelectorAll('[data-skin]').forEach(b=>b.onclick=async()=>{try{const r=await api('/api/shop/skin',{method:'POST',body:JSON.stringify({skinId:b.dataset.skin})});me=r.user;renderProfile();refreshShop();refreshRanking();}catch(e){alert(e.message);}});
 $('packs').innerHTML=d.packs.map(p=>`<div class="pack"><span class="coin">🪙</span><div class="grow"><b>${p.trazki} TRAZKÓW</b><br><span class="muted">${esc(p.price)}</span></div><button class="btn2 smallbtn" data-pack="${p.trazki}">Kup</button></div>`).join('');
 document.querySelectorAll('[data-pack]').forEach(b=>b.onclick=async()=>{try{await api('/api/shop/pack',{method:'POST',body:JSON.stringify({trazki:+b.dataset.pack})});}catch(e){$('adMsg').textContent=e.message;}});
 $('adBtn').textContent=`Obejrzyj reklamę, zgarnij 5 TRAZKÓW (${d.ad.used}/${d.ad.limit} dziś)`;$('adBtn').disabled=d.ad.used>=d.ad.limit;$('adBtn').style.opacity=d.ad.used>=d.ad.limit?0.45:1;
}catch{}}
$('adBtn').onclick=()=>{let left=5;$('adBtn').disabled=true;$('adMsg').textContent=`Reklama testowa: ${left} s`;const t=setInterval(async()=>{left--;if(left>0){$('adMsg').textContent=`Reklama testowa: ${left} s`;return;}clearInterval(t);try{const d=await api('/api/shop/ad',{method:'POST',body:'{}'});me=d.user;renderProfile();$('adMsg').textContent=`+5 TRAZKÓW. Dziś ${d.used}/${d.limit}.`;}catch(e){$('adMsg').textContent=e.message;}refreshShop();},1000);};
document.querySelectorAll('[data-premium]').forEach(b=>b.onclick=async()=>{try{await api('/api/premium',{method:'POST',body:JSON.stringify({plan:b.dataset.premium})});}catch(e){$('premiumMsg').textContent=e.message;}});
$('redeemBtn').onclick=async()=>{try{const d=await api('/api/codes/redeem',{method:'POST',body:JSON.stringify({code:$('redeemCode').value})});me=d.user;renderProfile();$('codeMsg').textContent=d.message;}catch(e){$('codeMsg').textContent=e.message;}};
$('createCodeBtn').onclick=async()=>{try{const d=await api('/api/codes/create',{method:'POST',body:JSON.stringify({code:$('newCode').value,trazki:+$('newCodeTrazki').value,premiumDays:+$('newCodePremium').value,limit:+$('newCodeLimit').value})});$('codeMsg').textContent=`Utworzono kod ${d.code.code}.`;}catch(e){$('codeMsg').textContent=e.message;}};
$('deleteBtn').onclick=async()=>{if(!confirm('Na pewno usunąć konto? Tej operacji nie cofniesz.'))return;try{await api('/api/account/delete',{method:'POST',body:JSON.stringify({password:$('deletePassword').value})});location.reload();}catch(e){$('deleteMsg').textContent=e.message;}};

const splashAt=Date.now();api('/api/me').then(d=>{if(d.user){me=d.user;enterApp();}else setTimeout(hideSplash,Math.max(0,900-(Date.now()-splashAt)));}).catch(()=>setTimeout(hideSplash,900));
