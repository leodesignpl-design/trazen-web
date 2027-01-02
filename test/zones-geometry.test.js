'use strict';
// Testy geometrii granic stref: wspolne lancuchy krawedzi sasiednich
// stref upraszczane raz, bez dziur i nakladek, skrawki do sasiada,
// strefa nie znika, walidacja odrzuca zle uproszczenie.
const fs = require('fs');
const path = require('path');
const polygonClipping = require('polygon-clipping');
const zg = require('../zones-geometry');

let passed = 0;
function check(name, cond) {
  if (!cond) { console.error('FAIL:', name); process.exitCode = 1; }
  else { passed++; console.log('OK:', name); }
}
const G = ring => [[ring]];
function verts(geoms) {
  return geoms.reduce((s, g) => s + g.reduce((a, poly) =>
    a + poly.reduce((b, ring) => b + ring.length - 1, 0), 0), 0);
}
function teeth(geoms) {
  let n = 0;
  for (const g of geoms) for (const poly of g) for (const ring of poly) {
    const pts = ring.slice(0, -1);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i - 1 + pts.length) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
      const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
      const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2);
      if (!l1 || !l2) continue;
      const ang = Math.acos(Math.max(-1, Math.min(1,
        (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2)))) * 180 / Math.PI;
      if (ang < 30) n++;
    }
  }
  return n;
}
function overlapKm2(geoms) {
  let sum = 0;
  for (let i = 0; i < geoms.length; i++) for (let j = i + 1; j < geoms.length; j++) {
    try { sum += zg.geomAreaKm2(polygonClipping.intersection(geoms[i], geoms[j])); } catch (e) {}
  }
  return sum;
}

// 1. Dwie strefy, poszarpana wspolna granica: po uproszczeniu
// wspolna krawedz obu stref jest identyczna co do punktu.
const jagged = [];
for (let i = 0; i <= 20; i++) jagged.push([0.01 + (i % 2 ? 0.0004 : -0.0004), i * 0.001]);
jagged[0] = [0.01, 0]; jagged[20] = [0.01, 0.02];
const zoneA = G([[0, 0], ...jagged, [0, 0.02], [0, 0]]);
const zoneB = G([[0.01, 0], [0.02, 0], [0.02, 0.02], [0.01, 0.02],
  ...jagged.slice(1, -1).reverse(), [0.01, 0]]);
{
  const res = zg.simplifySharedArcs([zoneA, zoneB], { tol: 0.00065, chamfer: 0.00018 });
  check('dwie strefy: uproszczenie przechodzi walidacje', !!res.geoms);
  const ringA = res.geoms[0][0][0], ringB = res.geoms[1][0][0];
  const sharedA = ringA.filter(p => p[0] > 0.008);
  const sharedB = ringB.filter(p => p[0] < 0.012 && p[0] > 0.008);
  check('wspolna krawedz sasiadow identyczna po uproszczeniu',
    JSON.stringify(sharedA) === JSON.stringify(sharedB.slice().reverse()));
  check('liczba wierzcholkow maleje', verts(res.geoms) < verts([zoneA, zoneB]) * 0.7);
  check('brak nakladek dwoch stref', overlapKm2(res.geoms) < 1e-6);
  const totalBefore = zg.geomAreaKm2(zoneA) + zg.geomAreaKm2(zoneB);
  const totalAfter = res.geoms.reduce((s, g) => s + zg.geomAreaKm2(g), 0);
  check('brak dziury miedzy strefami (pole zachowane)',
    Math.abs(totalAfter - totalBefore) / totalBefore < 0.02);
}

// 2. Syntetyczna mozaika 3x3 z poszarpanymi granicami.
{
  const node = (i, j) => [i * 0.01 + (i > 0 && i < 3 ? 0.0003 * Math.sin(i * 7 + j * 3) : 0),
                           j * 0.01 + (j > 0 && j < 3 ? 0.0003 * Math.cos(i * 5 + j * 11) : 0)];
  const side = (a, b, perp) => {
    const pts = [a];
    for (let k = 1; k < 9; k++) {
      const t = k / 9, off = (k % 2 ? 0.0004 : -0.0004);
      pts.push([a[0] + (b[0] - a[0]) * t + perp[0] * off,
                a[1] + (b[1] - a[1]) * t + perp[1] * off]);
    }
    pts.push(b);
    return pts;
  };
  // Kazda wspolna granica zdefiniowana raz, uzywana przez obu sasiadow.
  const vSide = [], hSide = [];
  for (let i = 0; i <= 3; i++) { vSide[i] = []; for (let j = 0; j < 3; j++) vSide[i][j] = side(node(i, j), node(i, j + 1), [1, 0]); }
  for (let j = 0; j <= 3; j++) { hSide[j] = []; for (let i = 0; i < 3; i++) hSide[j][i] = side(node(i, j), node(i + 1, j), [0, 1]); }
  const cells = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const ring = [
      ...hSide[j][i],
      ...vSide[i + 1][j].slice(1),
      ...hSide[j + 1][i].slice().reverse().slice(1),
      ...vSide[i][j].slice().reverse().slice(1),
    ];
    cells.push(G(ring));
  }
  const res = zg.simplifySharedArcs(cells, { tol: 0.00065, chamfer: 0.00018 });
  check('mozaika 3x3: uproszczenie przechodzi walidacje', !!res.geoms);
  check('mozaika 3x3: zadna strefa nie znika',
    res.geoms.length === 9 && res.geoms.every(g => g.length && zg.geomAreaKm2(g) > 0.5));
  check('mozaika 3x3: wierzcholki maleja', verts(res.geoms) < verts(cells) * 0.65);
  check('mozaika 3x3: brak nakladek', overlapKm2(res.geoms) < 1e-6);
  const totalBefore = cells.reduce((s, g) => s + zg.geomAreaKm2(g), 0);
  const totalAfter = res.geoms.reduce((s, g) => s + zg.geomAreaKm2(g), 0);
  check('mozaika 3x3: brak dziur (pole zachowane)',
    Math.abs(totalAfter - totalBefore) / totalBefore < 0.02);
  const stats = zg.sharedEdgeStats(res.geoms);
  check('mozaika 3x3: wspolne odcinki dziela dokladnie dwie strefy',
    (stats.byUse[2] || 0) > 0 && !stats.byUse[3] && !stats.byUse[4]);
}

// 2b. Ostry klin na wspolnej granicy jest scinany.
{
  const spike = [[0.01, 0], [0.01, 0.009], [0.016, 0.01], [0.01, 0.011], [0.01, 0.02]];
  const a = G([[0, 0], ...spike, [0, 0.02], [0, 0]]);
  const b = G([[0.01, 0], [0.02, 0], [0.02, 0.02], [0.01, 0.02],
    [0.01, 0.011], [0.016, 0.01], [0.01, 0.009], [0.01, 0]]);
  const res = zg.simplifySharedArcs([a, b], { tol: 0.00065, chamfer: 0.00018 });
  check('klin: uproszczenie przechodzi walidacje', !!res.geoms);
  check('klin: ostre zeby maleja', teeth(res.geoms) < teeth([a, b]));
  check('klin: brak nakladek po scieciu', overlapKm2(res.geoms) < 1e-6);
}

// 3. Maly samotny skrawek idzie do sasiada, strefa zostaje.
{
  const main = [[0, 0], [0.01, 0], [0.01, 0.02], [0, 0.02], [0, 0]];
  const scrap = [[0.014, 0.009], [0.016, 0.009], [0.015, 0.011], [0.014, 0.009]];
  const a = [[main], [scrap]];
  const b = [[[[0.01, 0], [0.02, 0], [0.02, 0.02], [0.01, 0.02], [0.01, 0]],
              scrap.slice().reverse()]];
  const totalBefore = zg.geomAreaKm2(a) + zg.geomAreaKm2(b);
  const { geoms, removed } = zg.removeSmallParts([a, b], 0.05,
    (x, y) => polygonClipping.union(x, y));
  check('skrawek usuniety ze strefy macierzystej', removed === 1 && geoms[0].length === 1);
  check('skrawek przypisany sasiadowi (dziura wypelniona)',
    geoms[1].length === 1 && geoms[1][0].length === 1);
  const totalAfter = geoms.reduce((s, g) => s + zg.geomAreaKm2(g), 0);
  check('skrawek: pole calosci zachowane', Math.abs(totalAfter - totalBefore) < 1e-6);
  check('skrawek: strefa macierzysta nie znika', zg.geomAreaKm2(geoms[0]) > 2);
}

// 4. Waska mala strefa miedzy duzymi nie znika po uproszczeniu.
{
  const a = G([[0, 0], [0.01, 0], [0.01, 0.02], [0, 0.02], [0, 0]]);
  const b = G([[0.01, 0], [0.011, 0], [0.011, 0.02], [0.01, 0.02], [0.01, 0]]);
  const c = G([[0.011, 0], [0.021, 0], [0.021, 0.02], [0.011, 0.02], [0.011, 0]]);
  const res = zg.simplifySharedArcs([a, b, c], { tol: 0.00065, chamfer: 0.00018 });
  check('waska strefa nie znika', !!res.geoms && res.geoms[1].length === 1 &&
    zg.geomAreaKm2(res.geoms[1]) > 0.1);
}

// 5. Absurdalna tolerancja jest odrzucana przez walidacje, wolajacy
// wraca wtedy do geometrii sprzed wygadzania zamiast gubic strefe.
{
  const ring = [];
  for (let i = 0; i < 32; i++) {
    const ang = i / 32 * 2 * Math.PI;
    ring.push([0.01 + 0.01 * Math.cos(ang), 0.01 + 0.01 * Math.sin(ang)]);
  }
  ring.push(ring[0]);
  const bad = zg.simplifySharedArcs([G(ring)], { tol: 0.02, chamfer: 0 });
  check('walidacja odrzuca absurdalna tolerancje', bad.geoms === null && !!bad.stats.fail);
  const good = zg.simplifySharedArcs([G(ring)], { tol: 0.00065, chamfer: 0 });
  check('rozsadna tolerancja przechodzi i zmniejsza wierzcholki',
    !!good.geoms && good.stats.vertsAfter < good.stats.vertsBefore);
}

// 5b. Naprawa pierscienia po zaokragleniu: wierzcholek na
// przeciwleglej krawedzi nie robi samoprzeciecia.
{
  const bowtie = [[0, 0], [0.005, 0.0016], [0.01, 0], [0.011, 0.003], [0, 0]];
  check('skrawek przed naprawa ma samoprzeciecie', zg.ringSelfIntersects(bowtie));
  const fixed = zg.repairRing(bowtie);
  check('naprawa usuwa samoprzeciecie', !zg.ringSelfIntersects(fixed) && fixed.length >= 4);
  const simple = [[0, 0], [0.01, 0], [0.01, 0.01], [0, 0.01], [0, 0]];
  check('naprawa nie rusza prostego pierscienia',
    JSON.stringify(zg.repairRing(simple)) === JSON.stringify(simple));
}

// 6. Nowy klucz cache granic v12, stara geometria v11 z malymi
// kawalkami kadru Dawida nie wraca; odpowiedz API niesie
// geometryVersion v12 i Cache-Control no-store.
{
  const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  check('klucz cache granic v12', server.includes('`v12:${lat.toFixed(2)},${lng.toFixed(2)}`'));
  check('brak klucza cache v11, v10 i v9',
    !server.includes('`v11:') && !server.includes('`v10:') && !server.includes('`v9:'));
  check('geometryVersion v12 w odpowiedziach granic',
    (server.match(/geometryVersion:'v12'/g) || []).length >= 4);
  check('Cache-Control no-store na endpoincie granic',
    server.includes("'Cache-Control':'no-store'"));
}

// 7. Regula na caly swiat: oderwana czesc strefy idzie do sasiada
// o najdluzszej wspolnej granicy, jedna wieksza strefa zamiast
// strefy i malych niepodpisanych kawalkow obok (Lotnikow).
{
  // A: glowna czesc po lewej i oderwany kawalek w srodku, ktory
  // dluzsza granica dotyka B (prawa) niz C (gora).
  const aMain = [[0, 0], [0.01, 0], [0.01, 0.02], [0, 0.02], [0, 0]];
  const piece = [[0.01, 0.005], [0.014, 0.005], [0.014, 0.015], [0.01, 0.015], [0.01, 0.005]];
  const b = [[0.014, 0], [0.03, 0], [0.03, 0.02], [0.014, 0.02], [0.014, 0]];
  const c = [[0.01, 0.015], [0.014, 0.015], [0.014, 0.035], [0.01, 0.035], [0.01, 0.015]];
  const d = [[0.01, -0.02], [0.014, -0.02], [0.014, 0.005], [0.01, 0.005], [0.01, -0.02]];
  const zones = [
    { name: 'Osiedle Lotników', adminLevel: '9', geom: [[aMain], [piece]] },
    { name: 'Osiedle Kopernika', adminLevel: '9', geom: [[b]] },
    { name: 'Osiedle Borek', adminLevel: '9', geom: [[c]] },
    { name: 'Osiedle Poludnie', adminLevel: '9', geom: [[d]] },
  ];
  const totalBefore = zones.reduce((s, z) => s + zg.geomAreaKm2(z.geom), 0);
  const { zones: out, removed, stats } = zg.mergeSmallZones(zones, null,
    (x, y) => polygonClipping.union(x, y));
  const lot = out.find(z => z.name === 'Osiedle Lotników');
  const kop = out.find(z => z.name === 'Osiedle Kopernika');
  check('oderwana czesc: Lotnikow jedna czesc', lot.geom.length === 1);
  check('oderwana czesc: poszla do sasiada o najdluzszej granicy',
    stats.partsMerged === 1 && removed[0].into === 'Osiedle Kopernika' &&
    zg.geomAreaKm2(kop.geom) > zg.geomAreaKm2([[b]]));
  check('oderwana czesc: pole calosci zachowane, brak nakladek',
    Math.abs(out.reduce((s, z) => s + zg.geomAreaKm2(z.geom), 0) - totalBefore) < 1e-6 &&
    overlapKm2(out.map(z => z.geom)) < 1e-6);
}

// 8. Regula v12: strefa bez nazwy, skrawek, male admin_level 10
// i takze kuratorowane osiedle ponizej 0,45 km2 lacza sie z
// sasiadem; dzielnica powyzej progu zostaje.
{
  const big = [[0, 0], [0.02, 0], [0.02, 0.02], [0, 0.02], [0, 0]];
  const unnamed = [[0.02, 0], [0.03, 0], [0.03, 0.02], [0.02, 0.02], [0.02, 0]];
  const sliver = [[0.03, 0], [0.032, 0], [0.032, 0.002], [0.03, 0.002], [0.03, 0]];
  const district = [[0.03, 0.002], [0.035, 0.002], [0.035, 0.012], [0.03, 0.012], [0.03, 0.002]];
  const curatedTiny = [[0.03, 0.012], [0.032, 0.012], [0.032, 0.014], [0.03, 0.014], [0.03, 0.012]];
  const small10 = [[0.03, 0.014], [0.033, 0.014], [0.033, 0.017], [0.03, 0.017], [0.03, 0.014]];
  const zones = [
    { name: 'Dzielnica', adminLevel: '9', geom: [[big]] },
    { name: '', adminLevel: '8', geom: [[unnamed]] },
    { name: 'Skrawkowa', adminLevel: '8', geom: [[sliver]] },
    { name: 'Mala Dzielnica', adminLevel: '9', geom: [[district]] },
    { name: 'Osiedle Kuratorowane', adminLevel: '9', curated: true, geom: [[curatedTiny]] },
    { name: 'Male Osiedle', adminLevel: '10', geom: [[small10]] },
  ];
  const { zones: out, removed } = zg.mergeSmallZones(zones, null,
    (x, y) => polygonClipping.union(x, y));
  const names = out.map(z => z.name);
  check('bez nazwy: strefa znika jako samodzielna', !names.includes(''));
  check('skrawek ponizej 0,08 km2 polaczony', !names.includes('Skrawkowa'));
  check('male admin_level 10 polaczone', !names.includes('Male Osiedle'));
  check('dzielnica powyzej progu 0,45 km2 zostaje', names.includes('Mala Dzielnica'));
  check('kuratorowane osiedle ponizej 0,45 km2 polaczone w v12',
    !names.includes('Osiedle Kuratorowane') &&
    removed.some(r => r.name === 'Osiedle Kuratorowane' && r.into));
  check('kazda zostajaca strefa ma nazwe', out.every(z => z.name && z.name.trim()));
  check('raport polaczen ma nazwy i powody',
    removed.length === 4 && removed.every(r => r.into && r.reason));
}

// 9. Duzy drugi kawal strefy zostaje i dostaje wlasny punkt
// podpisu; punkt podpisu lezy wewnatrz poligonu, takze wkleslego.
{
  const main = [[0, 0], [0.02, 0], [0.02, 0.02], [0, 0.02], [0, 0]];
  const second = [[0.03, 0], [0.045, 0], [0.045, 0.015], [0.03, 0.015], [0.03, 0]];
  const neighbor = [[0.02, 0], [0.03, 0], [0.03, 0.02], [0.02, 0.02], [0.02, 0]];
  const zones = [
    { name: 'Dzielnica Dwuczesciowa', adminLevel: '9', geom: [[main], [second]] },
    { name: 'Sasiad', adminLevel: '9', geom: [[neighbor]] },
  ];
  const { zones: out, stats } = zg.mergeSmallZones(zones, null,
    (x, y) => polygonClipping.union(x, y));
  const two = out.find(z => z.name === 'Dzielnica Dwuczesciowa');
  check('duzy drugi kawal zostaje przy strefie',
    stats.partsMerged === 0 && two.geom.length === 2);
  const info = zg.zoneLabelInfo(two.geom);
  check('kontrakt podpisow: pole i punkty kazdej czesci',
    info.areaKm2 > 6 && info.parts.length === 2 &&
    info.parts.every(p => p.areaKm2 > 0 && p.labelPoint.length === 2));
  const concave = [[[0, 0], [0.02, 0], [0.02, 0.01], [0.01, 0.01],
                    [0.01, 0.02], [0, 0.02], [0, 0]]];
  const lp = zg.labelPointForPart(concave);
  const inConcave = (lp[0] < 0.01 && lp[1] < 0.02) || lp[1] < 0.01;
  check('punkt podpisu wewnatrz wkleslej strefy', inConcave && lp[0] > 0 && lp[1] > 0);
}

// 10. V12 kadr Dawida w miniaturze: male osiedla ponizej 0,45 km2
// (Kusocinskiego, Kopernika) i waski klin ponizej 0,65 km2 ida do
// stabilnego wiekszego sasiada, nie do siebie nawzajem; nazwy
// trafiaja do mergedNames, pole calosci zachowane.
{
  const lot = [[0, 0], [0.02, 0], [0.02, 0.02], [0, 0.02], [0, 0]];
  const kus = [[0.02, 0.012], [0.0235, 0.012], [0.0235, 0.02], [0.02, 0.02], [0.02, 0.012]];
  const kop = [[0.0235, 0.012], [0.027, 0.012], [0.027, 0.02], [0.0235, 0.02], [0.0235, 0.012]];
  const kaz = [[0.02, 0], [0.04, 0], [0.04, 0.012], [0.02, 0.012], [0.02, 0]];
  const klin = [[0.027, 0.012], [0.0285, 0.012], [0.0285, 0.032], [0.027, 0.032], [0.027, 0.012]];
  const wschod = [[0.0285, 0.012], [0.05, 0.012], [0.05, 0.032], [0.0285, 0.032], [0.0285, 0.012]];
  const zones = [
    { name: 'Osiedle Lotnikow', adminLevel: '9', curated: true, geom: [[lot]] },
    { name: 'Osiedle Kusocinskiego', adminLevel: '9', curated: true, geom: [[kus]] },
    { name: 'Osiedle Kopernika', adminLevel: '9', curated: true, geom: [[kop]] },
    { name: 'Osiedle Kazimierza', adminLevel: '9', curated: true, geom: [[kaz]] },
    { name: 'Waski Klin', adminLevel: '9', geom: [[klin]] },
    { name: 'Wschod', adminLevel: '9', geom: [[wschod]] },
  ];
  const totalBefore = zones.reduce((sum, z) => sum + zg.geomAreaKm2(z.geom), 0);
  const { zones: out, removed } = zg.mergeSmallZones(zones, null,
    (x, y) => polygonClipping.union(x, y));
  const names = out.map(z => z.name);
  check('v12: male osiedla kadru znikaja jako samodzielne',
    !names.includes('Osiedle Kusocinskiego') && !names.includes('Osiedle Kopernika'));
  check('v12: waski klin ponizej 0,65 km2 polaczony', !names.includes('Waski Klin'));
  check('v12: wieksze strefy zostaja',
    names.includes('Osiedle Lotnikow') && names.includes('Osiedle Kazimierza') &&
    names.includes('Wschod'));
  check('v12: male trafiaja do stabilnych sasiadow, nie do siebie',
    removed.filter(r => r.name.startsWith('Osiedle K'))
      .every(r => ['Osiedle Lotnikow', 'Osiedle Kazimierza'].includes(r.into)));
  check('v12: nazwy polaczonych w mergedNames sasiadow',
    out.some(z => (z.mergedNames || []).includes('Osiedle Kusocinskiego')) &&
    out.some(z => (z.mergedNames || []).includes('Osiedle Kopernika')) &&
    out.some(z => (z.mergedNames || []).includes('Waski Klin')));
  check('v12: pole calosci zachowane, brak nakladek',
    Math.abs(out.reduce((sum, z) => sum + zg.geomAreaKm2(z.geom), 0) - totalBefore) < 1e-6 &&
    overlapKm2(out.map(z => z.geom)) < 1e-6);
}

console.log(`\n${passed} testow geometrii OK`);
