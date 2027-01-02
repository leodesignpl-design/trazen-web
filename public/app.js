'use strict';
const $=id=>document.getElementById(id);
const TEAM_COLOR={plomien:'#ff4d4d',fala:'#3da9fc',blysk:'#ffd60a'};
const TEAM_LABEL={plomien:'Płomień',fala:'Fala',blysk:'Błysk'};
const DISC_LABEL={marsz:'Marsz',bieg:'Bieg',rower:'Rower'};
const DISC_ICON={
 marsz:'<svg class="disc-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="13" cy="4" r="2"/><path d="M12.5 7 10 11l2.5 2.5L14 19M10 11l-3 2M12.5 7l3 2 2.5 1M12.5 13.5 9 16l-1 5"/></svg>',
 bieg:'<svg class="disc-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="15" cy="4" r="2"/><path d="M13 7l-3.5 3L12 13l3 2 1 5M9.5 10 6 11l-2 3M13 7l3 2h3M12 13l-3.5 3L5 17"/></svg>',
 rower:'<svg class="disc-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M9 9 8 6H6M15 9l-1.5-3H11M12 17l3-8"/></svg>'};
const ICON_FOOT='<svg class="disc-ic" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="8" cy="7" rx="2.6" ry="4" transform="rotate(-12 8 7)"/><ellipse cx="16" cy="16" rx="2.6" ry="4" transform="rotate(-12 16 16)"/></svg>';
const DISC_GEN={marsz:'marszerów',bieg:'biegaczy',rower:'rowerzystów'};
const SPEED_LIMIT={marsz:9,bieg:27,rower:65};
const COUNTRY_CC={'polska':'pl','poland':'pl','niemcy':'de','germany':'de','czechy':'cz','słowacja':'sk','ukraina':'ua','wielka brytania':'gb','francja':'fr','hiszpania':'es','włochy':'it','holandia':'nl','stany zjednoczone':'us'};
const I18N={
pl:{welcomeSub:'Marsz, bieg i rower. Przejmuj dzielnice i wsie ze swoją drużyną, zbieraj TRAZKI i rozwijaj TRAZKA.',featTrain:'Trenuj z GPS',featZones:'Przejmuj strefy',featRank:'Rankingi drużyn',createAccount:'Załóż konto',haveAccount:'Mam już konto, zaloguj',noAccount:'Nie mam konta, załóż',termsPrivacy:'Regulamin i polityka prywatności',loginTitle:'Zaloguj się',login:'Zaloguj',back:'Wstecz',skip:'Pomiń',next:'Dalej',today:'Dziś',week:'Tydzień',total:'Razem',streak:'Seria dni',weeklyGoal:'Cel tygodniowy',setGoal:'Ustal cel tygodniowy',quickStart:'Szybki start',marsz:'Marsz',bieg:'Bieg',rower:'Rower',recent:'Ostatnie aktywności',activities:'Aktywności',ranking:'Ranking',liveTotal:'Gracze na żywo łącznie',liveHere:'Na mapie (miasto + 25 km)',show:'Pokaż',enableLocation:'Włącz lokalizację',defaultView:'Widok domyślny',myRegion:'Mój region',mapHiddenTitle:'Mapa jest ukryta',mapHiddenText:'Bez zgody Twój region się nie wyświetla. Możesz też wybrać inne miasto do obejrzenia.',time:'Czas',pace:'Tempo /km',calories:'Kalorie',lock:'Blokada',finish:'ZAKOŃCZ',zones:'Strefy',retryZones:'Spróbuj ponownie pobrać granice',zoneHistory:'Historia przejęć',friends:'Znajomi',search:'Szukaj',invitations:'Zaproszenia',sentInvitations:'Wysłane zaproszenia',yourFriends:'Twoi znajomi',friendsActivities:'Aktywności znajomych',yourActivities:'Twoje aktywności',challenges:'Wyzwania',challengesSub:'Misje tygodniowe i miesięczne dają TRAZKI i XP. Małe kwoty, ale co tydzień.',wardrobe:'Garderoba TRAZKA',shop:'Sklep TRAZKÓW',premiumTools:'Narzędzia Premium',toolPlan:'Plan',toolChat:'Czat AI',toolStats:'Statystyki',toolRoutes:'Trasy',codes:'Kody',editProfile:'Edytuj profil',saveProfile:'Zapisz profil',settings:'Ustawienia',saveSettings:'Zapisz ustawienia',accountLaw:'Konto i prawo',terms:'Regulamin',privacy:'Polityka prywatności',logout:'Wyloguj',deleteAccount:'Usuń konto',tabHome:'Start',tabMap:'Mapa',tabProfile:'Profil',manualEntry:'Ręczny wpis treningu',addManual:'Dodaj ręczny wpis',importEntry:'Import GPX / TCX',importBtn:'Importuj aktywność',close:'Zamknij',finishTitle:'Trening zakończony',publish:'Opublikuj znajomym',savePrivate:'Zapisz bez publikacji',discard:'Odrzuć trening',done:'Gotowe',lockText:'Trening trwa. Ekran zablokowany.',lockHold:'Przytrzymaj przycisk, żeby odblokować.',unlock:'Przytrzymaj i odblokuj'},
en:{welcomeSub:'Walk, run and cycle. Take over districts and villages with your team, collect TRAZKI and grow your TRAZEK.',featTrain:'Train with GPS',featZones:'Take over zones',featRank:'Team rankings',createAccount:'Create account',haveAccount:'I have an account, log in',noAccount:'No account yet, create one',termsPrivacy:'Terms and privacy policy',loginTitle:'Log in',login:'Log in',back:'Back',skip:'Skip',next:'Next',today:'Today',week:'Week',total:'Total',streak:'Day streak',weeklyGoal:'Weekly goal',setGoal:'Set weekly goal',quickStart:'Quick start',marsz:'Walk',bieg:'Run',rower:'Bike',recent:'Recent activities',activities:'Activities',ranking:'Ranking',liveTotal:'Live players total',liveHere:'On map (city + 25 km)',show:'Show',enableLocation:'Enable location',defaultView:'Default view',myRegion:'My region',mapHiddenTitle:'Map is hidden',mapHiddenText:'Without consent your region is not shown. You can also pick another city to preview.',time:'Time',pace:'Pace /km',calories:'Calories',lock:'Lock',finish:'FINISH',zones:'Zones',retryZones:'Retry loading boundaries',zoneHistory:'Takeover history',friends:'Friends',search:'Search',invitations:'Invitations',sentInvitations:'Sent invitations',yourFriends:'Your friends',friendsActivities:'Friends activities',yourActivities:'Your activities',challenges:'Challenges',challengesSub:'Weekly and monthly missions give TRAZKI and XP. Small amounts, every week.',wardrobe:'TRAZEK wardrobe',shop:'TRAZKI shop',premiumTools:'Premium tools',toolPlan:'Plan',toolChat:'AI chat',toolStats:'Stats',toolRoutes:'Routes',codes:'Codes',editProfile:'Edit profile',saveProfile:'Save profile',settings:'Settings',saveSettings:'Save settings',accountLaw:'Account and law',terms:'Terms',privacy:'Privacy policy',logout:'Log out',deleteAccount:'Delete account',tabHome:'Home',tabMap:'Map',tabProfile:'Profile',manualEntry:'Manual training entry',addManual:'Add manual entry',importEntry:'Import GPX / TCX',importBtn:'Import activity',close:'Close',finishTitle:'Training finished',publish:'Publish to friends',savePrivate:'Save without publishing',discard:'Discard training',done:'Done',lockText:'Training in progress. Screen locked.',lockHold:'Hold the button to unlock.',unlock:'Hold to unlock'}};
let lang=localStorage.getItem('trazen_lang')||'pl';
const t=k=>(I18N[lang]||I18N.pl)[k]||I18N.pl[k]||k;
function applyLanguage(l){if(l)lang=l==='en'?'en':'pl';localStorage.setItem('trazen_lang',lang);document.documentElement.lang=lang;
 document.querySelectorAll('[data-i18n]').forEach(el=>{const v=t(el.dataset.i18n);if(v)el.textContent=v;});
 const ph={rankSearch:lang==='en'?'Search player in ranking':'Szukaj gracza w rankingu',citySearch:lang==='en'?'City, e.g. Kraków':'Miasto, np. Kraków',countrySearch:lang==='en'?'Country':'Kraj',friendSearch:lang==='en'?'Search by name':'Szukaj po nazwie'};
 for(const[id,v]of Object.entries(ph))if($(id))$(id).placeholder=v;
 const opts={rankScope:[['local',lang==='en'?'Local':'Lokalny'],['global',lang==='en'?'Global':'Globalny']],rankPeriod:[['all',lang==='en'?'All time':'Cały czas'],['week',lang==='en'?'Week':'Tydzień'],['month',lang==='en'?'Month':'Miesiąc']],rankDisc:[['all',lang==='en'?'All':'Wszystkie'],['marsz',t('marsz')],['bieg',t('bieg')],['rower',t('rower')]]};
 for(const[id,list]of Object.entries(opts))if($(id))for(const o of $(id).options){const f=list.find(x=>x[0]===o.value);if(f)o.textContent=f[1];}
 document.querySelectorAll('.disc').forEach(b=>{const s=b.querySelector('[data-i18n]');if(s)s.textContent=t(b.dataset.d);});
 if(me)renderGoal();}

let me=null,map=null,finishMap=null,detailMap=null,markers={},ownMarker=null,routeLine=null,finishLine=null,zoneLayer=null,boundaryCache={},pos=null,watchId=null,sharing=false,city='',country='Polska',zone=null,viewCenter=null,viewCity='',viewCountry='',desiredView=null;const desiredViews={train:null,zones:null};let explicitPreview=false;
let mapMode='zones',drawnBoundarySig='',drawnBoundaryCenter=null,lastBoundaryCenter=null,lastZonesRegionKey='',followMap=true,boundaryInFlight={},lastPresenceAt=0;
let discipline='bieg',training=false,paused=false,points=[],startAt=0,pauseAt=0,pausedMs=0,timer=null,distanceKm=0,lastKmSpoken=0,intervals=[],wakeLock=null,trainingZone=null,trainingCity='',trainingCountry='';
let myActivities=[],friendActivities=[],rankRows=[],weekKm=0,goalKm=null,teamPodiumFromServer=false,zonesSeq=0,podiumSeq=0,lastZones=[],lastZoneFeatures=[],selectedZone=null,finishData=null,importData=null,previewTimer=null,boundaryPick={features:[],owners:{},city:'',country:''};

async function api(path,opts={}){const r=await fetch(path,{headers:{'Content-Type':'application/json'},...opts});const data=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error(data.error||(r.status===404?'Ta funkcja jest jeszcze niedostępna. Nic nie zapisano.':'Błąd połączenia ('+r.status+').'));e.status=r.status;e.path=path;throw e;}return data;}
async function apiFirst(paths,opts={}){let last=null;
 for(const path of paths){try{return await api(path,opts);}catch(e){last=e;if(e.status!==404&&e.status!==405)throw e;}}
 throw last;}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtKm=km=>(+km||0).toFixed(2).replace('.',',');
const fmtKm1=km=>{const v=+km||0;return (Math.abs(v-Math.round(v*10)/10)<0.005?v.toFixed(1):v.toFixed(2)).replace('.',',');};
const fmtShort=km=>{const v=(+km||0).toFixed(2).replace(/0+$/,'').replace(/\.$/,'');return v.replace('.',',');};
const FLAME='<svg class="flame-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4-3 5.5-3 9a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C14.5 7 13.5 4.5 12 3z"/></svg>';
const ICON_TROPHY='<svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>';
const ICON_MEDAL='<svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="5"/><path d="M9 10 6 3h4l2 4 2-4h4l-3 7"/></svg>';
const ICON_MOUNTAIN='<svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 20 6-11 4 6 3-4 5 9H3z"/></svg>';
const ICON_CLOCK='<svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const fmtTime=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+':'+String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):m+':'+String(s%60).padStart(2,'0');};
const fmtPace=(sec,km)=>km>0.05?fmtTime(sec/km):'–:––';
function haversineKm(a,b){const R=6371,dLat=(b.lat-a.lat)*Math.PI/180,dLng=(b.lng-a.lng)*Math.PI/180,s=Math.sin(dLat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(s));}
const normName=s=>String(s||'').toLowerCase().replace(/ł/g,'l').replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(osiedle|dzielnica)\s+/,'').replace(/\s+/g,' ').trim();
/* "Złotniki 2" / "Wola Mielecka 8" to ta sama strefa co nazwa bez numeru:
   duplikaty z numerami laczymy w jedna strefe na liscie i mapie. Serwer
   scala je tez w bazie, tu jest druga linia obrony na stare dane. */
const zoneBaseKey=s=>{const n=normName(s),b=n.replace(/\s+\d+$/,'');return ['osiedle','dzielnica','strefa','sektor','blok','etap'].includes(b)?n:b;};
const zoneDisplayName=s=>{const t=String(s||'').trim().replace(/\s+/g,' '),b=t.replace(/\s+\d+$/,'');return ['osiedle','dzielnica','strefa','sektor','blok','etap'].includes(normName(b))?t:b;};
/* Jedna strefa raz, z sumami totals i totalsByDiscipline ze wszystkich
   duplikatow. Wczesniej scalane bylo tylko totals, a wlasciciela liczono
   z totalsByDiscipline pierwszego wpisu, wiec duplikat mogl zmieniac wynik. */
function mergeZoneList(zones){const byKey=new Map();
 for(const z of zones||[]){const k=zoneBaseKey(z.name);
  if(!byKey.has(k)){byKey.set(k,{...z,name:zoneDisplayName(z.name),totals:{...(z.totals||{})},
   totalsByDiscipline:z.totalsByDiscipline?Object.fromEntries(Object.entries(z.totalsByDiscipline).map(([d,t])=>[d,{...t}])):undefined});continue;}
  const ex=byKey.get(k);
  for(const tm of['plomien','fala','blysk'])ex.totals[tm]=(+ex.totals[tm]||0)+(+z.totals?.[tm]||0);
  if(z.totalsByDiscipline){ex.totalsByDiscipline=ex.totalsByDiscipline||{};
   for(const d of['marsz','bieg','rower']){ex.totalsByDiscipline[d]=ex.totalsByDiscipline[d]||{plomien:0,fala:0,blysk:0};
    for(const tm of['plomien','fala','blysk'])ex.totalsByDiscipline[d][tm]=(+ex.totalsByDiscipline[d][tm]||0)+(+z.totalsByDiscipline[d]?.[tm]||0);}}}
 return[...byKey.values()];}
function calories(km,disc){const kg=me?.weightKg||70,f=disc==='rower'?0.45:disc==='marsz'?0.75:1.05;return km>0?Math.max(1,Math.round(km*kg*f)):0;}
function speak(text){if(me?.settings?.voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang==='en'?'en-US':'pl-PL';speechSynthesis.speak(u);}}
function vibrate(p=[200,100,200]){if(me?.settings?.vibration&&navigator.vibrate)navigator.vibrate(p);}
function trazekHtml(character,skin,opts={}){return `<canvas class="trazek3d ${opts.whole?'whole':opts.tiny?'tiny':opts.small?'small':''}" data-character="${character||'chlopak'}" data-skin="${skin||'podstawowy'}" data-anim="${opts.anim||'idle'}" data-live="${opts.live?1:0}" aria-label="TRAZEK 3D"></canvas>`;}
const EMBLEM_SVG={plomien:'<path d="M12 3c1 4-3 5.5-3 9a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C14.5 7 13.5 4.5 12 3z"/><path d="M12 21a2.8 2.8 0 0 1-2.8-2.8c0-1.8 1.6-2.6 2.8-4.2 1.2 1.6 2.8 2.4 2.8 4.2A2.8 2.8 0 0 1 12 21z"/>',
fala:'<path d="M3 9c2.5-2.5 5-2.5 7.5 0S15.5 11.5 18 9c1-1 2-1.4 3-1.2"/><path d="M3 14c2.5-2.5 5-2.5 7.5 0S15.5 16.5 18 14c1-1 2-1.4 3-1.2"/><path d="M3 19c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0c1-1 2-1.4 3-1.2"/>',
blysk:'<path d="M13 2L5 13h5l-1.5 9L17 10h-5.5L13 2z"/>'};
const emblemHtml=(team,small)=>`<span class="${small?'emblem-sm':'emblem'} emblem-${team}"><svg viewBox="0 0 24 24" aria-hidden="true">${EMBLEM_SVG[team]||EMBLEM_SVG.blysk}</svg></span>`;
function avatarHtml(u,cls='avatar-sm'){return u.avatar?`<img class="${cls}" src="${esc(u.avatar)}" alt="">`:`<span class="player-pin" style="display:inline-flex;background:${TEAM_COLOR[u.team]||'#91f423'}">${esc((u.username||'?').slice(0,1).toUpperCase())}</span>`;}
function coinZ(n){return `<span class="coin-z">Z</span> ${n}`;}
function showModal(html,full){$('modalBody').innerHTML=html;$('modal').classList.toggle('full',full===true);$('modal').classList.toggle('profile-sheet',full==='profile');$('modal').classList.remove('hidden');document.body.style.overflow=full?'hidden':'';}
function hideModal(){$('modal').classList.add('hidden');$('modal').classList.remove('full','profile-sheet');document.body.style.overflow='';}
$('modalClose').onclick=hideModal;
$('modal').addEventListener('click',e=>{if(e.target===$('modal')&&!$('modal').classList.contains('full'))hideModal();});
const TERMS=`<h2>Regulamin TRAZEN</h2><p>TRAZEN służy do treningu marszu, biegu i roweru oraz przejmowania stref przez drużyny. Nie oszukuj GPS, nie podszywaj się pod innych i nie używaj wulgarnych nicków. Kilometry ponad limit prędkości dyscypliny nie liczą się do stref. Płatności w wersji webowej nie są podłączone, przyciski płatne niczego nie pobierają.</p><h2>Polityka prywatności</h2><p>E-mail, ID gracza, data urodzenia, wiek, wzrost i waga nie są publiczne. Lokalizacja na żywo działa tylko po Twoim włączeniu i jest widoczna dla graczy z miasta i 25 km dookoła albo miasta otwartego w Strefach. Zgody na lokalizację, powiadomienia i marketing są dobrowolne i możesz je wycofać w ustawieniach. Wyłączenie lokalizacji usuwa pozycję. Możesz usunąć konto w Profilu.</p>`;
$('termsLink').onclick=e=>{e.preventDefault();showModal(TERMS);};
$('termsBtn').onclick=()=>showModal(TERMS.split('<h2>Polityka')[0]);$('privacyBtn').onclick=()=>showModal('<h2>Polityka'+TERMS.split('<h2>Polityka')[1]);
function hideSplash(){const sp=$('splash');if(sp){sp.classList.add('gone');sp.style.display='none';sp.remove();}}
const tabScroll={};let currentTab='home';
function goTab(tab){document.querySelector(`#nav button[data-tab="${tab}"]`)?.click();}

/* ===== powitanie, logowanie, rejestracja krok po kroku ===== */
const reg={email:'',password:'',username:'',firstName:'',lastName:'',team:'',gender:'nie_podaje',character:'chlopak',birthDate:'',age:'',heightCm:'',weightKg:'',nationality:'Polska',country:'Polska',city:'',language:lang,code:'',consentLocation:false,consentNotifications:false,marketing:false,terms:false};
let regStep=0;
const REG_STEPS=[
 {q:'Jaki masz e-mail?',sub:'Na niego zalogujesz się do TRAZEN.',html:()=>`<input id="r-email" type="email" placeholder="E-mail" autocomplete="email" value="${esc(reg.email)}">`,
  read:()=>{reg.email=$('r-email').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reg.email))throw new Error('Podaj poprawny e-mail.');},
  check:()=>checkAvailability({email:reg.email})},
 {q:'Ustaw hasło',sub:'Minimum 8 znaków.',html:()=>`<input id="r-password" type="password" placeholder="Hasło (min. 8 znaków)" autocomplete="new-password" value="${esc(reg.password)}">`,
  read:()=>{reg.password=$('r-password').value;if(reg.password.length<8)throw new Error('Hasło musi mieć co najmniej 8 znaków.');}},
 {q:'Jak mają Cię widzieć inni?',sub:'Nazwa użytkownika: 3-24 znaki, litery, cyfry, _ . -',html:()=>`<input id="r-username" placeholder="Nazwa użytkownika" autocomplete="username" value="${esc(reg.username)}">`,
  read:()=>{reg.username=$('r-username').value.trim();if(!/^[\p{L}\p{N}_.-]{3,24}$/u.test(reg.username))throw new Error('Nazwa użytkownika: 3-24 znaki, litery, cyfry, _ . -');},
  check:()=>checkAvailability({username:reg.username})},
 {q:'Jak masz na imię?',sub:'Imię i nazwisko nie są publiczne, jeśli ich nie pokażesz.',optional:true,
  html:()=>`<input id="r-first" placeholder="Imię" autocomplete="given-name" value="${esc(reg.firstName)}"><input id="r-last" placeholder="Nazwisko" autocomplete="family-name" value="${esc(reg.lastName)}">`,
  read:()=>{reg.firstName=$('r-first').value.trim();reg.lastName=$('r-last').value.trim();}},
 {q:'Wybierz drużynę',sub:'Z nią przejmujesz dzielnice i wsie. Zmiana później jest płatna.',
  html:()=>`<div class="teams">${['plomien','fala','blysk'].map(tm=>`<label><input type="radio" name="r-team" value="${tm}" ${reg.team===tm?'checked':''}>${emblemHtml(tm)}${TEAM_LABEL[tm]}<small>${tm==='plomien'?'czerwoni':tm==='fala'?'niebiescy':'żółci'}</small></label>`).join('')}</div>`,
  read:()=>{reg.team=document.querySelector('input[name=r-team]:checked')?.value||'';if(!reg.team)throw new Error('Wybierz drużynę: Płomień, Fala albo Błysk.');}},
 {q:'Twój TRAZEK',sub:'Postać, która biega z Tobą po mapie.',
  html:()=>`<div class="choice-row">
   <label><input type="radio" name="r-char" value="chlopak" ${reg.character==='chlopak'?'checked':''}><span class="qic"><svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15a8 8 0 0 1 16 0Z"/><path d="M2 15h20"/></svg></span>Chłopak</label>
   <label><input type="radio" name="r-char" value="dziewczyna" ${reg.character==='dziewczyna'?'checked':''}><span class="qic"><svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M10 11 4 7v10l6-4M14 11l6-4v10l-6-4"/></svg></span>Dziewczyna</label></div>
   <label class="f">Płeć (niepubliczna)</label><select id="r-gender"><option value="nie_podaje">Wolę nie odpowiadać</option><option value="mezczyzna">Mężczyzna</option><option value="kobieta">Kobieta</option></select>`,
  mount:()=>{$('r-gender').value=reg.gender;},
  read:()=>{reg.character=document.querySelector('input[name=r-char]:checked')?.value||'chlopak';reg.gender=$('r-gender').value;}},
 {q:'Kiedy się urodziłeś?',sub:'Data urodzenia i wiek nie są publiczne.',optional:true,
  html:()=>`<input id="r-birth" type="date" value="${esc(reg.birthDate)}"><p class="muted" id="r-age-out"></p>`,
  mount:()=>{const upd=()=>{const a=ageFromBirth($('r-birth').value);$('r-age-out').textContent=a?`Wiek: ${a} lat`:'';};$('r-birth').onchange=upd;upd();},
  read:()=>{reg.birthDate=$('r-birth').value;reg.age=ageFromBirth(reg.birthDate)||'';}},
 {q:'Wzrost i waga',sub:'Do kalorii. Niepubliczne, możesz pominąć.',optional:true,
  html:()=>`<div class="grid"><input id="r-height" type="number" placeholder="Wzrost cm" value="${esc(reg.heightCm)}"><input id="r-weight" type="number" placeholder="Waga kg" value="${esc(reg.weightKg)}"></div>`,
  read:()=>{reg.heightCm=$('r-height').value;reg.weightKg=$('r-weight').value;}},
 {q:'Skąd jesteś?',sub:'Miasto ustawi Twój region stref i ranking lokalny.',optional:true,
  html:()=>`<input id="r-city" placeholder="Miasto" value="${esc(reg.city)}"><input id="r-country" placeholder="Kraj" value="${esc(reg.country)}">
   <input id="r-nationality" placeholder="Narodowość" value="${esc(reg.nationality)}">
   <label class="f">Język aplikacji</label><select id="r-language"><option value="pl">Polski</option><option value="en">English</option></select>`,
  mount:()=>{$('r-language').value=reg.language;},
  read:()=>{reg.city=$('r-city').value.trim();reg.country=$('r-country').value.trim()||'Polska';reg.nationality=$('r-nationality').value.trim();reg.language=$('r-language').value;}},
 {q:'Zgody',sub:'Wszystkie trzy są dobrowolne. Bez nich konto też działa.',
  html:()=>`<label class="switch"><span>Lokalizacja<small>Mapa stref wokół Ciebie i gracze na żywo z miasta + 25 km.</small></span><input type="checkbox" id="r-consent-loc" ${reg.consentLocation?'checked':''}></label>
   <label class="switch"><span>Powiadomienia<small>Zaproszenia, kudosy i przejęcia stref.</small></span><input type="checkbox" id="r-consent-not" ${reg.consentNotifications?'checked':''}></label>
   <label class="switch"><span>Marketing<small>Nowości i promocje TRAZEN. Możesz wycofać w ustawieniach.</small></span><input type="checkbox" id="r-consent-mkt" ${reg.marketing?'checked':''}></label>
   <label class="switch"><span>Akceptuję regulamin i politykę prywatności *</span><input type="checkbox" id="r-terms" ${reg.terms?'checked':''}></label>
   <p class="muted"><a href="#" id="r-terms-link">Przeczytaj regulamin i politykę prywatności</a></p>`,
  mount:()=>{$('r-terms-link').onclick=e=>{e.preventDefault();showModal(TERMS);};},
  read:()=>{reg.consentLocation=$('r-consent-loc').checked;reg.consentNotifications=$('r-consent-not').checked;reg.marketing=$('r-consent-mkt').checked;reg.terms=$('r-terms').checked;
   if(!reg.terms)throw new Error('Żeby założyć konto, zaakceptuj regulamin i politykę prywatności.');}},
 {q:'Kod polecający',sub:'Masz kod od znajomego? Oboje dostaniecie po 100 TRAZKÓW.',optional:true,last:true,
  html:()=>`<input id="r-code" placeholder="Kod polecający / bonusowy" value="${esc(reg.code)}">
   <div class="card" style="margin:14px 0 0"><b>${esc(reg.username||'')}</b> · ${reg.team?emblemHtml(reg.team,true)+TEAM_LABEL[reg.team]:''}<br><span class="muted">${esc(reg.email)}${reg.city?' · '+esc(reg.city):''}${reg.country?', '+esc(reg.country):''}</span></div>`,
  read:()=>{reg.code=$('r-code').value.trim();}},
];
function ageFromBirth(d){if(!d)return null;const b=new Date(d+'T00:00:00');if(isNaN(b))return null;const n=new Date();let a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))a--;return a>=5&&a<=120?a:null;}
async function checkAvailability(payload){
 try{const d=await apiFirst(['/api/check','/api/auth/check-availability'],{method:'POST',body:JSON.stringify(payload)});
  const field=payload.email?d.email:d.username;
  const taken=d.taken===true||d.available===false||d.exists===true||(field&&field.available===false);
  if(taken)throw new Error(payload.email?'Ten e-mail jest już zajęty. Zaloguj się albo podaj inny.':'Ta nazwa użytkownika jest już zajęta.');
  $('regNote').textContent='Wolne. Możesz iść dalej.';
 }catch(e){if(e.status===404||e.status===405){$('regNote').textContent='Dostępność sprawdzimy przy zakładaniu konta.';return;}throw e;}}
function showAuth(view){for(const v of['welcomeView','loginView','registerView'])$(v).classList.toggle('hidden',v!==view);}
function renderRegStep(){const st=REG_STEPS[regStep];
 $('stepCount').textContent=`Krok ${regStep+1} z ${REG_STEPS.length}`;
 $('stepBar').style.width=Math.round((regStep+1)/REG_STEPS.length*100)+'%';
 $('stepBody').innerHTML=`<div class="step-q">${esc(st.q)}</div><p class="muted" style="margin:0 0 12px">${esc(st.sub||'')}</p>${st.html()}`;
 $('regErr').textContent='';$('regNote').textContent='';
 $('stepBack').textContent=regStep===0?'Powitanie':'Wstecz';
 $('stepSkip').classList.toggle('hidden',!st.optional);
 $('stepNext').textContent=st.last?'Załóż konto':'Dalej';
 if(st.mount)st.mount();
 const first=$('stepBody').querySelector('input:not([type=radio]):not([type=checkbox]),select');if(first&&innerWidth>700)first.focus();}
async function regAdvance(skip){const st=REG_STEPS[regStep];$('regErr').textContent='';
 try{if(!skip){st.read();if(st.check)await st.check();}
  if(st.last){await doRegister();return;}
  regStep++;renderRegStep();
 }catch(e){$('regErr').textContent=e.message;}}
async function doRegister(){$('stepNext').disabled=true;
 try{const body={email:reg.email,password:reg.password,username:reg.username,team:reg.team,gender:reg.gender,character:reg.character,
   firstName:reg.firstName,lastName:reg.lastName,dateOfBirth:reg.birthDate||null,birthDate:reg.birthDate||null,age:reg.age||null,heightCm:reg.heightCm||null,weightKg:reg.weightKg||null,
   nationality:reg.nationality,country:reg.country,city:reg.city,language:reg.language,code:reg.code,marketing:reg.marketing,
   consentLocation:reg.consentLocation,consentNotifications:reg.consentNotifications,
   settings:{marketing:reg.marketing,location:reg.consentLocation,notifications:reg.consentNotifications}};
  const data=await api('/api/register',{method:'POST',body:JSON.stringify(body)});
  me=data.user;localStorage.setItem('trazen_seen','1');
  if(reg.consentNotifications&&'Notification'in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
  enterApp();
  if(reg.consentLocation)setTimeout(()=>{if(!sharing)$('gpsBtn').click();},600);
 }catch(e){$('regErr').textContent=e.message;}finally{$('stepNext').disabled=false;}}
$('stepNext').onclick=()=>regAdvance(false);
$('stepSkip').onclick=()=>regAdvance(true);
$('stepBack').onclick=()=>{try{REG_STEPS[regStep].read();}catch{}if(regStep===0)showAuth('welcomeView');else{regStep--;renderRegStep();}};
$('welcomeRegister').onclick=()=>{localStorage.setItem('trazen_seen','1');showAuth('registerView');renderRegStep();};
$('welcomeLogin').onclick=()=>{localStorage.setItem('trazen_seen','1');showAuth('loginView');};
$('loginToRegister').onclick=()=>{showAuth('registerView');renderRegStep();};
$('registerToLogin').onclick=()=>showAuth('loginView');
$('loginBtn').onclick=async()=>{$('loginErr').textContent='';$('loginBtn').disabled=true;
 try{const data=await api('/api/login',{method:'POST',body:JSON.stringify({email:$('loginEmail').value.trim(),password:$('loginPassword').value})});
  me=data.user;localStorage.setItem('trazen_seen','1');enterApp();
 }catch(e){$('loginErr').textContent=e.message;}finally{$('loginBtn').disabled=false;}};
$('loginPassword').addEventListener('keydown',e=>{if(e.key==='Enter')$('loginBtn').click();});
$('logoutBtn').onclick=async()=>{await api('/api/logout',{method:'POST',body:'{}'}).catch(()=>{});location.reload();};

/* ===== wejscie do aplikacji i nawigacja ===== */
const TABS=['home','activities','friends','train','zones','challenges','profile'];
function ensureMap(){
 if(map)return map;
 if(!window.L)return null;
 map=L.map('map',{zoomControl:false,attributionControl:true}).setView([52.1,19.4],6);
 map.createPane('routePane');map.getPane('routePane').style.zIndex=450;
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:19}).addTo(map);
 map.on('moveend',()=>{desiredView={lat:map.getCenter().lat,lng:map.getCenter().lng,zoom:map.getZoom()};desiredViews[mapMode]=desiredView;});
 map.on('zoomend',()=>{if(zoneLayer)zoneLayer.eachLayer(l=>l.eachLayer&&l.eachLayer(x=>{const tt=x.getTooltip&&x.getTooltip();if(tt)tt.setOpacity(map.getZoom()>=(x._labelZoom||11)?1:0);}));});
 map.on('dragstart',()=>{followMap=false;});
 map.on('click',e=>onMapZoneClick(e.latlng));
 return map;
}
function enterApp(){
 hideSplash();$('auth').classList.add('hidden');$('app').classList.remove('hidden');$('nav').classList.remove('hidden');$('topbar').classList.remove('hidden');
 applyLanguage(me.language||lang);
 /* Cel i mapa najpierw: blad renderu jednego ekranu nie moze zatrzymac
    inicjalizacji calej aplikacji (pusta mapa Krakowa i zresetowany cel). */
 const localGoal=+localStorage.getItem('trazen_goal_'+me.id)||null;
 goalKm=(+me.weeklyGoalKm>0?+me.weeklyGoalKm:null)||localGoal||null;
 restoreTraining();ensureMap();updateMapVisibility();
 refreshAll();loadGoal();
 intervals.forEach(clearInterval);
 intervals=[setInterval(()=>{refreshLive();publishPresence();if(viewCenter||sharing||training){refreshZones();refreshTeamPodium();refreshMapRanking();}},5000),
  setInterval(refreshFriends,15000),setInterval(refreshNotifications,20000)];
 try{renderProfile();}catch(e){console.error('renderProfile',e);}
 if(me.city&&!pos&&!viewCenter)previewCity(me.city,me.country||'Polska',{silent:true,ownRegion:true});
}
function refreshAll(){refreshLive();refreshZones();refreshFriends();refreshRanking();refreshChallenges();refreshShop();refreshNotifications();refreshCountryRanking();refreshPlanToday();refreshTeamPodium();}
async function refreshPlanToday(){if(!me)return;
 try{const d=await api('/api/plan/today');const p=d.planToday;if(!p)return;
  const disc=p.session?.discipline||p.suggestedDiscipline||'bieg';
  window._todayDiscipline=['marsz','bieg','rower'].includes(disc)?disc:'bieg';
  $('todayTitle').textContent=p.doneTodayKm>0?'Trening na dziś zrobiony'
   :p.suggestedKm>0?`${p.session?.type||(disc==='marsz'?'Marsz swobodny':disc==='rower'?'Rower swobodny':'Bieg swobodny')} · ${fmtKm(p.session?.km||p.suggestedKm)} km`
   :'Cel tygodniowy zrobiony';
  $('todayStart').textContent=p.doneTodayKm>0?'Kolejny trening':disc==='marsz'?'Rozpocznij marsz':disc==='rower'?'Rozpocznij rower':'Rozpocznij bieg';
  const sub=document.querySelector('.today-card .muted');if(sub&&p.message)sub.textContent=p.message;
 }catch{}}
/* Region ogladany w Strefach: jawny podglad innego miasta/kraju albo
   calego swiata, inaczej okolica z GPS/profilu. Podium i ranking Stref
   ida za tym regionem, karta na Dziś zostaje przy wlasnym regionie. */
function viewedRegion(){if(explicitPreview)return{city:viewCity||'',country:viewCountry||'',center:(viewCity||viewCountry)?viewCenter:null};
 return{city:city||me?.city||'',country:country||me?.country||'',center:pos||viewCenter};}
function ownRegion(){return{city:city||me?.city||'',country:country||me?.country||'',center:pos};}
function regionQuery(r){const q=new URLSearchParams();
 if(r.city)q.set('city',r.city);if(r.country)q.set('country',r.country);
 if(r.center){q.set('lat',r.center.lat);q.set('lng',r.center.lng);}return q;}
async function refreshTeamPodium(){if(!me)return;const seq=++podiumSeq;
 const viewed=viewedRegion(),own=ownRegion();
 const same=normName(viewed.city)===normName(own.city)&&normName(viewed.country)===normName(own.country);
 try{const fetchPodium=async r=>{const d=await api(`/api/teams/podium?discipline=${discipline}&${regionQuery(r)}`);return d.teams||d.podium||[];};
  const[zoneTeams,homeTeams]=await Promise.all([fetchPodium(viewed),same?null:fetchPodium(own)]);
  if(seq!==podiumSeq||!zoneTeams.length)return;
  teamPodiumFromServer=true;
  const byTeam={};for(const x of(homeTeams||zoneTeams))byTeam[x.team]=x;
  $('homeTeamPodium').innerHTML=['plomien','fala','blysk'].map(tm=>`<div><b>${fmtShort(byTeam[tm]?.km||0)}</b><span style="color:${TEAM_COLOR[tm]}">${TEAM_LABEL[tm].toUpperCase()}</span></div>`).join('');
  $('zoneTeamPodium').innerHTML=zoneTeams.map((x,i)=>`<div style="border-bottom:4px solid ${TEAM_COLOR[x.team]}"><span>${i===0?'<i class="crown">♛</i> ':''}${i+1}. ${(x.teamLabel||TEAM_LABEL[x.team]).toUpperCase()}</span></div>`).join('');
 }catch{}}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{
 tabScroll[currentTab]=window.scrollY;currentTab=b.dataset.tab;
 document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('on',x===b));
 for(const tname of TABS)$('tab-'+tname).classList.toggle('hidden',tname!==b.dataset.tab);
 if(b.dataset.tab==='train'||b.dataset.tab==='zones')mountMap(b.dataset.tab);
 if(b.dataset.tab==='friends')refreshFriends();
 if(b.dataset.tab==='activities')renderActivities();
 if(b.dataset.tab==='home'){renderHome();refreshRanking();}
 if(b.dataset.tab==='challenges'){refreshChallenges();refreshCountryRanking();}
 if(b.dataset.tab==='profile'){renderProfile();refreshShop();}
 $('topbar').classList.toggle('hidden',b.dataset.tab!=='home');document.body.className='tab-'+b.dataset.tab;
 window.scrollTo({top:tabScroll[b.dataset.tab]||0});});
function mountMap(tab){const wrap=$('mapWrap');mapMode=tab;ensureMap();
 $(tab==='train'?'trainMapSlot':'zonesMapSlot').appendChild(wrap);
 wrap.classList.toggle('train-mode',tab==='train');wrap.classList.toggle('zones-mode',tab==='zones');
 updateMapVisibility();
 setTimeout(()=>{if(!map)return;map.invalidateSize();
  if(tab==='train'&&pos&&sharing){followMap=true;map.setView([pos.lat,pos.lng],Math.max(map.getZoom(),16));}
  else if(desiredViews[tab])map.setView([desiredViews[tab].lat,desiredViews[tab].lng],desiredViews[tab].zoom);
  else if(viewCenter)map.setView([viewCenter.lat,viewCenter.lng],tab==='train'?15:11);
  else if(pos)map.setView([pos.lat,pos.lng],tab==='train'?16:11);
  /* Granice rysujemy od nowa w stylu danego ekranu: na treningu maja byc
     wyraznie widoczne jak w Strefach, a srodek granic idzie za graczem. */
  /* Bez zgody i bez jawnego podglądu nie geokodujemy po cichu własnego
     miasta: trening i Strefy mają ten sam ukryty stan, a lista stref nie
     udaje, że mapa własnego regionu jest odsłonięta. */
  refreshZones();
  if(zoneLayer&&zoneLayer.bringToFront)zoneLayer.bringToFront();
  if(routeLine&&routeLine.bringToFront)routeLine.bringToFront();},80);}
$('plusBtn').onclick=()=>{goTab('friends');$('friendSearchCard').classList.remove('hidden');setTimeout(()=>$('friendSearch').focus(),150);};
$('friendPlus').onclick=()=>{$('friendSearchCard').classList.toggle('hidden');if(!$('friendSearchCard').classList.contains('hidden'))setTimeout(()=>$('friendSearch').focus(),120);};
$('who').onclick=()=>goTab('profile');
$('headPlus').onclick=()=>{goTab('activities');$('addActivityBox').classList.remove('hidden');};
$('rankingToggle').onclick=()=>$('rankingBody').classList.toggle('hidden');
$('zonesRankPill').onclick=()=>{goTab('home');$('rankingBody').classList.remove('hidden');setTimeout(()=>$('rankingAnchor').scrollIntoView({behavior:'smooth'}),120);};
$('walletSkinsBtn').onclick=()=>$('dressBtn').click();

$('profileRankBtn').onclick=()=>{goTab('home');$('rankingBody').classList.remove('hidden');setTimeout(()=>$('rankingAnchor').scrollIntoView({behavior:'smooth'}),120);};
$('progressRankBtn').onclick=()=>$('profileRankBtn').click();
if($('progressWeekDisc'))$('progressWeekDisc').onchange=renderProgress;

$('todayStart').onclick=()=>{setDiscipline(window._todayDiscipline||'bieg');goTab('train');};
$('todayManual').onclick=()=>{goTab('activities');$('addActivityBox').classList.remove('hidden');setTimeout(()=>$('manualCard').scrollIntoView({behavior:'smooth'}),100);};
$('todayHistory').onclick=()=>goTab('activities');
$('homeActivitiesBtn').onclick=()=>goTab('activities');
$('activitiesPlus').onclick=()=>{$('addActivityBox').classList.toggle('hidden');if(!$('addActivityBox').classList.contains('hidden'))$('addActivityBox').scrollIntoView({behavior:'smooth'});};
$('homeZonesCard').onclick=()=>goTab('zones');
$('homeChallengesCard').onclick=()=>goTab('challenges');
$('myZonesBtn').onclick=()=>goTab('zones');
$('editProfileBtn').onclick=()=>{showProfileSub('more');setTimeout(()=>$('pFirstName').scrollIntoView({behavior:'smooth',block:'center'}),80);};
$('dressBtn').onclick=()=>{$('wardrobeView').classList.remove('hidden');document.body.style.overflow='hidden';refreshShop();};
$('wardrobeClose').onclick=()=>{$('wardrobeView').classList.add('hidden');document.body.style.overflow='';};
$('wardrobeTopup').onclick=()=>$('packs').scrollIntoView({behavior:'smooth'});
$('premiumRow').onclick=()=>{showProfileSub('more');setTimeout(()=>$('premiumCard').scrollIntoView({behavior:'smooth'}),80);};
$('goalToggle').onclick=()=>{$('goalBox').classList.toggle('hidden');if(!$('goalBox').classList.contains('hidden'))$('goalInput').focus();};
$('missionsBtn').onclick=()=>goTab('train');
$('zonesRunBtn').onclick=()=>goTab('train');
$('teamCard').onclick=()=>goTab('zones');
$('statsCardBtn').onclick=()=>$('recordsList').scrollIntoView({behavior:'smooth',block:'center'});
$('trainGpsBtn').onclick=()=>$('gpsBtn').click();
$('followersText').onclick=()=>{const d=window._followers||{followers:[],following:[]};const row=u=>`<div class="person"><b>${esc(u.username)}</b><span class="muted"> · Drużyna ${esc(u.teamLabel||'')}</span></div>`;showModal('<h2>Obserwujący</h2>'+((d.followers||[]).map(row).join('')||'<p class="muted">Brak obserwujących.</p>')+'<h2>Obserwowani</h2>'+((d.following||[]).map(row).join('')||'<p class="muted">Nikogo nie obserwujesz.</p>'));};
$('profileIdPill').onclick=async()=>{if(!me?.playerId)return;try{await navigator.clipboard.writeText(me.playerId);const el=$('profileIdPill');const old=el.textContent;el.textContent='Skopiowano ID ✓';setTimeout(()=>el.textContent=old,1600);}catch{const el=$('profileIdPill');el.textContent='ID: '+me.playerId+' (przepisz ręcznie)';}};
const setCharacter=async c=>{if(!me)return;me.character=c;renderProfile();refreshShop();
 try{const d=await api('/api/profile',{method:'POST',body:JSON.stringify({character:c})});if(d.user)me=d.user;renderProfile();}catch{}};
$('charBoy').onclick=()=>setCharacter('chlopak');$('charGirl').onclick=()=>setCharacter('dziewczyna');
$('profileAddManual').onclick=()=>$('todayManual').click();
$('progressAddManual').onclick=()=>$('todayManual').click();
function showProfileSub(name){document.querySelectorAll('[data-psub]').forEach(b=>b.classList.toggle('on',b.dataset.psub===name));
 for(const n of['progress','activities','more'])$('psub-'+n).classList.toggle('hidden',n!==name);
 if(name==='activities')renderProfileActivities();}
document.querySelectorAll('[data-psub]').forEach(b=>b.onclick=()=>showProfileSub(b.dataset.psub));
$('bellBtn').onclick=async()=>{if(!me)return;try{const d=await api('/api/notifications');
 showModal('<h2>Powiadomienia</h2>'+(d.notifications.length?d.notifications.map(n=>`<p>${esc(n.text)}<br><span class="muted">${new Date(n.createdAt).toLocaleString('pl-PL')}</span></p>`).join(''):'<p>Brak powiadomień.</p>'));
 await api('/api/notifications/read',{method:'POST',body:'{}'});refreshNotifications();}catch(e){showModal('<h2>Powiadomienia</h2><p class="err">'+esc(e.message)+'</p>');}};
async function refreshNotifications(){if(!me)return;try{const d=await api('/api/notifications');const n=d.notifications.filter(x=>!x.read).length;
 $('bellBadge').textContent=n;$('bellBadge').classList.toggle('hidden',!n);}catch{}}

/* ===== Dziś, cel tygodniowy, ranking ===== */
const weekStart=(d=new Date())=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x;};
function renderHome(){if(!me)return;const now=new Date(),h=now.getHours();
 $('homeGreeting').textContent=(h<5?'Cześć':h<18?'Dzień dobry':'Dobry wieczór')+', '+me.username;
 const dateStr=now.toLocaleDateString(lang==='en'?'en-GB':'pl-PL',{weekday:'long',day:'numeric',month:'long'});$('homeDate').textContent=dateStr.charAt(0).toUpperCase()+dateStr.slice(1);
 $('homeStreakPill').innerHTML=`${FLAME} ${me.streak||0} ${me.streak===1?'dzień':'dni'} serii`;
 const ws=weekStart(),labels=['PN','WT','ŚR','CZ','PT','SO','ND'],dayNames=['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'];
 const perDay=Array.from({length:7},(_,i)=>{const d=new Date(ws);d.setDate(d.getDate()+i);
  const acts=myActivities.filter(a=>!a.manual&&new Date(a.createdAt).toDateString()===d.toDateString());
  return{d,km:acts.reduce((s,a)=>s+(+a.creditedKm||0),0),count:acts.length};});
 const calHtml=perDay.map((x,i)=>`<div class="${x.d.toDateString()===now.toDateString()?'today':''} ${x.count?'done':''}"><span class="cal-lab">${labels[i]}</span><b>${x.d.getDate()}</b><span class="cal-dots">${'<i></i>'.repeat(Math.min(3,x.count))}</span></div>`).join('');
 $('weekCal').innerHTML=calHtml;
 $('streakCal').className='streak-mini';
 $('streakCal').innerHTML=perDay.map((x,i)=>`<div class="${x.count?'done':x.d.toDateString()===now.toDateString()?'today':''}"><span class="cal-lab">${['PN','WT','ŚR','CZ','PT','SO','ND'][i]}</span><i>${x.count?FLAME:''}</i></div>`).join('');
 $('streakCardTitle').innerHTML=`<b class="streak-num">${me.streak||0}</b> <span class="muted">${me.streak===1?'dzień':'dni'} serii</span>`;
 const todayDone=perDay.some(x=>x.d.toDateString()===now.toDateString()&&x.count>0);$('streakCardText').textContent=todayDone?'Seria na dziś zabezpieczona. Dobra robota!':(me.streak||0)>0?`Zrób dziś aktywność, żeby utrzymać serię ${me.streak} ${me.streak===1?'dzień':'dni'}.`:'Zrób dziś pierwszą aktywność i zacznij serię.';
 $('streakRecord').textContent=me.bestStreak??me.streak??0;
 weekKm=perDay.reduce((s,x)=>s+x.km,0);$('weekSummary').textContent=`${fmtKm(weekKm)} km · ${perDay.reduce((s,x)=>s+x.count,0)} aktywności`;
 $('weekDays').innerHTML=perDay.map((x,i)=>{const acts=myActivities.filter(a=>!a.manual&&new Date(a.createdAt).toDateString()===x.d.toDateString());
  const disc=acts[0];
  return `<div class="day-row week-day ${x.d.toDateString()===now.toDateString()?'today-row':''}"><span class="week-dot ${x.count?'on':''}"></span><span class="week-day-name"><b>${dayNames[i]}</b><br><span class="muted">${x.d.getDate()}.${x.d.toDateString()===now.toDateString()?' · dziś':''}</span></span><span class="muted grow">${x.count?`${DISC_LABEL[disc?.discipline]||''} (${x.count})${disc?' · '+esc(activityTitle(disc)):''}`:x.d.toDateString()===now.toDateString()?'Dziś jeszcze nic':x.d>now?'Przed Tobą':'Brak aktywności'}</span><b class="week-day-km">${x.count?fmtKm(x.km)+' km':'–'}</b></div>`;}).join('');
 const weeks4=[3,2,1,0].map(back=>{const st=new Date(ws);st.setDate(st.getDate()-back*7);const en=new Date(st);en.setDate(en.getDate()+7);
  return{back,km:myActivities.filter(a=>{const d=new Date(a.createdAt);return !a.manual&&d>=st&&d<en;}).reduce((sum,a)=>sum+(+a.creditedKm||0),0)};});
 const maxKm=Math.max(0.1,...weeks4.map(x=>x.km));
 $('weekBars').innerHTML=weeks4.map(x=>`<div><b class="${x.back===0?'cur':''}">${x.km>0?fmtKm(x.km):'0,0'}</b><div class="bar ${x.back===0?'cur':''}" style="height:${Math.max(34,Math.round(34*x.km/maxKm))}px"></div><span>${x.back===0?'Ten tydz.':x.back+' tyg. temu'}</span></div>`).join('');
 $('homeTeamEmblems').innerHTML=['plomien','fala','blysk'].map(tm=>emblemHtml(tm,true)).join('');
 renderGoal();renderTeamPodium($('homeTeamPodium'));renderProgress();}
function renderGoal(){const pct=goalKm?Math.min(100,Math.round(weekKm/goalKm*100)):0;
 $('goalBar').style.width=pct+'%';
 $('goalText').textContent=goalKm?`Cel tygodniowy: ${goalKm} km · zrobione ${fmtKm(weekKm)} km (${pct}%)`:`W tym tygodniu masz ${fmtKm(weekKm)} km. Ustal cel poniżej.`;
 $('planSummary').innerHTML=goalKm?`Cel tygodniowy: <b style="color:#fff">${goalKm} km</b> · zrobione <b style="color:#fff">${fmtKm(weekKm)} km</b> (${pct}%)`:'Nie masz jeszcze celu tygodniowego. Zmień cel, żeby ustalić plan.';
 if(goalKm&&document.activeElement!==$('goalInput'))$('goalInput').value=goalKm;}
async function loadGoal(){if(!me)return;
 const localGoal=+localStorage.getItem('trazen_goal_'+me.id)||null;
 if(!goalKm)goalKm=(+me.weeklyGoalKm>0?+me.weeklyGoalKm:null)||localGoal||null;
 try{const d=await api('/api/goal/weekly');
  const serverGoal=+(d.weeklyGoal?.goalKm??d.goalKm??d.weeklyGoalKm??0)||null;
  if(serverGoal){goalKm=serverGoal;me.weeklyGoalKm=serverGoal;
   localStorage.setItem('trazen_goal_'+me.id,String(serverGoal));}
  else if(goalKm){
   /* Serwer zwrocil 0 po ustawionym celu: nie kasuj celu z Dziś,
      tylko przywroc go na koncie z wartosci konta/urządzenia. */
   const restored=goalKm;
   api('/api/goal/weekly',{method:'POST',body:JSON.stringify({goalKm:restored,weeklyGoalKm:restored})})
    .then(r=>{if(r.user)me=r.user;goalKm=restored;renderGoal();}).catch(()=>{});
  }
 }catch(e){goalKm=goalKm||localGoal||null;
  if(e.status===404)$('goalMsg').textContent=goalKm?'Cel zapisany na tym urządzeniu.':'Cel zapiszemy na tym urządzeniu.';}
 renderGoal();}
$('goalBtn').onclick=async()=>{const km=parseFloat(String($('goalInput').value).replace(',','.'));
 if(!km||km<1||km>500){$('goalMsg').textContent='Podaj cel od 1 do 500 km.';return;}
 goalKm=km;localStorage.setItem('trazen_goal_'+me.id,String(km));renderGoal();
 try{const d=await api('/api/goal/weekly',{method:'POST',body:JSON.stringify({goalKm:km,weeklyGoalKm:km})});
  const saved=+(d.weeklyGoal?.goalKm??d.goalKm??d.weeklyGoalKm??0)||null;
  if(saved!==km)throw new Error('Serwer nie potwierdził zapisu celu.');
  goalKm=saved;if(d.user)me=d.user;me.weeklyGoalKm=saved;
  localStorage.setItem('trazen_goal_'+me.id,String(saved));
  renderGoal();$('goalMsg').textContent=`Cel tygodniowy ustalony: ${goalKm} km.`;
 }catch(e){$('goalMsg').textContent=e.status===404?`Cel ${km} km zapisany na tym urządzeniu.`:'Nie udało się zapisać celu: '+e.message+' Cel jest zapisany na tym urządzeniu.';}};
function districtTotal(){const c=normName(viewCity||city||me?.city||'');
 if(c==='mielec')return 11;if(c==='krakow')return 18;
 return mergeZoneList(lastZones).length;}
function teamTotalsFromZones(){const tot={plomien:0,fala:0,blysk:0},held={plomien:0,fala:0,blysk:0};
 for(const z of mergeZoneList(lastZones)){const tt=zoneTotals(z);for(const tm of Object.keys(tot))tot[tm]+=tt[tm]||0;
  const o=zoneOwnerOf(z);if(o)held[o.team]++;}
 return{tot,held};}
function renderTeamPodium(el){if(!el)return;const{tot,held}=teamTotalsFromZones();
 const order=Object.keys(tot).sort((a,b)=>tot[b]-tot[a]);
 if(!teamPodiumFromServer){if(el.id==='homeTeamPodium')el.innerHTML=['plomien','fala','blysk'].map(tm=>`<div><b>${tot[tm]?fmtKm(tot[tm]):'0'}</b><span style="color:${TEAM_COLOR[tm]}">${TEAM_LABEL[tm].toUpperCase()}</span></div>`).join('');
  else el.innerHTML=order.map((tm,i)=>`<div style="border-bottom:4px solid ${TEAM_COLOR[tm]}"><span>${i===0?'<i class="crown">♛</i> ':''}${i+1}. ${TEAM_LABEL[tm].toUpperCase()}</span></div>`).join('');}
 /* Karta na Dziś opisuje wlasny region. Przy podgladzie innego miasta
    lastZones naleza do podgladu, wiec nie nadpisujemy jej tekstu. */
 if(explicitPreview&&(normName(viewCity)!==normName(city||me?.city)||normName(viewCountry)!==normName(country||me?.country)))return;
 const total=districtTotal(),mine=Math.min(held[me?.team]||0,total||Infinity);
 const ownCity=city||me.city||viewCity;
 $('homeZonesText').textContent=total?`Drużyna ${TEAM_LABEL[me.team]} trzyma ${mine} z ${total} dzielnic ${DISC_GEN[discipline]} w ${ownCity==='Mielec'?'Mielcu':ownCity==='Kraków'?'Krakowie':(ownCity||'regionie')}.`:'Włącz lokalizację albo wybierz miasto w Strefach, żeby zobaczyć dzielnice i wsie.';}
async function refreshRanking(){if(!me)return;
 try{const q=`scope=${$('rankScope').value}&period=${$('rankPeriod').value}&discipline=${$('rankDisc').value}`;
  const d=await api('/api/rankings?'+q);rankRows=d.rankings||[];renderRanking();
 }catch(e){$('rankings').innerHTML=`<p class="err">${esc(e.message)}</p>`;}}
function renderRanking(){const q=normName($('rankSearch').value);
 const myIdx=rankRows.findIndex(u=>u.id===me?.id);
 $('rankSummary').innerHTML=rankRows.length?(myIdx>=0?`<span class="pos-pill">★ Poz. ${myIdx+1}</span> Jesteś #${myIdx+1} ${$('rankScope').value==='global'?'na świecie':'w okolicy ('+esc(me.city||'region')+')'} · ${fmtKm(rankRows[myIdx].km)} km · ${me.xp||0} XP, poziom ${me.level||1} (${(me.level||1)<=1?'Początkujący':'rozkręcasz się'})`:'Zrób trening z GPS, żeby wejść do rankingu.'):'Brak graczy w rankingu.';
 const allRows=rankRows.map((u,i)=>({...u,_pos:i+1}));const rows=allRows.filter(u=>!q||normName(u.username).includes(q));
 const podium=allRows.slice(0,3);const podiumOrder=podium.length===3?[podium[1],podium[0],podium[2]]:podium;
 $('podium').innerHTML=podium.length?podiumOrder.map(u=>`<div class="card ${u._pos===1?'first':''}"><button class="avatar-btn" data-profile="${u.id}" data-username="${esc(u.username)}">${avatarHtml(u)}</button><div class="big">${u._pos}</div><b>${esc(u.username)}</b><br>${emblemHtml(u.team,true)}${esc(u.teamLabel||TEAM_LABEL[u.team])}<br>${fmtKm(u.km)} km<br><span class="muted">Poziom ${u.level}</span>${trazekHtml(u.character,u.skin,{tiny:true})}</div>`).join(''):'<p class="muted">Brak graczy pasujących do filtrów.</p>';
 $('rankings').innerHTML=rows.length?rows.map(u=>`<button class="rank-row" data-profile="${u.id}" data-username="${esc(u.username)}"><span class="pos">${u._pos}</span>${avatarHtml(u)}<span class="grow"><b>${esc(u.username)}</b><br><span class="muted">${emblemHtml(u.team,true)}${esc(u.teamLabel||TEAM_LABEL[u.team])} · poziom ${u.level}${u.city?' · '+esc(u.city):''}</span></span><span class="km">${fmtKm(u.km)} km</span></button>`).join(''):'<p class="muted">Nikogo nie znalazłem.</p>';
 bindProfileButtons($('tab-home'));}
['rankScope','rankPeriod','rankDisc'].forEach(id=>$(id).onchange=refreshRanking);
$('rankSearch').addEventListener('input',renderRanking);
function bindProfileButtons(root){(root||document).querySelectorAll('[data-profile]').forEach(b=>b.onclick=e=>{e.stopPropagation();openUserProfile(b.dataset.profile,b.dataset.username);});}
async function openUserProfile(userId,username){if(!userId&&!username)return;
 if(me&&userId===me.id){goTab('profile');return;}
 const known=rankRows.find(u=>u.id===userId||u.username===username)||friendCache.find(u=>u.id===userId||u.username===username);
 showModal('<p class="muted">Ładuję profil...</p>');
 try{const uname=username||known?.username||userId;
  const d=await apiFirst(['/api/users/profile?username='+encodeURIComponent(uname),'/api/users/'+encodeURIComponent(uname)]);
  const u=d.user||d.profile||d;renderUserProfileModal({...known,...u,id:known?.id||u.id},d.activities||u.recentActivities||u.activitiesList||[]);
 }catch(e){
  if(known)renderUserProfileModal(known,[],e.status===404?'':e.message);
  else showModal(`<h2>Profil</h2><p class="err">${esc(e.message)}</p>`);}}
let friendCache=[];
function renderUserProfileModal(u,acts,note){const isFriend=friendCache.some(f=>f.id===u.id);
 /* Profil znajomego jako pelny ekran ze strzalka wstecz, jak w Muse,
    a nie dolny modal. */
 showModal(`<button class="iconbtn" id="profileBack" aria-label="Wstecz" style="margin-bottom:14px">‹</button>
  <div class="profile-main" style="align-items:center">
   ${avatarHtml(u,'avatar profile-avatar')}
   <div class="grow"><h2 style="font-size:28px;margin:0">${esc(u.username)}</h2>
   <p class="muted" style="margin:4px 0">${u.rankPos?`<span class="pos-pill">★ Poz. ${u.rankPos}</span> `:''}${emblemHtml(u.team,true)} Drużyna ${esc(u.teamLabel||TEAM_LABEL[u.team]||'')}${u.country?' · '+esc(u.country):''}</p>
   ${u.moderator?'<span class="pill" style="background:var(--yellow);color:#000">MODERATOR</span>':''}
   ${u.premium?'<span class="pill" style="background:var(--gold);color:#000">PREMIUM</span>':''}</div>
   <div class="profile-trazek">${trazekHtml(u.character,u.skin,{small:true,live:true})}</div></div>
  <div class="disc-xp" style="grid-template-columns:repeat(4,1fr)">
   <div><b>${fmtShort(u.totalKm??u.km??0)}</b><span>KM</span></div>
   <div><b>${u.activities||0}</b><span>AKTYWNOŚCI</span></div>
   <div><b>${fmtTime(u.totalSec||0)}</b><span>CZAS</span></div>
   <div><b>${u.zonesHeld??u.zones??0}</b><span>STREF</span></div></div>
  ${me?.moderator&&u.playerId?`<p class="id-full">ID: ${esc(u.playerId)} (tylko admin) ⧉</p>`:''}
  <div style="text-align:center;margin:12px 0">${isFriend||u.relation==='friends'?'<span class="friend-state">✓ Znajomy</span>':u.relation==='sent'?'<span class="friend-state">Zaproszenie wysłane</span>':u.relation==='received'?'<span class="friend-state">Czeka na Twoją decyzję w Znajomych</span>':`<button class="btn" id="modalAddFriend">Dodaj do znajomych</button>`}</div>
  <button class="btn2" id="modalFollow" style="width:100%;margin-top:8px">${u.isFollowing?'Przestań obserwować':'Obserwuj'}</button>
  ${note?`<p class="muted">${esc(note)}</p>`:''}
  <h4>Ostatnie aktywności</h4>${acts&&acts.length?acts.slice(0,10).map(a=>activityCard(a,false)).join(''):'<p class="muted">Brak aktywności z GPS.</p>'}`, 'profile');
 $('profileBack').onclick=hideModal;
 const add=$('modalAddFriend');if(add)add.onclick=async()=>{try{await api('/api/friends/request',{method:'POST',body:JSON.stringify({userId:u.id})});add.textContent='Zaproszenie wysłane';add.disabled=true;refreshFriends();}catch(e){alert(e.message);}};
 const fol=$('modalFollow');if(fol)fol.onclick=async()=>{try{const d=await api(u.isFollowing?'/api/unfollow':'/api/follow',{method:'POST',body:JSON.stringify({userId:u.id,username:u.username})});
  u.isFollowing=d.following;fol.textContent=u.isFollowing?'Przestań obserwować':'Obserwuj';}catch(e){alert(e.message);}};
 bindActivityButtons($('modalBody'));}
async function refreshCityRanking(){if(!me)return;
 try{const[wk,mo]=await Promise.all([
   api('/api/rankings?scope=local&period=week&discipline=all'),
   api('/api/rankings?scope=local&period=month&discipline=all')]);
  const line=(label,allRows,rewards,tail)=>{const rows=(allRows||[]).filter(u=>(+u.km||0)>0);const idx=rows.findIndex(u=>u.id===me.id);const reward=idx>=0?(rewards[idx]??(tail&&idx<10?tail:0)):0;
   return `<div class="city-rank-row"><span class="pin-green">◎</span><span class="grow"><b>${label}</b> · ${esc(me.city||'Miasto')}<br><span class="muted">${idx>=0?`Jesteś #${idx+1} z ${rows.length} · ${fmtKm(rows[idx].km)} km · ${reward?'na dziś nagroda '+reward+' TRAZKÓW':'poza strefą nagród'}`:'Brak aktywności w tym okresie'}</span></span><span class="rank-reward"><span class="coin-z coin-sm">Z</span> ${reward}</span></div>`;};
  $('cityRanking').innerHTML=line('Ten tydzień',wk.rankings,[20,12,8],0)+line('Ten miesiąc',mo.rankings,[250,150,100],40);
 }catch(e){$('cityRanking').textContent='Nie udało się pobrać rankingu miasta: '+e.message;}}
async function refreshCountryRanking(){if(!me)return;refreshCityRanking();
 try{const d=await api(`/api/rankings?scope=country&period=month&discipline=all&country=${encodeURIComponent(me.country||'Polska')}`);
  const rows=(d.rankings||[]).filter(u=>(+u.km||0)>0&&normName(u.country||'')===normName(me.country||'Polska'));
  const list=rows;
  if(!list.length){$('countryRanking').innerHTML=`<b style="color:#fff">Ten miesiąc · ${esc(me.country||'Polska')}</b><br>Brak graczy w rankingu kraju w tym miesiącu. Zrób pierwszy trening i bądź #1. Top 3 dostaje Premium na 30 dni.`;return;}
  const myIdx=list.findIndex(u=>u.id===me.id);
  $('countryRanking').innerHTML=`<div class="country-rank-box"><span class="trophy-gold">${ICON_TROPHY}</span><div class="grow"><b style="color:#fff">Ten miesiąc · ${esc(me.country||'Polska')}</b><br>`+
   (myIdx>=0?`Jesteś #${myIdx+1} z ${list.length} · ${fmtKm(list[myIdx].km)} km. `:'')+
   (myIdx>=0&&myIdx<3?'Na dziś jesteś w top 3, trzymaj miejsce do końca miesiąca, a Premium na 30 dni będzie Twoje.':'Top 3 dostaje Premium na 30 dni za darmo.')+
   `</div><span class="pill" style="background:var(--yellow);color:#000;font-weight:900;flex:0 0 auto">♛ 30 dni</span></div>`;
 }catch(e){$('countryRanking').innerHTML='Nie udało się pobrać rankingu kraju: '+esc(e.message)+' <button class="linkbtn" id="countryRankRetry">Spróbuj ponownie</button>';
  const rb=$('countryRankRetry');if(rb)rb.onclick=refreshCountryRanking;}}

/* ===== mapa, GPS, strefy ===== */
function setDiscipline(d){if(training&&d!==discipline){$('trainMsg').textContent='Dyscypliny nie zmienisz w trakcie treningu. Zakończ go i zacznij nowy.';return;}discipline=d;
 document.querySelectorAll('.disc').forEach(x=>x.classList.toggle('on',x.dataset.d===d));
 document.querySelectorAll('[data-zdisc]').forEach(x=>x.classList.toggle('on',x.dataset.zdisc===d));
 $('zonesDiscLabel').textContent=DISC_LABEL[d];$('zonesRunBtn').textContent=d==='marsz'?'▶ Idź po dzielnice':d==='rower'?'▶ Jedź po dzielnice':'▶ Biegnij po dzielnice';$('mapRankDiscLabel').textContent=DISC_LABEL[d];
 if(me){refreshZones();refreshMapRanking();refreshTeamPodium();}}
document.querySelectorAll('.disc').forEach(b=>b.onclick=()=>setDiscipline(b.dataset.d));
document.querySelectorAll('[data-zdisc]').forEach(b=>b.onclick=()=>setDiscipline(b.dataset.zdisc));
function updateMapVisibility(){const visible=sharing||(training&&sharing)||(explicitPreview&&mapMode==='zones');
 $('mapHidden').classList.toggle('hidden',visible);$('mapWrap').classList.toggle('consent-hidden',!visible);
 /* Mapa odzwierciedla pore dnia jak w Muse: nocą przyciemniona,
    bez rysowanych chmur, slonca i ksiezyca. */
 const hour=new Date().getHours();$('mapWrap').classList.toggle('night',hour>=19||hour<6);
 $('gpsReady').textContent=sharing?'● GPS aktywny':'● GPS nieaktywny';
 $('trainStats').classList.toggle('hidden',!training);
 $('trainGpsBtn').classList.toggle('hidden',sharing);
 $('liveOverlay').textContent=me?.settings?.location?'Gracze na żywo: włączone':'Gracze na żywo: wyłączone';
 if(map&&visible)setTimeout(()=>map.invalidateSize(),60);}
function regionLabel(){const name=viewCity||city||me?.city||'';
 $('regionName').textContent=name?`${name}${viewCenter&&viewCity&&viewCity!==city?' (podgląd)':' (Twoja okolica)'}`:'Wykryj okolicę albo wybierz miasto';
 $('regionSub').textContent=sharing?`Wykryto Twoją okolicę: ${city||name}. Twój region: ${city||name} i wsie w promieniu 25 km.`
  :explicitPreview&&viewCity?`Podgląd regionu: ${viewCity}${viewCountry?', '+viewCountry:''} i wsie w promieniu 25 km. Gracze na żywo i strefy odświeżają się co 5 sekund.`
  :name?`Ostatni wykryty region: ${name}. Włącz lokalizację, żeby zobaczyć mapę.`
  :'Włącz lokalizację, żeby wykryć Twoją okolicę i zobaczyć mapę.';}
async function geocodeCity(qCity,qCountry){
 const key='trazen_geo_'+normName(qCity)+'|'+normName(qCountry);
 try{const hit=JSON.parse(localStorage.getItem(key)||'null');if(hit&&hit.lat)return hit;}catch{}
 const cc=COUNTRY_CC[normName(qCountry)];
 const params=new URLSearchParams({format:'jsonv2',limit:'5',addressdetails:'1','accept-language':'pl,en',q:[qCity,qCountry].filter(Boolean).join(', ')});
 if(cc)params.set('countrycodes',cc);
 const r=await fetch('https://nominatim.openstreetmap.org/search?'+params);
 if(!r.ok)throw new Error('Geokodowanie niedostępne ('+r.status+').');
 const list=await r.json();
 if(!list.length)throw new Error('Nie znalazłem takiego miasta. Sprawdź pisownię, np. Kraków, Polska.');
 const wanted=normName(qCity);
 const pick=list.find(x=>{const a=x.address||{};return [a.city,a.town,a.village,a.municipality,a.county].some(v=>normName(v)===wanted);})
  ||list.find(x=>x.class==='place'||x.class==='boundary')||list[0];
 const out={lat:+pick.lat,lng:+pick.lon,displayName:pick.display_name,
  city:(pick.address&&(pick.address.city||pick.address.town||pick.address.village||pick.address.municipality))||qCity,
  country:(pick.address&&pick.address.country)||qCountry};
 if(!isFinite(out.lat)||!isFinite(out.lng))throw new Error('Geokodowanie zwróciło złe współrzędne.');
 localStorage.setItem(key,JSON.stringify(out));return out;}
/* Srodek granic: jawny podglad innego miasta wygrywa takze z GPS, inaczej
   podglad Krakowa przy GPS w Mielcu rysowal granice i etykiety Mielca
   na mapie Krakowa. Bez podgladu trening idzie za graczem. */
function boundaryCenter(){if(mapMode==='train')return pos||null;
 if(explicitPreview&&viewCenter)return viewCenter;
 return viewCenter||pos||(desiredView?{lat:desiredView.lat,lng:desiredView.lng}:null);}
/* Zmiana miasta: stara warstwa, etykiety, lista, historia i plakietka
   znikaja od razu. Wczesniej zostawaly z poprzedniego miasta przez caly
   czas pobierania granic nowego (nawet kilkadziesiat sekund). */
function clearStaleBoundaries(cityName){if(map&&zoneLayer)map.removeLayer(zoneLayer);
 zoneLayer=null;drawnBoundarySig='';drawnBoundaryCenter=null;lastZoneFeatures=[];
 boundaryPick={features:[],owners:{},city:cityName||'',country:viewCountry||''};
 selectedZone=null;$('zonePlaque').classList.add('hidden');
 const zpz=$('zonePlaqueZones');if(zpz)zpz.classList.add('hidden');
 $('zoneOverlay').textContent='Strefa: ładuję...';
 $('zones').textContent=`Ładuję strefy regionu${cityName?': '+cityName:''}...`;
 $('zonesNote').textContent=`Ładuję granice dzielnic i wsi${cityName?' ('+cityName+')':''}...`;
 $('zoneHistory').textContent='Ładuję historię przejęć...';}
async function previewCity(qCity,qCountry,opts={}){
 try{const g=await geocodeCity(qCity,qCountry);
  const newCity=g.city||qCity;
  if(normName(newCity)!==normName(viewCity||city||me?.city||''))clearStaleBoundaries(newCity);
  viewCenter={lat:g.lat,lng:g.lng};viewCity=newCity;viewCountry=g.country||qCountry||'';
  explicitPreview=!opts.silent&&(sharing||normName(newCity)!==normName(me?.city||'')||normName(viewCountry||g.country||qCountry||'')!==normName(me?.country||'Polska'));desiredViews.zones={lat:g.lat,lng:g.lng,zoom:qCity?11:6};desiredViews.train={lat:g.lat,lng:g.lng,zoom:qCity?15:6};desiredView=desiredViews[mapMode]||desiredViews.zones;
  $('citySearch').value=viewCity;$('countrySearch').value=viewCountry;
  $('zoneCitySearch').value=viewCity;const zc=$('zoneCountrySearch');zc.value=viewCountry||'';
  ensureMap();
  /* Najpierw odslon mape, potem ustaw widok. SetView na ukrytej mapie
     zostawial pusty podglad bez kafli, granic i etykiet. */
  updateMapVisibility();
  if(map){map.invalidateSize();map.setView([g.lat,g.lng],desiredView.zoom);
   requestAnimationFrame(()=>{if(map){map.invalidateSize();map.setView([g.lat,g.lng],desiredView.zoom);}});}
  $('gpsState').textContent=opts.ownRegion&&!sharing?`Podgląd Twojego regionu: ${viewCity}${viewCountry?', '+viewCountry:''} i 25 km dookoła. Włącz lokalizację, żeby widzieć siebie i graczy na żywo.`
   :`Podgląd: ${viewCity}${viewCountry?', '+viewCountry:''} i 25 km dookoła. Odświeżanie co 5 sekund.`;
  regionLabel();refreshLive();refreshZones();refreshMapRanking();refreshTeamPodium();
  return g;
 }catch(e){if(!opts.silent){$('gpsState').textContent=e.message;showMapToast(e.message);}regionLabel();return null;}}
$('cityBtn').onclick=()=>previewCity($('citySearch').value.trim(),$('countrySearch').value.trim());
const zoneSearch=()=>{const q=$('zoneCitySearch').value.trim();
 if(!q){$('zoneCitySearch').focus();return;}
 previewCity(q,$('zoneCountrySearch').value.trim());};
$('zoneCityBtn').onclick=zoneSearch;
$('zoneCitySearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();zoneSearch();}});
$('regionBar').onclick=()=>{$('zoneCitySearch').focus();$('zoneCitySearch').select();};
$('zoneCountrySearch').onchange=()=>{const ctry=$('zoneCountrySearch').value.trim();if(ctry){const q=$('zoneCitySearch').value.trim();previewCity(q,ctry);return;}
 clearStaleBoundaries('');viewCenter={lat:52.1,lng:19.4};viewCity='';viewCountry='';explicitPreview=true;desiredViews.zones={lat:52.1,lng:19.4,zoom:6};desiredViews.train={lat:52.1,lng:19.4,zoom:6};desiredView=desiredViews[mapMode];
 if(map)map.setView([52.1,19.4],6);
 updateMapVisibility();regionLabel();refreshLive();refreshZones();refreshMapRanking();refreshTeamPodium();};
$('myCityBtn').onclick=()=>{if(pos&&sharing){if(explicitPreview)clearStaleBoundaries(city||me?.city||'');explicitPreview=false;viewCenter=null;viewCity='';viewCountry='';followMap=true;desiredViews.train={lat:pos.lat,lng:pos.lng,zoom:16};desiredViews.zones={lat:pos.lat,lng:pos.lng,zoom:11};desiredView=desiredViews[mapMode];
   if(map)map.setView([pos.lat,pos.lng],desiredView.zoom);updateMapVisibility();regionLabel();refreshLive();refreshZones();refreshMapRanking();refreshTeamPodium();showMapToast('Twój region: '+(city||me?.city||'okolica GPS')+'.');return;}
  showMapToast('Mapa ukryta bez zgody na lokalizację. Włącz lokalizację albo wybierz inne miasto do podglądu.');};
$('detectRegionBtn').onclick=()=>{if(sharing)$('myCityBtn').click();else $('gpsBtn').click();};
$('mapHiddenGps').onclick=()=>$('gpsBtn').click();
let mapToastTimer=null;
function showMapToast(msg){const el=$('mapToast');if(!el)return;el.textContent=msg;el.classList.remove('hidden');
 clearTimeout(mapToastTimer);mapToastTimer=setTimeout(()=>el.classList.add('hidden'),3400);}
const mapIsHidden=()=>$('mapWrap').classList.contains('consent-hidden');
$('zoomIn').onclick=()=>{if(mapIsHidden()){showMapToast('Mapa ukryta bez zgody na lokalizację. Włącz lokalizację albo wybierz miasto do podglądu.');return;}if(map)map.zoomIn();};
$('zoomOut').onclick=()=>{if(mapIsHidden()){showMapToast('Mapa ukryta bez zgody na lokalizację. Włącz lokalizację albo wybierz miasto do podglądu.');return;}if(map)map.zoomOut();};
$('defaultViewBtn').onclick=()=>{if(!map)return;
 if(mapIsHidden()){showMapToast('Mapa ukryta bez zgody na lokalizację. Włącz lokalizację albo wybierz miasto do podglądu.');return;}
 const c=explicitPreview?viewCenter:(pos||viewCenter);
 if(c){followMap=!!pos&&!explicitPreview;desiredViews[mapMode]={lat:c.lat,lng:c.lng,zoom:mapMode==='train'?(explicitPreview?15:16):11};desiredView=desiredViews[mapMode];
  map.setView([c.lat,c.lng],desiredView.zoom);showMapToast(explicitPreview?('Widok domyślny: '+(viewCity||viewCountry||'podgląd')+'.'):'Widok domyślny regionu.');}};
$('centerBtn').onclick=()=>{if(pos&&map&&(sharing||training)){followMap=true;desiredViews[mapMode]={lat:pos.lat,lng:pos.lng,zoom:mapMode==='train'?16:12};desiredView=desiredViews[mapMode];map.setView([pos.lat,pos.lng],desiredView.zoom);showMapToast('Mapa wyśrodkowana na Tobie.');}
 else if(sharing)showMapToast('Czekam na sygnał GPS...');
 else{showMapToast('Włączam lokalizację, żeby wyśrodkować mapę na Tobie...');$('gpsBtn').click();}};
let heading=null,compassOn=false;
$('compassBtn').onclick=async()=>{if(compassOn){compassOn=false;window.removeEventListener('deviceorientationabsolute',onHeading,true);window.removeEventListener('deviceorientation',onHeading,true);$('compassBtn').style.transform='';showMapToast('Strzałka kierunku wyłączona.');return;}
 const start=()=>{compassOn=true;window.addEventListener('deviceorientationabsolute',onHeading,true);window.addEventListener('deviceorientation',onHeading,true);
  $('gpsState').textContent='Strzałka kierunku włączona. Obróć telefon, strzałka pokaże kierunek.';showMapToast('Strzałka kierunku włączona. Obróć telefon.');};
 if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'){
  try{const res=await DeviceOrientationEvent.requestPermission();if(res==='granted')start();else{$('gpsState').textContent='Telefon odmówił dostępu do kompasu.';showMapToast('Telefon odmówił dostępu do kompasu.');}}
  catch{$('gpsState').textContent='Kompas niedostępny w tej przeglądarce.';showMapToast('Kompas niedostępny w tej przeglądarce.');}
 }else start();};
function onHeading(e){const h=e.webkitCompassHeading??(e.alpha!=null?360-e.alpha:null);if(h==null)return;heading=h;
 $('compassBtn').style.transform=`rotate(${Math.round(h-90)}deg)`;}
async function reverseGeocode(lat,lng){try{
 const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1&accept-language=pl,en`);
 const d=await r.json();const a=d.address||{};
 city=a.city||a.town||a.village||a.municipality||city;country=a.country||country;
 const district=a.suburb||a.neighbourhood||a.city_district||a.borough||a.village||city;
 if(city&&district)zone={zoneKey:`${country}|${city}|${district}`.toLowerCase(),zoneName:district,city,country};
 $('zoneNow').textContent=zone?`Strefa: ${district}, ${city}, ${country}`:'';
 const known=mergeZoneList(lastZones).find(z=>normName(z.name)===normName(district));const owner=known?zoneOwnerOf(known):null;
 $('zoneOverlay').textContent=zone?`${district} · ${owner?'trzyma '+TEAM_LABEL[owner.team]:'wolna strefa'}`:'Strefa: nieznana';
 regionLabel();
}catch{}}
async function fetchWeather(){if(!pos)return;
 try{const d=await api(`/api/weather?lat=${pos.lat}&lng=${pos.lng}`);const c=d.weather?.current||{};
  if(c.tempC==null)throw new Error('brak danych');
  $('weatherOverlay').textContent=`${Math.round(c.tempC)}°C · wiatr ${Math.round(c.windKmh||0)} km/h`;
 }catch{try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos.lat}&longitude=${pos.lng}&current=temperature_2m,wind_speed_10m`);
   const d=await r.json();const c=d.current||{};
   $('weatherOverlay').textContent=c.temperature_2m==null?'Brak danych o pogodzie':`${Math.round(c.temperature_2m)}°C · wiatr ${Math.round(c.wind_speed_10m||0)} km/h`;
  }catch{$('weatherOverlay').textContent='Brak danych o pogodzie';}}}
async function publishPresence(){if(!sharing||!pos||me?.settings?.location!==true)return;
 await api('/api/presence',{method:'POST',body:JSON.stringify({share:true,lat:pos.lat,lng:pos.lng,city,country,training:training&&!paused,discipline})}).catch(()=>{});}
function stopGps(msg){sharing=false;if(!training){pos=null;if(map&&ownMarker){map.removeLayer(ownMarker);ownMarker=null;}}if(watchId!==null)navigator.geolocation.clearWatch(watchId);watchId=null;
 api('/api/presence',{method:'POST',body:JSON.stringify({share:false})}).catch(()=>{});
 $('gpsState').textContent=msg||'Lokalizacja wyłączona. Nikt Cię nie widzi na żywo.';
 $('gpsBtn').textContent=t('enableLocation');$('gpsAccuracy').textContent='GPS: brak sygnału';$('gpsAccuracy').classList.remove('gps-ok');
 updateMapVisibility();regionLabel();refreshLive();}
$('gpsBtn').onclick=()=>{
 if(sharing){stopGps();return;}
 if(!navigator.geolocation){$('gpsState').textContent='Ta przeglądarka nie ma GPS.';showMapToast('Ta przeglądarka nie ma GPS.');return;}
 $('gpsState').textContent='Pytam telefon o lokalizację...';
 navigator.geolocation.getCurrentPosition(async p=>{
  sharing=true;pos={lat:p.coords.latitude,lng:p.coords.longitude,accuracy:p.coords.accuracy,heading:p.coords.heading,ts:p.timestamp||Date.now()};
  $('gpsState').textContent=me?.settings?.location?'Lokalizacja włączona. Gracze z Twojego miasta i 25 km widzą Cię na żywo.':'Lokalizacja włączona do treningu. Gracze na żywo: wyłączone, włączysz w Ustawieniach.';
  $('gpsBtn').textContent='Wyłącz lokalizację';
  $('gpsAccuracy').classList.toggle('gps-ok',!p.coords.accuracy||p.coords.accuracy<=60);$('gpsAccuracy').textContent=p.coords.accuracy?`${p.coords.accuracy<=25?'GPS precyzyjny':p.coords.accuracy<=60?'GPS dobry':'GPS słaby'} · ±${Math.round(p.coords.accuracy)} m`:'GPS aktywny';
  if(explicitPreview)clearStaleBoundaries(me?.city||'');viewCenter=null;viewCity='';viewCountry='';explicitPreview=false;followMap=true;desiredViews.train={lat:pos.lat,lng:pos.lng,zoom:16};desiredViews.zones={lat:pos.lat,lng:pos.lng,zoom:11};desiredView=desiredViews[mapMode];
  updateMapVisibility();if(map){map.invalidateSize();map.setView([pos.lat,pos.lng],mapMode==='train'?16:11);}
  updateOwnMarker();await reverseGeocode(pos.lat,pos.lng);await publishPresence();fetchWeather();refreshLive();refreshZones();refreshMapRanking();refreshTeamPodium();
  if(watchId===null)watchId=navigator.geolocation.watchPosition(onPosition,err=>{const m=err.code===1?'Telefon odmówił lokalizacji. Mapa zostaje ukryta, możesz podejrzeć inne miasto.':'GPS zgubił sygnał. Wyjdź na zewnątrz, trening nie dolicza metrów bez pozycji.';$('gpsState').textContent=m;$('trainMsg').textContent=m;showMapToast(m);$('gpsAccuracy').textContent='GPS: brak sygnału';$('gpsAccuracy').classList.remove('gps-ok');},{enableHighAccuracy:true,maximumAge:2000});
 },err=>{$('gpsState').textContent=err.code===1?'Telefon odmówił lokalizacji. W Safari: Ustawienia > Prywatność i ochrona > Usługi lokalizacji > Witryny Safari > Podczas używania. Mapa zostaje ukryta, możesz podejrzeć inne miasto.':'Nie udało się wykryć lokalizacji. Wyjdź na zewnątrz i spróbuj ponownie.';
  updateMapVisibility();},{enableHighAccuracy:true,timeout:15000});};
function onPosition(p){const np={lat:p.coords.latitude,lng:p.coords.longitude,accuracy:p.coords.accuracy,heading:p.coords.heading,alt:p.coords.altitude,ts:p.timestamp||Date.now()};
 if(p.coords.accuracy){$('gpsAccuracy').classList.toggle('gps-ok',p.coords.accuracy<=60);$('gpsAccuracy').textContent=`${p.coords.accuracy<=25?'GPS precyzyjny':p.coords.accuracy<=60?'GPS dobry':'GPS słaby'} · ±${Math.round(p.coords.accuracy)} m`;}
 if(p.coords.heading!=null&&!isNaN(p.coords.heading))$('compassBtn').style.transform=`rotate(${Math.round(p.coords.heading-90)}deg)`;
 if(training&&!paused&&points.length){const last=points[points.length-1],d=haversineKm(last,np),
   dtH=Math.max((Date.now()-last.t)/3600e3,0.0001),speed=d/dtH;
  if(d>=0.5){/* Skok GPS/tunel: nowy segment bez kilometrow, trening nie zamiera. */
   points.push({...np,t:Date.now(),break:true});drawRoute();saveTraining();}
  else if(d>Math.max(0.003,Math.min(0.03,((last.accuracy||0)+(np.accuracy||0))/2000))){
   const weak=(np.accuracy&&np.accuracy>60)||(last.accuracy&&last.accuracy>60),tooFast=speed>SPEED_LIMIT[discipline];
   if(tooFast)$('speedMsg').textContent=`Za szybko dla dyscypliny ${DISC_LABEL[discipline]} (${Math.round(speed)} km/h). Te metry nie liczą się do przejęcia strefy.`;
   else if(weak)$('speedMsg').textContent=`Słaby sygnał GPS (±${Math.round(np.accuracy)} m). Te metry nie liczą się do strefy.`;
   else $('speedMsg').textContent='';
   /* Klient liczy tylko to, co uzna serwer: bez slabych i za szybkich metrow. */
   if(!weak&&!tooFast)distanceKm+=d;
   points.push({...np,t:Date.now()});drawRoute();saveTraining();
   const km=Math.floor(distanceKm);if(km>lastKmSpoken){lastKmSpoken=km;speak(`${km} ${km===1?'kilometr':km<5?'kilometry':'kilometrów'}. Dystans ${fmtKm(distanceKm)} km.`);vibrate([120]);}}}
 pos=np;updateOwnMarker();
 if(Date.now()-lastPresenceAt>5000){lastPresenceAt=Date.now();publishPresence();}
 /* Mapa treningu podaza za graczem jak w Muse, bez przeskakiwania zoomu.
    Reczne przeciagnienie wylacza podazanie, celownik je wlacza. */
 if(map&&mapMode==='train'&&followMap&&(training||sharing)){map.panTo([pos.lat,pos.lng],{animate:true,duration:.6});
  desiredView={lat:pos.lat,lng:pos.lng,zoom:map.getZoom()};desiredViews[mapMode]=desiredView;}
 if(lastBoundaryCenter&&haversineKm(lastBoundaryCenter,pos)>8)refreshZones();}
/* Własny TRAZEK na mapie także bez udostępniania lokalizacji na żywo,
   jak na nagraniu przy „Gracze na żywo: wyłączone”. Marker jest lokalny,
   niczego nie wysyła na serwer. */
function updateOwnMarker(){if(!map||!pos||!me)return;
 const sig=`${me.character}|${me.skin}|${training&&!paused?discipline:'idle'}|${me.team}`;
 if(ownMarker&&ownMarker._sig===sig){ownMarker.setLatLng([pos.lat,pos.lng]);return;}
 const icon=L.divIcon({className:'',html:`<div style="text-align:center"><canvas class="trazek3d map-pin" data-character="${me.character||'chlopak'}" data-skin="${me.skin||'podstawowy'}" data-anim="${training&&!paused?discipline:'idle'}" data-live="1" style="filter:drop-shadow(0 8px 7px ${TEAM_COLOR[me.team]})"></canvas></div>`,iconSize:[56,70],iconAnchor:[28,66]});
 if(ownMarker)ownMarker.setLatLng([pos.lat,pos.lng]).setIcon(icon);
 else ownMarker=L.marker([pos.lat,pos.lng],{icon,zIndexOffset:1000}).addTo(map);
 ownMarker._sig=sig;}
async function refreshLive(){if(!me||!map)return;const center=viewCenter||pos;
 const q=center?`?lat=${center.lat}&lng=${center.lng}`:'';
 try{const data=await api('/api/presence'+q);
  $('liveTotal').textContent=data.totalLive;$('liveHere').textContent=data.players.length;
  if($('zonesLiveTotal')){$('zonesLiveTotal').textContent=data.totalLive;$('zonesLiveHere').textContent=data.players.length;}
  $('liveOverlay').textContent=me?.settings?.location?`Gracze na żywo: ${data.players.length}`:'Gracze na żywo: wyłączone';
  const seen=new Set();
  for(const p of data.players){if(p.self||p.userId===me.id)continue;seen.add(p.userId);
   const sig=`${p.character}|${p.skin}|${p.training?p.discipline:'idle'}|${p.team}`;
   if(markers[p.userId]&&markers[p.userId]._sig===sig)markers[p.userId].setLatLng([p.lat,p.lng]);
   else{const icon=L.divIcon({className:'',html:`<div style="text-align:center"><canvas class="trazek3d map-pin" data-character="${p.character||'chlopak'}" data-skin="${p.skin||'podstawowy'}" data-anim="${p.training?(p.discipline||'bieg'):'idle'}" data-live="1" style="filter:drop-shadow(0 8px 7px ${TEAM_COLOR[p.team]})"></canvas></div>`,iconSize:[56,70],iconAnchor:[28,66]});
    if(markers[p.userId])markers[p.userId].setLatLng([p.lat,p.lng]).setIcon(icon);
    else markers[p.userId]=L.marker([p.lat,p.lng],{icon}).addTo(map);
    markers[p.userId]._sig=sig;}
   markers[p.userId].bindPopup(`<b>${esc(p.username)}</b>${p.self?' (Ty)':''}<br>${p.training?'Trenuje: '+esc(DISC_LABEL[p.discipline]||p.discipline||''):'Na żywo'}${p.city?'<br>'+esc(p.city):''}`);}
  for(const id of Object.keys(markers))if(!seen.has(id)){map.removeLayer(markers[id]);delete markers[id];}
 }catch{}}
function zoneTotals(z){const by=z.totalsByDiscipline||z.disciplineTotals||z.byDiscipline;
 if(by&&by[discipline])return{plomien:+by[discipline].plomien||0,fala:+by[discipline].fala||0,blysk:+by[discipline].blysk||0,split:true};
 const tt=z.totals||{};return{plomien:+tt.plomien||0,fala:+tt.fala||0,blysk:+tt.blysk||0,split:false};}
function zoneOwnerOf(z){const tt=zoneTotals(z);let best=null;
 for(const tm of Object.keys(TEAM_COLOR))if(tt[tm]>0&&(!best||tt[tm]>best.km))best={team:tm,km:tt[tm]};
 return best;}
function showZonePlaque(z){selectedZone=z;const tt=zoneTotals(z),owner=zoneOwnerOf(z);
 const sorted=Object.keys(TEAM_COLOR).map(tm=>({tm,km:tt[tm]})).sort((a,b)=>b.km-a.km);
 const myKm=tt[me.team]||0;
 let verdict;
 if(!owner)verdict=`Wolna strefa (${DISC_LABEL[discipline]}). Pierwsze zaliczone metry drużyny przejmują ją.`;
 else if(owner.team===me.team){const margin=owner.km-(sorted[1]?.km||0);
  verdict=`Twoja drużyna ${TEAM_LABEL[me.team]} trzyma strefę. Przewaga: ${Math.round(margin*1000)} m nad ${TEAM_LABEL[sorted[1].tm]}.`;}
 else{const missing=Math.max(1,Math.round((owner.km-myKm)*1000)+1);
  verdict=`Trzyma ${TEAM_LABEL[owner.team]}. Twojej drużynie ${TEAM_LABEL[me.team]} brakuje ${missing} m do przejęcia.`;}
 $('zonePlaque').innerHTML=`<b style="font-size:18px">${esc(z.name)}</b>${z.city?` <span class="muted">${esc(z.city)}${z.country?', '+esc(z.country):''}</span>`:''}
  <div class="muted" style="margin-top:4px">${esc(verdict)}</div>
  <div class="totals">${sorted.map(x=>`<div style="border-top:3px solid ${TEAM_COLOR[x.tm]}">${emblemHtml(x.tm,true)}${TEAM_LABEL[x.tm]}<b>${fmtKm(x.km)} km</b></div>`).join('')}</div>`;
 $('zonePlaque').classList.remove('hidden');
 const zpz=$('zonePlaqueZones');if(zpz){zpz.innerHTML=$('zonePlaque').innerHTML;zpz.classList.remove('hidden');}
 $('zoneOverlay').textContent=`${z.name} · ${owner?'trzyma '+TEAM_LABEL[owner.team]:'wolna strefa'}`;}
async function refreshZones(){if(!me)return;const seq=++zonesSeq;
 const region=viewedRegion(),c=region.city,co=region.country;
 const regionKey=normName(c)+'|'+normName(co);
 if(regionKey!==lastZonesRegionKey){lastZonesRegionKey=regionKey;clearStaleBoundaries(c);}
 try{const data=await api(`/api/zones?discipline=${discipline}&${regionQuery(region)}`);
  if(seq!==zonesSeq)return;
  /* Stare duplikaty z bazy ("Złotniki 2") scal od razu po pobraniu, zeby
     lista, mapa, podium i licznik dzielnic widzialy jedna strefe raz.
     Wczesniej petla ponizej doliczala totals drugi raz do wpisu z granic. */
  lastZones=mergeZoneList(data.zones||[]);
  const bound=await drawBoundaries(lastZones);
  if(seq!==zonesSeq)return;
  lastZoneFeatures=bound.features||[];
  const taken={};for(const z of lastZones)taken[zoneBaseKey(z.name)]=z;
  const byLevel=l=>lastZoneFeatures.filter(f=>String(f.properties.adminLevel)===String(l));
  const chosen=[...byLevel(9),...byLevel(8)].length?[...byLevel(9),...byLevel(8)]:byLevel(10);
  const seen=new Set(),listed=[];
  for(const f of chosen){const n=zoneBaseKey(f.properties.name);if(seen.has(n))continue;seen.add(n);
   listed.push(taken[n]||{name:zoneDisplayName(f.properties.name),city:c,country:co,totals:{plomien:0,fala:0,blysk:0},owner:null});}
  for(const z of lastZones){const n=zoneBaseKey(z.name);
   if(!seen.has(n)){seen.add(n);listed.push(z);}}
  listed.sort((a,b)=>a.name.localeCompare(b.name,'pl'));
  const split=listed.some(z=>zoneTotals(z).split);
  $('mapBottomNote').textContent=`Szare strefy czekają na pierwszą aktywność GPS: ${DISC_LABEL[discipline].toLowerCase()}.`;
  $('zonesNote').textContent=bound.error?bound.error
   :listed.length?`${listed.length} stref w regionie ${c||co} · kategoria ${DISC_LABEL[discipline]}. Szare strefy czekają na pierwszą aktywność GPS: ${DISC_LABEL[discipline].toLowerCase()}.`
   :'';
  $('zonesRetry').classList.toggle('hidden',!bound.error);
  $('zones').innerHTML=listed.length?listed.map((z,i)=>{const o=zoneOwnerOf(z),tt=zoneTotals(z);
    return `<button class="zone-row" data-zone-idx="${i}"><span class="dot ${o?o.team:''}" style="${o?'':'background:#555'}"></span><b>${esc(z.name)}</b>${z.city?` <span class="muted">(${esc(z.city)})</span>`:''}<br><span class="muted">Płomień ${fmtKm(tt.plomien)} km · Fala ${fmtKm(tt.fala)} km · Błysk ${fmtKm(tt.blysk)} km · ${o?'trzyma: '+TEAM_LABEL[o.team]:'wolna strefa'}</span></button>`;}).join('')
   :bound.error?'<span class="err">Nie udało się pobrać granic dzielnic. To nie znaczy, że stref nie ma.</span>'
   :(viewCenter||pos)?'Brak granic administracyjnych dla tego regionu w OpenStreetMap. Wybierz inne miasto.'
   :'Włącz lokalizację albo wybierz miasto, żeby zobaczyć dzielnice i wsie.';
  /* Wybor strefy z listy/podgladu pokazuje tylko plakietke. Nie zmienia
     strefy z GPS, wiec finisz treningu nigdy nie doliczy km do strefy
     ogladanej w innym miescie. */
  document.querySelectorAll('[data-zone-idx]').forEach(b=>b.onclick=()=>showZonePlaque(listed[+b.dataset.zoneIdx]));
  $('zoneHistory').innerHTML=data.history?.length?data.history.map(h=>`<div class="zone-row"><span class="dot ${h.team}"></span><b>${esc(zoneDisplayName(h.zoneName))}</b> · ${esc(h.city)} · ${esc(h.username)}<br><span class="muted">${new Date(h.createdAt).toLocaleString('pl-PL')}</span></div>`).join(''):'Brak historii.';
  renderTeamPodium($('zoneTeamPodium'));renderTeamPodium($('homeTeamPodium'));regionLabel();
  const cur=selectedZone&&listed.find(z=>zoneBaseKey(z.name)===zoneBaseKey(selectedZone.name)
   &&normName(z.city||c)===normName(selectedZone.city||c));
  if(cur)showZonePlaque(cur);
  else if(explicitPreview)$('zoneOverlay').textContent=`Podgląd: ${c||co||'cały świat'}`;
  else if(!zone)$('zoneOverlay').textContent='Strefa: nieznana';
 }catch(e){if(seq!==zonesSeq)return;
  $('zones').innerHTML=`<span class="err">Nie udało się pobrać stref: ${esc(e.message)}</span>`;
  $('zonesRetry').classList.remove('hidden');}}
$('zonesRetry').onclick=()=>{boundaryCache={};drawnBoundarySig='';try{for(const k of Object.keys(localStorage))if(k.startsWith('trazen_bound_'))localStorage.removeItem(k);}catch{}refreshZones();};

/* Gdy serwer (Render) nie moze pobrac granic z Overpass, przegladarka
   pobiera je bezposrednio z OpenStreetMap i parsuje tak samo jak serwer. */
function closePtC(a,b){return Math.abs(a[0]-b[0])<2e-6&&Math.abs(a[1]-b[1])<2e-6;}
function stitchRingsC(ways){const segs=ways.filter(w=>w.length>1).map(w=>w.slice()),rings=[];
 while(segs.length){let ring=segs.shift(),guard=0;
  while(guard++<1000){const a=ring[0],b=ring[ring.length-1];
   if(ring.length>3&&closePtC(a,b))break;
   let idx=-1,rev=false,prepend=false;
   for(let i=0;i<segs.length;i++){const w=segs[i],f=w[0],l=w[w.length-1];
    if(closePtC(f,b)){idx=i;break;} if(closePtC(l,b)){idx=i;rev=true;break;}
    if(closePtC(l,a)){idx=i;prepend=true;break;} if(closePtC(f,a)){idx=i;rev=true;prepend=true;break;}}
   if(idx<0)break;const w0=segs.splice(idx,1)[0],w=rev?w0.slice().reverse():w0;
   ring=prepend?w.slice(0,-1).concat(ring):ring.concat(w.slice(1));}
  if(ring.length>3){if(!closePtC(ring[0],ring[ring.length-1]))ring.push(ring[0]);rings.push(ring);}}
 return rings;}
function simplifyRingC(ring,max=400){if(ring.length<=max)return ring;
 const step=Math.ceil(ring.length/max),out=ring.filter((_,i)=>i%step===0);
 if(out[out.length-1]!==ring[ring.length-1])out.push(ring[ring.length-1]);return out;}
async function fetchBoundariesFromBrowser(center){
 const q=`[out:json][timeout:25];(relation["boundary"="administrative"]["admin_level"~"^(8|9|10)$"](around:25000,${center.lat},${center.lng}););out geom;`;
 const endpoints=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];
 let data=null,lastErr=null;
 for(const ep of endpoints){try{
   const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),30000);
   const r=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q),signal:ctrl.signal});
   clearTimeout(t);if(!r.ok)throw new Error('Overpass '+r.status);
   data=await r.json();if(data&&Array.isArray(data.elements))break;throw new Error('Overpass bez danych');
  }catch(e){lastErr=e;data=null;}}
 if(!data)throw lastErr||new Error('Overpass niedostępny z przeglądarki');
 const features=[],seen=new Map();
 const prio={'9':0,'8':1,'10':2};
 const elements=[...(data.elements||[])].sort((a,b)=>(prio[a.tags?.admin_level]??3)-(prio[b.tags?.admin_level]??3));
 for(const el of elements){const name=el.tags?.name,level=String(el.tags?.admin_level||'');
  /* Ta sama nazwa na kilku poziomach (wies + osiedle, dwie gminy) to jedna
     strefa w grze: zostaje jedna, bez duplikatow na liscie i mapie. */
  const dedup=name?zoneBaseKey(name):null;
  if(!name||seen.has(dedup))continue;const outer=[];
  for(const m of el.members||[]){if(m.type!=='way'||!m.geometry||m.role==='inner')continue;
   outer.push(m.geometry.filter(g=>isFinite(+g.lat)&&isFinite(+g.lon)).map(g=>[+(+g.lon).toFixed(6),+(+g.lat).toFixed(6)]));}
  const rings=stitchRingsC(outer).map(r=>simplifyRingC(r));
  if(!rings.length)continue;seen.set(dedup,1);
  features.push({type:'Feature',properties:{name:zoneDisplayName(name),adminLevel:level,osmId:el.id},
   geometry:{type:rings.length>1?'MultiPolygon':'Polygon',coordinates:rings.length>1?rings.map(r=>[r]):rings}});}
 const priority={'9':0,'8':1,'10':2};
 features.sort((a,b)=>((priority[a.properties.adminLevel]??3)-(priority[b.properties.adminLevel]??3))||a.properties.name.localeCompare(b.properties.name,'pl'));
 return{type:'FeatureCollection',features:features.slice(0,250),center,count:Math.min(features.length,250),source:'OpenStreetMap Overpass z przeglądarki'};}
async function drawBoundaries(zones){
 /* Na treningu granice ida za graczem (pos), w Strefach za podgladanym
    miastem (viewCenter). Wczesniej trening bral srodek podgladu, wiec przy
    GPS w innym miejscu granice byly poza ekranem albo za slabe. */
 const center=boundaryCenter();
 if(!center)return{features:[],error:''};
 if(!ensureMap())return{features:[],error:'Mapa nie załadowała się w przeglądarce. Odśwież stronę.'};
 lastBoundaryCenter=center;
 const key=`v12|${center.lat.toFixed(2)},${center.lng.toFixed(2)}`;
 try{
  if(!boundaryCache[key]){try{const hit=JSON.parse(localStorage.getItem('trazen_bound_'+key)||'null');
   if(hit&&hit.at&&Date.now()-hit.at<7*24*3600e3&&(hit.data.features||[]).length)boundaryCache[key]=hit.data;}catch{}}
  if(!boundaryCache[key]||!(boundaryCache[key].features||[]).length){
   /* Jedno pobieranie na srodek naraz: interwal 5 s przy wolnym Overpass
      nie odpala wielu zapytan i starsze nie nadpisuje nowszej warstwy. */
   if(!boundaryInFlight[key])boundaryInFlight[key]=(async()=>{
    try{const d=await api(`/api/zone-boundaries?lat=${center.lat}&lng=${center.lng}`);
     if((d.features||[]).length)return d;throw new Error('puste granice z serwera');}
    catch(serverErr){return fetchBoundariesFromBrowser(center);}
   })().finally(()=>{delete boundaryInFlight[key];});
   boundaryCache[key]=await boundaryInFlight[key];
   /* Cache osobno dla kazdego miasta: powrot Mielec/Krakow rysuje granice
      od razu, bez ponownego pobierania i bez kasowania drugiego miasta. */
   try{localStorage.setItem('trazen_bound_'+key,JSON.stringify({at:Date.now(),data:boundaryCache[key]}));}
   catch{try{for(const k of Object.keys(localStorage))if(k.startsWith('trazen_bound_')&&k!=='trazen_bound_'+key)localStorage.removeItem(k);
    localStorage.setItem('trazen_bound_'+key,JSON.stringify({at:Date.now(),data:boundaryCache[key]}));}catch{}}}
  /* Wyscig: pobieranie granic starego miasta konczy sie po zmianie
     podgladu. Nie rysuj ich na mapie nowego miasta. */
  const nowCenter=boundaryCenter();
  if(nowCenter&&haversineKm(center,nowCenter)>8)return{features:[],error:'',stale:true};
  const geo=boundaryCache[key];
  /* Stary cache mogl trzymac nazwy z numerami: jedna strefa raz, czysta nazwa. */
  const seenFeat=new Set(),features=(geo.features||[]).filter(f=>{const k=zoneBaseKey(f.properties.name);
   if(seenFeat.has(k))return false;seenFeat.add(k);f.properties.name=zoneDisplayName(f.properties.name);return true;});
  if(!features.length)return{features:[],error:'Nie udało się pobrać granic dla tego regionu. Spróbuj ponownie za chwilę.'};
  const owners={};for(const z of mergeZoneList(zones||[]))owners[zoneBaseKey(z.name)]=z;
  const region=viewedRegion();
  boundaryPick={features,owners,city:region.city,country:region.country};
  /* Nie przerysowuj warstwy co 5 s, jesli nic sie nie zmienilo: migotanie
     granic i etykiet. Sygnatura: ekran + srodek + wlasciciele stref. */
  const sig=mapMode+'|'+key+'|'+discipline+'|'+(training?'T':'-')+'|'+(zones||[]).map(z=>{const o=zoneOwnerOf(z);return zoneBaseKey(z.name)+':'+(o?o.team:'-');}).join(',');
  if(zoneLayer&&sig===drawnBoundarySig)return{features,error:''};
  drawnBoundarySig=sig;
  if(zoneLayer)map.removeLayer(zoneLayer);
  const byLevel=l=>features.filter(f=>String(f.properties.adminLevel)===String(l));
  const main=[...byLevel(9),...byLevel(8)].length?[...byLevel(9),...byLevel(8)]:byLevel(10).length?byLevel(10):features;
  const around=features.filter(f=>!main.includes(f));
  const layers=[];
  const PASTEL={plomien:'#f4a7a7',fala:'#9cc8f5',blysk:'#f5df8a'};
  const train=mapMode==='train';
  /* Wypelnienia osobno, granice osobno na wierzchu: wczesniej linie osiedli
     ginely pod polprzezroczystym wypelnieniem dzielnic, zwlaszcza na
     zoomie treningu. Granica zawsze ciemnoszara jak w Muse, kolor druzyny
     tylko w pastelowym wypelnieniu i grubszej linii przejetej strefy. */
  const fillStyle=f=>{const z=owners[zoneBaseKey(f.properties.name)];const o=z?zoneOwnerOf(z):null;
   return{stroke:false,fillColor:o?PASTEL[o.team]:'#9a9a9a',
    fillOpacity:o?(train?0.62:0.74):(train?0.16:0.52)};};
  const fc=feats=>({type:'FeatureCollection',features:feats});
  if(around.length)layers.push(L.geoJSON(fc(around),{interactive:false,style:fillStyle}));
  layers.push(L.geoJSON(fc(main),{interactive:false,style:fillStyle}));
  /* Halo: biala linia pod ciemna granica, czytelna na jasnoszarej mapie. */
  const halo=(feats,w)=>L.geoJSON(fc(feats),
   {interactive:false,style:{color:'#ffffff',weight:w,opacity:.85,fill:false,lineJoin:'round'}});
  if(around.length){layers.push(halo(around,train?2.6:2.2));
   layers.push(L.geoJSON(fc(around),{interactive:false,
    style:{color:'#3a3a3a',weight:train?1.4:1.2,opacity:.9,fill:false,lineJoin:'round'},
    onEachFeature:(f,layer)=>{layer._labelZoom=train?16:11;
     layer.bindTooltip(esc(f.properties.name),{permanent:true,direction:'center',className:'zone-label zone-label-sm',
      opacity:map.getZoom()>=(train?16:11)?1:0});}}));}
  layers.push(halo(main,train?3:2.6));
  layers.push(L.geoJSON(fc(main),{
   interactive:!training,
   style:f=>{const z=owners[zoneBaseKey(f.properties.name)];const o=z?zoneOwnerOf(z):null;
    return{color:'#2b2b2b',weight:o?2.2:(train?1.6:1.4),opacity:.95,
     fill:false,lineJoin:'round'};},
   onEachFeature:(f,layer)=>{const z=owners[zoneBaseKey(f.properties.name)]||
     {name:f.properties.name,city:viewCity||city,country:viewCountry||country,totals:{plomien:0,fala:0,blysk:0}};
    /* Etykiety: dzielnice od razu, wsie/gminy dopiero w wiekszym zoomie,
       inaczej 250 nazw naraz zaslania mape. */
    layer._labelZoom=train?(String(f.properties.adminLevel)==='9'?15:16):11;
    layer.bindTooltip(esc(f.properties.name),{permanent:true,direction:'center',
     className:'zone-label'+(String(f.properties.adminLevel)==='9'?'':' zone-label-sm'),
     opacity:map.getZoom()>=layer._labelZoom?1:0});
    /* Klik obsluguje onMapZoneClick na calej mapie, zeby wsie
       admin_level=10 pod gmina tez dalo sie wybrac. */}
  }));
  zoneLayer=L.layerGroup(layers).addTo(map);drawnBoundaryCenter=center;
  if(routeLine&&routeLine.bringToFront)routeLine.bringToFront();
  return{features,error:''};
 }catch(e){const nowCenter=boundaryCenter();
  if(map&&zoneLayer&&drawnBoundaryCenter&&nowCenter&&haversineKm(drawnBoundaryCenter,nowCenter)>8){
   map.removeLayer(zoneLayer);zoneLayer=null;drawnBoundarySig='';drawnBoundaryCenter=null;
   boundaryPick={features:[],owners:{},city:viewCity||'',country:viewCountry||''};}
  return{features:[],error:'Nie udało się pobrać granic dzielnic: '+e.message};}}
/* Klikniecie mapy wybiera strefe pod palcem. Dzielnica (9) wygrywa z
   osiedlem (10) w duzym miescie, a wies/osiedle (10) wygrywa z gmina (8),
   wiec wsie admin_level=10 sa klikalne tak samo jak dzielnice. Wybor z
   podgladu pokazuje tylko plakietke i nie rusza strefy GPS treningu. */
function pointInRing(lng,lat,ring){let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){const xi=ring[i][0],yi=ring[i][1],xj=ring[j][0],yj=ring[j][1];
  if((yi>lat)!==(yj>lat)&&lng<(xj-xi)*(lat-yi)/(yj-yi)+xi)inside=!inside;}
 return inside;}
function featureContains(f,latlng){const g=f.geometry;if(!g)return false;
 const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
 return polys.some(poly=>poly.length&&pointInRing(latlng.lng,latlng.lat,poly[0])
  &&!poly.slice(1).some(hole=>pointInRing(latlng.lng,latlng.lat,hole)));}
function onMapZoneClick(latlng){if(training||!latlng||mapIsHidden())return;
 const prio={'9':0,'10':1,'8':2};
 const hits=boundaryPick.features.filter(f=>featureContains(f,latlng))
  .sort((a,b)=>(prio[a.properties.adminLevel]??3)-(prio[b.properties.adminLevel]??3));
 if(!hits.length)return;const f=hits[0];
 const z=boundaryPick.owners[zoneBaseKey(f.properties.name)]
  ||{name:f.properties.name,city:boundaryPick.city,country:boundaryPick.country,totals:{plomien:0,fala:0,blysk:0}};
 showZonePlaque(z);}
async function refreshMapRanking(){if(!me)return;
 const region=viewedRegion();
 const scope=region.city?'city':region.country?'country':'global';
 const regionNameEl=$('mapRankRegion');
 if(regionNameEl)regionNameEl.textContent=region.city||region.country||'Cały świat';
 try{const d=await api(`/api/rankings?scope=${scope}&period=all&discipline=${discipline}&${regionQuery(region)}`);
  const rows=d.rankings||[];
  $('mapRanking').innerHTML=rows.length?rows.slice(0,10).map((u,i)=>`<button class="rank-row" data-profile="${u.id}" data-username="${esc(u.username)}"><span class="pos">${i+1}</span>${avatarHtml(u)}<span class="grow"><b>${esc(u.username)}</b><br><span class="muted">${emblemHtml(u.team,true)}${esc(u.teamLabel||TEAM_LABEL[u.team])}</span></span><span class="km">${fmtKm(u.km)} km</span></button>`).join(''):`Brak graczy w tej kategorii w regionie ${region.city||region.country||'cały świat'}.`;
  bindProfileButtons($('tab-zones'));
 }catch(e){$('mapRanking').innerHTML=`<span class="err">${esc(e.message)}</span>`;}}

/* ===== trening: START, pauza, blokada, localStorage, finisz ===== */
const trainingKey=()=>me?'trazen_training_'+me.id:'trazen_training';
function saveTraining(){if(!me||!training)return;
 try{localStorage.setItem(trainingKey(),JSON.stringify({discipline,points,distanceKm,startAt,pausedMs,paused,pauseAt:paused?pauseAt:null,elapsedSec:elapsedSec(),zone:trainingZone,city:trainingCity,country:trainingCountry,savedAt:Date.now()}));}catch{}}
function clearSavedTraining(){try{localStorage.removeItem(trainingKey());}catch{}}
function restoreTraining(){if(!me||training)return;let saved=null;
 try{saved=JSON.parse(localStorage.getItem(trainingKey())||'null');}catch{}
 if(!saved||!saved.startAt)return;
 discipline=saved.discipline||'bieg';points=saved.points||[];distanceKm=saved.distanceKm||0;
 trainingZone=saved.zone||null;trainingCity=saved.city||'';trainingCountry=saved.country||'';
 training=true;paused=true;startAt=Date.now()-(saved.elapsedSec||0)*1000;pausedMs=0;pauseAt=Date.now();
 lastKmSpoken=Math.floor(distanceKm);
 setDiscipline(discipline);
 $('startBtn').classList.add('hidden');$('trainBtns').classList.remove('hidden');
 document.querySelector('.train-discs')?.classList.add('hidden');const rt=$('readyTitle');if(rt)rt.textContent='Trening trwa';$('trainStats').classList.remove('hidden');updateMapVisibility();
 $('pauseBtn').textContent='WZNÓW';
 $('resumeBanner').innerHTML=`<b>Wznowiono trening po odświeżeniu.</b><br>${DISC_LABEL[discipline]} · ${fmtKm(distanceKm)} km · ${fmtTime(saved.elapsedSec||0)}. Czas był zamrożony. Włącz lokalizację i naciśnij WZNÓW, żeby zbierać dalej, albo ZAKOŃCZ, żeby zapisać.`;
 $('resumeBanner').classList.remove('hidden');
 $('trainMsg').textContent='Trening wznowiony z zapisu na tym urządzeniu.';
 updateMapVisibility();drawRoute();
 clearInterval(timer);timer=setInterval(drawRoute,500);}
function elapsedSec(){return training?Math.max(0,Math.floor(((paused?pauseAt:Date.now())-startAt-pausedMs)/1000)):0;}
function drawRoute(){const sec=training?elapsedSec():0;
 $('dist').textContent=fmtKm(distanceKm);
 $('lockDist').textContent=fmtKm(distanceKm)+' km';$('lockTime').textContent=fmtTime(sec);
 $('time').textContent=fmtTime(sec);$('pace').textContent=fmtPace(sec,distanceKm);
 $('cal').textContent=calories(distanceKm,discipline);
 if(map){const latlngs=[];let seg=[];for(const p of points){if(p.break&&seg.length){latlngs.push(seg);seg=[];}seg.push([p.lat,p.lng]);}if(seg.length)latlngs.push(seg);
  if(routeLine)routeLine.setLatLngs(latlngs);
  else if(latlngs.length)routeLine=L.polyline(latlngs,{color:'#91f423',weight:5,pane:'routePane'}).addTo(map);}}
async function requestWakeLock(){if(!me?.settings?.wakeLock||!('wakeLock'in navigator))return;
 try{wakeLock=await navigator.wakeLock.request('screen');}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&training&&!paused)requestWakeLock();});
let countingDown=false;
$('startBtn').onclick=()=>{
 if(training||countingDown)return;
 if(!pos||!sharing||Date.now()-(pos.ts||0)>15000){$('trainMsg').textContent='Najpierw włącz lokalizację i zezwól telefonowi. Bez GPS trening się nie zapisze do stref.';
  if(!sharing)$('gpsBtn').click();else showMapToast('Czekam na świeży sygnał GPS...');return;}
 countingDown=true;$('startBtn').disabled=true;
 let n=3;const cd=$('countdown');cd.textContent=n;cd.classList.remove('hidden');speak('Trzy');
 const ct=setInterval(()=>{n--;if(n>0){cd.textContent=n;speak(n===2?'Dwa':'Jeden');return;}
  clearInterval(ct);cd.classList.add('hidden');countingDown=false;$('startBtn').disabled=false;
  if(!pos||!sharing||Date.now()-(pos.ts||0)>15000){$('trainMsg').textContent='GPS wyłączony albo nieświeży w trakcie odliczania. Włącz lokalizację i spróbuj ponownie.';return;}
  beginTraining();},1000);};
function beginTraining(){training=true;paused=false;points=[{...pos,t:Date.now()}];distanceKm=0;lastKmSpoken=0;
 /* Strefa treningu tylko z GPS w chwili startu. Strefa kliknieta w
    podgladzie innego miasta nigdy tu nie trafia. */
 trainingZone=zone?{...zone}:null;trainingCity=city;trainingCountry=country;selectedZone=null;
 startAt=Date.now();pausedMs=0;pauseAt=0;
 $('startBtn').classList.add('hidden');$('trainBtns').classList.remove('hidden');
 document.querySelector('.train-discs')?.classList.add('hidden');$('readyTitle').textContent='Trening trwa';$('zonePlaque')?.classList.add('hidden');$('zonePlaqueZones')?.classList.add('hidden');
 $('pauseBtn').textContent='PAUZA';$('resumeBanner').classList.add('hidden');
 $('trainMsg').textContent='';
 $('speedMsg').textContent='';speak('Start treningu.');vibrate([120]);
 followMap=true;updateMapVisibility();drawRoute();saveTraining();publishPresence();requestWakeLock();refreshZones();
 clearInterval(timer);timer=setInterval(()=>{drawRoute();saveTraining();},1000);}
$('pauseBtn').onclick=()=>{if(!training)return;
 if(!paused){paused=true;pauseAt=Date.now();$('pauseBtn').textContent='WZNÓW';$('readyTitle').textContent='Pauza';$('trainMsg').textContent='Czas i kilometry zamrożone.';speak('Pauza.');}
 else{if(!pos||!sharing||Date.now()-(pos.ts||0)>15000){$('trainMsg').textContent='Włącz lokalizację, żeby wznowić zbieranie trasy. Możesz też zakończyć i zapisać.';return;}
  paused=false;pausedMs+=Date.now()-pauseAt;points.push({...pos,t:Date.now(),break:true});
  $('pauseBtn').textContent='PAUZA';$('readyTitle').textContent='Trening trwa';$('trainMsg').textContent='';$('resumeBanner').classList.add('hidden');speak('Wznowiono trening.');}
 saveTraining();publishPresence();drawRoute();};
$('lockBtn').onclick=()=>$('lockScreen').classList.remove('hidden');
let unlockTimer=null;
let unlockStart=0,unlockRaf=0;const unlockTick=()=>{const pct=Math.min(100,(Date.now()-unlockStart)/9);$('unlockBtn').style.setProperty('--hold',pct+'%');if(pct<100)unlockRaf=requestAnimationFrame(unlockTick);};
$('unlockBtn').addEventListener('pointerdown',()=>{unlockStart=Date.now();unlockTick();unlockTimer=setTimeout(()=>{$('lockScreen').classList.add('hidden');vibrate([80]);},900);});
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('unlockBtn').addEventListener(ev,()=>{clearTimeout(unlockTimer);cancelAnimationFrame(unlockRaf);$('unlockBtn').style.setProperty('--hold','0%');}));
$('stopBtn').onclick=async()=>{if(!training)return;
 const sec=elapsedSec();
 finishData={discipline,points:[...points],distanceKm,durationSec:sec,calories:calories(distanceKm,discipline),
  zone:trainingZone?{...trainingZone}:null,city:trainingCity,country:trainingCountry,finishedAt:Date.now()};
 training=false;paused=false;clearInterval(timer);
 if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null;}
 $('lockScreen').classList.add('hidden');
 /* Bez strefy ze startu pytamy GPS o miejsce finiszu. Wybrana strefa
    z podgladu (selectedZone) celowo nie jest tu uzywana. */
 if(pos&&!finishData.zone){await reverseGeocode(pos.lat,pos.lng);finishData.zone=zone?{...zone}:null;finishData.city=city;finishData.country=country;}
 showFinish();publishPresence();};
function showFinish(){const f=finishData;if(!f)return;
 $('finishTrazek').innerHTML=trazekHtml(me.character,me.skin,{whole:true,live:true,anim:f.discipline});
 $('finDist').textContent=fmtKm(f.distanceKm);$('finTime').textContent=fmtTime(f.durationSec);
 $('finPace').textContent=fmtPace(f.durationSec,f.distanceKm);$('finCal').textContent=f.calories;
 $('finInfo').innerHTML=`${DISC_ICON[f.discipline]} ${DISC_LABEL[f.discipline]}${f.zone?' · strefa '+esc(f.zone.zoneName):''}${f.city?' · '+esc(f.city):''} · statystyki zamrożone w chwili finiszu.`;
 $('finMsg').textContent='Opublikuj znajomym albo zapisz bez publikacji. Bez publikacji kilometry nie zmieniają stref. XP liczy serwer z trasy GPS.';
 for(const id of['finPublish','finSavePrivate','finDiscard'])$(id).classList.remove('hidden');
 $('finDone').classList.add('hidden');
 $('finishView').classList.remove('hidden');
 setTimeout(()=>{if(!finishMap){finishMap=L.map('finishMap',{zoomControl:false});L.control.zoom({position:'topright'}).addTo(finishMap);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:19}).addTo(finishMap);}
  finishMap.invalidateSize();
  const latlngs=[];let fseg=[];for(const p of f.points){if(p.break&&fseg.length){latlngs.push(fseg);fseg=[];}fseg.push([p.lat,p.lng]);}if(fseg.length)latlngs.push(fseg);
  if(finishLine)finishLine.remove();
  if(latlngs.length){finishLine=L.polyline(latlngs,{color:'#91f423',weight:5}).addTo(finishMap);
   finishMap.fitBounds(finishLine.getBounds().pad(0.2));}
  else finishMap.setView(viewCenter?[viewCenter.lat,viewCenter.lng]:[52.1,19.4],12);
 },80);}
async function saveFinish(publish){const f=finishData;if(!f)return;
 for(const id of['finPublish','finSavePrivate','finDiscard'])$(id).disabled=true;
 $('finMsg').textContent='Zapisuję trening na serwerze...';
 try{const data=await api('/api/activities',{method:'POST',body:JSON.stringify({
   discipline:f.discipline,points:f.points,distanceKm:f.distanceKm,durationSec:f.durationSec,published:publish,visibility:publish?'friends':'private',
   zoneKey:f.zone?.zoneKey,zoneName:f.zone?.zoneName,city:f.zone?.city||f.city,country:f.zone?.country||f.country})});
  me=data.user;clearSavedTraining();renderProfile();$('finDist').textContent=fmtKm(data.activity.creditedKm);$('finPace').textContent=fmtPace(data.activity.durationSec,data.activity.creditedKm);
  $('finMsg').textContent=(data.tookOver?`Przejąłeś strefę ${data.zone.name} dla drużyny ${TEAM_LABEL[me.team]}! `:'')
   +`Zapisano ${fmtKm(data.activity.creditedKm)} km${data.zone?` do strefy ${data.zone.name}`:''}. +${data.xpGain} XP. `
   +(data.activity.rejectedKm>0.001?`Odrzucono ${Math.round(data.activity.rejectedKm*1000)} m (za szybko albo słaby GPS). `:'')
   +(publish?'Opublikowane znajomym.':'Zapisane bez publikacji.');
  speak(data.tookOver?'Strefa przejęta. Trening zakończony.':'Trening zakończony.');
  if(data.tookOver)vibrate();
  for(const id of['finPublish','finSavePrivate','finDiscard'])$(id).classList.add('hidden');
  $('finDone').classList.remove('hidden');
  resetTrainingPanel();refreshZones();refreshFriends();refreshRanking();refreshChallenges();refreshCountryRanking();
 }catch(e){$('finMsg').textContent='Nie udało się zapisać: '+e.message+' Trening nadal jest zapisany na tym urządzeniu, spróbuj ponownie.';
  saveTrainingRestore(f);}
 for(const id of['finPublish','finSavePrivate','finDiscard'])$(id).disabled=false;}
function saveTrainingRestore(f){try{localStorage.setItem(trainingKey(),JSON.stringify({
 discipline:f.discipline,points:f.points,distanceKm:f.distanceKm,startAt:Date.now()-f.durationSec*1000,
 pausedMs:0,paused:true,pauseAt:Date.now(),elapsedSec:f.durationSec,zone:f.zone,city:f.city,country:f.country,savedAt:Date.now()}));}catch{}}
function resetTrainingPanel(){points=[];distanceKm=0;startAt=0;pausedMs=0;lastKmSpoken=0;
 if(routeLine){routeLine.remove();routeLine=null;}
 $('startBtn').classList.remove('hidden');$('trainBtns').classList.add('hidden');$('trainStats').classList.add('hidden');
 document.querySelector('.train-discs')?.classList.remove('hidden');const rt=$('readyTitle');if(rt)rt.textContent='Gotowy do startu?';
 $('resumeBanner').classList.add('hidden');$('trainMsg').textContent='';drawRoute();updateMapVisibility();}
$('finPublish').onclick=()=>saveFinish(true);
$('finSavePrivate').onclick=()=>saveFinish(false);
$('finDiscard').onclick=()=>{if(!confirm('Odrzucić ten trening? Kilometry nie zapiszą się nigdzie.'))return;
 clearSavedTraining();finishData=null;$('finishView').classList.add('hidden');resetTrainingPanel();publishPresence();};
$('finDone').onclick=()=>{finishData=null;$('finishView').classList.add('hidden');goTab('activities');};

/* ===== aktywnosci: lista, szczegoly, reczny wpis, import, GPX, usuwanie ===== */
let activityFilter='all';
document.querySelectorAll('[data-afilter]').forEach(b=>b.onclick=()=>{
 activityFilter=b.dataset.afilter;
 document.querySelectorAll('[data-afilter]').forEach(x=>x.classList.toggle('on',x===b));renderActivities();});
$('activitySearch').addEventListener('input',renderActivities);
function activityTitle(a){const h=new Date(a.createdAt).getHours();
 const part=h<5?'Nocny':h<12?'Poranny':h<18?'Popołudniowy':'Wieczorny';
 return a.title||`${part} ${a.discipline==='marsz'?'marsz':a.discipline==='bieg'?'bieg':'rower'}`;}
function activityCard(a,own){const km=a.manual?(a.distanceKm??0):(a.creditedKm??a.distanceKm??0);
 const d=new Date(a.createdAt);
 const when=d.toLocaleDateString('pl-PL',{weekday:'short',day:'numeric',month:'short'})+' · '+d.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
 const chips=a.manual?['Wpis ręczny · nie liczy się do gry',a.team?'Drużyna '+TEAM_LABEL[a.team]:''].filter(Boolean)
  :[a.elevationGainM?`${Math.round(a.elevationGainM)} m przewyższenia`:'',`${a.calories??a.kcal??calories(km,a.discipline)} kcal`,
   a.source==='import'?'Import GPX/TCX':'Trasa GPS',a.rejectedKm>0.001?'Odrzucono '+fmtKm(a.rejectedKm)+' km (limit prędkości)':'',
   a.team?'Drużyna '+TEAM_LABEL[a.team]:''].filter(Boolean);
 return `<div class="act-card" data-detail-card="${a.id}">
  <div class="act-head">
   <button class="avatar-btn" data-profile="${a.userId}" data-username="${esc(a.username||'')}">${avatarHtml(a)}</button>
   <div class="grow"><b>${esc(a.username)}</b><br><span class="muted">${when} · ${DISC_LABEL[a.discipline]||a.discipline}${a.manual?'<br>wpis ręczny':''}</span></div>
   ${trazekHtml(a.character,a.skin,{tiny:true})}
   <span class="foot-badge">${a.discipline==='rower'?DISC_ICON.rower:ICON_FOOT}</span>
  </div>
  <div class="act-title">${esc(activityTitle(a))}${a.record?' <span class="record-pill">♛ REKORD</span>':''}</div>
  <div class="act-stats">
   <div><b>${fmtKm(km)}</b><span>KM</span></div>
   <div><b>${a.discipline==='rower'&&a.durationSec?fmtKm1(km/(a.durationSec/3600)):fmtPace(a.durationSec,km)}</b><span>${a.discipline==='rower'?'KM/H':'TEMPO /KM'}</span></div>
   <div><b>${fmtTime(a.durationSec||0)}</b><span>CZAS</span></div>
  </div>
  <div class="act-chips">${chips.map(c=>`<span>${esc(c)}</span>`).join('')}
   ${a.manual?'':`<button data-kudos="${a.id}" class="${a.kudoed?'kudoed':''}" ${own?'disabled title="Własna aktywność"':''}>♥ ${a.kudosCount||0}</button>
   <button data-comments-toggle="${a.id}">Komentarze: ${a.commentsCount??(a.comments||[]).length}</button>`}
  </div>
 </div>`;}

function bindActivityButtons(root){const scope=root||document;
 scope.querySelectorAll('[data-kudos]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;b.disabled=true;
  try{await api('/api/activities/kudos',{method:'POST',body:JSON.stringify({activityId:b.dataset.kudos})});
   const inModal=b.closest('#modalBody');await refreshFriends();renderActivities();
   if(inModal)openActivityDetail(b.dataset.kudos);}
  catch(e){alert(e.message);}finally{b.disabled=false;}});
 scope.querySelectorAll('[data-comment]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;b.disabled=true;
  const input=b.closest('.act-card,.box')?.querySelector('input[placeholder^="Dodaj komentarz"]')||$('comment-'+b.dataset.comment);const text=input?input.value.trim():'';
  if(!text){b.disabled=false;return;}
  try{await api('/api/activities/comment',{method:'POST',body:JSON.stringify({activityId:b.dataset.comment,text})});
   const inModal=b.closest('#modalBody');await refreshFriends();renderActivities();
   if(inModal)openActivityDetail(b.dataset.comment);}
  catch(e){alert(e.message);}finally{b.disabled=false;}});
 scope.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>openActivityDetail(b.dataset.detail));
 scope.querySelectorAll('[data-detail-card]').forEach(card=>card.onclick=e=>{
  if(e.target.closest('button,input,a,canvas'))return;openActivityDetail(card.dataset.detailCard);});
 scope.querySelectorAll('[data-comments-toggle]').forEach(b=>b.onclick=e=>{e.stopPropagation();
  openActivityDetail(b.dataset.commentsToggle);});
 scope.querySelectorAll('[data-delete-act]').forEach(b=>b.onclick=()=>deleteActivity(b.dataset.deleteAct));
 bindProfileButtons(scope);}
function renderActivities(){const q=normName($('activitySearch').value);
 const rows=[...myActivities].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).filter(a=>(activityFilter==='all'||a.discipline===activityFilter)
  &&(!q||normName(activityTitle(a)+' '+(a.zoneName||'')+' '+(a.city||'')+' '+DISC_LABEL[a.discipline]+' '+(a.source||'')+' '+(a.manual?'ręczny reczny':'')+' '+(a.imported||a.source==='import'?'import gpx tcx':'')+' '+new Date(a.createdAt).toLocaleDateString('pl-PL')).includes(q)));
 const km=rows.reduce((s,a)=>s+(+a.creditedKm||0),0);
 const monthName=new Date().toLocaleDateString('pl-PL',{month:'long',year:'numeric'});
 $('activitiesMonth').textContent=monthName.charAt(0).toUpperCase()+monthName.slice(1);
 const totalSec=rows.filter(a=>!a.manual).reduce((sum,a)=>sum+(+a.durationSec||0),0);
 $('activitiesSummary').textContent=rows.length?`${rows.length} · ${fmtKm(km)} km · ${fmtTime(totalSec)}`:'';
 const groups=[];for(const a of rows){const dt=new Date(a.createdAt);const key=dt.getFullYear()+'-'+dt.getMonth();let g=groups.find(x=>x.key===key);if(!g){const label=dt.toLocaleDateString('pl-PL',{month:'long',year:'numeric'});g={key,label:label.charAt(0).toUpperCase()+label.slice(1),rows:[]};groups.push(g);}g.rows.push(a);}
 $('activitiesList').innerHTML=rows.length?groups.map(g=>{const gkm=g.rows.reduce((s,a)=>s+(+a.creditedKm||0),0);const gsec=g.rows.filter(a=>!a.manual).reduce((s,a)=>s+(+a.durationSec||0),0);return `<div class="month-head"><h3>${g.label}</h3><span class="muted">${g.rows.length} · ${fmtKm(gkm)} km · ${fmtTime(gsec)}</span></div>`+g.rows.map(a=>activityCard(a,true)).join('');}).join('')
  :`<div class="card empty-feed"><b>Brak aktywności</b><p class="muted">${myActivities.length?'Żadna aktywność nie pasuje do filtrów.':'Zrób pierwszy trening przyciskiem ▶ na dole, dodaj wpis ręcznie albo zaimportuj trasę GPX/TCX.'}</p><div class="row"><button class="btn2" id="emptyManualBtn">+ Dodaj ręcznie</button><button class="btn2" id="emptyImportBtn">Importuj GPX/TCX</button></div></div>`;
 bindActivityButtons($('activitiesList'));
 const openAdd=target=>{$('addActivityBox').classList.remove('hidden');setTimeout(()=>$(target).scrollIntoView({behavior:'smooth',block:'start'}),60);};
 if($('emptyManualBtn'))$('emptyManualBtn').onclick=()=>openAdd('manualCard');
 if($('emptyImportBtn'))$('emptyImportBtn').onclick=()=>openAdd('importCard');}
function renderProfileActivities(){const rows=myActivities;$('profileActivities').innerHTML=rows.length
 ?rows.slice(0,20).map(a=>activityCard(a,true)).join(''):'<p class="muted">Brak aktywności.</p>';
 bindActivityButtons($('profileActivities'));}
function findActivity(id){return myActivities.find(a=>a.id===id)||friendActivities.find(a=>a.id===id);}
function gpxFromActivity(a){const pts=a.points||a.route||[];
 const trk=pts.map(p=>`<trkpt lat="${p.lat}" lon="${p.lng}">${p.t?`<time>${new Date(p.t).toISOString()}</time>`:''}</trkpt>`).join('');
 return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="TRAZEN" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(activityTitle(a))}</name><type>${a.discipline}</type><trkseg>${trk}</trkseg></trk></gpx>`;}
function downloadGpx(a){const blob=new Blob([gpxFromActivity(a)],{type:'application/gpx+xml'});
 const url=URL.createObjectURL(blob);const link=document.createElement('a');
 link.href=url;link.download='trazen-'+a.id.slice(0,8)+'.gpx';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
async function openActivityDetail(id){let a=findActivity(id);if(!a){try{const d=await api('/api/activities/'+encodeURIComponent(id));a=d.activity;}catch(e){alert(e.message);return;}if(!a)return;}
 try{const d=await api('/api/activities/'+encodeURIComponent(id));if(d.activity)a={...a,...d.activity};}catch{}
 const own=me&&a.userId===me.id,km=a.manual?(a.distanceKm??0):(a.creditedKm??a.distanceKm??0);
 const detailWhen=new Date(a.createdAt).toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 showModal(`<div class="detail-top"><button class="back-btn" id="detailBack" aria-label="Wstecz">‹</button>${own?'<button class="detail-edit-btn" id="detailEdit">Edytuj</button>':''}</div>
  <div class="detail-head">${avatarHtml(a)}<div class="grow"><b>${esc(a.username)}</b><br><span class="muted">${DISC_LABEL[a.discipline]||''} · ${detailWhen.charAt(0).toUpperCase()+detailWhen.slice(1)} · ${new Date(a.createdAt).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'})}</span></div>${trazekHtml(a.character,a.skin,{tiny:true})}</div>
  <h2 class="detail-title">${esc(activityTitle(a))}</h2>
  ${(a.points||a.route||[]).length?'<div id="detailMap" style="height:280px;border-radius:24px;background:#e8e8e6"></div>':''}
  <div class="card detail-stats-card"><div class="detail-big">${fmtKm(km)} <small style="font-size:18px;color:var(--muted)">km</small></div>
  <div class="detail-stats">
   <div><b>${fmtTime(a.durationSec||0)}</b><span>Czas</span></div>
   <div><b>${fmtPace(a.durationSec,km)}</b><span>Śr. tempo /km</span></div>
   <div><b>${DISC_LABEL[a.discipline]||a.discipline}</b><span>Dyscyplina</span></div>
   <div><b>${a.durationSec&&km?fmtKm1(km/(a.durationSec/3600)):'–'}</b><span>Śr. prędkość km/h</span></div>
   <div><b>${a.maxSpeedKmh?fmtKm1(a.maxSpeedKmh):'–'}</b><span>Max prędkość km/h</span></div>
   <div><b>${a.calories??a.kcal??calories(km,a.discipline)}</b><span>Spalone kcal</span></div>
   <div><b>↑ ${Math.round(a.elevationGainM||0)} m</b><span>Przewyższenie</span></div>
   <div><b>↓ ${Math.round(a.elevationLossM||0)} m</b><span>Zniżenie</span></div>
   <div><b>${a.elevationMinM!=null&&a.elevationMaxM!=null?Math.round(a.elevationMinM)+'–'+Math.round(a.elevationMaxM)+' m':'–'}</b><span>Wysokość min–max</span></div>
  </div>
  ${(a.points||a.route||[]).length?'<button class="detail-gpx" id="detailGpx">↓ Pobierz trasę GPX</button>':''}</div>
  <p class="muted" id="detailGpxMsg"></p>
  <div class="xp-card"><span class="xp-circle">XP</span><div>${a.manual?'<b>+0 XP</b> Wpis ręczny nie daje XP, TRAZKÓW, stref ani rankingu.':`<b>+${a.xpGain??Math.round(km*(a.discipline==='bieg'?10:a.discipline==='marsz'?6:3))} XP</b> za tę aktywność. XP buduje Twój poziom w rankingu.`}</div></div>
  ${!a.manual&&a.zoneName&&a.team?`<div class="card" style="margin:10px 0"><span class="dot ${a.team}"></span><b>Dla drużyny ${TEAM_LABEL[a.team]}</b>
   <div class="day-row" style="border:0"><span>${esc(a.zoneName)}</span><b>+${Math.round(km*1000)} m</b></div></div>`:''}
  ${a.manual?'<p class="muted">Wpis ręczny jest prywatny: bez kudosów i komentarzy.</p>':`<div class="row" style="align-items:center"><button class="kudos-pill" data-kudos="${a.id}" ${own?'disabled':''}>♥ Kudosy · ${a.kudosCount||0}</button>
  <span class="muted"><svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z"/></svg> ${(a.comments||[]).length}</span>
</div>
  <div>${(a.comments||[]).map(c=>`<div class="card comment-card">${trazekHtml(c.character,c.skin,{tiny:true})}<div><b>${esc(c.username)}</b><br>${esc(c.text)}</div></div>`).join('')}</div>
  <div class="comment-row"><input placeholder="Dodaj komentarz..." id="comment-${a.id}"><button class="send-btn" data-comment="${a.id}" aria-label="Wyślij komentarz">➤</button></div>`}${own?`<button class="btn-red detail-delete" data-delete-act="${a.id}">Usuń aktywność</button>`:''}`,true);
 $('detailBack').onclick=hideModal;
 if($('detailEdit'))$('detailEdit').onclick=async()=>{const title=prompt('Tytuł aktywności',activityTitle(a));
  if(title==null||!title.trim())return;
  try{await api('/api/activities/title',{method:'POST',body:JSON.stringify({activityId:a.id,title:title.trim()})});
   a.title=title.trim();const mine=myActivities.find(x=>x.id===a.id);if(mine)mine.title=a.title;
   renderActivities();openActivityDetail(a.id);}
  catch(e){alert(e.message);}};
 bindActivityButtons($('modalBody'));
 if($('detailGpx'))$('detailGpx').onclick=async()=>{const pts=a.points||a.route||[];
  try{const r=await fetch('/api/activities/'+encodeURIComponent(a.id)+'/gpx');
   if(!r.ok){const d=await r.json().catch(()=>({}));throw new Error(d.error||'Brak trasy GPX.');}
   const blob=await r.blob();const url=URL.createObjectURL(blob);const link=document.createElement('a');
   link.href=url;link.download='trazen-'+a.id.slice(0,8)+'.gpx';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
   $('detailGpxMsg').textContent='Pobrano plik GPX z trasą.';
  }catch(e){if(pts.length){downloadGpx(a);$('detailGpxMsg').textContent='Pobrano plik GPX z trasy zapisanej na urządzeniu.';}
   else $('detailGpxMsg').textContent=e.message+' GPX byłby pusty, nie pobieram pustego pliku.';}};
 setTimeout(()=>{const el=$('detailMap');if(!el||!window.L)return;
  if(detailMap){try{detailMap.remove();}catch{}detailMap=null;}
  const m=L.map(el,{zoomControl:false});detailMap=m;L.control.zoom({position:'topright'}).addTo(m);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:19}).addTo(m);
  const pts=(a.points||a.route||[]).map(p=>[p.lat,p.lng]);
  if(pts.length){const line=L.polyline(pts,{color:'#91f423',weight:5}).addTo(m);m.fitBounds(line.getBounds().pad(0.2));
   const icon=L.divIcon({className:'',html:`<div style="text-align:center"><canvas class="trazek3d map-pin" data-character="${a.character||me?.character||'chlopak'}" data-skin="${a.skin||me?.skin||'podstawowy'}" data-anim="idle" data-live="1" style="filter:drop-shadow(0 8px 7px ${TEAM_COLOR[a.team||me?.team]||'#91f423'})"></canvas></div>`,iconSize:[56,70],iconAnchor:[28,66]});
   L.marker(pts[pts.length-1],{icon}).addTo(m);}
  else m.setView(viewCenter?[viewCenter.lat,viewCenter.lng]:[52.1,19.4],12);
  m.invalidateSize();},80);}
async function deleteActivity(id){const a=findActivity(id);if(!confirm(a?.manual?'Usunąć ten ręczny wpis?':'Usunąć tę aktywność? Kilometry znikną ze stref i rankingu, a XP zostanie cofnięte.'))return;
 try{const d=await api('/api/activities/delete',{method:'POST',body:JSON.stringify({activityId:id})});if(d.user){me=d.user;renderProfile();}
  hideModal();await refreshFriends();refreshRanking();refreshZones();refreshChallenges();renderHome();
 }catch(e){alert(e.status===404?'Nie udało się usunąć aktywności. Spróbuj ponownie.':e.message);}}
$('manualBtn').onclick=async()=>{const km=parseFloat(String($('manualKm').value).replace(',','.'));
 const min=parseFloat($('manualMin').value);
 if(!km||km<=0||km>1000||!min||min<=0||min>720){$('manualMsg').textContent='Podaj dystans 0-1000 km i czas do 720 minut.';return;}
 if($('manualDate').value&&new Date($('manualDate').value)>new Date()){$('manualMsg').textContent='Data ręcznego wpisu nie może być z przyszłości.';return;}
 const body={discipline:$('manualDisc').value,distanceKm:km,durationSec:Math.round(min*60),
  date:$('manualDate').value?new Date($('manualDate').value).toISOString():new Date().toISOString(),
  zoneName:'',city:me.city||'',country:me.country||'Polska',published:false,manual:true};
 $('manualBtn').disabled=true;$('manualMsg').textContent='Zapisuję ręczny wpis...';
 try{const d=await api('/api/activities/manual',{method:'POST',body:JSON.stringify(body)});
  if(d.user){me=d.user;renderProfile();}
  $('manualMsg').textContent='Dodano ręczny wpis. Wpis ręczny nie liczy się do przejmowania stref.';$('manualKm').value='';$('manualMin').value='';$('manualDate').value='';
  refreshFriends();refreshRanking();
 }catch(e){$('manualMsg').textContent=e.status===404?'Nie udało się zapisać wpisu. Nic nie zapisano.':('Błąd: '+e.message);}
 $('manualBtn').disabled=false;};
function parseTrackFile(text,name){const doc=new DOMParser().parseFromString(text,'text/xml');
 if(doc.querySelector('parsererror'))throw new Error('Plik nie jest poprawnym XML (GPX/TCX).');
 const pts=[];
 doc.querySelectorAll('trkpt,rtept').forEach(el=>{const lat=+el.getAttribute('lat'),lng=+el.getAttribute('lon');
  const time=el.querySelector('time')?.textContent;const ele=el.querySelector('ele')?.textContent;
  if(isFinite(lat)&&isFinite(lng))pts.push({lat,lng,t:time?Date.parse(time):null,alt:ele!=null&&ele!==''?+ele:null});});
 if(!pts.length)doc.querySelectorAll('Trackpoint').forEach(el=>{
  const lat=+el.querySelector('LatitudeDegrees')?.textContent,lng=+el.querySelector('LongitudeDegrees')?.textContent;
  const time=el.querySelector('Time')?.textContent;const alt=el.querySelector('AltitudeMeters')?.textContent;
  if(isFinite(lat)&&isFinite(lng))pts.push({lat,lng,t:time?Date.parse(time):null,alt:alt!=null&&alt!==''?+alt:null});});
 if(pts.length<2)throw new Error('W pliku nie ma trasy z co najmniej dwoma punktami GPS.');
 let km=0;for(let i=1;i<pts.length;i++)km+=haversineKm(pts[i-1],pts[i]);
 const times=pts.map(p=>p.t).filter(Boolean);
 const durationSec=times.length>1?Math.round((Math.max(...times)-Math.min(...times))/1000):0;
 const base=times.length?Math.min(...times):Date.now()-durationSec*1000;
 pts.forEach((p,i)=>{if(!p.t)p.t=base+Math.round(durationSec*1000*i/(pts.length-1));});
 return{format:/\.tcx$/i.test(name)?'tcx':'gpx',filename:name,points:pts,distanceKm:+km.toFixed(3),durationSec,
  date:new Date(base).toISOString()};}
$('importFile').addEventListener('change',async()=>{const f=$('importFile').files[0];importData=null;
 if(!f)return;
 try{importData=parseTrackFile(await f.text(),f.name);
  $('importPreview').innerHTML=`<b style="color:#fff">${esc(f.name)}</b> · ${importData.points.length} punktów · ${fmtKm(importData.distanceKm)} km · ${fmtTime(importData.durationSec)} · ${new Date(importData.date).toLocaleString('pl-PL')}`;
  $('importMsg').textContent=importData.durationSec?'':'Uwaga: plik nie ma czasów punktów. Kilometry mogą nie zaliczyć się do stref i rankingu.';
 }catch(e){$('importPreview').textContent='';$('importMsg').textContent=e.message;}});
$('importBtn').onclick=async()=>{if(!importData){$('importMsg').textContent='Najpierw wybierz plik GPX albo TCX.';return;}
 const body={...importData,discipline:$('importDisc').value,published:$('importPublish').checked,
  city:me.city||'',country:me.country||'Polska'};
 try{const p0=importData.points[0];const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${p0.lat}&lon=${p0.lng}&zoom=14&addressdetails=1&accept-language=pl,en`);
  const a=(await r.json()).address||{};body.city=a.city||a.town||a.village||a.municipality||body.city;body.country=a.country||body.country;
  body.zoneName=a.suburb||a.neighbourhood||a.city_district||a.borough||a.village||body.city;
  body.zoneKey=`${body.country}|${body.city}|${body.zoneName}`.toLowerCase();}catch{}
 $('importBtn').disabled=true;$('importMsg').textContent='Importuję aktywność...';
 try{const d=await api('/api/activities/import',{method:'POST',body:JSON.stringify(body)});
  if(d.user){me=d.user;renderProfile();}
  $('importMsg').textContent=`Zaimportowano: ${fmtKm(d.activity?.creditedKm||0)} km zaliczone${d.activity?.rejectedKm?`, ${fmtKm(d.activity.rejectedKm)} km odrzucone`:''}, +${d.xpGain||0} XP${d.activity?.zoneName?', strefa '+d.activity.zoneName:''}.`;importData=null;$('importFile').value='';$('importPreview').textContent='';
  refreshFriends();refreshRanking();refreshZones();
 }catch(e){
  if(e.status===404){
   try{const d=await api('/api/activities',{method:'POST',body:JSON.stringify({
     discipline:body.discipline,points:body.points,durationSec:body.durationSec,
     published:body.published,city:body.city,country:body.country})});
    me=d.user;renderProfile();
    $('importMsg').textContent=`Zaimportowano trasę: ${fmtKm(d.activity.creditedKm)} km, +${d.xpGain} XP.`;importData=null;$('importFile').value='';$('importPreview').textContent='';
    refreshFriends();refreshRanking();refreshZones();
   }catch(e2){$('importMsg').textContent='Import się nie udał: '+e2.message;}
  }else $('importMsg').textContent='Import się nie udał: '+e.message;}
 $('importBtn').disabled=false;};

/* ===== znajomi, feed, wyzwania ===== */
async function refreshFriends(){if(!me)return;
 try{const[f,feed]=await Promise.all([api('/api/friends'),api('/api/feed')]);
  friendCache=f.friends||[];myActivities=(feed.mine||[]).map(a=>({username:me?.username,avatar:me?.avatar,team:me?.team,character:me?.character,skin:me?.skin,...a}));friendActivities=(feed.feed||[]).filter(a=>!a.manual&&a.published!==false);
  $('pendingBadge').textContent=f.pendingCount;$('pendingBadge').classList.toggle('hidden',!f.pendingCount);
  $('incoming').innerHTML=f.incoming.length?f.incoming.map(r=>`<div class="person"><button class="avatar-btn" data-profile="${r.from.id}" data-username="${esc(r.from.username)}">${avatarHtml(r.from)}</button><div class="grow"><b>${esc(r.from.username)}</b><br><span class="muted">chce dodać Cię do znajomych</span></div></div>
   <div class="row" style="margin-bottom:10px"><button class="btn" data-accept="${r.id}">Akceptuj</button><button class="btn2" data-reject="${r.id}">Odrzuć</button></div>`).join(''):'Brak zaproszeń.';
  $('outgoing').innerHTML=f.outgoing?.length?f.outgoing.map(r=>`<div class="person"><button class="avatar-btn" data-profile="${r.to.id}" data-username="${esc(r.to.username)}">${avatarHtml(r.to)}</button><div class="grow"><b>${esc(r.to.username)}</b><br><span class="muted">zaproszenie wysłane, czeka na decyzję</span></div></div>`).join(''):'Brak wysłanych zaproszeń.';
  $('friendsList').innerHTML=f.friends.length?f.friends.map(x=>`<div class="person"><button class="avatar-btn" data-profile="${x.id}" data-username="${esc(x.username)}">${avatarHtml(x)}</button><div class="grow"><b>${esc(x.username)}</b><br><span class="muted">${emblemHtml(x.team,true)}${esc(x.teamLabel||TEAM_LABEL[x.team])} · poziom ${x.level} · ${fmtKm(x.totalKm||0)} km</span></div>${trazekHtml(x.character,x.skin,{tiny:true})}</div>`).join(''):'Brak znajomych. Użyj plusika i wyszukaj po nazwie.';
  $('friendsChips').innerHTML=f.friends.map((x,i)=>`<button class="friend-chip" data-profile="${x.id}" data-username="${esc(x.username)}">${avatarHtml(x)}${trazekHtml(x.character,x.skin,{tiny:true})}<span class="friend-name">${esc(x.username)}</span>${x.rankPos?`<span class="poz">★ Poz. ${x.rankPos}</span>`:''}</button>`).join('');
  $('incomingCard').classList.toggle('hidden',!f.incoming.length);
  $('incomingList').innerHTML=$('incoming').innerHTML;$('incoming').innerHTML='';
  $('feed').innerHTML=friendActivities.length?friendActivities.map(a=>activityCard(a,false)).join('')
   :!f.friends.length?'<div class="card empty-feed"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><circle cx="17.5" cy="9" r="2.8"/><path d="M16 15.2c2.6.2 4.7 1.7 5.4 4.8"/></svg><b>Nie masz jeszcze znajomych</b><p class="muted">Dotknij plusika na górze, wpisz nick i wyślij zaproszenie. Treningi znajomych pojawią się tutaj.</p></div>'
   :'<div class="card empty-feed"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><circle cx="17.5" cy="9" r="2.8"/><path d="M16 15.2c2.6.2 4.7 1.7 5.4 4.8"/></svg><b>Nie ma jeszcze postów</b><p class="muted">Twoi znajomi nie opublikowali jeszcze żadnego treningu. Gdy ktoś z nich udostępni trasę, pojawi się tutaj.</p></div>';
  if($('mine'))$('mine').innerHTML='';
  const today=new Date().toDateString(),ws=weekStart();
  const todayKm=myActivities.filter(a=>!a.manual&&new Date(a.createdAt).toDateString()===today).reduce((s,a)=>s+(+a.creditedKm||0),0);
  weekKm=myActivities.filter(a=>!a.manual&&new Date(a.createdAt)>=ws&&new Date(a.createdAt)<=new Date()).reduce((s,a)=>s+(+a.creditedKm||0),0);
  const recent=myActivities.filter(a=>!a.manual).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,3);
  $('homeRecent').innerHTML=recent.length?recent.map(a=>activityCard(a,a.userId===me.id)).join('')
   :'<p class="muted">Brak aktywności. Zrób pierwszy trening.</p>';
  document.querySelectorAll('[data-accept]').forEach(b=>b.onclick=()=>respond(b.dataset.accept,true));
  document.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>respond(b.dataset.reject,false));
  bindActivityButtons(document);bindProfileButtons(document);
  renderHome();renderActivities();renderProfileActivities();renderPremiumStats();
 }catch(e){console.error('refreshFriends',e);$('feed').innerHTML='<div class="card empty-feed"><b>Nie udało się pobrać znajomych</b><p class="muted">'+esc(e.message)+'</p><button class="btn2" id="feedRetry">Spróbuj ponownie</button></div>';const rb=$('feedRetry');if(rb)rb.onclick=refreshFriends;}}
async function respond(requestId,accept){
 try{await api('/api/friends/respond',{method:'POST',body:JSON.stringify({requestId,accept})});}
 catch(e){alert(e.message);}refreshFriends();}
$('friendSearchBtn').onclick=async()=>{
 try{const data=await api('/api/users/search?q='+encodeURIComponent($('friendSearch').value.trim()));
  $('searchResults').innerHTML=data.users.length?data.users.map(u=>`<div class="person"><button class="avatar-btn" data-profile="${u.id}" data-username="${esc(u.username)}">${avatarHtml(u)}</button><div class="grow"><b>${esc(u.username)}</b><br><span class="muted">${emblemHtml(u.team,true)}${esc(u.teamLabel||TEAM_LABEL[u.team])} · poziom ${u.level}</span></div>
   ${u.relation==='none'?`<button class="btn2 smallbtn" data-add="${u.id}">Dodaj</button>`:`<span class="muted">${u.relation==='friends'?'Znajomy':u.relation==='sent'?'Zaproszenie wysłane':'Czeka na Twoją decyzję'}</span>`}</div>`).join('')
   :'<p class="muted">Nikogo nie znalazłem. Wpisz co najmniej 2 znaki nazwy.</p>';
  document.querySelectorAll('[data-add]').forEach(b=>b.onclick=async()=>{
   try{await api('/api/friends/request',{method:'POST',body:JSON.stringify({userId:b.dataset.add})});}
   catch(e){alert(e.message);}$('friendSearchBtn').click();refreshFriends();});
  bindProfileButtons($('searchResults'));
 }catch(e){$('searchResults').innerHTML=`<p class="err">${esc(e.message)}</p>`;}};
$('friendSearch').addEventListener('keydown',e=>{if(e.key==='Enter')$('friendSearchBtn').click();});
async function refreshChallenges(){if(!me)return;
 refreshCountryRanking();
 $('challengesWallet').textContent=(me.trazki||0).toLocaleString('pl-PL');
 const skinTarget=me.moderator?0:me.premium?480:600;
 if($('walletSkinBar'))$('walletSkinBar').style.width=(skinTarget?Math.min(100,(me.trazki||0)/skinTarget*100):100)+'%';
 if($('challengesWalletText'))$('challengesWalletText').textContent=!skinTarget?'Jako moderator masz skiny za darmo.':(me.trazki||0)>=skinTarget?'Starcza na cały skin. Zajrzyj do garderoby TRAZKA.':`Do całego skina brakuje ${(skinTarget-(me.trazki||0)).toLocaleString('pl-PL')} TRAZKÓW.`;
 if($('walletIdNote'))$('walletIdNote').classList.add('hidden');
 try{const d=await api('/api/challenges');const all=d.challenges||[];
  const cat=c=>c.premium?'premium':(c.category||c.type||(c.team?'team':c.period));
  const daysLeft=period=>{const n=new Date();if(period==='week'){const d=(n.getDay()+6)%7;return 6-d;}
   return new Date(n.getFullYear(),n.getMonth()+1,0).getDate()-n.getDate();};
  const leftText=period=>{const d=daysLeft(period);return d===0?'ostatni dzień':d===1?'został 1 dzień':`zostało ${d} ${d<5?'dni':'dni'}`;};
  const section=(title,list,empty,period,hideMeta)=>`<div class="section-head chal-head"><h4 style="margin:0">${title}</h4>${list.length&&period&&!hideMeta?`<span class="muted">${leftText(period)} · razem ${list.reduce((s,c)=>s+(c.reward||0),0)}</span>`:''}</div>`+(list.length?list.map(c=>{
    const pct=Math.min(100,Math.round((c.value||0)/(c.target||1)*100));
    const ICO_CAL='<svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
    const ICO_TARGET='<svg class="line-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6"/></svg>';
    const icon=/bieg/.test(c.id)?DISC_ICON.bieg:/akt/.test(c.id)?DISC_ICON.marsz:/dni/.test(c.id)?ICO_CAL:/km100|km200/.test(c.id)?ICON_TROPHY:ICO_TARGET;
    return `<div class="challenge${cat(c)==='premium'?' premium-chal':''}"><div class="chal-top"><span class="chal-ic">${icon}</span>
     <div class="grow"><b>${esc(c.name)}</b>${cat(c)==='premium'?'<br><span class="premium-tag">♛ PREMIUM</span>':''}
     <p class="muted" style="margin:4px 0 0">${esc(c.description||'Misja za TRAZKI i XP.')}</p></div>
     <div class="chal-reward"><b><span class="coin-z coin-sm">Z</span> +${c.reward}</b><span class="chal-xp">+${c.xp} XP</span></div></div>
     <div class="chal-progress"><div class="progress"><i style="width:${pct}%"></i></div>
     <div class="chal-val">${/km/i.test(c.name)?fmtKm1(c.value||0)+' / '+fmtKm1(c.target)+' km':Math.floor(c.value||0)+' / '+c.target}</div></div>
     ${c.claimed?'<p class="ok" style="text-align:right;margin:6px 0 0">Odebrane</p>'
       :c.locked?'<button class="btn2" data-goto-premium="1" style="margin-top:10px;width:100%">♛ Tylko dla Premium</button>'
       :c.done?`<button class="btn" data-claim="${esc(c.claimKey)}" style="margin-top:10px">Odbierz nagrodę</button>`:''}
     </div>`;}).join('')
   :`<p class="muted">${empty}</p>`);
  /* Jak w Muse: misje zwykle osobno, Premium w osobnej sekcji z podzialem
     na tygodniowe i miesieczne, bez sekcji Druzynowe. */
  const premium=all.filter(c=>cat(c)==='premium');
  const premiumWeek=premium.filter(c=>c.period==='week'),premiumMonth=premium.filter(c=>c.period==='month');
  $('challenges').innerHTML=
   section('Misje tygodniowe',all.filter(c=>cat(c)!=='premium'&&(c.period==='week'||c.category==='week')),'Brak misji tygodniowych.','week')
   +section('Misje miesięczne',all.filter(c=>cat(c)!=='premium'&&(c.period==='month'||c.category==='month')),'Brak misji miesięcznych.','month')
   +(premium.length?`<div class="section-head chal-head"><h4 style="margin:0">♛ Wyzwania premium <span class="premium-tag">PREMIUM</span></h4><span class="muted">tydzień ${premiumWeek.reduce((s,c)=>s+(c.reward||0),0)} · miesiąc ${premiumMonth.reduce((s,c)=>s+(c.reward||0),0)}</span></div>
     <p class="muted" style="margin:0 0 6px">Trudniejsze misje z większymi nagrodami, tylko dla Premium. Postęp liczy się tak samo, z GPS.</p>`
     +section(`PREMIUM TYGODNIOWE · ${leftText('week').toUpperCase()}`,premiumWeek,'','week',true)
     +section(`PREMIUM MIESIĘCZNE · ${leftText('month').toUpperCase()}`,premiumMonth,'','month',true):'');
  const open=all.filter(c=>!c.claimed).length;
  $('homeChallengesText').textContent=`Misje tygodnia i miesiąca za TRAZKI i XP. Masz ${(me.trazki||0).toLocaleString('pl-PL')} TRAZKÓW.`;
  document.querySelectorAll('[data-goto-premium]').forEach(b=>b.onclick=()=>{goTab('profile');showProfileSub('more');setTimeout(()=>$('premiumCard')?.scrollIntoView({behavior:'smooth'}),120);});
  document.querySelectorAll('[data-claim]').forEach(b=>b.onclick=async()=>{b.disabled=true;
   try{const r=await api('/api/challenges/claim',{method:'POST',body:JSON.stringify({claimKey:b.dataset.claim})});
    me=r.user;renderProfile();refreshChallenges();refreshShop();}
   catch(e){alert(e.message);b.disabled=false;}});
 }catch(e){$('challenges').innerHTML=`<p class="err">Nie udało się pobrać wyzwań: ${esc(e.message)}</p>`;}}

/* ===== profil Ty, postepy, garderoba, sklep, premium, ustawienia ===== */
const defaultAvatar=u=>{const ini=esc((u?.username||'?').slice(0,1).toUpperCase());const bg=encodeURIComponent(TEAM_COLOR[u?.team]||'#222222');return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72"><rect width="72" height="72" fill="${bg}"/><text x="36" y="47" font-size="34" font-family="Arial" font-weight="bold" text-anchor="middle" fill="%23ffffff">${ini}</text></svg>`;};
function renderProfile(){if(!me)return;
 $('who').innerHTML=me.avatar?`<img src="${esc(me.avatar)}" alt="">`:`<span class="player-pin" style="background:${TEAM_COLOR[me.team]}">${esc(me.username.slice(0,1).toUpperCase())}</span>`;
 $('avatarImg').src=me.avatar||defaultAvatar(me);
 $('profileName').textContent=me.username;
 $('profileSub').textContent=`${me.activities||0} aktywności · Drużyna ${me.teamLabel||TEAM_LABEL[me.team]}`;
 $('profilePills').innerHTML=(me.moderator?'<span>MODERATOR</span>':'')
  +(me.premium?'<span>♛ PREMIUM</span>':'')
  +`<span>${FLAME} Seria ${me.streak||0} ${me.streak===1?'dzień':'dni'}</span>`;
 $('profileIdPill').textContent='ID: '+(me.playerId||'')+' ⧉';
 $('dressSub').textContent=me.moderator?'Moderator: skiny za darmo · sklep TRAZKÓW':'Skiny jako całe stroje · sklep TRAZKÓW';
 $('followersText').textContent='Liczba obserwujących: 0 · Liczba obserwowanych: 0';
 api('/api/followers').then(d=>{window._followers=d;$('followersText').textContent=`Liczba obserwujących: ${(d.followers||[]).length} · Liczba obserwowanych: ${(d.following||[]).length}`;}).catch(()=>{});
 $('myTrazek').innerHTML=trazekHtml(me.character,me.skin,{live:true,anim:training&&!paused?discipline:'idle'});
 if($('headTrazek'))$('headTrazek').innerHTML=trazekHtml(me.character,me.skin,{tiny:true});
 if($('zonesTeamPill')){$('zonesTeamPill').textContent=me.teamLabel||TEAM_LABEL[me.team];$('zonesTeamPill').style.background=TEAM_COLOR[me.team];$('zonesTeamPill').style.color=me.team==='blysk'?'#000':'#fff';}
 $('wardrobeStage').innerHTML=trazekHtml(me.character,me.skin,{whole:true,live:true});
 $('wardrobeWallet').textContent=`${(me.trazki||0).toLocaleString('pl-PL')} TRAZKÓW`;
 $('wardrobeWalletSub').textContent=me.moderator?`MODERATOR · Wszystkie skiny za darmo · ID: ${me.playerId||''}`:'Skiny jako całe stroje, bez dzielenia na części';
 $('charBoy').classList.toggle('on',me.character!=='dziewczyna');
 $('charGirl').classList.toggle('on',me.character==='dziewczyna');
 $('wallet').innerHTML=coinZ((me.trazki||0)+' TRAZKÓW');
 $('levelPill').textContent=`Poziom ${me.level||1}`;$('streakPill').textContent=`Seria ${me.streak||0} dni`;
 const pct=me.xpForNext?Math.round((me.xpInLevel||0)/me.xpForNext*100):0;
 $('xpBar').style.width=pct+'%';
 $('xpText').textContent=`XP: ${me.xp||0}`;
 $('badges').innerHTML='';
 $('pFirstName').value=me.firstName||'';$('pLastName').value=me.lastName||'';
 $('pBirthDate').value=me.dateOfBirth||me.birthDate||'';$('pGender').value=me.gender||'nie_podaje';$('pCharacter').value=me.character||'chlopak';
 $('pAge').value=me.age||'';$('pHeight').value=me.heightCm||'';$('pWeight').value=me.weightKg||'';
 $('pNationality').value=me.nationality||'';$('pCountry').value=me.country||'';$('pCity').value=me.city||'';
 $('pLanguage').value=me.language||lang;$('setLanguage').value=me.language||lang;
 $('referralCode').textContent=me.referralCode||'';$('modCodes').classList.toggle('hidden',!me.moderator);
 const local=JSON.parse(localStorage.getItem('trazen_settings_'+me.id)||'{}');
 const set={voice:true,vibration:true,routePrivate:false,marketing:false,location:false,notifications:false,wakeLock:false,units:'km',...local,...(me.settings||{})};
 me.settings=set;
 $('setVoice').checked=!!set.voice;$('setVibration').checked=!!set.vibration;$('setRoutePrivate').checked=!!set.routePrivate;
 $('setLocation').checked=!!set.location;$('setNotifications').checked=!!set.notifications;$('setMarketing').checked=!!set.marketing;
 $('setWakeLock').checked=!!set.wakeLock;$('setUnits').value=set.units||'km';
 $('premiumState').textContent=me.premium?('Premium aktywne'+(me.premiumUntil?' do '+new Date(me.premiumUntil).toLocaleDateString('pl-PL'):'')+'. Narzędzia poniżej działają przez serwer.'):'Premium nieaktywne. Płatności nie są jeszcze podłączone, nic nie pobierzemy.';document.querySelectorAll('[data-premium]').forEach(b=>{b.disabled=!!me.premium;b.style.opacity=me.premium?0.45:1;});
 renderHome();renderProgress();}
function sumActs(list){return{km:list.reduce((s,a)=>s+(+a.creditedKm||0),0),count:list.length,
 sec:list.reduce((s,a)=>s+(+a.durationSec||0),0),
 elev:Math.round(list.reduce((s,a)=>s+(+a.elevationGainM||0),0)),
 kcal:Math.round(list.reduce((s,a)=>s+calories(+a.creditedKm||0,a.discipline),0))};}
function renderProgress(){if(!me||!$('progressLevel'))return;
 /* Wpisy reczne tylko w Aktywnosciach: nie licza sie do Postepow. */
 const acts=myActivities.filter(a=>!a.manual);
 const pct=me.xpForNext?Math.round((me.xpInLevel||0)/me.xpForNext*100):0;
 $('progressLevel').textContent=`Poziom ${me.level||1} · ${me.level<=1?'Początkujący':me.level<5?'Rozkręcasz się':'Weteran'}`;
 $('levelBadgeNum').textContent=me.level||1;
 $('progressXpBar').style.width=pct+'%';
 $('progressXpText').textContent=`${me.xp||0} XP · ${Math.max(0,(me.xpForNext||0)-(me.xpInLevel||0))} XP do poziomu ${(me.level||1)+1}`;
 $('xpScaleFrom').textContent=Math.max(0,(me.xp||0)-(me.xpInLevel||0))+' XP';$('xpScaleTo').textContent=(Math.max(0,(me.xp||0)-(me.xpInLevel||0))+(me.xpForNext||100))+' XP';
 const xpDisc=d=>Math.round(acts.filter(a=>a.discipline===d).reduce((sum,a)=>sum+(+a.creditedKm||0)*(d==='bieg'?10:d==='marsz'?6:3),0));
 $('progressDiscXp').innerHTML=[['bieg','XP · BIEG'],['marsz','XP · MARSZ'],['rower','XP · ROWER']].map(([d,l])=>`<div><b>${xpDisc(d)}</b><span>${l}</span></div>`).join('');
 /* Cel tygodniowy i ostatnie 12 tygodni jak w Muse (Postepy). */
 if($('progressGoalText')){$('progressGoalText').textContent=goalKm?`${fmtShort(weekKm)} / ${goalKm} km`:`${fmtShort(weekKm)} km · brak celu`;
  $('progressGoalBar').style.width=(goalKm?Math.min(100,weekKm/goalKm*100):0)+'%';}
 if($('weeks12Chart')){const ws0=weekStart();
  const weeks=Array.from({length:12},(_,i)=>{const st=new Date(ws0);st.setDate(st.getDate()-(11-i)*7);
   const en=new Date(st);en.setDate(en.getDate()+7);
   return{st,km:acts.filter(a=>{const d=new Date(a.createdAt);return d>=st&&d<en;})
    .reduce((s,a)=>s+(+a.creditedKm||0),0)};});
  const rawMax=Math.max(0,...weeks.map(w=>w.km));const maxKm=[0.2,0.4,0.6,1,2,5,10,20,50,100].find(v=>v>=rawMax)||Math.ceil(rawMax/10)*10;
  const W=320,H=90,pad=8,step=(W-pad*2)/11;
  const pts=weeks.map((w,i)=>[pad+i*step,H-18-(w.km/maxKm)*(H-34)]);
  const months=['STY','LUT','MAR','KWI','MAJ','CZE','LIP','SIE','WRZ','PAŹ','LIS','GRU'];
  const labels=weeks.map((w,i)=>i%4===0||i===11?`<text x="${pts[i][0]}" y="${H-2}" fill="#888" font-size="9" text-anchor="middle">${months[w.st.getMonth()]}</text>`:'').join('');
  $('weeks12Chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Kilometry z ostatnich 12 tygodni">
   ${[0,.25,.5,.75,1].map(f=>`<line x1="${pad}" x2="${W-pad}" y1="${H-18-f*(H-34)}" y2="${H-18-f*(H-34)}" stroke="#262626"/><text x="${W-pad}" y="${H-22-f*(H-34)}" fill="#777" font-size="8" text-anchor="end">${fmtKm(maxKm*f)} km</text>`).join('')}
   <polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#91f423" stroke-width="2"/>
   ${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#050505" stroke="#91f423" stroke-width="2"/>`).join('')}${labels}</svg>`;}
 const ws=weekStart(),ms=new Date();ms.setDate(1);ms.setHours(0,0,0,0);
 const weekDisc=$('progressWeekDisc')?$('progressWeekDisc').value:'bieg';
 if($('progressWeekDiscIcon'))$('progressWeekDiscIcon').innerHTML=DISC_ICON[weekDisc]||DISC_ICON.bieg;
 const wk=sumActs(acts.filter(a=>new Date(a.createdAt)>=ws&&a.discipline===weekDisc));
 const mo=sumActs(acts.filter(a=>new Date(a.createdAt)>=ms));
 $('progressWeekKm').textContent=fmtKm(wk.km).replace(/,00$/,',0')+' km';
 $('progressWeekTime').textContent=Math.round(wk.sec/60)+' min';
 $('progressWeekElev').textContent=wk.elev+' m';
 const line=s=>`<div class="train-stats"><div><b>${fmtKm(s.km)}</b><span>KM</span></div><div><b>${s.count}</b><span>AKTYWNOŚCI</span></div><div><b>${fmtTime(s.sec)}</b><span>CZAS</span></div><div><b>${s.kcal}</b><span>KCAL</span></div></div>`;
 $('progressMonth').innerHTML=line(mo);
 const tot=sumActs(acts);
 $('progressTotalKm').textContent=fmtKm(me.totalKm||tot.km);
 $('progressTotalCount').textContent=acts.length;
 $('progressTotalTime').textContent=fmtTime(tot.sec);
 $('progressTotalElev').textContent=tot.elev+' m';
 const streak=me.streak||0;
 $('goldStreakNum').textContent=`${streak} ${streak===1?'dzień':'dni'} serii`;
 $('goldStreakText').textContent=streak?`Zrób dziś aktywność, żeby utrzymać serię ${streak} ${streak===1?'dzień':'dni'}.`:'Zrób dziś aktywność, żeby zacząć serię.';
 $('goldStreakRecord').textContent=me.bestStreak??streak;
 const dayNames=['PN','WT','ŚR','CZ','PT','SO','ND'],todayIdx=(new Date().getDay()+6)%7;
 const weekActive=new Set(acts.filter(a=>new Date(a.createdAt)>=ws).map(a=>(new Date(a.createdAt).getDay()+6)%7));
 $('goldStreakDays').innerHTML=dayNames.map((d,i)=>`<span>${d}<i class="${weekActive.has(i)?'on':''} ${i===todayIdx?'today':''}"></i></span>`).join('');
 $('progressStreak').textContent=me.streak||0;
 $('progressStreakText').textContent=`Rekord serii dni: ${me.bestStreak??me.streak??0}`;
 const nowD=new Date(),dim=new Date(nowD.getFullYear(),nowD.getMonth()+1,0).getDate();
 const activeDays=new Set(acts.filter(a=>{const d=new Date(a.createdAt);return d.getMonth()===nowD.getMonth()&&d.getFullYear()===nowD.getFullYear();}).map(a=>new Date(a.createdAt).getDate()));
 $('monthDots').innerHTML=Array.from({length:dim},(_,i)=>`<i class="${activeDays.has(i+1)?'on':''}"></i>`).join('');
 if($('activeDaysText'))$('activeDaysText').textContent=`${activeDays.size} ${activeDays.size===1?'aktywny dzień':'aktywnych dni'}`;
 const byDisc=d=>sumActs(acts.filter(a=>a.discipline===d));
 const longest=acts.reduce((b,a)=>(+a.creditedKm||0)>(+b?.creditedKm||0)?a:b,null);
 const fastest=acts.filter(a=>a.creditedKm>0.5&&a.durationSec>0)
  .reduce((b,a)=>!b||a.durationSec/a.creditedKm<b.durationSec/b.creditedKm?a:b,null);
 $('progressDiscRows').innerHTML=['bieg','marsz','rower'].map(d=>{const sd=byDisc(d);
   return `<div class="day-row disc-row-line"><span class="disc-row-name"><span class="disc-ic-circle">${DISC_ICON[d]}</span> ${DISC_LABEL[d]}</span><span class="muted">${sd.count} · ${fmtKm1(sd.km)} km</span></div>`;}).join('');
 $('teamCardIcon').innerHTML=emblemHtml(me.team);
 $('teamCardTitle').textContent='Drużyna '+(me.teamLabel||TEAM_LABEL[me.team]);
 const heldZones=teamTotalsFromZones().held[me.team]||0,totalZones=districtTotal();
 $('teamCardText').textContent=totalZones?`${heldZones} z ${totalZones} dzielnic ${DISC_GEN[discipline]} w Waszych rękach`:'Strefy dzielnic i wsi w Twoim regionie';
 const maxElev=acts.reduce((b,a)=>(+a.elevationGainM||0)>(+b?.elevationGainM||0)?a:b,null);
 const maxTime=acts.reduce((b,a)=>(+a.durationSec||0)>(+b?.durationSec||0)?a:b,null);
 const recRow=(icon,label,a,val)=>`<div class="day-row"><span>${icon} ${label}<br><span class="muted">${a?esc(activityTitle(a)):'–'}</span></span><b>${val}</b></div>`;
 $('recordsList').innerHTML=acts.length?
  recRow('<span class="rec-ic">'+ICON_MEDAL+'</span>','Najdłuższa aktywność',longest,longest?fmtKm(longest.creditedKm)+' km':'–')
  +recRow('<span class="rec-ic">'+ICON_MOUNTAIN+'</span>','Największe przewyższenie',maxElev,Math.round(maxElev?.elevationGainM||0)+' m')
  +recRow('<span class="rec-ic">'+ICON_CLOCK+'</span>','Najdłuższy czas ruchu',maxTime,fmtTime(maxTime?.durationSec||0))
  +recRow('<span class="rec-ic">'+DISC_ICON.bieg+'</span>','Najlepsze tempo',fastest,fastest?fmtPace(fastest.durationSec,fastest.creditedKm)+' /km':'–')
  :'Brak rekordów. Zrób pierwszy trening.';
 const earned=new Set(me.badges||[]);
 const has=(...names)=>names.some(n=>earned.has(n));
 const totalKm=me.totalKm||tot.km;
 const badgeTile=([icon,name,desc,got],cls='')=>`<div class="badge-tile ${got?'got':'locked'} ${cls}"><span class="badge-icon">${icon}</span>${got?'<span class="badge-check">✓</span>':''}<b>${esc(name)}</b><span class="badge-desc">${esc(desc)}</span></div>`;
 const held=teamTotalsFromZones().held[me.team]||0;
 $('badgesZoneSub').innerHTML=`Seria: ${streak} ${streak===1?'dzień':'dni'} · łącznie ${fmtKm(totalKm)} km<br>Twoje strefy: ${held} z ${totalZones||0}. Liczą się tylko te, w których sam byłeś, a drużyna ${TEAM_LABEL[me.team]} je trzyma.`;
 const cityGen=me.city==='Mielec'?'Mielca':(me.city||'miasta');
 const badgeCatalog=[
  ['♛','Pierwsza dzielnica','Bądź osobiście w dzielnicy, którą trzyma Twoja drużyna',held>=1||acts.some(a=>a.tookOver)],
  [ICON_TROPHY,'Władca '+cityGen,'5 dzielnic biegaczy zdobytych osobiście',held>=5],
  [FLAME,'Seria 3 dni','Aktywność 3 dni z rzędu',has('Seria 3 dni')||streak>=3],
  [FLAME,'Seria 7 dni','Aktywność 7 dni z rzędu',has('Seria 7 dni')||streak>=7],
  ['◎','Pierwsze 10 km','10 km łącznie',has('10 km')||totalKm>=10],
  [ICON_MEDAL,'Setka','100 km łącznie',has('100 km')||totalKm>=100]];
 $('badgesZoneList').innerHTML=`<div class="badge-grid">${badgeCatalog.map(b=>badgeTile(b)).join('')}</div>`;
 const premiumCatalog=[
  ['♛','Członek Premium','Aktywna subskrypcja TRAZEN Premium',!!me.premium],
  [FLAME,'Seria 14 dni','Aktywność 14 dni z rzędu',streak>=14],
  [FLAME,'Seria 30 dni','Aktywność 30 dni z rzędu',streak>=30],
  ['∞','Półmaraton','21,1 km w jednej aktywności',acts.some(a=>(+a.creditedKm||0)>=21.1)],
  [ICON_MEDAL,'Maraton','42,2 km w jednej aktywności',acts.some(a=>(+a.creditedKm||0)>=42.2)],
  [DISC_ICON.bieg,'250 kilometrów','250 km łącznie',totalKm>=250],
  [ICON_TROPHY,'500 kilometrów','500 km łącznie',totalKm>=500],
  [ICON_MOUNTAIN,'Wspinacz','500 m przewyższenia w jednej aktywności',acts.some(a=>(+a.elevationGainM||0)>=500)]];
 $('badgesPremium').innerHTML=`<div class="badge-grid">${premiumCatalog.map(b=>badgeTile([b[0],b[1],b[2],!!me.premium&&b[3]],b[3]&&me.premium&&b[1]==='Członek Premium'?'premium-got':'')).join('')}</div>`;
 $('statsList').innerHTML=['marsz','bieg','rower'].map(d=>{const s=byDisc(d);
   return `<div class="day-row"><span>${DISC_ICON[d]} ${DISC_LABEL[d]}</span><span class="muted">${s.count} akt. · <b style="color:#fff">${fmtKm(s.km)} km</b> · ${fmtTime(s.sec)}</span></div>`;}).join('')
  +`<div class="day-row"><span>Razem</span><b>${fmtKm(me.totalKm||0)} km · ${tot.count} aktywności</b></div>`;}
let avatarData=null;
$('avatarFile').onchange=()=>{const f=$('avatarFile').files[0];if(!f)return;
 const img=new Image();img.onload=()=>{const c=document.createElement('canvas');const s=Math.min(320,img.width,img.height);
  c.width=s;c.height=s;const ctx=c.getContext('2d');const side=Math.min(img.width,img.height);
  ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,s,s);
  avatarData=c.toDataURL('image/jpeg',0.82);$('avatarImg').src=avatarData;};
 img.src=URL.createObjectURL(f);};
$('pBirthDate').addEventListener('change',()=>{const a=ageFromBirth($('pBirthDate').value);if(a)$('pAge').value=a;});
$('pLanguage').addEventListener('change',()=>applyLanguage($('pLanguage').value));
$('setLanguage').addEventListener('change',()=>applyLanguage($('setLanguage').value));
$('saveProfile').onclick=async()=>{
 const body={firstName:$('pFirstName').value.trim(),lastName:$('pLastName').value.trim(),dateOfBirth:$('pBirthDate').value||null,birthDate:$('pBirthDate').value||null,
  gender:$('pGender').value,character:$('pCharacter').value,age:$('pAge').value||ageFromBirth($('pBirthDate').value),
  heightCm:$('pHeight').value,weightKg:$('pWeight').value,nationality:$('pNationality').value,
  country:$('pCountry').value,city:$('pCity').value,language:$('pLanguage').value};
 if(avatarData)body.avatar=avatarData;
 $('saveProfile').disabled=true;
 try{let d,note='';
  try{d=await api('/api/users/profile',{method:'POST',body:JSON.stringify(body)});}
  catch(e){if(e.status!==404&&e.status!==405)throw e;
   d=await api('/api/profile',{method:'POST',body:JSON.stringify(body)});
   note='';}
  me=d.user||me;avatarData=null;applyLanguage(me.language||body.language);renderProfile();
  $('profileMsg').textContent='Profil zapisany.'+note;
  if(me.city&&!sharing&&!viewCenter)previewCity(me.city,me.country||'Polska',{silent:true,ownRegion:true});
 }catch(e){$('profileMsg').textContent=e.message;}
 $('saveProfile').disabled=false;};
$('saveSettings').onclick=async()=>{
 const settings={voice:$('setVoice').checked,vibration:$('setVibration').checked,routePrivate:$('setRoutePrivate').checked,
  location:$('setLocation').checked,notifications:$('setNotifications').checked,marketing:$('setMarketing').checked,
  wakeLock:$('setWakeLock').checked,units:$('setUnits').value};
 localStorage.setItem('trazen_settings_'+me.id,JSON.stringify(settings));
 me.settings={...me.settings,...settings};
 applyLanguage($('setLanguage').value);
 if(settings.notifications&&'Notification'in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
 if(settings.location&&!sharing)$('gpsBtn').click();
 if(!settings.location)api('/api/presence',{method:'POST',body:JSON.stringify({share:false})}).catch(()=>{});
 try{const d=await api('/api/profile',{method:'POST',body:JSON.stringify({settings,language:$('setLanguage').value})});
  me=d.user;me.settings={...settings,...(me.settings||{})};renderProfile();
  $('settingsMsg').textContent='Ustawienia zapisane.';
 }catch(e){$('settingsMsg').textContent='Ustawienia zapisane na tym urządzeniu. Serwer: '+e.message;}};
$('changeNameBtn').onclick=async()=>{try{await api('/api/profile/paid-change',{method:'POST',body:JSON.stringify({kind:'username'})});}
 catch(e){$('profileMsg').textContent=e.message;}};
$('changeTeamBtn').onclick=async()=>{try{await api('/api/profile/paid-change',{method:'POST',body:JSON.stringify({kind:'team'})});}
 catch(e){$('profileMsg').textContent=e.message;}};
async function refreshShop(){if(!me)return;
 try{const d=await api('/api/shop');me=d.user;renderProfile();
  const eq=d.skins.find(x=>x.equipped);
  if(eq)$('wardrobeStageCaption').textContent=`${eq.name} · założony`;
  $('adLimitText').textContent=`Limit ${d.ad.limit} dziennie · zostało dziś: ${Math.max(0,d.ad.limit-d.ad.used)}/${d.ad.limit}`;
  $('wardrobe').innerHTML=d.skins.map(s=>{const price=me.premium?(s.pricePremium??Math.round(s.price*0.8)):s.price;const missing=Math.max(0,price-(me.trazki||0));
   return `<div class="card skin-card" data-preview-skin="${s.id}" role="button" tabindex="0" aria-label="Przymierz: ${esc(s.name)}">${trazekHtml(me.character,s.id,{small:true,live:s.equipped})}<b>${esc(s.name)}</b>
   <p class="muted">${s.owned?'Posiadasz':me.moderator||!s.price?'Darmowy':coinZ(price+' TRAZKÓW')+(me.premium?' (Premium -20%)':'')+(missing?` · brakuje Ci ${missing}`:'')}</p>
   <button class="${s.equipped?'btn2':'btn'}" data-skin="${s.id}" data-price="${price}" data-name="${esc(s.name)}" ${s.equipped?'disabled':''}>${s.equipped?'Założony':s.owned||me.moderator||!s.price?'Załóż':'Kup i załóż'}</button></div>`;}).join('');
  document.querySelectorAll('[data-preview-skin]').forEach(card=>{const preview=()=>{const s=d.skins.find(x=>x.id===card.dataset.previewSkin);if(!s)return;
    $('wardrobeStage').innerHTML=trazekHtml(me.character,s.id,{whole:true,live:true});
    $('wardrobeStageCaption').textContent=s.equipped?`${s.name} · założony`:`Przymierzasz: ${s.name}`;};
   card.onclick=e=>{if(!e.target.closest('[data-skin]'))preview();};
   card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();preview();}};});
  document.querySelectorAll('[data-skin]').forEach(b=>b.onclick=async()=>{
   const s=d.skins.find(x=>x.id===b.dataset.skin);
   if(s&&!s.owned&&!me.moderator&&s.price&&!confirm(`Kupić ${s.name} za ${b.dataset.price} TRAZKÓW? Saldo po zakupie: ${(me.trazki||0)-(+b.dataset.price)} TRAZKÓW.`))return;
   try{const r=await api('/api/shop/skin',{method:'POST',body:JSON.stringify({skinId:b.dataset.skin})});
    me=r.user;renderProfile();refreshShop();refreshRanking();}
   catch(e){alert(e.message);}});
  $('packs').innerHTML=d.packs.map(p=>`<div class="pack"><span class="coin-z">Z</span><div class="grow"><b>${p.trazki} TRAZKÓW</b><br><span class="muted">${esc(p.price)}</span></div><button class="btn2 smallbtn" data-pack="${p.trazki}">Kup</button></div>`).join('');
  document.querySelectorAll('[data-pack]').forEach(b=>b.onclick=async()=>{
   try{await api('/api/shop/pack',{method:'POST',body:JSON.stringify({trazki:+b.dataset.pack})});$('packMsg').textContent='Pakiet dodany do salda.';refreshShop();}
   catch(e){$('packMsg').textContent=e.message;}});
  document.querySelector('.ad-card')?.classList.toggle('hidden',d.ad.enabled===false);
  $('adBtn').textContent='Obejrzyj';
  $('adBtn').disabled=adRunning||d.ad.used>=d.ad.limit;$('adBtn').style.opacity=d.ad.used>=d.ad.limit?0.45:1;
 }catch(e){$('wardrobe').innerHTML=`<p class="err">Nie udało się pobrać garderoby: ${esc(e.message)}</p><button class="btn2" onclick="refreshShop()">Spróbuj ponownie</button>`;$('packs').innerHTML='';}}
let adRunning=false;
$('adBtn').onclick=()=>{if(adRunning)return;adRunning=true;let left=5;$('adBtn').disabled=true;$('adMsg').textContent=`Reklama testowa: ${left} s`;
 const t=setInterval(async()=>{left--;if(left>0){$('adMsg').textContent=`Reklama testowa: ${left} s`;return;}
  clearInterval(t);
  try{const d=await api('/api/shop/ad',{method:'POST',body:'{}'});me=d.user;renderProfile();
   $('adMsg').textContent=`+5 TRAZKÓW. Dziś ${d.used}/${d.limit}.`;}
  catch(e){$('adMsg').textContent=e.message;}adRunning=false;refreshShop();},1000);};
document.querySelectorAll('[data-premium]').forEach(b=>b.onclick=async()=>{
 try{await api('/api/premium',{method:'POST',body:JSON.stringify({plan:b.dataset.premium})});}
 catch(e){$('premiumMsg').textContent=e.message;}});
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('on',x===b));
 for(const n of['plan','chat','stats','routes'])$('tool-'+n).classList.toggle('hidden',n!==b.dataset.tool);
 if(b.dataset.tool==='stats')renderPremiumStats();});
function premiumError(e){return e.status===404?'To narzędzie Premium jest jeszcze niedostępne. Nic nie pobrano.'
 :e.status===402||e.status===403?'To narzędzie wymaga aktywnego Premium. Serwer: '+e.message
 :'Błąd narzędzia Premium: '+e.message;}
$('planBtn').onclick=async()=>{$('planOut').textContent='Układam plan...';
 try{const d=await apiFirst(['/api/premium/tools','/api/premium/training-plan'],{method:'POST',body:JSON.stringify({tool:'plan',
   discipline:$('planDisc').value,level:$('planLevel').value,daysPerWeek:+$('planDays').value,
   goal:($('planGoalKm').value||goalKm||10)+'k',goalKm:+$('planGoalKm').value||goalKm})});
  const plan=d.plan||d.result||d.text||d;
  $('planOut').innerHTML=typeof plan==='string'?esc(plan).replace(/\n/g,'<br>')
   :plan.planWeeks?`<b style="color:#fff">Plan ${esc(plan.goalLabel||'')} · ${plan.weeks} tygodni · ${plan.daysPerWeek} dni/tydzień</b>`
     +plan.planWeeks.slice(0,4).map(w=>`<div class="day-row"><span>Tydzień ${w.week}</span><b>${fmtKm(w.totalKm)} km</b></div>`
       +w.sessions.map(x=>`<div class="day-row"><span class="muted">${esc(x.type)}</span><span>${x.km?fmtKm(x.km)+' km':''}</span></div>`).join('')).join('')
     +(plan.planWeeks.length>4?`<p class="muted">...i ${plan.planWeeks.length-4} kolejnych tygodni. ${esc(plan.note||'')}</p>`:'')
   :Array.isArray(plan)?plan.map(x=>`<div class="day-row"><span>${esc(x.day||x.name||'Trening')}</span><b>${esc(x.description||x.km||'')}</b></div>`).join('')
   :esc(JSON.stringify(plan));
 }catch(e){$('planOut').innerHTML=`<span class="err">${esc(premiumError(e))}</span>`;}};
$('chatBtn').onclick=async()=>{const text=$('chatInput').value.trim();if(!text)return;
 $('chatLog').innerHTML+=`<div class="me">${esc(text)}</div>`;$('chatInput').value='';
 $('chatLog').scrollTop=$('chatLog').scrollHeight;$('chatMsg').textContent='Czat AI pisze...';
 try{const d=await apiFirst(['/api/premium/chat','/api/premium/coach'],{method:'POST',body:JSON.stringify({message:text})});
  $('chatLog').innerHTML+=`<div class="ai">${esc(d.reply||d.answer||d.text||'Brak odpowiedzi serwera.')}</div>`;
  $('chatMsg').textContent='';
 }catch(e){$('chatMsg').textContent=premiumError(e);}
 $('chatLog').scrollTop=$('chatLog').scrollHeight;};
$('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('chatBtn').click();});
function renderPremiumStats(){if(!me||!$('premiumStats'))return;
 if(!me.premium){$('premiumStats').innerHTML='<p class="muted">Zaawansowane statystyki są częścią Premium. Darmowe zostają strefy, drużyny, rankingi i znajomi.</p>';return;}
 const all=sumActs(myActivities.filter(a=>!a.manual));
 $('premiumStats').innerHTML=`<div class="train-stats"><div><b>${fmtKm(all.km)}</b><span>km razem</span></div>
  <div><b>${all.count}</b><span>Treningów</span></div><div><b>${fmtTime(all.sec)}</b><span>Czas</span></div>
  <div><b>${all.kcal}</b><span>kcal</span></div></div>
  <p class="muted">Średnie tempo: ${fmtPace(all.sec,all.km)} /km · seria ${me.streak||0} dni · poziom ${me.level||1} · ${me.xp||0} XP. Liczone z Twoich aktywności na tym koncie.</p>`;}
$('statsBtn').onclick=async()=>{renderPremiumStats();$('statsMsg').textContent='Pobieram zaawansowane statystyki Premium...';
 try{let d;
  try{d=await api('/api/premium/tools',{method:'POST',body:JSON.stringify({tool:'stats'})});}
  catch(e){if(e.status!==404)throw e;d=await api('/api/premium/stats');}
  $('statsMsg').textContent=d.text||d.message||'Zaawansowane statystyki Premium z serwera poniżej.';
  if(d.stats){renderPremiumStats();$('premiumStats').innerHTML+=`<p class="muted">Prognoza miesiąca: ${fmtKm(d.stats.projectedMonthKm||0)} km · ostatnie 8 tygodni: ${(d.stats.last8Weeks||[]).map(w=>fmtKm(w.km)).join(' / ')} km.</p>`;}
 }catch(e){$('statsMsg').textContent=premiumError(e)+' Powyżej statystyki policzone lokalnie z Twoich aktywności.';}};
$('routeBtn').onclick=async()=>{const from=$('routeFrom').value.trim();
 if(!from&&!pos){$('routeOut').textContent='Podaj start trasy albo włącz lokalizację.';return;}
 $('routeOut').textContent='Planuję trasę...';
 try{const points=[];
  if(from){const g=await geocodeCity(from,me.country||'Polska');points.push({lat:g.lat,lng:g.lng,name:from});}
  else if(pos)points.push({lat:pos.lat,lng:pos.lng,name:'Start GPS'});
  const to=$('routeTo').value.trim();
  if(to){const g=await geocodeCity(to,me.country||'Polska');points.push({lat:g.lat,lng:g.lng,name:to});}
  else if(points.length){const km=+$('routeKm').value||5;
   points.push({lat:points[0].lat+km/222,lng:points[0].lng+km/222,name:'Pętla ok. '+km+' km'});
   points.push({...points[0]});}
  const d=await apiFirst(['/api/routes/plan','/api/premium/route-plan'],{method:'POST',body:JSON.stringify({
   name:from&&to?from+' → '+to:'Moja trasa',points,from,to,distanceKm:+$('routeKm').value||null,
   discipline:$('routeDisc').value,lat:pos?.lat,lng:pos?.lng})});
  const r=d.routePlan||d.route||d;
  $('routeOut').innerHTML=`<b style="color:#fff">${esc(r.name||'Zaplanowana trasa')}</b><br>${esc(r.description||r.text||'')}`
   +(r.distanceKm?`<br>Dystans w linii prostej między punktami: ${fmtKm(r.distanceKm)} km`:'')
   +(r.estimatedDurationSec?`<br>Szacowany czas: ${fmtTime(r.estimatedDurationSec)}`:'')
   +(Array.isArray(r.points)?'<br>'+r.points.map(w=>esc(w.name||'punkt')).join(' → '):'');
 }catch(e){$('routeOut').innerHTML=`<span class="err">${esc(e.status===404?'Planowanie tras jest jeszcze niedostępne.':premiumError(e))}</span>`;}};
$('redeemBtn').onclick=async()=>{
 try{const d=await api('/api/codes/redeem',{method:'POST',body:JSON.stringify({code:$('redeemCode').value})});
  me=d.user;renderProfile();$('codeMsg').textContent=d.message;}
 catch(e){$('codeMsg').textContent=e.message;}};
$('createCodeBtn').onclick=async()=>{
 try{const d=await api('/api/codes/create',{method:'POST',body:JSON.stringify({code:$('newCode').value,
   trazki:+$('newCodeTrazki').value,premiumDays:+$('newCodePremium').value,limit:+$('newCodeLimit').value})});
  $('codeMsg').textContent=`Utworzono kod ${d.code.code}.`;}
 catch(e){$('codeMsg').textContent=e.message;}};
$('deleteBtn').onclick=async()=>{
 if(!confirm('Na pewno usunąć konto? Tej operacji nie cofniesz.'))return;
 try{await api('/api/account/delete',{method:'POST',body:JSON.stringify({password:$('deletePassword').value})});
  localStorage.removeItem(trainingKey());location.reload();}
 catch(e){$('deleteMsg').textContent=e.message;}};

/* ===== start ===== */
applyLanguage(lang);
showAuth(localStorage.getItem('trazen_seen')?'loginView':'welcomeView');
const splashAt=Date.now();
api('/api/me').then(d=>{if(d.user){me=d.user;enterApp();}
 else setTimeout(hideSplash,Math.max(0,900-(Date.now()-splashAt)));})
 .catch(()=>setTimeout(hideSplash,900));
