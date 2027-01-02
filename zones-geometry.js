'use strict';
// Geometria stref TRAZEN od nowa pod wyglad (Dawid 1 stycznia 2027 r.,
// 23:39: granice kanciaste i bez sensu, nie musi byc metr do metra,
// byle ladnie, granice proste fajne jak ulice).
//
// Przyczyna kanciastosci v9: kazda strefa byla upraszczana osobno
// (Douglas-Peucker ok. 33 m na pierscien), wiec wspolna granica dwoch
// sasiadow miala dwie rozne wersje przesuniete o metry, a snap
// wspolrzednych po kazdej operacji polygon-clipping dodatkowo
// odciagal wierzcholki przeciec od odcinkow sasiada. Po odjeciu
// sasiadow i wypelnieniu Voronoia zostawaly kliny, zeby i samotne
// skrawki, a sasiedzi nachodzili na siebie (Mielec 0,52 km2,
// Krakow 0,65 km2 nakladek).
//
// Tutaj wspolna krawedz sasiednich stref jest wyciagana jako jeden
// lancuch miedzy wezlami zlacz i upraszczana raz, wiec sasiedzi dalej
// dziela dokladnie te sama krawedz: bez dziur i bez nakladek z samego
// upraszczania. Male samotne skrawki ida do sasiada o najdluzszej
// wspolnej granicy. Wynik jest walidowany (samoprzeciecia, znikajace
// strefy, pola); przy bledzie zwracamy null i wolajacy probuje
// mniejszej tolerancji albo geometrii sprzed wygadzania, z logiem.
//
// Wspolrzedne: przeskalowane stopnie (x = lng*cos(lat), y = lat),
// 0,00001 to ok. 1,1 m, 0,00065 to ok. 72 m.

const KM_PER_DEG = 111.32;

function ringAreaDeg(ring) {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return sum / 2;
}
function geomAreaKm2(geom) {
  return geom.reduce((sum, poly) =>
    sum + Math.abs(ringAreaDeg(poly[0])) - poly.slice(1).reduce((a, r) => a + Math.abs(ringAreaDeg(r)), 0), 0)
    * KM_PER_DEG * KM_PER_DEG;
}
function segmentsCross(a, b, c, d) {
  const o = (p, q, r) => {
    const v = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return v > 0 ? 1 : v < 0 ? -1 : 0;
  };
  const o1 = o(a, b, c), o2 = o(a, b, d), o3 = o(c, d, a), o4 = o(c, d, b);
  return o1 !== o2 && o3 !== o4 && o1 !== 0 && o3 !== 0;
}
function ringSelfIntersects(ring) {
  const n = ring.length - 1;
  if (n < 4) return false;
  const pairCross = (i, j) => {
    if (Math.abs(i - j) < 2 || (i === 0 && j === n - 1) || (j === 0 && i === n - 1)) return false;
    const a = ring[i], b = ring[i + 1], c = ring[j], d = ring[j + 1];
    if (Math.max(a[0], b[0]) < Math.min(c[0], d[0]) || Math.max(c[0], d[0]) < Math.min(a[0], b[0]) ||
        Math.max(a[1], b[1]) < Math.min(c[1], d[1]) || Math.max(c[1], d[1]) < Math.min(a[1], b[1])) return false;
    return segmentsCross(a, b, c, d);
  };
  if (n <= 80) {
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++)
      if (pairCross(i, j)) return true;
    return false;
  }
  // Dlugi pierscien: kubełki siatki ok. 550 m, porownujemy tylko
  // odcinki z tych samych kubełkow. Bez tego walidacja surowych
  // granic Krakowa (174 tys. wierzcholkow) jest kwadratowa.
  const cell = 0.005;
  const buckets = new Map();
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[i + 1];
    const x0 = Math.floor(Math.min(a[0], b[0]) / cell), x1 = Math.floor(Math.max(a[0], b[0]) / cell);
    const y0 = Math.floor(Math.min(a[1], b[1]) / cell), y1 = Math.floor(Math.max(a[1], b[1]) / cell);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      const k = x + ',' + y;
      let arr = buckets.get(k);
      if (!arr) { arr = []; buckets.set(k, arr); }
      for (const j of arr) if (pairCross(i, j)) return true;
      arr.push(i);
    }
  }
  return false;
}
function countSelfIntersections(geoms) {
  let n = 0;
  for (const geom of geoms) for (const poly of geom) for (const ring of poly)
    if (ring.length >= 4 && ringSelfIntersects(ring)) n++;
  return n;
}

// Douglas-Peucker na otwartej linii, konce zostaja.
function simplifyLine(pts, tol) {
  if (pts.length < 3 || tol <= 0) return pts.slice();
  const keep = new Array(pts.length).fill(false);
  keep[0] = keep[pts.length - 1] = true;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let dmax = 0, idx = -1;
    const A = pts[a], B = pts[b];
    const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + B[0] * A[1] - B[1] * A[0]) / len;
      if (d > dmax) { dmax = d; idx = i; }
    }
    if (dmax > tol && idx > 0) { keep[idx] = true; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// Scina ostre zeby i bardzo krotkie odcinki: wierzcholek o kacie
// ponizej teethAngle, ktorego wysokosc nad cieciwa sasiadow jest
// mala, znika i granica idzie prosto. Konce otwartej linii zostaja,
// bo to wezly zlacz wspolne z innymi lancuchami.
function pruneTeeth(pts, closed, opts) {
  const teethAngle = opts.teethAngle ?? 35;
  const teethHeight = opts.teethHeight ?? 0.0016; // ok. 178 m
  const shortSeg = opts.shortSeg ?? 0.00035; // ok. 39 m
  const shortHeight = opts.shortHeight ?? 0.00045; // ok. 50 m
  let changed = true, guard = 0;
  while (changed && guard++ < 30) {
    changed = false;
    const n = pts.length;
    if (n <= (closed ? 4 : 3)) break;
    for (let i = 0; i < n; i++) {
      if (!closed && (i === 0 || i === n - 1)) continue;
      const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
      const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
      const l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]);
      if (!l1 || !l2) { pts.splice(i, 1); changed = true; break; }
      const cosA = Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2)));
      const angle = Math.acos(cosA) * 180 / Math.PI;
      const dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy) || 1e-12;
      const h = Math.abs(dy * b[0] - dx * b[1] + c[0] * a[1] - c[1] * a[0]) / len;
      if ((angle < teethAngle && h < teethHeight) || (Math.min(l1, l2) < shortSeg && h < shortHeight)) {
        pts.splice(i, 1); changed = true; break;
      }
    }
  }
  return pts;
}

// Lagodne sciecie naroznikow (Chaikin z limitem ciecia w metrach):
// ostry klin robi sie tepy, a dlugi prosty odcinek ulicy zostaje
// prosty, bo ciecie jest ograniczone do maxCut od wierzcholka.
function chamferCorners(pts, closed, maxCut) {
  if (!maxCut || pts.length < 3) return pts;
  // Tylko ostre narozniki (kat ponizej 75 stopni): prosty odcinek
  // ulicy zostaje prosty i bez dodatkowych wierzcholkow, a klin
  // robi sie tepy. Ciecie ograniczone do maxCut od wierzcholka.
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const b = pts[i];
    if (!closed && (i === 0 || i === n - 1)) { out.push(b); continue; }
    const a = pts[(i - 1 + n) % n], c = pts[(i + 1) % n];
    const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
    const l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]);
    if (!l1 || !l2) continue;
    const cosA = Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2)));
    const angle = Math.acos(cosA) * 180 / Math.PI;
    if (angle >= 75) { out.push(b); continue; }
    const t1 = Math.min(0.4, maxCut / l1), t2 = Math.min(0.4, maxCut / l2);
    out.push([b[0] + v1[0] * t1, b[1] + v1[1] * t1]);
    out.push([b[0] + v2[0] * t2, b[1] + v2[1] * t2]);
  }
  return out.filter((p, i) => i === 0 ||
    Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-10);
}

function simplifyChainPoints(pts, closed, opts) {
  let out;
  if (closed) {
    // Petla bez wezlow zlacz (wyspa): dwie kotwice, punkt 0 i najdalej.
    let far = 0, fd = -1;
    pts.forEach((p, i) => {
      const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]);
      if (d > fd) { fd = d; far = i; }
    });
    if (far === 0) return pts;
    const h1 = simplifyLine(pts.slice(0, far + 1), opts.tol);
    const h2 = simplifyLine([...pts.slice(far), pts[0]], opts.tol);
    out = [...h1.slice(0, -1), ...h2.slice(0, -1)];
  } else {
    out = simplifyLine(pts, opts.tol);
  }
  out = pruneTeeth(out, closed, opts);
  out = chamferCorners(out, closed, opts.chamfer ?? 0);
  return out;
}

// Glowna operacja: wspolne lancuchy krawedzi sasiednich stref
// upraszczane raz. geoms: tablica MultiPolygon w przeskalowanych
// stopniach. Zwraca {geoms, stats} albo {geoms: null, stats} przy
// nieudanej walidacji. Nie modyfikuje wejscia.
function simplifySharedArcs(geomsIn, opts = {}) {
  const tol = opts.tol ?? 0.00065;
  const grid = opts.grid ?? 0;
  const stats = { tol, zones: geomsIn.length, vertsBefore: 0, vertsAfter: 0, chains: 0, fail: null };
  const areasBefore = geomsIn.map(geomAreaKm2);
  const selfXBefore = opts.validate === false ? 0 : countSelfIntersections(geomsIn);

  // Wezly: wspolrzedne po snapie wejscia sa na siatce grid, w mozaice
  // koncowej identyczne wierzcholki sasiadow maja te same floaty.
  // Klucze liczbowe zamiast stringow i plaskie tablice zamiast
  // obiektow: graf surowego Krakowa to 90 tys. wezlow i krawedzi,
  // a darmowy Render ma 512 MB i limit sterty 384 MB.
  const nodeId = new Map(), nodeX = [], nodeY = [];
  const getNode = p => {
    let k, x, y;
    if (grid > 0) {
      const ix = Math.round(p[0] / grid), iy = Math.round(p[1] / grid);
      k = ix * 2000000 + iy; x = ix * grid; y = iy * grid;
    } else {
      k = p[0].toFixed(7) + ',' + p[1].toFixed(7); x = p[0]; y = p[1];
    }
    let id = nodeId.get(k);
    if (id === undefined) {
      id = nodeX.length;
      nodeId.set(k, id);
      nodeX.push(x); nodeY.push(y);
    }
    return id;
  };
  const nodePt = id => [nodeX[id], nodeY[id]];

  // Pierscienie jako sekwencje wezlow.
  const rings = [];
  geomsIn.forEach((geom, zone) => {
    geom.forEach((poly, polyIdx) => {
      poly.forEach((ring, ringIdx) => {
        stats.vertsBefore += Math.max(0, ring.length - 1);
        const seq = [];
        for (const p of ring) {
          const id = getNode(p);
          if (!seq.length || seq[seq.length - 1] !== id) seq.push(id);
        }
        if (seq.length > 1 && seq[0] === seq[seq.length - 1]) seq.pop();
        rings.push({ zone, polyIdx, ringIdx, seq, origArea: ringAreaDeg(ring), edgeSeq: null });
      });
    });
  });

  // Krawedzie nieskierowane i ich uzycia przez strefy.
  const edgeId = new Map(), edgeA = [], edgeB = [];
  const edgeZone1 = [], edgeZone2 = [], edgeUseCount = [], edgeExtraZones = new Map();
  const getEdge = (a, b) => {
    const lo = Math.min(a, b), hi = Math.max(a, b);
    const k = lo * 16777216 + hi;
    let id = edgeId.get(k);
    if (id === undefined) {
      id = edgeA.length;
      edgeId.set(k, id);
      edgeA.push(lo); edgeB.push(hi);
      edgeZone1.push(-1); edgeZone2.push(-1); edgeUseCount.push(0);
    }
    return id;
  };
  for (const r of rings) {
    const eids = [], froms = [];
    for (let i = 0; i < r.seq.length; i++) {
      const a = r.seq[i], b = r.seq[(i + 1) % r.seq.length];
      if (a === b) continue;
      const eid = getEdge(a, b);
      const cnt = edgeUseCount[eid]++;
      if (cnt === 0) edgeZone1[eid] = r.zone;
      else if (cnt === 1) edgeZone2[eid] = r.zone;
      else {
        if (!edgeExtraZones.has(eid)) edgeExtraZones.set(eid, []);
        edgeExtraZones.get(eid).push(r.zone);
      }
      eids.push(eid); froms.push(a);
    }
    r.edgeIds = Int32Array.from(eids);
    r.edgeFroms = Int32Array.from(froms);
    r.seq = null;
  }
  // Sasiedztwo plasko: offsety + jedna tablica krawedzi incydentnych.
  const adjOffset = new Int32Array(nodeX.length + 1);
  for (let eid = 0; eid < edgeA.length; eid++) { adjOffset[edgeA[eid] + 1]++; adjOffset[edgeB[eid] + 1]++; }
  for (let i = 0; i < nodeX.length; i++) adjOffset[i + 1] += adjOffset[i];
  const adjEdges = new Int32Array(adjOffset[nodeX.length]);
  const adjCursor = Int32Array.from(adjOffset.subarray(0, nodeX.length));
  for (let eid = 0; eid < edgeA.length; eid++) {
    adjEdges[adjCursor[edgeA[eid]]++] = eid;
    adjEdges[adjCursor[edgeB[eid]]++] = eid;
  }
  const usageSig = eid => {
    const zones = [edgeZone1[eid]];
    if (edgeUseCount[eid] > 1) zones.push(edgeZone2[eid]);
    const extra = edgeExtraZones.get(eid);
    if (extra) zones.push(...extra);
    return zones.sort((x, y) => x - y).join(',');
  };
  const isJunction = n => {
    const start = adjOffset[n], deg = adjOffset[n + 1] - start;
    if (deg !== 2) return true;
    return usageSig(adjEdges[start]) !== usageSig(adjEdges[start + 1]);
  };

  // Lancuchy miedzy wezlami zlacz; reszta to petle bez zlacz.
  const edgeChain = new Array(edgeA.length).fill(-1);
  const chains = [];
  const walkChain = (startNode, firstEid) => {
    const seq = [startNode];
    let cur = startNode, eid = firstEid;
    while (true) {
      if (edgeChain[eid] >= 0) break;
      edgeChain[eid] = chains.length;
      const next = edgeA[eid] === cur ? edgeB[eid] : edgeA[eid];
      seq.push(next);
      cur = next;
      if (isJunction(cur) || cur === startNode) break;
      const start = adjOffset[cur];
      if (adjOffset[cur + 1] - start !== 2) break;
      eid = adjEdges[start] === eid ? adjEdges[start + 1] : adjEdges[start];
    }
    return { seq, closed: seq.length > 2 && seq[0] === seq[seq.length - 1], out: null };
  };
  for (let n = 0; n < nodeX.length; n++)
    if (isJunction(n)) for (let k = adjOffset[n]; k < adjOffset[n + 1]; k++)
      if (edgeChain[adjEdges[k]] < 0) chains.push(walkChain(n, adjEdges[k]));
  for (let eid = 0; eid < edgeA.length; eid++)
    if (edgeChain[eid] < 0) chains.push(walkChain(edgeA[eid], eid));
  stats.chains = chains.length;
  stats.nodes = nodeX.length;
  stats.edges = edgeA.length;

  for (const ch of chains) {
    const pts = ch.seq.map(id => nodePt(id));
    ch.out = simplifyChainPoints(ch.closed ? pts.slice(0, -1) : pts, ch.closed, { ...opts, tol });
  }

  // Zlozenie pierscieni z uproszczonych lancuchow. Sasiedzi uzywaja
  // tego samego ch.out, wiec wspolna krawedz jest identyczna.
  const outGeoms = geomsIn.map(geom => geom.map(poly => poly.map(() => null)));
  let badRings = 0;
  for (const r of rings) {
    if (!r.edgeIds.length) { badRings++; continue; }
    let pts = null;
    const chainIds = Array.from(r.edgeIds, eid => edgeChain[eid]);
    if (chainIds.every(c => c === chainIds[0]) && chains[chainIds[0]].closed) {
      pts = chains[chainIds[0]].out.slice();
      const test = [...pts, pts[0]];
      if (ringAreaDeg(test) !== 0 && Math.sign(ringAreaDeg(test)) !== Math.sign(r.origArea))
        pts = pts.slice().reverse();
    } else {
      // Rotacja tak, by pierscien zaczynal sie na granicy lancucha.
      const n = r.edgeIds.length;
      let startIdx = 0;
      for (let i = 0; i < n; i++)
        if (chainIds[i] !== chainIds[(i - 1 + n) % n]) { startIdx = i; break; }
      const groups = [];
      for (let k = 0; k < n; k++) {
        const i = (startIdx + k) % n;
        const cid = chainIds[i];
        const last = groups[groups.length - 1];
        if (last && last.cid === cid) last.idx.push(i);
        else groups.push({ cid, idx: [i] });
      }
      pts = [];
      for (const g of groups) {
        const ch = chains[g.cid];
        const from = r.edgeFroms[g.idx[0]];
        const lastIdx = g.idx[g.idx.length - 1];
        const to = r.edgeFroms[(lastIdx + 1) % n];
        let line;
        if (ch.closed || ch.seq[0] !== from && ch.seq[ch.seq.length - 1] !== to &&
            !(ch.seq[0] === from && ch.seq[ch.seq.length - 1] === to) &&
            !(ch.seq[0] === to && ch.seq[ch.seq.length - 1] === from)) {
          // Pierscien przechodzi tylko czesc lancucha (rzadkie
          // samodotkniecie): oryginalne punkty, zeby nie rozjechac
          // sasiadow uzywajacych calego lancucha.
          line = [nodePt(from), ...g.idx.map(i => nodePt(r.edgeFroms[(i + 1) % n]))];
        } else if (ch.seq[0] === from) {
          line = ch.out;
        } else {
          line = ch.out.slice().reverse();
        }
        for (const p of line) {
          if (!pts.length || Math.hypot(p[0] - pts[pts.length - 1][0], p[1] - pts[pts.length - 1][1]) > 1e-10)
            pts.push(p);
        }
      }
      if (pts.length > 1 &&
          Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-10)
        pts.pop();
    }
    if (!pts || pts.length < 3) { badRings++; continue; }
    const ring = [...pts, pts[0]];
    if (r.origArea !== 0 && ringAreaDeg(ring) !== 0 &&
        Math.sign(ringAreaDeg(ring)) !== Math.sign(r.origArea)) { badRings++; continue; }
    outGeoms[r.zone][r.polyIdx][r.ringIdx] = ring;
    stats.vertsAfter += pts.length;
  }
  stats.badRings = badRings;

  const finalGeoms = outGeoms.map(geom =>
    geom.map(poly => poly.filter(Boolean)).filter(poly => poly.length));

  if (opts.validate !== false) {
    const areasAfter = finalGeoms.map(geomAreaKm2);
    for (let i = 0; i < geomsIn.length; i++) {
      if (areasBefore[i] > 0.02 && (!finalGeoms[i].length || areasAfter[i] <= 0)) {
        stats.fail = 'strefa zniknela: indeks ' + i;
        return { geoms: null, stats };
      }
      if (areasBefore[i] > 0.5) {
        const ratio = areasAfter[i] / areasBefore[i];
        if (ratio < 0.7 || ratio > 1.4) {
          stats.fail = 'pole strefy ' + i + ' zmienione x' + ratio.toFixed(2);
          return { geoms: null, stats };
        }
      }
    }
    // Mocne upraszczanie scina tez brzeg kola regionu do wewnatrz
    // (Mielec srodek Dawida: tol 0,0005 zabierala 0,1% pola, czyli
    // 1,9 km2 pierscienia dziury na brzegu). Limit utraty pola
    // calosci odrzuca taka probe i wolajacy schodzi do slabszej.
    if (opts.maxTotalAreaLoss != null) {
      const before = areasBefore.reduce((a, b) => a + b, 0);
      const after = areasAfter.reduce((a, b) => a + b, 0);
      stats.areaLossShare = before > 0 ? (before - after) / before : 0;
      if (stats.areaLossShare > opts.maxTotalAreaLoss) {
        stats.fail = 'utrata pola calosci ' + (100 * stats.areaLossShare).toFixed(3) + '%';
        return { geoms: null, stats };
      }
    }
    const selfXAfter = countSelfIntersections(finalGeoms);
    stats.selfXBefore = selfXBefore;
    stats.selfXAfter = selfXAfter;
    const allowed = selfXBefore + (opts.maxSelfXIncrease ?? 0);
    if (selfXAfter > allowed) {
      stats.fail = 'samoprzeciecia ' + selfXBefore + ' -> ' + selfXAfter;
      return { geoms: null, stats };
    }
  }
  return { geoms: finalGeoms, stats };
}

// Male samotne skrawki (czesci strefy ponizej progu, poza najwieksza
// czescia) przypisane sasiadowi o najdluzszej wspolnej granicy, przez
// unie. Strefa jako calosc nigdy tu nie znika: najwieksza czesc
// zostaje zawsze. unionFn(a, b) to polygon-clipping union.
function removeSmallParts(geomsIn, thresholdKm2, unionFn) {
  const geoms = geomsIn.map(g => g.slice());
  let removed = 0;
  const partArea = poly =>
    Math.abs(ringAreaDeg(poly[0])) * KM_PER_DEG * KM_PER_DEG -
    poly.slice(1).reduce((s, r) => s + Math.abs(ringAreaDeg(r)) * KM_PER_DEG * KM_PER_DEG, 0);
  const ekey = (a, b) => {
    const ka = a[0].toFixed(6) + ',' + a[1].toFixed(6);
    const kb = b[0].toFixed(6) + ',' + b[1].toFixed(6);
    return ka < kb ? ka + '|' + kb : kb + '|' + ka;
  };
  for (let zi = 0; zi < geoms.length; zi++) {
    if (geoms[zi].length < 2) continue;
    const areas = geoms[zi].map(partArea);
    const maxIdx = areas.indexOf(Math.max(...areas));
    for (let pi = geoms[zi].length - 1; pi >= 0; pi--) {
      if (pi === maxIdx || areas[pi] >= thresholdKm2) continue;
      const scrap = [geoms[zi][pi]];
      const scrapEdges = new Set();
      const sr = scrap[0][0];
      for (let i = 0; i < sr.length - 1; i++) scrapEdges.add(ekey(sr[i], sr[i + 1]));
      let best = -1, bestLen = 0;
      geoms.forEach((g, gj) => {
        if (gj === zi || !g.length) return;
        let len = 0;
        for (const poly of g) for (const ring of poly)
          for (let i = 0; i < ring.length - 1; i++)
            if (scrapEdges.has(ekey(ring[i], ring[i + 1])))
              len += Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]);
        if (len > bestLen) { bestLen = len; best = gj; }
      });
      if (best < 0) {
        // Skrawek nie dotyka nikogo wspolna krawedzia (wyspa w luce):
        // najblizszy srodek innej strefy.
        const c = sr.reduce((s, p) => [s[0] + p[0] / sr.length, s[1] + p[1] / sr.length], [0, 0]);
        let bd = Infinity;
        geoms.forEach((g, gj) => {
          if (gj === zi || !g.length) return;
          const r = g[0][0];
          const cc = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
          const d = Math.hypot(cc[0] - c[0], cc[1] - c[1]);
          if (d < bd) { bd = d; best = gj; }
        });
      }
      if (best < 0) continue;
      try {
        const u = unionFn(geoms[best], scrap);
        if (u && u.length) { geoms[best] = u; geoms[zi].splice(pi, 1); removed++; }
      } catch (e) { /* skrawek zostaje, mapa dziala dalej */ }
    }
  }
  return { geoms, removed };
}

// Naprawa pierscienia po zaokragleniu wspolrzednych: skrawek na
// brzegu regionu potrafi miec wierzcholek dokladnie na przeciwleglej
// krawedzi, a zaokraglenie do 6 miejsc robi z niego samoprzeciecie
// (Krakow: Malyszyce, Sulkowice, Jawornik). Usuwamy jeden
// wierzcholek o najmniejszej zmianie pola, az pierscien bedzie
// prosty. Sasiad zachowuje swoj wierzcholek, roznica to trojkat
// o polu bliskim zeru, ktory i tak przykrywa sasiad.
function repairRing(ring) {
  if (!ring || ring.length < 5) return ring;
  let pts = ring.slice(0, -1);
  let guard = 0;
  while (pts.length > 3 && guard++ < 10) {
    const closed = [...pts, pts[0]];
    if (!ringSelfIntersects(closed)) break;
    const area = Math.abs(ringAreaDeg(closed));
    let best = -1, bestChange = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const cand = pts.filter((_, j) => j !== i);
      const candClosed = [...cand, cand[0]];
      if (ringSelfIntersects(candClosed)) continue;
      const change = Math.abs(Math.abs(ringAreaDeg(candClosed)) - area);
      if (change < bestChange) { bestChange = change; best = i; }
    }
    if (best < 0) break;
    pts.splice(best, 1);
  }
  return [...pts, pts[0]];
}

// Statystyki wspolnych krawedzi do testow i diagnozy: ile odcinkow
// dziela dokladnie dwie strefy, ile jest samotnych.
function sharedEdgeStats(geoms) {
  const edges = new Map();
  geoms.forEach((geom, zi) => {
    for (const poly of geom) for (const ring of poly)
      for (let i = 0; i < ring.length - 1; i++) {
        const a = ring[i][0].toFixed(7) + ',' + ring[i][1].toFixed(7);
        const b = ring[i + 1][0].toFixed(7) + ',' + ring[i + 1][1].toFixed(7);
        if (a === b) continue;
        const k = a < b ? a + '|' + b : b + '|' + a;
        if (!edges.has(k)) edges.set(k, []);
        edges.get(k).push(zi);
      }
  });
  const byUse = {};
  for (const v of edges.values()) byUse[v.length] = (byUse[v.length] || 0) + 1;
  return { uniqueEdges: edges.size, byUse };
}


// ------------------------------------------------------------------
// Regula na caly swiat (Dawid 2 stycznia 2027 r. 03:01: "z jednej
// np lotnikow zrob jedna wieksza a nie jedna lotnikow a obok z 7
// malych niepodpisanych, bez czegos takiego. I napraw to na calym
// swiecie nie tylko w Mielcu"; 03:55: "granice stref sie wgl Nie
// zmienily?"; 03:56 screen kadru Kopernika, Lotnikow i centrum).
//
// Dlaczego v11 nie bylo widac: v11 usuwala tylko oderwane czesci
// i skrawki ponizej 0,08 km2, a kuratorowane osiedla i dzielnice
// od 0,08 km2 nigdy nie znikaly. W kadrze Dawida (promien 3,2 km
// od centrum Mielca) przed i po v11 bylo tych samych 16 stref,
// a male osiedla centrum Kusocinskiego 0,275, Kopernika 0,288-0,313,
// Szafera 0,347-0,357 i Niepodleglosci 0,394-0,399 km2 zostaly co
// do metra; oderwane czesci z tego promienia (Szafera 0,051,
// Wolnosci 0,137, Kilinskiego 0,250 km2) lezaly na brzegu kadru.
// Do tego dla srodka Dawida 50.290,21.415 koncowe wygadzanie
// lancuchow v11 zostalo odrzucone przez walidacje (samoprzeciecia
// 0 -> 2 przy obu tolerancjach), wiec granice zostaly kanciaste:
// 8790 wierzcholkow i 95 ostrych katow ponizej 45 stopni, prawie
// jak przed v11 (8744 i 103).
//
// Pomiary progow, dane przed v11 z 5 regionow (Mielec, Krakow,
// Berlin, Toronto, Sydney), strefy cale ponizej progu:
//   prog      Mielec  Krakow  Berlin  Toronto  Sydney
//   0,35 km2    8      14       9        1       18
//   0,45 km2   13      18      10        1       29
//   0,60 km2   14      20      13        1       47
// Najmniejsza dzielnica Krakowa ma 3,67 km2, wiec prog 0,45 km2
// nie rusza zadnej z 18 dzielnic Krakowa ani Toronto (najmniejsza
// dzielnica 6,01 km2). W Sydney laczy 29 z 428 malych przedmiesc
// (6,8%), w Berlinie 10 z 179, glownie skrawki brzegowe. Prog
// 0,60 km2 kasowalby juz podpisane i akceptowane w kadrze
// Zeromskiego 0,584-0,605 i Kazimierza Wielkiego 0,589-0,604 km2,
// dlatego 0,45 km2: znikaja dokladnie male kawalki kadru
// (Kusocinskiego, Kopernika, Szafera, Niepodleglosci), a wieksze
// podpisane osiedla zostaja. Kazda polaczona strefa jest nazwana
// w logu polaczen i w properties.mergedNames sasieda, takze
// kuratorowane osiedla Mielca: wyjatek kuratorowany z v11
// usuwamy, bo to on blokowal widoczna zmiane.
//
// Regula v12:
// - czesc oderwana mniejsza niz 0,6 km2 LUB mniejsza niz 20% pola
//   strefy idzie do sasiada o najdluzszej wspolnej granicy;
//   wiekszy drugi kawal zostaje i dostaje wlasny punkt podpisu,
// - cala strefa bez nazwy laczy sie zawsze,
// - cala strefa ponizej 0,45 km2 laczy sie zawsze, takze
//   kuratorowana i admin_level 9 (jedna wieksza zamiast kilku
//   malych niepodpisanych obok),
// - waski klin ponizej 0,65 km2 (krotszy bok bbox ponizej 250 m
//   albo luz podpisu ponizej 100 m) laczy sie,
// - sasiad docelowy: nazwany, sam niepodlegajacy laczeniu
//   (co najmniej 0,45 km2), o najdluzszej wspolnej granicy;
//   przy remisie wiekszy. Nazwa polaczonej to nazwa sasiada,
//   mergedNames zbiera tez nazwy wczesniej wchloniete przez
//   laczone strefy. Kilometry GPS licza sie po nowej geometrii,
//   bo to ta sama geometria, ktora widac na mapie. Laczenie
//   przez unie, wiec bez dziur i nakladek; iterujemy do skutku.

const MERGE_DEFAULTS = {
  partMaxKm2: 0.6,
  partMaxShare: 0.2,
  zoneMinKm2: 0.45,
  level10MinKm2: 0.15,
  narrowMaxKm2: 0.65,
  narrowWidthKm: 0.25,
  narrowClearanceKm: 0.1,
};

function partAreaKm2(poly) {
  return Math.abs(ringAreaDeg(poly[0])) * KM_PER_DEG * KM_PER_DEG -
    poly.slice(1).reduce((s, r) => s + Math.abs(ringAreaDeg(r)) * KM_PER_DEG * KM_PER_DEG, 0);
}
function partBbox(poly) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const pt of poly[0]) {
    if (pt[0] < minX) minX = pt[0]; if (pt[0] > maxX) maxX = pt[0];
    if (pt[1] < minY) minY = pt[1]; if (pt[1] > maxY) maxY = pt[1];
  }
  return [minX, minY, maxX, maxY];
}
// Wspolne granice: lista odcinkow wszystkich stref. Sasiedzi nie
// zawsze dziela krawedz co do punktu (dluzszy odcinek sasiada
// przeciety wierzcholkiem drugiej strony, skrzyzowanie T), wiec
// dlugosc wspolnej granicy liczymy jako nakladanie odcinkow
// wspolliniowych, a nie identyczne klucze krawedzi.
function buildSegmentIndex(zones) {
  const segs = [];
  zones.forEach((z, zi) => {
    if (!z || !z.geom || !z.geom.length) return;
    for (const poly of z.geom) for (const ring of poly)
      for (let i = 0; i < ring.length - 1; i++)
        segs.push({ zi, a: ring[i], b: ring[i + 1] });
  });
  return segs;
}
// Dlugosc nakladania odcinka c-d na odcinek a-b, gdy sa
// wspolliniowe (odleglosc prostopadla ponizej ok. 0,2 m).
function collinearOverlap(a, b, c, d) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (!len) return 0;
  const ux = dx / len, uy = dy / len;
  const perp = p => Math.abs((p[0] - a[0]) * uy - (p[1] - a[1]) * ux);
  if (perp(c) > 2e-6 || perp(d) > 2e-6) return 0;
  const proj = p => (p[0] - a[0]) * ux + (p[1] - a[1]) * uy;
  const lo = Math.max(0, Math.min(proj(c), proj(d)));
  const hi = Math.min(len, Math.max(proj(c), proj(d)));
  return Math.max(0, hi - lo);
}
// Sasiedzi danego kawalka (lista pierscieni) z dlugoscia wspolnej
// granicy, bez strefy macierzystej.
function sharedBorderLengths(rings, segs, selfIdx) {
  const byZone = new Map();
  for (const ring of rings)
    for (let i = 0; i < ring.length - 1; i++) {
      const a = ring[i], b = ring[i + 1];
      const minX = Math.min(a[0], b[0]) - 3e-6, maxX = Math.max(a[0], b[0]) + 3e-6;
      const minY = Math.min(a[1], b[1]) - 3e-6, maxY = Math.max(a[1], b[1]) + 3e-6;
      for (const s of segs) {
        if (s.zi === selfIdx) continue;
        if (Math.max(s.a[0], s.b[0]) < minX || Math.min(s.a[0], s.b[0]) > maxX ||
            Math.max(s.a[1], s.b[1]) < minY || Math.min(s.a[1], s.b[1]) > maxY) continue;
        const ov = collinearOverlap(a, b, s.a, s.b);
        if (ov > 0) byZone.set(s.zi, (byZone.get(s.zi) || 0) + ov);
      }
    }
  return byZone;
}
function pickNeighbor(zones, byZone, minStableKm2) {
  let best = -1, bestScore = null;
  for (const [zi, len] of byZone) {
    const z = zones[zi];
    if (!z || !z.geom || !z.geom.length) continue;
    const named = z.name && String(z.name).trim() ? 1 : 0;
    const area = geomAreaKm2(z.geom);
    // Sasiad, ktory sam zaraz zniknie w laczeniu, jest gorszym
    // celem niz stabilna wieksza strefa: kawalek ma trafic od razu
    // do jednej wiekszej strefy, a nie wedrowac lancuchem.
    const stable = area >= (minStableKm2 ?? MERGE_DEFAULTS.zoneMinKm2) ? 1 : 0;
    const score = [named, stable, len, area];
    if (!bestScore || score.some((v, i) => v !== bestScore[i] &&
        score.slice(0, i).every((w, j) => w === bestScore[j]) && v > bestScore[i])) {
      best = zi; bestScore = score;
    }
  }
  return best;
}

// zones: [{name, adminLevel, curated, geom}] w przeskalowanych
// stopniach. Zwraca {zones: zostajace (te same obiekty, geom
// zaktualizowane), removed: [{name, into, areaKm2, reason}],
// stats}. unionFn(a, b) to polygon-clipping union.
function mergeSmallZones(zonesIn, opts, unionFn) {
  const o = { ...MERGE_DEFAULTS, ...(opts || {}) };
  const zones = zonesIn.map(z => ({ ...z, geom: z.geom ? z.geom.slice() : z.geom, mergedNames: [] }));
  const removed = [];
  const stats = { partsMerged: 0, zonesMerged: 0, unnamedMerged: 0, passes: 0, stuck: 0 };
  const isNamed = z => !!(z.name && String(z.name).trim());

  const zoneMergeReason = z => {
    const area = geomAreaKm2(z.geom);
    if (!isNamed(z)) return 'bez nazwy';
    // v12: takze kuratorowane osiedla i dzielnice ponizej progu
    // lacza sie z sasiadem (nazwa trafia do mergedNames i logu).
    // Wyjatek kuratorowany z v11 blokowal widoczna zmiane w kadrze
    // Dawida, a prog 0,45 km2 nie rusza dzielnic Krakowa (min.
    // 3,67 km2) ani Toronto (min. 6,01 km2).
    if (area < o.zoneMinKm2) return 'mala strefa ponizej ' + o.zoneMinKm2 + ' km2';
    if (area < o.narrowMaxKm2 && z.geom.length === 1) {
      const b = partBbox(z.geom[0]);
      const w = Math.min(b[2] - b[0], b[3] - b[1]) * KM_PER_DEG;
      if (w < o.narrowWidthKm) return 'waski klin ponizej ' + o.narrowMaxKm2 + ' km2';
      const lp = labelPointForPart(z.geom[0]);
      const clearance = Math.min(...z.geom[0].map(r => distToRing(lp, r))) * KM_PER_DEG;
      if (clearance < o.narrowClearanceKm)
        return 'waski klin, luz podpisu ponizej ' + Math.round(o.narrowClearanceKm * 1000) + ' m';
    }
    if (String(z.adminLevel) === '10' && area < o.level10MinKm2)
      return 'male osiedle admin_level 10';
    return null;
  };

  for (let pass = 0; pass < 12; pass++) {
    stats.passes = pass + 1;
    let changed = false;
    // 1. Oderwane czesci stref.
    for (let zi = 0; zi < zones.length; zi++) {
      const z = zones[zi];
      if (!z || !z.geom || z.geom.length < 2) continue;
      const areas = z.geom.map(partAreaKm2);
      const total = areas.reduce((s, a) => s + a, 0);
      const maxIdx = areas.indexOf(Math.max(...areas));
      for (let pi = z.geom.length - 1; pi >= 0; pi--) {
        if (pi === maxIdx) continue;
        const area = areas[pi];
        if (area >= o.partMaxKm2 && total > 0 && area / total >= o.partMaxShare) continue;
        const segs = buildSegmentIndex(zones);
        const target = pickNeighbor(zones, sharedBorderLengths(z.geom[pi], segs, zi), o.zoneMinKm2);
        if (target < 0) { stats.stuck++; continue; }
        try {
          const u = unionFn(zones[target].geom, [z.geom[pi]]);
          if (!u || !u.length) { stats.stuck++; continue; }
          zones[target].geom = u;
          z.geom.splice(pi, 1);
          stats.partsMerged++; changed = true;
          removed.push({ name: z.name || '(bez nazwy)', into: zones[target].name || '(bez nazwy)',
            areaKm2: +area.toFixed(3), reason: 'oderwana czesc strefy' });
        } catch (e) { stats.stuck++; }
      }
    }
    // 2. Cale male albo nienazwane strefy, najmniejsze najpierw,
    // zeby skrawek nie wchlanial wiekszego sasiada.
    const order = zones.map((z, i) => [z && z.geom && z.geom.length ? geomAreaKm2(z.geom) : Infinity, i])
      .sort((a, b) => a[0] - b[0]).map(x => x[1]);
    for (const zi of order) {
      const z = zones[zi];
      if (!z || !z.geom || !z.geom.length) continue;
      const alive = zones.filter(x => x && x.geom && x.geom.length).length;
      if (alive <= 1) break;
      const reason = zoneMergeReason(z);
      if (!reason) continue;
      const segs = buildSegmentIndex(zones);
      const rings = z.geom.flatMap(poly => poly);
      let target = pickNeighbor(zones, sharedBorderLengths(rings, segs, zi), o.zoneMinKm2);
      if (target < 0) {
        // Wyspa bez wspolnej krawedzi: najblizsza nazwana strefa.
        const c = partBbox(z.geom[0]);
        const cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2;
        let bd = Infinity;
        zones.forEach((x, xi) => {
          if (xi === zi || !x || !x.geom || !x.geom.length || !isNamed(x)) return;
          const b = partBbox(x.geom[0]);
          const d = Math.hypot((b[0] + b[2]) / 2 - cx, (b[1] + b[3]) / 2 - cy);
          if (d < bd) { bd = d; target = xi; }
        });
      }
      if (target < 0) { stats.stuck++; continue; }
      const area = geomAreaKm2(z.geom);
      try {
        const u = unionFn(zones[target].geom, z.geom);
        if (!u || !u.length) { stats.stuck++; continue; }
        zones[target].geom = u;
        if (isNamed(z)) zones[target].mergedNames.push(z.name, ...(z.mergedNames || []));
        removed.push({ name: z.name || '(bez nazwy)', into: zones[target].name || '(bez nazwy)',
          areaKm2: +area.toFixed(3), reason });
        if (!isNamed(z)) stats.unnamedMerged++;
        stats.zonesMerged++; changed = true;
        zones[zi] = null;
      } catch (e) { stats.stuck++; }
    }
    if (!changed) break;
  }
  return { zones: zones.filter(Boolean), removed, stats };
}

// Punkt podpisu czesci strefy: srodek ciezkosci, a gdy wypada poza
// poligonem albo tuz przy granicy, punkt siatki najdalej od granicy
// (przybliżony biegun niedostepnosci). Wspolrzedne przeskalowane.
function pointInRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi))
      inside = !inside;
  }
  return inside;
}
function pointInPart(pt, poly) {
  if (!pointInRing(pt, poly[0])) return false;
  for (let i = 1; i < poly.length; i++) if (pointInRing(pt, poly[i])) return false;
  return true;
}
function distToRing(pt, ring) {
  let best = Infinity;
  for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i], b = ring[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len2 = dx * dx + dy * dy || 1e-18;
    let t = ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(pt[0] - (a[0] + dx * t), pt[1] - (a[1] + dy * t));
    if (d < best) best = d;
  }
  return best;
}
function labelPointForPart(poly) {
  const ring = poly[0];
  let cx = 0, cy = 0, a2 = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const cross = ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    a2 += cross;
    cx += (ring[i][0] + ring[i + 1][0]) * cross;
    cy += (ring[i][1] + ring[i + 1][1]) * cross;
  }
  const centroid = Math.abs(a2) > 1e-18 ? [cx / (3 * a2), cy / (3 * a2)]
    : [ring[0][0], ring[0][1]];
  const clearance = pt => Math.min(...poly.map(r => distToRing(pt, r)));
  if (pointInPart(centroid, poly) && clearance(centroid) > 0.0004) return centroid;
  const b = partBbox(poly);
  let best = null, bestD = -1;
  const N = 20;
  for (let ix = 0; ix <= N; ix++) for (let iy = 0; iy <= N; iy++) {
    const pt = [b[0] + (b[2] - b[0]) * ix / N, b[1] + (b[3] - b[1]) * iy / N];
    if (!pointInPart(pt, poly)) continue;
    const d = clearance(pt);
    if (d > bestD) { bestD = d; best = pt; }
  }
  return best || centroid;
}
// Informacje dla klienta do podpisow: pole calej strefy, punkt
// podpisu najwiekszej czesci i punkty kazdej czesci, ktora zostala
// jako osobny kawal (klient podpisuje kazdy kawal, zeby zaden nie
// byl niepodpisany). Geom w przeskalowanych stopniach.
function zoneLabelInfo(geom) {
  const parts = geom.map(poly => ({
    areaKm2: +partAreaKm2(poly).toFixed(3),
    labelPoint: labelPointForPart(poly),
  })).sort((a, b) => b.areaKm2 - a.areaKm2);
  return {
    areaKm2: +geomAreaKm2(geom).toFixed(3),
    labelPoint: parts.length ? parts[0].labelPoint : [0, 0],
    parts,
  };
}

module.exports = {
  simplifySharedArcs,
  removeSmallParts,
  mergeSmallZones,
  zoneLabelInfo,
  labelPointForPart,
  partAreaKm2,
  MERGE_DEFAULTS,
  sharedEdgeStats,
  geomAreaKm2,
  ringAreaDeg,
  ringSelfIntersects,
  countSelfIntersections,
  repairRing,
  simplifyLine,
  pruneTeeth,
};
