'use strict';
process.env.DATA_FILE = require('path').join(__dirname, 'test-data.json');
process.env.PORT = '0';
const fs = require('fs');
try { fs.unlinkSync(process.env.DATA_FILE); } catch {}
const { server, initStorage } = require('../server');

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
  r = await a('/api/feed');
  const friendActivity = r.data.feed[0];
  r = await a('/api/activities/kudos', post({ activityId: friendActivity.id }));
  check('kudos działa', r.data.activity.kudosCount === 1);
  r = await a('/api/activities/comment', post({ activityId: friendActivity.id, text: 'Dobra robota!' }));
  check('komentarz działa', r.data.activity.comments.some(x => x.text === 'Dobra robota!'));
  r = await a('/api/zones?city=Mielec');
  check('historia przejęć stref', r.data.history.length >= 1);
  r = await a('/api/notifications');
  check('powiadomienia działają', Array.isArray(r.data.notifications));
  const d = client();
  r = await d('/api/register', post({ email: 'usun@test.pl', password: 'haslo123', username: 'DoUsuniecia', team: 'blysk' }));
  check('konto do usunięcia utworzone', r.status === 201);
  r = await d('/api/account/delete', post({ password: 'haslo123' }));
  check('usunięcie konta działa', r.status === 200);
  r = await d('/api/me');
  check('po usunięciu brak sesji', r.data.user === null);

  console.log(`\n${passed} testów OK`);
  server.close();
  try { fs.unlinkSync(process.env.DATA_FILE); } catch {}
})().catch(e => { console.error(e); process.exit(1); });
