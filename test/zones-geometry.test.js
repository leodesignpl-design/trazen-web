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

// 6. Nowy klucz cache granic, stara geometria v9 nie wraca.
{
  const server = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  check('klucz cache granic v10', server.includes('`v10:${lat.toFixed(2)},${lng.toFixed(2)}`'));
  check('brak klucza cache v9', !server.includes('`v9:'));
}

console.log(`\n${passed} testow geometrii OK`);
