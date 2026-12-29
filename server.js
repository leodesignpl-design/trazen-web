'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const TEAMS = ['plomien', 'fala', 'blysk'];
const TEAM_LABEL = { plomien: 'Płomień', fala: 'Fala', blysk: 'Błysk' };
const DISCIPLINES = ['marsz', 'bieg', 'rower'];
const SPEED_LIMIT = { marsz: 9, bieg: 27, rower: 65 }; // km/h

// ---------- storage: Postgres (DATABASE_URL) or local JSON file ----------
let pool = null;
let mem = null;
async function initStorage() {
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
    await pool.query(`CREATE TABLE IF NOT EXISTS trazen_state (id int PRIMARY KEY, data jsonb NOT NULL)`);
    const r = await pool.query('SELECT data FROM trazen_state WHERE id=1');
    mem = r.rows[0] ? r.rows[0].data : emptyState();
    if (!r.rows[0]) await save();
  } else {
    try { mem = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
    catch { mem = emptyState(); }
  }
}
function emptyState() {
  return { users: [], sessions: {}, presence: {}, activities: [], zoneTotals: {}, friendRequests: [], friendships: [] };
}
let saveTimer = null;
async function save() {
  if (pool) {
    await pool.query('INSERT INTO trazen_state(id,data) VALUES(1,$1) ON CONFLICT(id) DO UPDATE SET data=$1', [JSON.stringify(mem)]);
  } else {
    fs.writeFileSync(DATA_FILE, JSON.stringify(mem, null, 1));
  }
}
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => save().catch(e => console.error('save', e)), 150); }

// ---------- helpers ----------
const now = () => Date.now();
const uid = () => crypto.randomBytes(12).toString('hex');
function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return { salt, hash };
}
function checkPassword(pw, u) {
  const { hash } = hashPassword(pw, u.salt);
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(u.hash));
}
function haversineKm(a, b) {
  const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function publicUser(u) { return { id: u.id, username: u.username, team: u.team, teamLabel: TEAM_LABEL[u.team], gender: u.gender }; }
function zoneOwner(zoneKey) {
  const t = mem.zoneTotals[zoneKey];
  if (!t) return null;
  let best = null;
  for (const team of TEAMS) {
    const km = (t.totals[team] || 0);
    if (km > 0 && (!best || km > best.km)) best = { team, km };
  }
  return best;
}
function zoneView(zoneKey) {
  const t = mem.zoneTotals[zoneKey];
  const owner = zoneOwner(zoneKey);
  return {
    zoneKey, name: t.name, city: t.city,
    totals: Object.fromEntries(TEAMS.map(team => [team, +(t.totals[team] || 0).toFixed(3)])),
    owner: owner ? owner.team : null,
    ownerLabel: owner ? TEAM_LABEL[owner.team] : null,
  };
}
function areFriends(a, b) {
  return mem.friendships.some(f => (f.a === a && f.b === b) || (f.a === b && f.b === a));
}

// ---------- http ----------
function send(res, code, obj, headers = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 2e6) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}
function sessionUser(req) {
  const cookie = req.headers.cookie || '';
  const m = cookie.match(/trazen_session=([a-f0-9]+)/);
  if (!m) return null;
  const s = mem.sessions[m[1]];
  if (!s || s.expires < now()) return null;
  return mem.users.find(u => u.id === s.userId) || null;
}
function setSession(res, userId) {
  const token = uid() + uid();
  mem.sessions[token] = { userId, expires: now() + 30 * 24 * 3600e3 };
  saveSoon();
  return { 'Set-Cookie': `trazen_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${30 * 24 * 3600}` };
}

const routes = {
  'POST /api/register': async (req, res, body) => {
    const { email, password, username, gender, team } = body;
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(res, 400, { error: 'Podaj poprawny e-mail.' });
    if (!password || password.length < 8) return send(res, 400, { error: 'Hasło musi mieć co najmniej 8 znaków.' });
    if (!username || !/^[\p{L}\p{N}_.-]{3,24}$/u.test(username)) return send(res, 400, { error: 'Nazwa użytkownika: 3-24 znaki, litery, cyfry, _ . -' });
    if (!TEAMS.includes(team)) return send(res, 400, { error: 'Wybierz drużynę.' });
    if (mem.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return send(res, 409, { error: 'Ten e-mail jest już zajęty.' });
    if (mem.users.some(u => u.username.toLowerCase() === username.toLowerCase())) return send(res, 409, { error: 'Ta nazwa użytkownika jest już zajęta.' });
    const { salt, hash } = hashPassword(password);
    const user = { id: uid(), email, username, gender: gender || 'nie_podaje', team, salt, hash, createdAt: now() };
    mem.users.push(user);
    send(res, 201, { user: publicUser(user) }, setSession(res, user.id));
  },
  'POST /api/login': async (req, res, body) => {
    const u = mem.users.find(x => x.email.toLowerCase() === String(body.email || '').toLowerCase());
    if (!u || !checkPassword(String(body.password || ''), u)) return send(res, 401, { error: 'Zły e-mail albo hasło.' });
    send(res, 200, { user: publicUser(u) }, setSession(res, u.id));
  },
  'POST /api/logout': async (req, res) => {
    const m = (req.headers.cookie || '').match(/trazen_session=([a-f0-9]+)/);
    if (m) delete mem.sessions[m[1]];
    const u = sessionUser(req);
    if (u) delete mem.presence[u.id];
    saveSoon();
    send(res, 200, { ok: true }, { 'Set-Cookie': 'trazen_session=; HttpOnly; Path=/; Max-Age=0' });
  },
  'GET /api/me': async (req, res) => {
    const u = sessionUser(req);
    send(res, 200, { user: u ? publicUser(u) : null });
  },
  // presence: publish own position (only with explicit client consent flag)
  'POST /api/presence': async (req, res, body) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    if (body.share !== true) { delete mem.presence[u.id]; saveSoon(); return send(res, 200, { ok: true, sharing: false }); }
    const lat = +body.lat, lng = +body.lng;
    if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return send(res, 400, { error: 'Brak pozycji GPS.' });
    mem.presence[u.id] = { lat, lng, city: String(body.city || ''), training: !!body.training, discipline: DISCIPLINES.includes(body.discipline) ? body.discipline : null, updatedAt: now() };
    saveSoon();
    send(res, 200, { ok: true, sharing: true });
  },
  // live players: total count everywhere, markers only within 25 km of view center
  'GET /api/presence': async (req, res, body, url) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    const cutoff = now() - 60e3;
    const fresh = Object.entries(mem.presence).filter(([, p]) => p.updatedAt > cutoff);
    const centerLat = parseFloat(url.searchParams.get('lat')), centerLng = parseFloat(url.searchParams.get('lng'));
    const hasCenter = isFinite(centerLat) && isFinite(centerLng);
    const players = [];
    for (const [userId, p] of fresh) {
      if (hasCenter && haversineKm({ lat: centerLat, lng: centerLng }, p) > 25) continue;
      if (!hasCenter && userId !== u.id) continue;
      const pu = mem.users.find(x => x.id === userId);
      if (!pu) continue;
      players.push({ userId, username: pu.username, team: pu.team, lat: p.lat, lng: p.lng, city: p.city, training: p.training, discipline: p.discipline, self: userId === u.id });
    }
    send(res, 200, { totalLive: fresh.length, radiusKm: 25, players });
  },
  'POST /api/activities': async (req, res, body) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    const discipline = body.discipline;
    if (!DISCIPLINES.includes(discipline)) return send(res, 400, { error: 'Wybierz dyscyplinę.' });
    const points = Array.isArray(body.points) ? body.points.filter(p => isFinite(+p.lat) && isFinite(+p.lng)).slice(0, 5000) : [];
    const durationSec = Math.max(0, Math.min(+body.durationSec || 0, 12 * 3600));
    // distance from points, dropping segments faster than discipline limit
    let distanceKm = 0, creditedKm = 0;
    for (let i = 1; i < points.length; i++) {
      const d = haversineKm(points[i - 1], points[i]);
      const dtH = Math.max(((points[i].t || 0) - (points[i - 1].t || 0)) / 3600e3, 0.0001);
      distanceKm += d;
      if (d / dtH <= SPEED_LIMIT[discipline]) creditedKm += d;
    }
    if (points.length < 2) { distanceKm = 0; creditedKm = 0; }
    const zoneKey = String(body.zoneKey || '').slice(0, 120);
    const zoneName = String(body.zoneName || '').slice(0, 120);
    const city = String(body.city || '').slice(0, 80);
    let zone = null, tookOver = false;
    if (zoneKey && creditedKm > 0) {
      if (!mem.zoneTotals[zoneKey]) mem.zoneTotals[zoneKey] = { name: zoneName || zoneKey, city, totals: {} };
      const before = zoneOwner(zoneKey);
      mem.zoneTotals[zoneKey].totals[u.team] = (mem.zoneTotals[zoneKey].totals[u.team] || 0) + creditedKm;
      const after = zoneOwner(zoneKey);
      tookOver = !!after && after.team === u.team && (!before || before.team !== u.team);
      zone = zoneView(zoneKey);
    }
    const activity = {
      id: uid(), userId: u.id, username: u.username, team: u.team, discipline,
      distanceKm: +distanceKm.toFixed(3), creditedKm: +creditedKm.toFixed(3), durationSec,
      zoneKey: zoneKey || null, zoneName: zoneName || null, city: city || null,
      points: points.map(p => ({ lat: +p.lat, lng: +p.lng })),
      createdAt: now(),
    };
    mem.activities.unshift(activity);
    mem.activities = mem.activities.slice(0, 2000);
    saveSoon();
    send(res, 201, { activity, zone, tookOver });
  },
  'GET /api/feed': async (req, res) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    const friendIds = new Set(mem.friendships.flatMap(f => f.a === u.id ? [f.b] : f.b === u.id ? [f.a] : []));
    const feed = mem.activities.filter(a => friendIds.has(a.userId)).slice(0, 50)
      .map(({ points, ...rest }) => rest);
    const mine = mem.activities.filter(a => a.userId === u.id).slice(0, 20)
      .map(({ points, ...rest }) => rest);
    send(res, 200, { feed, mine });
  },
  'GET /api/zones': async (req, res, body, url) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    const city = (url.searchParams.get('city') || '').toLowerCase();
    const zones = Object.keys(mem.zoneTotals)
      .filter(k => !city || (mem.zoneTotals[k].city || '').toLowerCase() === city)
      .map(zoneView)
      .sort((a, b) => (b.totals.plomien + b.totals.fala + b.totals.blysk) - (a.totals.plomien + a.totals.fala + a.totals.blysk));
    send(res, 200, { zones });
  },
  'GET /api/users/search': async (req, res, body, url) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    const q = (url.searchParams.get('q') || '').toLowerCase();
    if (q.length < 2) return send(res, 200, { users: [] });
    const users = mem.users
      .filter(x => x.id !== u.id && x.username.toLowerCase().includes(q))
      .slice(0, 20)
      .map(x => ({
        ...publicUser(x),
        relation: areFriends(u.id, x.id) ? 'friends'
          : mem.friendRequests.some(r => r.from === u.id && r.to === x.id && r.status === 'pending') ? 'sent'
          : mem.friendRequests.some(r => r.from === x.id && r.to === u.id && r.status === 'pending') ? 'received'
          : 'none',
      }));
    send(res, 200, { users });
  },
  'POST /api/friends/request': async (req, res, body) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    const target = mem.users.find(x => x.id === body.userId);
    if (!target || target.id === u.id) return send(res, 404, { error: 'Nie ma takiego użytkownika.' });
    if (areFriends(u.id, target.id)) return send(res, 409, { error: 'Już jesteście znajomymi.' });
    if (mem.friendRequests.some(r => r.status === 'pending' && ((r.from === u.id && r.to === target.id) || (r.from === target.id && r.to === u.id))))
      return send(res, 409, { error: 'Zaproszenie już czeka.' });
    const r = { id: uid(), from: u.id, to: target.id, status: 'pending', createdAt: now() };
    mem.friendRequests.push(r);
    saveSoon();
    send(res, 201, { request: r });
  },
  'GET /api/friends': async (req, res) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    const incoming = mem.friendRequests.filter(r => r.to === u.id && r.status === 'pending')
      .map(r => ({ id: r.id, from: publicUser(mem.users.find(x => x.id === r.from)), createdAt: r.createdAt }));
    const outgoing = mem.friendRequests.filter(r => r.from === u.id && r.status === 'pending')
      .map(r => ({ id: r.id, to: publicUser(mem.users.find(x => x.id === r.to)), createdAt: r.createdAt }));
    const friends = mem.friendships
      .flatMap(f => f.a === u.id ? [f.b] : f.b === u.id ? [f.a] : [])
      .map(id => publicUser(mem.users.find(x => x.id === id)));
    send(res, 200, { incoming, outgoing, friends, pendingCount: incoming.length });
  },
  'POST /api/friends/respond': async (req, res, body) => {
    const u = sessionUser(req);
    if (!u) return send(res, 401, { error: 'Zaloguj się.' });
    const r = mem.friendRequests.find(x => x.id === body.requestId && x.to === u.id && x.status === 'pending');
    if (!r) return send(res, 404, { error: 'Nie ma takiego zaproszenia.' });
    if (body.accept === true) {
      r.status = 'accepted';
      if (!areFriends(r.from, r.to)) mem.friendships.push({ a: r.from, b: r.to, createdAt: now() });
    } else {
      r.status = 'rejected';
    }
    saveSoon();
    send(res, 200, { ok: true, status: r.status });
  },
};

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/health') return send(res, 200, { ok: true, storage: pool ? 'postgres' : 'file' });
    const key = `${req.method} ${url.pathname}`;
    if (routes[key]) {
      const body = req.method === 'POST' ? await readBody(req) : {};
      return await routes[key](req, res, body, url);
    }
    if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'Nie ma takiego adresu.' });
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const full = path.join(__dirname, 'public', file);
    if (!full.startsWith(path.join(__dirname, 'public')) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Nie ma takiej strony.');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'Błąd serwera.' });
  }
});

if (require.main === module) {
  initStorage().then(() => server.listen(PORT, () => console.log(`TRAZEN web działa na porcie ${PORT}, baza: ${pool ? 'Postgres' : 'plik lokalny'}`)))
    .catch(e => { console.error('Błąd bazy:', e); process.exit(1); });
}
module.exports = { server, initStorage, haversineKm };
