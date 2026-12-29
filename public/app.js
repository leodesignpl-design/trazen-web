'use strict';
const $ = id => document.getElementById(id);
const TEAM_COLOR = { plomien: '#ff4d4d', fala: '#3da9fc', blysk: '#ffd60a' };
let me = null, map = null, markers = {}, routeLine = null;
let pos = null, watchId = null, sharing = false, city = '', zone = null;
let viewCenter = null; // null = my region
let discipline = 'bieg', training = false, points = [], startAt = 0, timer = null, distanceKm = 0;

async function api(path, opts = {}) {
  const r = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Błąd połączenia.');
  return data;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function haversineKm(a, b) {
  const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// ---------- auth ----------
let mode = 'register';
$('authSwitch').onclick = () => {
  mode = mode === 'register' ? 'login' : 'register';
  $('regFields').classList.toggle('hidden', mode === 'login');
  $('authTitle').textContent = mode === 'register' ? 'Załóż konto' : 'Zaloguj się';
  $('authBtn').textContent = mode === 'register' ? 'Załóż konto' : 'Zaloguj';
  $('authSwitch').textContent = mode === 'register' ? 'Mam już konto, zaloguj' : 'Nie mam konta, załóż';
};
$('authBtn').onclick = async () => {
  $('authErr').textContent = '';
  try {
    const body = { email: $('email').value.trim(), password: $('password').value };
    if (mode === 'register') {
      body.username = $('username').value.trim();
      body.gender = $('gender').value;
      body.team = document.querySelector('input[name=team]:checked')?.value;
      if (!body.team) throw new Error('Wybierz drużynę.');
    }
    const data = await api(mode === 'register' ? '/api/register' : '/api/login', { method: 'POST', body: JSON.stringify(body) });
    me = data.user;
    enterApp();
  } catch (e) { $('authErr').textContent = e.message; }
};
$('logoutBtn').onclick = async () => {
  await api('/api/logout', { method: 'POST', body: '{}' }).catch(() => {});
  location.reload();
};

function enterApp() {
  $('auth').classList.add('hidden');
  $('app').classList.remove('hidden');
  $('nav').classList.remove('hidden');
  $('who').innerHTML = `<span class="dot ${me.team}"></span>${esc(me.username)}`;
  $('profileInfo').innerHTML = `<span class="dot ${me.team}"></span><b>${esc(me.username)}</b><br>Drużyna: ${esc(me.teamLabel)}`;
  if (!map) {
    map = L.map('map').setView([52.1, 19.4], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
  }
  setTimeout(() => map.invalidateSize(), 200);
  refreshLive(); refreshZones(); refreshFriends();
  setInterval(refreshLive, 5000);
  setInterval(refreshFriends, 15000);
}
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x === b));
  for (const t of ['map', 'friends', 'profile']) $('tab-' + t).classList.toggle('hidden', t !== b.dataset.tab);
  if (b.dataset.tab === 'map') setTimeout(() => map.invalidateSize(), 100);
  if (b.dataset.tab === 'friends') refreshFriends();
});

// ---------- GPS ----------
async function reverseGeocode(lat, lng) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&accept-language=pl`);
    const d = await r.json();
    const a = d.address || {};
    city = a.city || a.town || a.village || a.municipality || '';
    const district = a.suburb || a.neighbourhood || a.city_district || a.borough || city;
    zone = city ? { zoneKey: `${city}|${district}`.toLowerCase(), zoneName: district, city } : null;
    $('zoneNow').textContent = zone ? `Strefa: ${district}, ${city}` : '';
  } catch { /* offline geocode is optional */ }
}
async function publishPresence() {
  if (!sharing || !pos) return;
  await api('/api/presence', { method: 'POST', body: JSON.stringify({ share: true, lat: pos.lat, lng: pos.lng, city, training, discipline }) }).catch(() => {});
}
$('gpsBtn').onclick = () => {
  if (!navigator.geolocation) { $('gpsState').textContent = 'Ta przeglądarka nie ma GPS.'; return; }
  $('gpsState').textContent = 'Pytam telefon o lokalizację...';
  navigator.geolocation.getCurrentPosition(async p => {
    sharing = true;
    pos = { lat: p.coords.latitude, lng: p.coords.longitude };
    $('gpsState').textContent = 'Lokalizacja włączona. Widzisz siebie na mapie, inni gracze z regionu widzą Ciebie.';
    $('gpsBtn').textContent = 'Lokalizacja włączona';
    viewCenter = null;
    map.setView([pos.lat, pos.lng], 15);
    await reverseGeocode(pos.lat, pos.lng);
    await publishPresence();
    refreshLive(); refreshZones();
    if (watchId === null) {
      watchId = navigator.geolocation.watchPosition(async p2 => {
        const np = { lat: p2.coords.latitude, lng: p2.coords.longitude };
        if (training && points.length) {
          const d = haversineKm(points[points.length - 1], np);
          if (d > 0.003 && d < 0.5) { distanceKm += d; points.push({ ...np, t: Date.now() }); drawRoute(); }
        }
        pos = np;
        publishPresence();
      }, () => {}, { enableHighAccuracy: true, maximumAge: 2000 });
    }
  }, err => {
    $('gpsState').textContent = err.code === 1
      ? 'Telefon odmówił lokalizacji. W Safari: Ustawienia > Prywatność i ochrona > Usługi lokalizacji > Witryny Safari > Podczas używania.'
      : 'Nie udało się wykryć lokalizacji. Wyjdź na zewnątrz i spróbuj ponownie.';
  }, { enableHighAccuracy: true, timeout: 15000 });
};

// ---------- live players ----------
async function refreshLive() {
  if (!me) return;
  const center = viewCenter || pos;
  const q = center ? `?lat=${center.lat}&lng=${center.lng}` : '';
  try {
    const data = await api('/api/presence' + q);
    $('liveTotal').textContent = data.totalLive;
    $('liveHere').textContent = data.players.length;
    const seen = new Set();
    for (const p of data.players) {
      seen.add(p.userId);
      const icon = L.divIcon({ className: '', html: `<div class="player-pin" style="background:${TEAM_COLOR[p.team]}">${esc(p.username.slice(0, 1).toUpperCase())}</div>`, iconSize: [34, 34] });
      if (markers[p.userId]) markers[p.userId].setLatLng([p.lat, p.lng]).setIcon(icon);
      else markers[p.userId] = L.marker([p.lat, p.lng], { icon }).addTo(map);
      markers[p.userId].bindPopup(`<b>${esc(p.username)}</b>${p.self ? ' (Ty)' : ''}<br>${p.training ? 'Trenuje: ' + esc(p.discipline || '') : 'Na żywo'}${p.city ? '<br>' + esc(p.city) : ''}`);
    }
    for (const id of Object.keys(markers)) if (!seen.has(id)) { map.removeLayer(markers[id]); delete markers[id]; }
  } catch { /* keep last view */ }
}
$('cityBtn').onclick = async () => {
  const q = $('citySearch').value.trim();
  if (!q) return;
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=pl&q=${encodeURIComponent(q + ', Polska')}`);
    const d = await r.json();
    if (!d[0]) { $('gpsState').textContent = 'Nie znalazłem takiego miasta.'; return; }
    viewCenter = { lat: +d[0].lat, lng: +d[0].lon };
    map.setView([viewCenter.lat, viewCenter.lng], 12);
    $('gpsState').textContent = `Podgląd: ${q} i 25 km dookoła.`;
    refreshLive(); refreshZones(q);
  } catch { $('gpsState').textContent = 'Błąd wyszukiwania miasta.'; }
};
$('myCityBtn').onclick = () => {
  viewCenter = null;
  if (pos) map.setView([pos.lat, pos.lng], 15);
  refreshLive(); refreshZones();
};

// ---------- zones ----------
async function refreshZones(cityFilter) {
  if (!me) return;
  try {
    const c = cityFilter || city;
    const data = await api('/api/zones' + (c ? `?city=${encodeURIComponent(c)}` : ''));
    $('zones').innerHTML = data.zones.length ? data.zones.map(z => `
      <p><span class="dot ${z.owner || ''}" style="${z.owner ? '' : 'background:#555'}"></span>
      <b>${esc(z.name)}</b> (${esc(z.city)})<br>
      <span class="muted">Płomień ${z.totals.plomien} km · Fala ${z.totals.fala} km · Błysk ${z.totals.blysk} km
      ${z.ownerLabel ? '· trzyma: ' + esc(z.ownerLabel) : ''}</span></p>`).join('')
      : 'Brak przejętych stref. Zrób pierwszy trening.';
  } catch { /* ignore */ }
}

// ---------- training ----------
document.querySelectorAll('.disc').forEach(b => b.onclick = () => {
  discipline = b.dataset.d;
  document.querySelectorAll('.disc').forEach(x => x.style.outline = x === b ? '2px solid var(--green)' : '');
});
document.querySelector('.disc[data-d=bieg]').style.outline = '2px solid var(--green)';
function drawRoute() {
  $('dist').textContent = distanceKm.toFixed(2).replace('.', ',') + ' km';
  const latlngs = points.map(p => [p.lat, p.lng]);
  if (routeLine) routeLine.setLatLngs(latlngs);
  else routeLine = L.polyline(latlngs, { color: '#91f423', weight: 5 }).addTo(map);
}
$('startBtn').onclick = async () => {
  if (!pos) { $('trainMsg').textContent = 'Najpierw włącz lokalizację.'; return; }
  training = true; points = [{ ...pos, t: Date.now() }]; distanceKm = 0; startAt = Date.now();
  $('startBtn').classList.add('hidden'); $('stopBtn').classList.remove('hidden');
  $('trainMsg').textContent = 'Trening trwa. Trzymaj Safari otwarte.';
  drawRoute(); publishPresence();
  timer = setInterval(() => {
    const s = Math.floor((Date.now() - startAt) / 1000);
    $('time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }, 500);
};
$('stopBtn').onclick = async () => {
  training = false; clearInterval(timer);
  $('startBtn').classList.remove('hidden'); $('stopBtn').classList.add('hidden');
  try {
    if (pos && !zone) await reverseGeocode(pos.lat, pos.lng);
    const data = await api('/api/activities', { method: 'POST', body: JSON.stringify({
      discipline, points, durationSec: Math.floor((Date.now() - startAt) / 1000),
      zoneKey: zone?.zoneKey, zoneName: zone?.zoneName, city: zone?.city || city,
    }) });
    $('trainMsg').textContent = data.tookOver
      ? `Przejąłeś strefę ${data.zone.name} dla drużyny ${me.teamLabel}! Dystans: ${data.activity.creditedKm} km.`
      : `Zapisano ${data.activity.creditedKm} km${data.zone ? ` do strefy ${data.zone.name}` : ''}.`;
    publishPresence(); refreshZones(); refreshFriends();
  } catch (e) { $('trainMsg').textContent = e.message; }
};

// ---------- friends ----------
function activityHtml(a) {
  return `<p><span class="dot ${a.team}"></span><b>${esc(a.username)}</b> · ${esc(a.discipline)} · ${a.creditedKm} km
    ${a.zoneName ? '· ' + esc(a.zoneName) : ''}<br><span class="muted">${new Date(a.createdAt).toLocaleString('pl-PL')}</span></p>`;
}
async function refreshFriends() {
  if (!me) return;
  try {
    const [f, feed] = await Promise.all([api('/api/friends'), api('/api/feed')]);
    $('pendingBadge').textContent = f.pendingCount;
    $('pendingBadge').classList.toggle('hidden', !f.pendingCount);
    $('incoming').innerHTML = f.incoming.length ? f.incoming.map(r => `
      <p><span class="dot ${r.from.team}"></span><b>${esc(r.from.username)}</b> chce dodać Cię do znajomych.</p>
      <div class="row"><button class="btn" data-accept="${r.id}">Akceptuj</button>
      <button class="btn2" data-reject="${r.id}">Odrzuć</button></div>`).join('') : 'Brak zaproszeń.';
    $('friendsList').innerHTML = f.friends.length
      ? f.friends.map(x => `<p><span class="dot ${x.team}"></span><b>${esc(x.username)}</b> · ${esc(x.teamLabel)}</p>`).join('')
      : 'Brak znajomych.';
    $('feed').innerHTML = feed.feed.length ? feed.feed.map(activityHtml).join('') : 'Nie ma jeszcze postów.';
    $('mine').innerHTML = feed.mine.length ? feed.mine.map(activityHtml).join('') : 'Brak aktywności.';
    document.querySelectorAll('[data-accept]').forEach(b => b.onclick = () => respond(b.dataset.accept, true));
    document.querySelectorAll('[data-reject]').forEach(b => b.onclick = () => respond(b.dataset.reject, false));
  } catch { /* ignore */ }
}
async function respond(requestId, accept) {
  await api('/api/friends/respond', { method: 'POST', body: JSON.stringify({ requestId, accept }) }).catch(e => alert(e.message));
  refreshFriends();
}
$('friendSearchBtn').onclick = async () => {
  const q = $('friendSearch').value.trim();
  try {
    const data = await api('/api/users/search?q=' + encodeURIComponent(q));
    $('searchResults').innerHTML = data.users.length ? data.users.map(u => `
      <p><span class="dot ${u.team}"></span><b>${esc(u.username)}</b> · ${esc(u.teamLabel)}
      ${u.relation === 'none' ? `<button class="btn2" data-add="${u.id}" style="float:right;padding:8px 12px">Dodaj</button>`
        : `<span class="muted" style="float:right">${u.relation === 'friends' ? 'Znajomy' : u.relation === 'sent' ? 'Zaproszenie wysłane' : 'Czeka na Twoją decyzję'}</span>`}</p>`).join('')
      : '<p class="muted">Nikogo nie znalazłem.</p>';
    document.querySelectorAll('[data-add]').forEach(b => b.onclick = async () => {
      await api('/api/friends/request', { method: 'POST', body: JSON.stringify({ userId: b.dataset.add }) }).catch(e => alert(e.message));
      $('friendSearchBtn').click(); refreshFriends();
    });
  } catch (e) { $('searchResults').innerHTML = `<p class="err">${esc(e.message)}</p>`; }
};

// ---------- boot ----------
api('/api/me').then(d => { if (d.user) { me = d.user; enterApp(); } }).catch(() => {});
