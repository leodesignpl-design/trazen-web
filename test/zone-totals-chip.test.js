'use strict';
// Sumy drużyn bieżącej strefy dla chipa w Treningu (Dawid
// 2 stycznia 2027 r. 03:02 CET: „osiedle Kilińskiego do przejęcia
// strefy ile m i przewaga ile”). Chip liczy metry z sum drużyn
// osobno dla Marszu, Biegu i Roweru, więc /api/zones musi zwracać
// totals i właściciela dla wybranej dyscypliny, bez danych
// osobowych. Wolna strefa nie ma wpisu w sumach (klient pokazuje
// ją jako wolną), a pierwsze zaliczone metry GPS przejmują ją bez
// progu. Własny plik danych, żeby test nie gryzł się z api.test.js.
process.env.DATA_FILE = '/tmp/trazen-zone-totals-chip-test-data.json';
process.env.PORT = '0';
const fs = require('fs');
try { fs.unlinkSync(process.env.DATA_FILE); } catch {}
const { server, initStorage } = require('../server');

let base;
function client() {
  let cookie = '';
  return async (path, opts = {}) => {
    const r = await fetch(base + path, {
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      ...opts,
    });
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
  const fala = client(), plomien = client();
  const zoneQuery = discipline =>
    `/api/zones?discipline=${discipline}&lat=50.287&lng=21.424`;
  const findZone = data =>
    (data.zones || []).find(z => z.name === 'Osiedle Kilińskiego');

  let r = await fala('/api/register', post({
    email: 'fala@chip.test', password: 'haslo123',
    username: 'ChipFala', gender: 'mezczyzna', team: 'fala',
  }));
  check('rejestracja gracza Fali', r.status === 201);
  r = await plomien('/api/register', post({
    email: 'plomien@chip.test', password: 'haslo123',
    username: 'ChipPlomien', gender: 'mezczyzna', team: 'plomien',
  }));
  check('rejestracja gracza Płomienia', r.status === 201);

  // Wolna strefa: brak wpisu w sumach, chip pokazuje wolną strefę
  // i przejęcie pierwszymi metrami GPS.
  r = await plomien(zoneQuery('bieg'));
  check('wolna strefa bez wpisu w sumach biegu', !findZone(r.data));

  const t0 = Date.now();
  const pts = n => Array.from({ length: n }, (_, i) => ({
    lat: 50.287 + i * 0.001, lng: 21.424, t: t0 + i * 60000,
  }));
  const activity = (discipline, n) => post({
    discipline,
    points: pts(n),
    durationSec: (n - 1) * 60,
    zoneKey: 'mielec|osiedle kilinskiego',
    zoneName: 'Osiedle Kilińskiego',
    city: 'Mielec',
    country: 'Polska',
  });

  // Pierwsze metry GPS przejmują wolną strefę, bez progu.
  r = await fala('/api/activities', activity('bieg', 4));
  check('pierwsze metry GPS przejmują wolną strefę',
    r.status === 201 && r.data.tookOver === true && r.data.zone.owner === 'fala');

  // Cudza strefa z perspektywy Płomienia: sumy do policzenia
  // metrów do przejęcia i przewagi Fali.
  r = await plomien(zoneQuery('bieg'));
  let zone = findZone(r.data);
  check('sumy drużyn biegu dla chipa cudzej strefy',
    !!zone && zone.owner === 'fala' && zone.totals.fala > 0.3
    && zone.totals.plomien === 0 && zone.totals.blysk === 0);
  check('sumy strefy bez danych osobowych',
    !!zone && !('email' in zone) && !('username' in zone)
    && !('playerId' in zone) && !('userId' in zone));

  // Zmiana dyscypliny: w Marszu strefa dalej wolna, sumy biegu
  // zostają w totalsByDiscipline.
  r = await plomien(zoneQuery('marsz'));
  zone = findZone(r.data);
  check('marsz ma osobne sumy, strefa w marszu wolna',
    !!zone && zone.owner === null && zone.totals.fala === 0
    && zone.totalsByDiscipline.bieg.fala > 0.3
    && zone.ownersByDiscipline.bieg.team === 'fala'
    && zone.ownersByDiscipline.marsz === null);

  // Aktualizacja po treningu: Płomień przebija sumę i chip
  // pokazuje własną strefę z przewagą.
  r = await plomien('/api/activities', activity('bieg', 7));
  check('przebicie sumy przejmuje strefę dla Płomienia',
    r.status === 201 && r.data.zone.owner === 'plomien');
  r = await plomien(zoneQuery('bieg'));
  zone = findZone(r.data);
  check('sumy po przejęciu: własna strefa z przewagą Płomienia',
    !!zone && zone.owner === 'plomien'
    && zone.totals.plomien > zone.totals.fala
    && zone.totals.fala > 0.3);

  // Marsz liczy się osobno i nie rusza sum biegu.
  const biegPlomien = zone.totals.plomien;
  r = await plomien('/api/activities', activity('marsz', 3));
  check('marsz przejmuje strefę w mapie marszu',
    r.status === 201 && r.data.zone.owner === 'plomien'
    && r.data.zone.discipline === 'marsz');
  r = await plomien(zoneQuery('bieg'));
  zone = findZone(r.data);
  check('sumy biegu bez zmian po marszu',
    !!zone && Math.abs(zone.totals.plomien - biegPlomien) < 0.001);

  // Wpis ręczny nie liczy się do stref ani sum chipa.
  r = await fala('/api/activities', post({
    discipline: 'bieg', source: 'manual', distanceKm: 50,
    durationSec: 3600, zoneName: 'Osiedle Kilińskiego', city: 'Mielec',
  }));
  check('wpis ręczny bez strefy', r.status === 201 && r.data.zones.length === 0);
  r = await plomien(zoneQuery('bieg'));
  zone = findZone(r.data);
  check('wpis ręczny nie zmienia sum drużyn',
    !!zone && zone.owner === 'plomien' && zone.totals.fala < 0.4);

  console.log(`zone-totals-chip: ${passed} sprawdzeń OK`);
  server.close();
  process.exit(process.exitCode || 0);
})().catch(error => {
  console.error(error);
  process.exit(1);
});
