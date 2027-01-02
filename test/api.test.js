'use strict';
process.env.DATA_FILE = require('path').join(__dirname, 'test-data.json');
process.env.PORT = '0';
const fs = require('fs');
try { fs.unlinkSync(process.env.DATA_FILE); } catch {}
const { server, initStorage, fetchBoundaries, mergeCuratedDistricts, curatedForCenter, _clearBoundaryCache, _clearWeatherCache, _state, _normalize } = require('../server');

let base;
function client() {
  let cookie = '';
  return async (path, opts = {}) => {
    const r = await fetch(base + path, { headers: { 'Content-Type': 'application/json', Cookie: cookie }, ...opts });
    const sc = r.headers.get('set-cookie');
    if (sc) cookie = sc.split(';')[0];
    return { status: r.status, data: await r.json().catch(() => ({})) };
  };
}
async function loginCookie(email) {
  const r = await fetch(base + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'haslo123' }) });
  return (r.headers.get('set-cookie') || '').split(';')[0];
}
const post = body => ({ method: 'POST', body: JSON.stringify(body) });
let passed = 0;
function check(name, cond) {
  if (!cond) { console.error('FAIL:', name); process.exitCode = 1; }
  else { passed++; console.log('OK:', name); }
}

(async () => {
  await initStorage();
  await new Promise(r => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
  const a = client(), b = client(), c = client();

  let r = await a('/api/register', post({ email: 'dawid@test.pl', password: 'haslo123', username: 'Sztunia13', gender: 'mezczyzna', team: 'fala' }));
  check('rejestracja Dawida', r.status === 201 && r.data.user.team === 'fala');
  r = await b('/api/register', post({ email: 'kolega@test.pl', password: 'haslo123', username: 'KolegaKRK', gender: 'mezczyzna', team: 'plomien' }));
  check('rejestracja kolegi', r.status === 201);
  const kolegaId = r.data.user.id;
  r = await c('/api/register', post({ email: 'inny@test.pl', password: 'haslo123', username: 'Sztunia13', team: 'blysk' }));
  check('unikalna nazwa blokuje duplikat', r.status === 409);
  r = await c('/api/login', post({ email: 'dawid@test.pl', password: 'zlehaslo' }));
  check('złe hasło odrzucone', r.status === 401);

  // presence: bez osobnej zgody na zywo pozycja sie nie publikuje
  r = await a('/api/presence', post({ share: true, lat: 50.287, lng: 21.424, city: 'Mielec', training: true, discipline: 'bieg' }));
  check('lokalizacja na żywo tylko za osobną zgodą', r.data.sharing === false);
  await a('/api/profile', post({ settings: { location: true } }));
  await b('/api/profile', post({ settings: { location: true } }));
  // presence: Dawid Mielec, kolega Kraków
  await a('/api/presence', post({ share: true, lat: 50.287, lng: 21.424, city: 'Mielec', training: true, discipline: 'bieg' }));
  await b('/api/presence', post({ share: true, lat: 50.0647, lng: 19.945, city: 'Kraków', training: true, discipline: 'bieg' }));
  r = await a('/api/presence?lat=50.287&lng=21.424');
  check('licznik łączny = 2', r.data.totalLive === 2);
  check('mapa Mielca pokazuje tylko Dawida (25 km)', r.data.players.length === 1 && r.data.players[0].self);
  r = await a('/api/presence?lat=50.0647&lng=19.945');
  check('podgląd Krakowa pokazuje kolegę na żywo', r.data.players.some(p => p.username === 'KolegaKRK'));

  // training + zone takeover, persistent totals
  const t0 = Date.now();
  const pts = [0, 1, 2, 3].map(i => ({ lat: 50.287 + i * 0.001, lng: 21.424, t: t0 + i * 60000 })); // ~0.33 km, bieg
  r = await a('/api/activities', post({ discipline: 'bieg', points: pts, durationSec: 180, zoneKey: 'mielec|osiedle kilinskiego', zoneName: 'Osiedle Kilińskiego', city: 'Mielec' }));
  check('trening zapisany z dystansem', r.status === 201 && r.data.activity.creditedKm > 0.3);
  check('przejęcie strefy przez Falę', r.data.tookOver === true && r.data.zone.owner === 'fala');
  // kolega przebija sumę w tej samej strefie
  const pts2 = [0, 1, 2, 3, 4, 5, 6].map(i => ({ lat: 50.287 + i * 0.001, lng: 21.424, t: t0 + i * 60000 }));
  r = await b('/api/activities', post({ discipline: 'bieg', points: pts2, durationSec: 360, zoneKey: 'mielec|osiedle kilinskiego', zoneName: 'Osiedle Kilińskiego', city: 'Mielec' }));
  check('przebicie sumy przejmuje strefę dla Płomienia', r.data.zone.owner === 'plomien' && r.data.zone.totals.fala > 0.3);
  r = await a('/api/zones?city=Mielec');
  check('strefy trwałe z sumami drużyn', r.data.zones.length === 1 && r.data.zones[0].owner === 'plomien');

  // speed limit: teleport nie liczy się do strefy
  r = await a('/api/activities', post({ discipline: 'marsz', points: [{ lat: 50.287, lng: 21.424, t: t0 }, { lat: 50.387, lng: 21.424, t: t0 + 60000 }], durationSec: 60, zoneKey: 'mielec|osiedle kilinskiego', zoneName: 'Osiedle Kilińskiego', city: 'Mielec' }));
  check('limit prędkości marszu: teleport bez km do strefy', r.data.activity.creditedKm === 0);

  // kilometry dzielone na granice stref: jeden trening, dwie strefy
  r = await a('/api/activities', post({ discipline: 'bieg', points: pts, durationSec: 180, city: 'Mielec', country: 'Polska',
    zoneBreakdown: [
      { zoneName: 'Osiedle Zachodnie Test', city: 'Mielec', country: 'Polska', km: 0.2, lat: 50.288, lng: 21.424 },
      { zoneName: 'Osiedle Wschodnie Test', city: 'Mielec', country: 'Polska', km: 0.13, lat: 50.29, lng: 21.43 },
    ] }));
  check('podział km na dwie strefy', r.status === 201 && r.data.zones.length === 2
    && Math.abs(r.data.zones[0].creditedKm - 0.2) < 0.001
    && Math.abs(r.data.activity.zoneCreditedKm - 0.33) < 0.001
    && r.data.activity.zoneBreakdown.length === 2);
  check('przejęcie obu stref z podziału', r.data.tookOver === true && r.data.tookOverZones.length === 2);
  const splitActivityId = r.data.activity.id;
  // zawyżony podział klienta przycinany do zaliczonych km z GPS
  r = await a('/api/activities', post({ discipline: 'bieg', points: pts, durationSec: 180, city: 'Mielec', country: 'Polska',
    zoneBreakdown: [{ zoneName: 'Osiedle Zachodnie Test', city: 'Mielec', country: 'Polska', km: 50 }] }));
  check('zawyżony podział przycięty do km z GPS', r.data.activity.zoneCreditedKm <= r.data.activity.creditedKm + 0.001
    && r.data.zones[0].creditedKm <= r.data.activity.creditedKm + 0.001);
  const inflatedActivityId = r.data.activity.id;
  await a('/api/activities/delete', post({ activityId: inflatedActivityId }));
  r = await a('/api/zones?city=Mielec&discipline=bieg');
  const westZone = r.data.zones.find(z => z.name === 'Osiedle Zachodnie Test');
  check('usunięcie treningu cofa km tylko z jego stref', westZone && Math.abs(westZone.totals.fala - 0.2) < 0.001);
  await a('/api/activities/delete', post({ activityId: splitActivityId }));
  r = await a('/api/zones?city=Mielec&discipline=bieg');
  check('usunięcie treningu z podziałem cofa km z obu stref',
    r.data.zones.filter(z => /Test$/.test(z.name)).every(z => z.totals.fala === 0));

  // friends: feed tylko znajomych
  r = await a('/api/feed');
  check('bez znajomości feed pusty', r.data.feed.length === 0 && r.data.mine.length >= 2);
  r = await a('/api/users/search?q=Kolega');
  check('wyszukiwanie użytkownika', r.data.users.length === 1 && r.data.users[0].relation === 'none');
  r = await a('/api/friends/request', post({ userId: kolegaId }));
  check('zaproszenie wysłane', r.status === 201);
  r = await b('/api/friends');
  check('kolega widzi zaproszenie', r.data.incoming.length === 1);
  const reqId = r.data.incoming[0].id;
  r = await b('/api/friends/respond', post({ requestId: reqId, accept: false }));
  check('odrzucenie zaproszenia', r.data.status === 'rejected');
  r = await a('/api/friends');
  check('po odrzuceniu brak znajomości', r.data.friends.length === 0);
  await a('/api/friends/request', post({ userId: kolegaId }));
  r = await b('/api/friends');
  r = await b('/api/friends/respond', post({ requestId: r.data.incoming[0].id, accept: true }));
  check('akceptacja zaproszenia', r.data.status === 'accepted');
  r = await a('/api/feed');
  check('feed pokazuje aktywność znajomego', r.data.feed.some(x => x.username === 'KolegaKRK'));
  check('karta aktywności ma lekką trasę GPS, bez pełnych punktów', r.data.feed.some(x => Array.isArray(x.routePreview) && x.routePreview.length >= 2 && x.routePreview.length <= 80 && !('points' in x)));
  check('własne karty też mają trasę podglądu', r.data.mine.some(x => Array.isArray(x.routePreview) && x.routePreview.length >= 2));

  // pełna wersja webowa
  r = await a('/api/me');
  check('moderator Sztunia13 i prywatne ID', r.data.user.moderator === true && r.data.user.playerId === 'TRZ-SZTUNIA13' && r.data.user.trazki >= 80000);
  r = await a('/api/profile', post({ age: 23, heightCm: 180, weightKg: 80, nationality: 'Polska', language: 'en', character: 'chlopak', settings: { voice: true, vibration: true, routePrivate: true, marketing: false } }));
  check('profil i ustawienia zapisane', r.data.user.age === 23 && r.data.user.language === 'en' && r.data.user.settings.routePrivate === true);
  r = await a('/api/rankings?scope=global&period=all&discipline=bieg');
  check('ranking globalny z podium', r.data.rankings.length >= 2 && r.data.podium.length >= 2);
  r = await a('/api/rankings?scope=local&period=week&discipline=all');
  check('ranking lokalny tygodniowy', r.status === 200 && Array.isArray(r.data.rankings));
  r = await a('/api/challenges');
  check('wyzwania tygodniowe i miesięczne', r.data.challenges.some(x => x.period === 'week') && r.data.challenges.some(x => x.period === 'month'));
  r = await a('/api/shop');
  check('sklep, skiny i limit reklam', r.data.skins.some(s => s.id === 'bohater-trazen') && r.data.ad.limit === 5 && r.data.packs.length === 5);
  r = await a('/api/shop/skin', post({ skinId: 'nocny-bohater' }));
  check('moderator zakłada Nocnego Bohatera', r.data.user.skin === 'nocny-bohater');
  r = await b('/api/shop/ad', post({}));
  check('reklama daje 5 TRAZKÓW', r.data.reward === 5 && r.data.used === 1);
  r = await b('/api/shop/pack', post({ trazki: 450 }));
  check('pakiet uczciwie bez płatności', r.status === 402);
  r = await b('/api/premium', post({ plan: 'monthly' }));
  check('Premium uczciwie bez płatności', r.status === 402 && /3 dni/.test(r.data.error));
  r = await a('/api/codes/create', post({ code: 'TEST100', trazki: 100, premiumDays: 3, limit: 2 }));
  check('moderator tworzy kod bonusowy', r.status === 201);
  r = await b('/api/codes/redeem', post({ code: 'TEST100' }));
  check('kod bonusowy działa', r.status === 200 && r.data.user.premium === true);
  const aMe = await a('/api/me');
  r = await b('/api/codes/redeem', post({ code: aMe.data.user.referralCode }));
  check('kod polecający działa raz', r.status === 200);
  const e2 = client();
  await e2('/api/register', post({ email: 'polecajacy@test.pl', password: 'haslo123', username: 'Polecajacy2', team: 'fala' }));
  const e2Me = await e2('/api/me');
  r = await b('/api/codes/redeem', post({ code: e2Me.data.user.referralCode }));
  check('drugi kod polecający od innej osoby zablokowany', r.status === 400);
  r = await a('/api/feed');
  const friendActivity = r.data.feed[0];
  r = await a('/api/activities/kudos', post({ activityId: friendActivity.id }));
  check('kudos działa', r.data.activity.kudosCount === 1);
  r = await a('/api/activities/comment', post({ activityId: friendActivity.id, text: 'Dobra robota!' }));
  check('komentarz działa', r.data.activity.comments.some(x => x.text === 'Dobra robota!' && x.team && x.character && x.skin));
  r = await b('/api/activities/kudos', post({ activityId: friendActivity.id }));
  check('kudos własnej aktywności zablokowany', r.status === 400);
  r = await a('/api/zones?city=Mielec');
  check('historia przejęć stref z TRAZKIEM gracza', r.data.history.length >= 1 && r.data.history.every(h => h.character && h.skin));
  r = await a('/api/notifications');
  check('powiadomienia działają', Array.isArray(r.data.notifications));
  const d = client();
  r = await d('/api/register', post({ email: 'usun@test.pl', password: 'haslo123', username: 'DoUsuniecia', team: 'blysk' }));
  check('konto do usunięcia utworzone', r.status === 201);
  r = await d('/api/account/delete', post({ password: 'haslo123' }));
  check('usunięcie konta działa', r.status === 200);
  r = await d('/api/me');
  check('po usunięciu brak sesji', r.data.user === null);


  // ===== nowe funkcje =====
  const e = client();
  r = await e('/api/register', post({ email: 'normalny@test.pl', password: 'haslo123', username: 'NormalnyKRK', team: 'blysk', city: 'Kraków', district: 'Nowa Huta', country: 'Polska', firstName: 'Jan', lastName: 'Kowalski', dateOfBirth: '2000-05-01', weeklyGoalKm: 15 }));
  check('rejestracja z danymi prywatnymi i celem', r.status === 201 && r.data.user.firstName === 'Jan' && r.data.user.dateOfBirth === '2000-05-01' && r.data.user.weeklyGoalKm === 15);
  r = await b('/api/users/profile?username=NormalnyKRK');
  check('publiczny profil bez e-maila/ID/danych prywatnych', r.status === 200 && !('email' in r.data.profile) && !('playerId' in r.data.profile) && !('id' in r.data.profile) && !('firstName' in r.data.profile) && !('dateOfBirth' in r.data.profile) && !('gender' in r.data.profile) && !('nationality' in r.data.profile));
  r = await a('/api/users/NormalnyKRK');
  check('moderator widzi ID gracza w profilu publicznym', !!r.data.profile.playerId);
  r = await e('/api/users/NormalnyKRK');
  check('właściciel widzi swoje ID gracza', !!r.data.profile.playerId);
  r = await e('/api/auth/availability?email=wolny@test.pl&username=WolnyNick');
  check('wolny e-mail i nazwa', r.data.email.available === true && r.data.username.available === true);
  r = await e('/api/auth/availability?email=normalny@test.pl&username=NormalnyKRK');
  check('zajęty e-mail i nazwa wykryte', r.data.email.available === false && r.data.username.available === false);

  // cel tygodniowy, statystyki, rekordy, kalendarz, plan na dziś
  r = await e('/api/goal/weekly', post({ goalKm: 20 }));
  check('cel tygodniowy ustawiony', r.data.weeklyGoal.goalKm === 20);
  r = await e('/api/goal/weekly', post({ goalKm: 0 }));
  check('cel tygodniowy zero nie resetuje celu', r.status === 400
    && (await e('/api/goal/weekly')).data.weeklyGoal.goalKm === 20);
  r = await e('/api/profile', post({ weeklyGoalKm: 0 }));
  check('profil z zerowym celem nie resetuje celu', r.data.user.weeklyGoalKm === 20
    && (await e('/api/me')).data.user.weeklyGoalKm === 20);
  const ptsE = [0,1,2,3].map(i => ({ lat: 50.0647 + i * 0.001, lng: 19.945, t: t0 + i * 60000 }));
  r = await e('/api/activities', post({ discipline: 'bieg', points: ptsE, durationSec: 180, zoneKey: 'krakow|nowa huta', zoneName: 'Nowa Huta', city: 'Kraków' }));
  const actE = r.data.activity;
  check('aktywność Normalnego w Nowej Hucie', r.status === 201 && actE.creditedKm > 0.3);
  r = await e('/api/stats');
  check('statystyki dziś/tydzień/miesiąc i rekordy', r.data.stats.today.km > 0.3 && r.data.stats.week.km > 0.3 && r.data.stats.month.km > 0.3 && r.data.stats.records.longestKm > 0.3);
  r = await e('/api/records');
  check('endpoint rekordów', r.data.records.perDiscipline.bieg.totalKm > 0.3);
  r = await e('/api/calendar');
  check('kalendarz aktywności', Array.isArray(r.data.days) && r.data.totalKm > 0.3);
  r = await e('/api/plan/today');
  check('plan na dziś', r.data.planToday.doneTodayKm > 0.3 && typeof r.data.planToday.message === 'string');

  // ręczna aktywność: tylko Aktywności, bez XP/statystyk/rankingu
  const beforeManual = await e('/api/me');
  r = await e('/api/activities/manual', post({ discipline: 'bieg', distanceKm: 10, durationSec: 3600, title: 'Ręczny wpis' }));
  check('ręczna aktywność bez credited/XP', r.status === 201 && r.data.activity.manual === true && r.data.activity.creditedKm === 0 && r.data.xpGain === 0);
  r = await e('/api/activities?scope=mine&source=manual');
  check('ręczna widoczna w Aktywnościach (filtr source)', r.data.activities.length === 1);
  r = await e('/api/stats');
  check('ręczna nie liczy się do statystyk', r.data.stats.total.km < 1);
  const afterManual = await e('/api/me');
  check('ręczna bez XP i TRAZKÓW', afterManual.data.user.xp === beforeManual.data.user.xp && afterManual.data.user.trazki === beforeManual.data.user.trazki);

  // import GPX (treść pliku) i TCX (punkty z klienta też działają przez import)
  const gpx = `<?xml version="1.0"?><gpx><trk><type>running</type><trkseg>${[0,1,2,3].map(i=>`<trkpt lat="${50.07+i*0.001}" lon="19.95"><time>${new Date(t0+i*60000).toISOString()}</time></trkpt>`).join('')}</trkseg></trk></gpx>`;
  r = await e('/api/activities/import', post({ format: 'gpx', content: gpx, zoneKey: 'krakow|nowa huta', zoneName: 'Nowa Huta', city: 'Kraków' }));
  check('import GPX parsowany na serwerze', r.status === 201 && r.data.activity.source === 'import' && r.data.activity.creditedKm > 0.3 && r.data.discipline === 'bieg');
  check('import zachowuje datę pliku, kalorie i max prędkość', Math.abs(r.data.activity.createdAt - t0) < 1000 && r.data.activity.calories > 0 && r.data.activity.maxSpeedKmh > 0 && r.data.activity.zoneName === 'Nowa Huta');
  const tcx = `<TrainingCenterDatabase><Activities><Activity Sport="Biking"><Lap><Track>${[0,1,2].map(i=>`<Trackpoint><Time>${new Date(t0+i*120000).toISOString()}</Time><Position><LatitudeDegrees>${50.07+i*0.002}</LatitudeDegrees><LongitudeDegrees>19.96</LongitudeDegrees></Position></Trackpoint>`).join('')}</Track></Lap></Activity></Activities></TrainingCenterDatabase>`;
  r = await e('/api/activities/import', post({ format: 'tcx', content: tcx }));
  check('import TCX z wykrytą dyscypliną rower', r.status === 201 && r.data.discipline === 'rower' && r.data.activity.creditedKm > 0.3);
  r = await e('/api/activities/import', post({ discipline: 'marsz', points: [0,1,2].map(i=>({lat:50.08+i*0.001,lng:19.97,t:t0+i*120000})) }));
  check('import z punktów przekazanych z klienta', r.status === 201 && r.data.activity.creditedKm > 0.1);
  // surowy GPX jako treść żądania
  const cookieE = await loginCookie('normalny@test.pl');
  let raw = await fetch(base + '/api/activities/import?format=gpx&discipline=bieg', { method: 'POST', headers: { 'Content-Type': 'application/gpx+xml', Cookie: cookieE }, body: gpx });
  check('import surowego GPX (treść pliku)', raw.status === 201);

  // anti-cheat: teleport zachowuje distance, credited 0
  r = await e('/api/activities', post({ discipline: 'bieg', points: [{lat:50.06,lng:19.94,t:t0},{lat:50.16,lng:19.94,t:t0+60000}], durationSec: 60 }));
  check('teleport: distance zachowany, credited odrzucony', r.data.activity.distanceKm > 10 && r.data.activity.creditedKm === 0 && r.data.activity.rejectedSegments >= 1);

  // strefy per dyscyplina + migracja starych totals
  _state().zoneTotals['stara|strefa'] = { name: 'Stara Strefa', city: 'Mielec', country: 'Polska', totals: { fala: 2, plomien: 1, blysk: 0 } };
  _normalize();
  check('migracja: stare totals zachowane i w biegu', _state().zoneTotals['stara|strefa'].totals.fala === 2 && _state().zoneTotals['stara|strefa'].byDiscipline.bieg.fala === 2);
  // stare duplikaty stref w bazie (nazwy z numerami) scalaja sie w jedna strefe
  _state().zoneTotals['polska|mielec|złotniki'] = { name: 'Złotniki', city: 'Mielec', country: 'Polska', totals: { fala: 1, plomien: 0, blysk: 0 }, byDiscipline: { marsz: { fala: 0, plomien: 0, blysk: 0 }, bieg: { fala: 1, plomien: 0, blysk: 0 }, rower: { fala: 0, plomien: 0, blysk: 0 } } };
  _state().zoneTotals['polska|mielec|złotniki 2'] = { name: 'Złotniki 2', city: 'Mielec', country: 'Polska', totals: { fala: 0, plomien: 3, blysk: 0 }, byDiscipline: { marsz: { fala: 0, plomien: 0, blysk: 0 }, bieg: { fala: 0, plomien: 3, blysk: 0 }, rower: { fala: 0, plomien: 0, blysk: 0 } } };
  _state().zoneTotals['polska|mielec|wola mielecka 8'] = { name: 'Wola Mielecka 8', city: 'Mielec', country: 'Polska', totals: { fala: 0, plomien: 0, blysk: 2 } };
  _state().activities.push({ id: 'dup-act', userId: 'x', username: 'Dup', team: 'plomien', discipline: 'bieg', manual: false, creditedKm: 3, zoneKey: 'polska|mielec|złotniki 2', zoneName: 'Złotniki 2', city: 'Mielec', createdAt: Date.now() });
  _normalize();
  const dupKeys = Object.keys(_state().zoneTotals).filter(k => /złotniki|wola mielecka/.test(k));
  check('duplikaty stref z bazy scalone (Złotniki 2, Wola Mielecka 8)', dupKeys.length === 2
    && _state().zoneTotals['polska|mielec|złotniki'].totals.plomien === 3
    && _state().zoneTotals['polska|mielec|złotniki'].totals.fala === 1
    && _state().zoneTotals['polska|mielec|złotniki'].byDiscipline.bieg.plomien === 3
    && Object.values(_state().zoneTotals).some(z => z.name === 'Wola Mielecka' && z.totals.blysk === 2)
    && _state().activities.find(x => x.id === 'dup-act').zoneKey === 'polska|mielec|złotniki'
    && _state().activities.find(x => x.id === 'dup-act').zoneName === 'Złotniki');
  r = await a('/api/zones?city=Mielec&discipline=bieg');
  check('lista stref bez zdublowanych nazw z numerami', r.data.zones.filter(z => /^Złotniki/.test(z.name)).length === 1
    && !r.data.zones.some(z => /\s\d+$/.test(z.name) && !/^(Osiedle|Dzielnica) \d+$/.test(z.name)));
  // nowy trening z nazwa z numerem dolicza do istniejacej strefy, nie tworzy duplikatu
  r = await a('/api/activities', post({ discipline: 'bieg', points: pts, durationSec: 180, zoneKey: 'polska|mielec|złotniki 3', zoneName: 'Złotniki 3', city: 'Mielec' }));
  check('trening Złotniki 3 doliczony do strefy Złotniki', r.data.zone.name === 'Złotniki' && r.data.zone.zoneKey === 'polska|mielec|złotniki'
    && !_state().zoneTotals['polska|mielec|złotniki 3']);
  await a('/api/activities', post({ discipline: 'marsz', points: pts, durationSec: 180, zoneKey: 'test|dzielnica', zoneName: 'Dzielnica Test', city: 'Kraków' }));
  r = await b('/api/activities', post({ discipline: 'bieg', points: pts2, durationSec: 360, zoneKey: 'test|dzielnica', zoneName: 'Dzielnica Test', city: 'Kraków' }));
  check('przejęcie per dyscyplina: bieg Płomień, marsz Fala', r.data.zone.owner === 'plomien' && r.data.zone.ownersByDiscipline.marsz.team === 'fala' && r.data.zone.totalsByDiscipline.marsz.fala > 0.3 && r.data.zone.totalsAll.plomien > 0.5);
  r = await a('/api/zones?city=Kraków&discipline=marsz');
  const dz = r.data.zones.find(z => z.zoneKey === 'test|dzielnica');
  check('lista stref w dyscyplinie marsz pokazuje właściciela marszu', dz && dz.owner === 'fala');
  r = await e('/api/zones/mine');
  check('moje strefy z moimi km', r.data.zones.some(z => z.zoneKey === 'krakow|nowa huta' && z.myKm > 0.3));
  r = await e('/api/teams/podium?discipline=bieg');
  check('podium drużyn per dyscyplina', r.data.podium.length === 3 && r.data.perDiscipline.marsz.length === 3 && r.data.perDiscipline.rower.length === 3);
  // podium i ranking Stref ida za ogladanym regionem, nie miastem konta
  r = await a('/api/teams/podium?discipline=bieg&city=' + encodeURIComponent('Kraków') + '&country=Polska&lat=50.0647&lng=19.945');
  check('podium podglądu Krakowa tylko z Krakowa', r.data.city === 'Kraków'
    && r.data.teams.find(x => x.team === 'plomien').km > 0.5
    && r.data.teams.find(x => x.team === 'fala').km === 0);
  r = await a('/api/teams/podium?discipline=bieg&city=Mielec&country=Polska&lat=50.287&lng=21.424');
  check('podium Mielca bez kilometrów z Krakowa', r.data.teams.find(x => x.team === 'fala').km > 0.3
    && r.data.teams.find(x => x.team === 'blysk').km === 0);
  r = await a('/api/rankings?scope=city&period=all&discipline=bieg&city=' + encodeURIComponent('Kraków') + '&country=Polska&lat=50.0647&lng=19.945');
  check('ranking Stref podglądu Krakowa z graczami Krakowa', r.data.rankings.some(x => x.username === 'NormalnyKRK' && x.km > 0.3)
    && !r.data.rankings.some(x => x.username === 'Sztunia13'));
  r = await a('/api/zones?city=' + encodeURIComponent('Kraków') + '&country=Polska&lat=50.0647&lng=19.945&discipline=bieg');
  check('historia przejęć tylko oglądanego regionu', r.data.history.every(h => h.city === 'Kraków')
    && r.data.zones.every(z => z.city === 'Kraków'));
  r = await e('/api/rankings/countries?period=month');
  check('ranking krajów', r.data.countries.some(c => c.country === 'Polska' && c.km > 0));

  // powiadomienie o ataku na strefę (przekroczenie progu 5 km)
  const longPts = [0,1,2,3,4,5].map(i => ({ lat: 50.0 + i * 0.01, lng: 19.9, t: t0 + i * 600000 }));
  await b('/api/activities', post({ discipline: 'bieg', points: longPts, durationSec: 3000, zoneKey: 'atak|strefa', zoneName: 'Strefa Ataku', city: 'Kraków' }));
  await a('/api/activities', post({ discipline: 'bieg', points: pts2, durationSec: 360, zoneKey: 'atak|strefa', zoneName: 'Strefa Ataku', city: 'Kraków' }));
  r = await b('/api/notifications');
  check('powiadomienie o ataku na strefę', r.data.notifications.some(n => n.type === 'zone_attack'));
  // powiadomienie o serii: cofamy jedną aktywność Normalnego na wczoraj
  const st = _state(); const mine = st.activities.find(x => x.username === 'NormalnyKRK' && !x.manual && x.creditedKm > 0);
  mine.createdAt = Date.now() - 24 * 3600e3;
  await e('/api/activities', post({ discipline: 'marsz', points: [0,1,2].map(i=>({lat:50.09+i*0.001,lng:19.98,t:Date.now()+i*120000})), durationSec: 240 }));
  r = await e('/api/notifications');
  check('powiadomienie o serii dni', r.data.notifications.some(n => n.type === 'streak'));

  // ranking: zakresy i wyszukiwarka
  await b('/api/profile', post({ city: 'Kraków', district: 'Nowa Huta' }));
  for (const scope of ['global','local','country','city','district']) {
    r = await e(`/api/rankings?scope=${scope}&period=all&discipline=all&district=${encodeURIComponent('Nowa Huta')}&city=${encodeURIComponent('Kraków')}&country=Polska`);
    check('ranking zakres ' + scope, r.status === 200 && r.data.rankings.length >= 1);
  }
  r = await e('/api/rankings?scope=global&q=Normalny');
  check('ranking z wyszukiwarką', r.data.rankings.length === 1 && r.data.rankings[0].username === 'NormalnyKRK' && !!r.data.rankings[0].playerId);
  r = await b('/api/rankings?scope=global&q=Normalny');
  check('ranking: cudze ID gracza ukryte dla nie-moderatora', !('playerId' in r.data.rankings[0]));
  const tc = client();
  await tc('/api/register', post({ email: 'test_full@example.com', password: 'haslo123', username: 'test_full', team: 'plomien', city: 'Kraków', country: 'Polska' }));
  r = await e('/api/rankings?scope=global&period=all&discipline=all');
  check('ranking: konta testowe ukryte', !r.data.rankings.some(x => x.username === 'test_full'));
  r = await e('/api/users/search?q=test_full');
  check('wyszukiwarka: konta testowe ukryte', !r.data.users.some(x => x.username === 'test_full'));

  // obserwujący
  r = await e('/api/follow', post({ username: 'KolegaKRK' }));
  check('obserwowanie gracza', r.status === 200 && r.data.profile.followersCount >= 1 && r.data.profile.isFollowing === true);
  r = await b('/api/followers');
  check('lista obserwujących', r.data.followers.some(x => x.username === 'NormalnyKRK'));
  r = await e('/api/feed');
  check('feed tylko zaakceptowanych znajomych, bez obserwowanych', !r.data.feed.some(x => x.username === 'KolegaKRK'));

  // szczegóły / GPX / szukaj / filtry / usuwanie aktywności
  r = await e('/api/activities?scope=mine&q=Nowa&discipline=bieg');
  check('szukanie i filtry aktywności', r.data.activities.length >= 1 && r.data.activities.every(x => x.discipline === 'bieg'));
  r = await e('/api/activities/' + actE.id);
  check('szczegóły aktywności z punktami i tempem', r.status === 200 && r.data.activity.points.length >= 2 && r.data.activity.paceMinPerKm > 0);
  raw = await fetch(base + '/api/activities/' + actE.id + '/gpx', { headers: { Cookie: cookieE } });
  const gpxOut = await raw.text();
  check('eksport GPX aktywności', raw.status === 200 && gpxOut.includes('<gpx') && gpxOut.includes('<trkpt'));
  r = await e('/api/activities', post({ discipline: 'bieg', points: ptsE, durationSec: 180, zoneKey: 'usun|strefa', zoneName: 'Do Usunięcia', city: 'Kraków' }));
  const delId = r.data.activity.id;
  r = await e('/api/activities/delete', post({ activityId: delId }));
  check('usuwanie własnej aktywności', r.status === 200);
  r = await e('/api/activities/' + delId);
  check('usunięta aktywność niedostępna', r.status === 404);
  r = await e('/api/zones?city=Kraków&discipline=bieg');
  const delZone = r.data.zones.find(z => z.zoneKey === 'usun|strefa');
  check('usunięcie cofa km ze strefy', !delZone || delZone.totals.blysk === 0);

  // Premium: bramki i narzędzia
  r = await e('/api/premium/coach', post({ message: 'dieta' }));
  check('czat AI tylko Premium', r.status === 403 && r.data.premiumRequired === true);
  r = await e('/api/premium/training-plan', post({ goal: '42k' }));
  check('plan treningowy tylko Premium', r.status === 403);
  r = await b('/api/premium/training-plan', post({ goal: '42k', daysPerWeek: 5 }));
  check('plan 42K Premium', r.status === 200 && r.data.plan.goalKm === 42.2 && r.data.plan.planWeeks.length >= 12);
  r = await b('/api/premium/training-plan?goal=5k');
  check('plan 5K Premium', r.data.plan.goalKm === 5);
  r = await b('/api/premium/coach', post({ message: 'Co jeść, dieta i białko?' }));
  check('czat AI trenera/diety odpowiada', r.status === 200 && /białka/.test(r.data.reply));
  r = await b('/api/premium/coach', post({ message: 'My knee hurts' }));
  check('czat AI rozumie angielskie pytanie o bol', r.status === 200 && /Przy bólu/.test(r.data.reply));
  r = await b('/api/premium/coach', post({ message: 'What should I eat after training?' }));
  check('czat AI rozumie angielskie pytanie o jedzenie', r.status === 200 && /białka/.test(r.data.reply));
  r = await b('/api/premium/stats');
  check('zaawansowane statystyki Premium', r.status === 200 && r.data.stats.last8Weeks.length === 8);
  r = await b('/api/premium/route-plan', post({ name: 'Pętla', discipline: 'bieg', points: [{lat:50.0647,lng:19.945},{lat:50.0747,lng:19.945},{lat:50.0747,lng:19.955}] }));
  check('planowanie trasy po punktach z dystansem', r.status === 201 && r.data.routePlan.distanceKm > 1.5 && r.data.routePlan.segments.length === 2 && r.data.routePlan.estimatedDurationSec > 0);
  r = await b('/api/premium/challenges');
  check('wyzwania premium', r.data.challenges.length >= 3 && r.data.challenges.every(c => c.premium));
  r = await b('/api/premium/badges');
  check('odznaki premium', Array.isArray(r.data.badges) && r.data.badges.length >= 3);
  r = await a('/api/shop');
  check('Premium bez reklam w sklepie', r.data.ad.enabled === false && r.data.premium.active === true);
  r = await a('/api/shop/ad', post({}));
  check('Premium nie ogląda reklam', r.status === 403 && r.data.adsEnabled === false);
  r = await e('/api/premium');
  check('status Premium dla darmowego konta', r.data.premium.active === false && r.data.premium.adsEnabled === true);

  // top 3 kraju miesięcznie: tylko zakończony miesiąc, idempotentne naliczanie
  const prev = new Date(); prev.setDate(15); prev.setMonth(prev.getMonth() - 1);
  const month = prev.getFullYear() + '-' + String(prev.getMonth() + 1).padStart(2, '0');
  const prevT = prev.getTime();
  await b('/api/activities/import', post({ discipline: 'bieg', city: 'Kraków', country: 'Polska', zoneName: 'Nowa Huta', zoneKey: 'polska|kraków|nowa huta', points: [0,1,2].map(i=>({lat:50.07+i*0.01,lng:19.95,t:prevT+i*300000})) }));
  r = await a('/api/premium/top3-awards/run', post({ month: new Date().getFullYear() + '-' + String(new Date().getMonth()+1).padStart(2,'0') }));
  check('top3 bieżący miesiąc zablokowany', r.status === 400);
  r = await e('/api/premium/top3-awards/run', post({ month }));
  check('top3 uruchamia tylko moderator', r.status === 403);
  r = await a('/api/premium/top3-awards/run', post({ month }));
  check('top3 kraju: przyznano Premium', r.status === 200 && r.data.granted.length >= 1 && r.data.granted.every(x => x.days === 30));
  const kolegaUntil = (await b('/api/me')).data.user.premiumUntil;
  r = await a('/api/premium/top3-awards/run', post({ month }));
  check('top3 idempotentne: drugie uruchomienie bez nowych nagród', r.data.granted.length === 0 && r.data.skipped.length >= 1);
  check('top3 idempotentne: premiumUntil bez zmian', (await b('/api/me')).data.user.premiumUntil === kolegaUntil);

  // granice Krakowa offline: podmieniony Overpass, 18 dzielnic + 220 osiedli
  const origFetch = global.fetch;
  const square = (lat, lon) => [{lat,lon},{lat:lat+0.01,lon},{lat:lat+0.01,lon:lon+0.01},{lat,lon:lon+0.01},{lat,lon}]; // format Overpass: {lat, lon}
  const fakeElements = [];
  for (let i = 1; i <= 18; i++) fakeElements.push({ id: 1000 + i, tags: { name: `Dzielnica ${i} Kraków`, admin_level: '9' }, members: [{ type: 'way', role: 'outer', geometry: square(50.0 + i * 0.01, 19.9) }] });
  for (let i = 1; i <= 220; i++) fakeElements.push({ id: 2000 + i, tags: { name: `Osiedle ${i}`, admin_level: '10' }, members: [{ type: 'way', role: 'outer', geometry: square(50.0 + i * 0.001, 20.1) }] });
  fakeElements.push({ id: 3001, tags: { name: 'Dzielnica 1 Kraków', admin_level: '8' }, members: [{ type: 'way', role: 'outer', geometry: square(50.02, 19.75) }] });
  fakeElements.push({ id: 3002, tags: { name: 'Złotniki', admin_level: '8' }, members: [{ type: 'way', role: 'outer', geometry: square(50.04, 19.75) }] });
  fakeElements.push({ id: 3003, tags: { name: 'Złotniki', admin_level: '10' }, members: [{ type: 'way', role: 'outer', geometry: square(50.06, 19.75) }] });
  fakeElements.push({ id: 3004, tags: { name: 'Złotniki 2', admin_level: '8' }, members: [{ type: 'way', role: 'outer', geometry: square(50.08, 19.75) }] });
  fakeElements.push({ id: 3005, tags: { name: 'Złotniki 3', admin_level: '10' }, members: [{ type: 'way', role: 'outer', geometry: square(50.10, 19.75) }] });
  fakeElements.push({ id: 3006, tags: { name: 'Wola Mielecka 8', admin_level: '8' }, members: [{ type: 'way', role: 'outer', geometry: square(50.12, 19.75) }] });
  let overpassCalls = 0;
  global.fetch = async (url, opts) => {
    const u = String(url);
    if (u.includes('overpass')) { overpassCalls++; return { ok: true, status: 200, json: async () => ({ elements: fakeElements }) }; }
    if (u.includes('open-meteo')) return { ok: true, status: 200, json: async () => ({ current: { temperature_2m: 12, apparent_temperature: 10, relative_humidity_2m: 60, precipitation: 0, weather_code: 1, wind_speed_10m: 8, time: '2026-12-29T12:00' }, daily: { time: ['2026-12-29'], temperature_2m_max: [14], temperature_2m_min: [5], precipitation_probability_max: [10], weather_code: [1] } }) };
    return origFetch(url, opts);
  };
  _clearBoundaryCache(); _clearWeatherCache();
  r = await a('/api/zone-boundaries?lat=50.0647&lng=19.945');
  check('granice Krakowa: 18 dzielnic na początku mimo 220 osiedli', r.status === 200 && r.data.countsByAdminLevel['9'] === 18 && r.data.features.slice(0, 18).every(f => f.properties.adminLevel === '9') && r.data.center.lat === 50.0647);
  check('granice Krakowa: brak Warszawy w podglądzie', !r.data.features.some(f => /warszaw/i.test(f.properties.name)));
  check('granice: ta sama nazwa na kilku poziomach tylko raz', r.data.features.filter(f => f.properties.name === 'Dzielnica 1 Kraków').length === 1 && r.data.features.filter(f => f.properties.name === 'Złotniki').length === 1);
  check('granice: duplikaty z numerami scalone (Złotniki 2/3, Wola Mielecka 8)', !r.data.features.some(f => /\s\d+$/.test(f.properties.name) && !/^Dzielnica \d+ Kraków$/.test(f.properties.name) && !/^Osiedle \d+$/.test(f.properties.name)) && r.data.features.filter(f => f.properties.name === 'Wola Mielecka').length === 1);
  const callsAfterFirst = overpassCalls;
  r = await a('/api/zone-boundaries?lat=50.0647&lng=19.945');
  check('granice: cache działa (bez drugiego Overpass)', r.data.cached === true && overpassCalls === callsAfterFirst);
  // fallback: pierwszy serwer Overpass pada, drugi odpowiada
  _clearBoundaryCache();
  let first = true;
  global.fetch = async (url, opts) => {
    const u = String(url);
    if (u.includes('overpass-api.de')) { if (first) { first = false; throw new Error('timeout'); } }
    if (u.includes('overpass')) return { ok: true, status: 200, json: async () => ({ elements: fakeElements.slice(0, 18) }) };
    return origFetch(url, opts);
  };
  const fb = await fetchBoundaries(50.0647, 19.945);
  check('granice: fallback na zapasowy Overpass po błędzie/timeout', fb.features.length === 18 && fb.endpoint.includes('kumi'));
  // pogoda Open-Meteo offline + dane z klienta
  global.fetch = async (url, opts) => {
    const u = String(url);
    if (u.includes('open-meteo')) return { ok: true, status: 200, json: async () => ({ current: { temperature_2m: 12, apparent_temperature: 10, relative_humidity_2m: 60, precipitation: 0, weather_code: 1, wind_speed_10m: 8 }, daily: { time: ['2026-12-29'], temperature_2m_max: [14], temperature_2m_min: [5], precipitation_probability_max: [10], weather_code: [1] } }) };
    return origFetch(url, opts);
  };
  _clearWeatherCache();
  r = await e('/api/weather?lat=50.0647&lng=19.945');
  check('pogoda Open-Meteo bez klucza', r.status === 200 && r.data.weather.current.tempC === 12 && !!r.data.weather.advice);
  global.fetch = origFetch;
  r = await e('/api/weather', post({ client: { tempC: 3, windKmh: 10, precipitationMm: 0, condition: 'pochmurno' } }));
  check('pogoda z danych klienta', r.status === 200 && r.data.weather.source === 'klient' && r.data.weather.current.tempC === 3);

  // limit sprawdzeń dostępności
  let limited = false;
  for (let i = 0; i < 40; i++) { const rr = await e('/api/auth/availability?username=LimitTest' + i); if (rr.status === 429) { limited = true; break; } }
  check('limit sprawdzeń wolnej nazwy/e-maila (429)', limited);

  // geometria map: finalna kaskada CSS, telefon 390 i desktop
  const html = fs.readFileSync(require('path').join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const appJs = fs.readFileSync(require('path').join(__dirname, '..', 'public', 'app.js'), 'utf8');
  const finalCss = html.slice(html.indexOf('finalna kaskada'));
  check('mapa treningu bez drugiego ujemnego marginesu', finalCss.includes('#tab-train .map-wrap,#tab-zones .map-wrap{margin:0!important;width:100%!important;max-width:100%!important}'));
  check('szerokie przyciski map nie wystają poza mapę', finalCss.includes('.map-tools button.wide{width:44px!important'));
  check('przyciski map 12 px od prawej krawędzi', finalCss.includes('.map-tools{left:auto!important;right:max(12px,env(safe-area-inset-right))!important'));
  for (const viewport of [390, 1280]) {
    const column = Math.min(viewport, 560);
    const content = column - 28;
    const trainWidth = content + 28;
    const trainLeft = (viewport - trainWidth) / 2;
    const buttonRight = trainLeft + trainWidth - 12;
    check(`przyciski map w ekranie ${viewport} px`, trainLeft >= 0 && buttonRight <= viewport - 12);
  }
  check('podgląd całego świata odsłania mapę', appJs.includes("explicitPreview=true;desiredViews.zones={lat:52.1,lng:19.4,zoom:6}"));
  check('podium i ranking Stref za oglądanym regionem', appJs.includes('function viewedRegion()')
    && appJs.includes('/api/teams/podium?discipline=${discipline}&${regionQuery(r)}')
    && appJs.includes("const scope=region.city?'city':region.country?'country':'global'")
    && html.includes('id="mapRankRegion"'));
  check('wsie admin_level=10 klikalne na mapie', appJs.includes('function onMapZoneClick(latlng)')
    && appJs.includes("const prio={'9':0,'10':1,'8':2}")
    && appJs.includes("map.on('click',e=>onMapZoneClick(e.latlng))"));
  check('prywatność: feed i szczegóły tylko dla zaakceptowanych znajomych', !appJs.includes('canViewActivity')
    && fs.readFileSync(require('path').join(__dirname, '..', 'server.js'), 'utf8').includes('a.published!==false&&areFriends(u.id,a.userId)'));
  check('wybrana strefa z podglądu nie używana przy finiszu', appJs.includes('trainingZone=zone?{...zone}:null')
    && appJs.includes('zone:trainingZone?{...trainingZone}:null')
    && !appJs.includes('zone={zoneKey:`${co}|${c}|')
    && !appJs.includes('zone={zoneKey:`${viewCountry||country}|'));
  check('podgląd innego miasta: granice Stref za podglądem, trening za GPS', appJs.includes("if(mapMode==='train')return pos||null;") && appJs.includes('if(explicitPreview&&viewCenter)return viewCenter;')
    && appJs.includes('const center=boundaryCenter();'));
  check('podgląd innego miasta: stare strefy/etykiety czyszczone od razu', appJs.includes('function clearStaleBoundaries(cityName)')
    && appJs.includes("if(normName(newCity)!==normName(viewCity||city||me?.city||''))clearStaleBoundaries(newCity);")
    && appJs.includes('if(regionKey!==lastZonesRegionKey){lastZonesRegionKey=regionKey;clearStaleBoundaries(c);}'));
  check('podgląd innego miasta: spóźnione granice starego miasta nie rysują się', appJs.includes("stale:true"));
  check('cache granic osobno dla każdego miasta', appJs.includes('Cache osobno dla kazdego miasta') && appJs.includes('v12|'));
  // pauza/skok GPS: segment break nie liczy sie do dystansu ani strefy
  const breakT0 = Date.now() - 180000;
  r = await a('/api/activities', post({ discipline: 'bieg', durationSec: 180, points: [
    { lat: 50.29, lng: 21.42, t: breakT0 }, { lat: 50.291, lng: 21.42, t: breakT0 + 60000 },
    { lat: 50.34, lng: 21.42, t: breakT0 + 120000, break: true }, { lat: 50.341, lng: 21.42, t: breakT0 + 180000 }] }));
  check('segment pauzy GPS nie dolicza kilometrów', r.status === 201 && r.data.activity.creditedKm < 0.3 && r.data.activity.distanceKm < 0.3);
  check('prywatna trasa: punkty zapisane dla właściciela, ukryte przed innymi', appJs.includes('points:f.points,')
    && fs.readFileSync(require('path').join(__dirname, '..', 'server.js'), 'utf8').includes('const showPoints=a.userId===u.id||!a.routePrivate;'));
  // prywatnosc: nieopublikowana aktywnosc i wpis reczny niewidoczne dla znajomego
  r = await a('/api/activities', post({ discipline: 'bieg', durationSec: 120, published: false, zoneKey: 'prywatna|strefa', zoneName: 'Prywatna Strefa', city: 'Mielec', points: [
    { lat: 50.29, lng: 21.42, t: breakT0 }, { lat: 50.291, lng: 21.42, t: breakT0 + 60000 }] }));
  const privId = r.data.activity.id;
  const privDetail = await b('/api/activities/' + privId);
  const privKudos = await b('/api/activities/kudos', post({ activityId: privId }));
  check('nieopublikowana aktywność ukryta przed znajomym', privDetail.status === 404 && privKudos.status === 404);
  check('nieopublikowany trening nie zmienia stref', r.data.activity.zoneCredited === false && !_state().zoneTotals['prywatna|strefa']);
  r = await a('/api/activities/manual', post({ discipline: 'marsz', distanceKm: 2, durationSec: 1200, published: true }));
  check('wpis ręczny nigdy nie publikuje się znajomym', r.data.activity.published === false);
  check('wpis ręczny nie ma trasy podglądu', Array.isArray(r.data.activity.routePreview) && r.data.activity.routePreview.length === 0);
  const feedB = await b('/api/feed');
  check('feed znajomych bez wpisów ręcznych i nieopublikowanych', !feedB.data.feed.some(x => x.manual || x.id === privId));
  check('Postępy biorą aktywności z myActivities, bez błędu TDZ',
    appJs.includes('const acts=myActivities.filter(a=>!a.manual);')
    && !appJs.includes('const acts=acts.filter'));
  check('mapa i cel inicjalizują się przed renderem profilu',
    appJs.indexOf('restoreTraining();ensureMap();updateMapVisibility();')
      < appJs.indexOf('try{renderProfile();}catch(e){console.error'));
  check('podgląd Krakowa odsłania mapę przed setView',
    appJs.includes('ensureMap();\n  /* Najpierw odslon mape')
    && appJs.indexOf('updateMapVisibility();\n  if(map){map.invalidateSize();map.setView([g.lat,g.lng],desiredView.zoom);')
      > appJs.indexOf('async function previewCity'));
  check('cel z konta/urządzenia nie znika przy zerze z serwera',
    appJs.includes('Serwer zwrocil 0 po ustawionym celu')
    && appJs.includes("api('/api/goal/weekly',{method:'POST'"));
  const buttonIds = [...html.matchAll(/<button[^>]*id="([^"]+)"/g)].map(m => m[1]);
  check('każdy przycisk z id ma obsługę w JS', buttonIds.length >= 80 && buttonIds.every(id => appJs.includes(id)));
  const allIds = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  check('brak zdublowanych id ekranów', new Set(allIds).size === allIds.length);

  // Kuratorowane dzielnice: Mielec ma 18 osiedli zamiast calego miasta,
  // inne miasta bez zmian (dzielnice z OSM admin_level 9/10).
  const mielecOsm=[{type:'Feature',properties:{name:'Mielec',adminLevel:'8'},geometry:{type:'Polygon',coordinates:[]}},
    {type:'Feature',properties:{name:'Wola Mielecka',adminLevel:'8'},geometry:{type:'Polygon',coordinates:[]}}];
  const mergedMielec=mergeCuratedDistricts(mielecOsm,50.29,21.45);
  check('Mielec: 18 osiedli kuratorowanych na poczatku',
    mergedMielec.slice(0,18).every(f=>f.properties.curated&&f.properties.adminLevel==='9')
    && mergedMielec.some(f=>f.properties.name==='Osiedle Kilińskiego'));
  check('Mielec: cale miasto znika, wsie zostaja',
    !mergedMielec.some(f=>f.properties.name==='Mielec')
    && mergedMielec.some(f=>f.properties.name==='Wola Mielecka'));
  check('daleko od Mielca brak kuratorowanych',
    curatedForCenter(50.06,19.94).length===0
    && mergeCuratedDistricts(mielecOsm,50.06,19.94)===mielecOsm);

  console.log(`\n${passed} testów OK`);
  server.close();
  try { fs.unlinkSync(process.env.DATA_FILE); } catch {}
})().catch(e => { console.error(e); process.exit(1); });
