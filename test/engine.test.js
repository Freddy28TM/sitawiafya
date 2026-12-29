import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { SIGNS, GROUPS, SOURCES, DERIVED, HOME, CLAIMS } from '../js/content.js';
import { FOODS } from '../js/foods.js';
import { COUNTRIES } from '../js/countries.js';
import { SW } from '../js/swahili.js';
import { UI } from '../js/i18n.js';
import { readFileSync, existsSync } from 'node:fs';

const T = '2026-12-29';
const check = (o) => E.assess(o, SIGNS);

test('every red sign alone gives red, every yellow alone gives yellow', () => {
  for (const g of GROUPS) for (const s of SIGNS[g.id]) {
    if (s.level === 'info') continue;
    assert.equal(check({ group: g.id, signs: [s.id] }).level, s.level, `${g.id}/${s.id}`);
  }
});
test('a red sign is never downgraded by yellow signs', () => {
  for (const g of GROUPS) {
    const red = SIGNS[g.id].find((s) => s.level === 'red').id;
    assert.equal(check({ group: g.id, signs: SIGNS[g.id].filter((s) => s.level !== 'red').map((s) => s.id).concat(red) }).level, 'red');
  }
});
test('breathing limits follow age', () => {
  const L = (group, breaths, months) => check({ group, breaths, months }).level;
  assert.equal(L('newborn', 19), 'red'); assert.equal(L('newborn', 20), 'green'); assert.equal(L('newborn', 59), 'green'); assert.equal(L('newborn', 60), 'red');
  assert.equal(L('child', 49, 11), 'green'); assert.equal(L('child', 50, 11), 'red');
  assert.equal(L('child', 39, 12), 'green'); assert.equal(L('child', 40, 12), 'red');
  assert.equal(L('child', 40, null), 'red', 'unknown age uses the more cautious limit');
});
test('arm measurement limits', () => {
  const L = (muac, months = 24) => check({ group: 'child', muac, months }).level;
  assert.equal(L(114), 'red'); assert.equal(L(115), 'yellow'); assert.equal(L(124), 'yellow'); assert.equal(L(125), 'green');
  assert.equal(L(100, 4), 'green', 'not used under 6 months');
});
test('dehydration', () => {
  assert.equal(check({ group: 'child', signs: ['pinchVerySlow', 'sunkenEyes'] }).level, 'red');
  assert.equal(check({ group: 'child', signs: ['sunkenEyes', 'thirsty'] }).level, 'yellow');
  assert.equal(check({ group: 'child', signs: ['diarrhoea'] }).level, 'green');
});
test('pregnancy dates', () => {
  assert.equal(E.dueFromLastPeriod('2026-01-01'), '2026-10-08');
  const p = E.pregnancy('2027-04-06', T); // 98 days left = week 26
  assert.equal(p.week, 26); assert.equal(p.visits.length, 8); assert.equal(p.next.week, 26); assert.equal(p.next.date, T);
  assert.equal(E.pregnancy('2029-01-01', T), null); assert.equal(E.pregnancy('2026-02-31', T), null);
});
test('ages', () => {
  assert.equal(E.ageMonths('2025-12-29', T), 12); assert.equal(E.ageMonths('2025-12-30', T), 11);
  assert.equal(E.ageMonths('2027-01-01', T), null);
});
test('simplex solves a known problem', () => {
  const x = E.simplex([[1, 0], [0, 2], [3, 2]], [4, 12, 18], [3, 5]);
  assert.ok(Math.abs(x[0] - 2) < 1e-6 && Math.abs(x[1] - 6) < 1e-6);
});

const members = [{ kind: 'man' }, { kind: 'pregnant' }, { kind: 'child', birth: '2024-06-01' }, { kind: 'child', birth: '2026-10-01' }];
const ke = JSON.parse(readFileSync(new URL('../data/ke.json', import.meta.url)));
const prices = Object.fromEntries(FOODS.map((f) => [f.id, ke.national[f.id]?.p]));
const plan = (budget, p = prices) => E.planFood({ members, foods: FOODS, prices: p, budget, today: T });
test('food plan stays in budget, and more money never lowers the score', () => {
  let prev = -1;
  for (const b of [20, 60, 120, 200, 300, 500, 1000, 1e6]) {
    const r = plan(b);
    assert.ok(r.cost <= b + 1e-6, `cost ${r.cost} > ${b}`);
    const score = 3 * Math.min(1, r.coverage.kcal) + 1.5 * Math.min(1, r.coverage.protein) + ['rich', 'iron', 'vitA', 'veg'].reduce((s, n) => s + Math.min(1, r.coverage[n]), 0);
    assert.ok(score >= prev - 0.05, `score fell at ${b}: ${score} < ${prev}`); prev = score;
    assert.ok(r.coverage.kcal <= 1.11);
  }
  assert.equal(plan(200).counted, 3); assert.equal(plan(200).skipped, 1);
});
test('a generous budget meets all needs', () => {
  const r = plan(3000);
  for (const n of E.NUTRIENTS) assert.ok(r.coverage[n] > 0.97, `${n} ${r.coverage[n]}`);
});
test('a plan with enough money includes beans, milk or fish, not only cereals', () => {
  assert.ok(plan(400).coverage.rich > 0.97, String(plan(400).coverage.rich));
});
test('foods without a price are never used; missing input gives no plan', () => {
  assert.ok(!plan(500, { ...prices, beans: '' }).items.some((i) => i.id === 'beans'));
  assert.equal(plan(0), null); assert.equal(plan(100, {}), null);
});
test('home actions: only "no" answers, most important first', () => {
  const a = E.homeActions({ water: 'no', rubbish: 'no', soap: 'yes' }, HOME, [], T);
  assert.deepEqual(a.map((x) => x.id), ['water', 'rubbish']);
});
test('content is complete', () => {
  for (const g of GROUPS) {
    assert.ok(SOURCES[g.source]);
    const ids = SIGNS[g.id].map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const s of SIGNS[g.id]) assert.ok(s.en && s.sw, s.id);
  }
  for (const d of Object.values(DERIVED)) assert.ok(d.en && d.sw);
  for (const c of CLAIMS) assert.ok(c.url.startsWith('https://') && typeof c.truth === 'boolean');
});

test('price choice: own, then region, then country', () => {
  const d = { national: { beans: { p: 100 }, rice: { p: 50 } }, regions: { X: { beans: { p: 90 } } } };
  assert.equal(E.pickPrice('beans', {}, d, 'X').p, 90); assert.equal(E.pickPrice('rice', {}, d, 'X').p, 50);
  assert.equal(E.pickPrice('beans', { beans: '80' }, d, 'X').p, '80'); assert.equal(E.pickPrice('beans', { beans: '' }, d, 'X').p, '');
  assert.equal(E.pickPrice('fish', {}, d, 'X'), null); assert.equal(E.pickPrice('fish', {}, null, ''), null);
});
test('distance', () => { // Nairobi to Mombasa is about 440 km
  const km = E.distanceKm(-1.286, 36.817, -4.043, 39.668); assert.ok(km > 430 && km < 450, String(km));
});
const BOX = { ke: [-5, 5.1, 33.8, 42], ug: [-1.6, 4.3, 29.5, 35.1], tz: [-11.8, -0.9, 29.3, 40.5], rw: [-2.9, -1, 28.8, 31] };
for (const c of Object.keys(COUNTRIES)) {
  test(`country data is sane: ${c}`, () => {
    const file = new URL(`../data/${c}.json`, import.meta.url);
    assert.ok(existsSync(file), 'missing data file');
    const d = JSON.parse(readFileSync(file)), ids = new Set(FOODS.map((f) => f.id));
    assert.ok(d.newest >= '2026-06', `prices are old: ${d.newest}`);
    assert.ok(Object.keys(d.national).length >= 6);
    for (const set of [d.national, ...Object.values(d.regions)]) for (const [id, x] of Object.entries(set)) {
      assert.ok(ids.has(id), 'unknown food ' + id); assert.ok(x.p > 0 && /^\d{4}-\d\d$/.test(x.m));
      const ratio = x.p / d.national[id].p; assert.ok(ratio > 0.2 && ratio < 5, `${id} is ${ratio.toFixed(2)} times the national price`);
    }
    const [a, b, e, g] = BOX[c];
    for (const f of d.facilities) assert.ok(f[3] >= a && f[3] <= b && f[4] >= e && f[4] <= g, `${f[0]} is outside ${c}`);
    assert.match(COUNTRIES[c].ambulance.number, /^\d{3}$/);
  });
}

test('Swahili covers all content, and keeps every {placeholder}', () => {
  const need = [...CLAIMS.flatMap((c) => [c.topic, c.claim, c.why]), ...HOME.flatMap((q) => [q.q, q.fix, q.how]), ...FOODS.map((f) => f.name),
    ...Object.values(COUNTRIES).flatMap((c) => [c.region, c.ambulance.note, ...c.others.map((o) => o[1]), ...(c.cover ? [c.cover.title, ...c.cover.points] : [])])];
  assert.deepEqual(need.filter((x) => !SW[x]), []);
  const marks = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  const nums = (s) => (s.match(/\d+(?:,\d{3})*/g) || []).sort().join();
  for (const [en, sw] of Object.entries(SW)) { assert.equal(marks(sw), marks(en), en); assert.equal(nums(sw), nums(en), 'numbers differ: ' + en); }
  assert.deepEqual(Object.keys(UI.sw).sort(), Object.keys(UI.en).sort());
});
test('every translated sentence the app asks for exists', () => {
  const src = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const asked = [...src.matchAll(/\bT\((?:[\w.]+ (?:=== \d+ )?\? )?'((?:[^'\\]|\\.)+)'/g)].map((m) => m[1].replace(/\\'/g, "'"));
  assert.ok(asked.length > 25); assert.deepEqual(asked.filter((x) => !(x in SW)), []);
});

test('health picture: gaps at home come first and missing figures are left out', async () => {
  const { RISKS, HOME } = await import('../js/content.js');
  const health = { malaria: { v: 75, y: 2025 }, water: { v: 66, y: 2024 }, fuel: { v: 32, y: 2024 }, stunting: { v: 18, y: 2024 }, tb: { v: 206, y: 2025 } };
  const run = (members, house) => E.familyRisks({ members, house, health, catalogue: RISKS, today: '2026-12-29' });
  assert.deepEqual(run([], {}).map((r) => r.id), ['malaria', 'water', 'fuel', 'tb']);
  assert.equal(run([], { smoke: 'no' })[0].id, 'fuel');
  const child = [{ kind: 'child', birth: '2024-12-01' }];
  assert.ok(run(child, {}).some((r) => r.id === 'stunting'));
  assert.ok(!run(child, {}).some((r) => r.id === 'measles'), 'no figure, so not shown');
  assert.equal(run(child, { water: 'no' })[0].id, 'water');
  assert.equal(E.familyRisks({ members: child, house: {}, health: undefined, catalogue: RISKS, today: '2026-12-29' }).length, 0);
  for (const r of RISKS) for (const id of r.home) assert.ok(HOME.some((q) => q.id === id), id);
});

test('every country has sourced, plausible health figures', async () => {
  const { readFile } = await import('node:fs/promises');
  const { RISKS } = await import('../js/content.js');
  for (const c of ['ke', 'ug', 'tz', 'rw']) {
    const d = JSON.parse(await readFile(new URL(`../data/${c}.json`, import.meta.url)));
    for (const { id } of RISKS) {
      const x = d.health[id];
      assert.ok(x && x.v > 0 && x.y >= 2023 && x.y <= 2026, c + ' ' + id);
      if (x.lo !== undefined) assert.ok(x.lo <= x.v && x.v <= x.hi, c + ' ' + id + ' range');
      if (['water', 'toilet', 'fuel', 'measles', 'stunting'].includes(id)) assert.ok(x.v <= 100);
    }
    for (const [f, p] of Object.entries(d.national)) if (p.c !== undefined) assert.ok(p.r >= 3, `${c} ${f}: yearly change needs 3 regions`);
  }
});

test('SHA contribution: 2.75% with a KES 300 minimum', () => {
  assert.equal(E.shaMonthly(20000), 550); assert.equal(E.shaMonthly(0), 300); assert.equal(E.shaMonthly(10909), 300); assert.equal(E.shaMonthly(-5), null); assert.equal(E.shaMonthly(NaN), null);
});

test('SHA hospital list covers 47 counties and every detailed hospital is on it', async () => {
  const { readFile } = await import('node:fs/promises');
  const C = await import('../js/cover.js');
  const d = JSON.parse(await readFile(new URL('../data/ke-sha.json', import.meta.url)));
  assert.equal(Object.keys(d.pages).length, 47);
  const by = new Map(d.hospitals.map((x) => [x[0], x]));
  assert.equal(by.size, d.hospitals.length);
  for (const x of d.hospitals) assert.ok(C.WARD[x[2][0]] && d.pages[x[3]], x.join());
  for (const [id, v] of Object.entries(C.DETAILS)) { assert.ok(by.has(id), id); for (const s of v.s) assert.ok(C.SERVICES[s], s); }
});

test('prices: right hospitals, sane amounts, official sources', async () => {
  const { readFile } = await import('node:fs/promises');
  const { pricesFor, PRICE_COUNTIES } = await import('../js/prices.js');
  const C = await import('../js/cover.js');
  const { hospitals } = JSON.parse(await readFile(new URL('../data/ke-sha.json', import.meta.url)));
  const { CIC } = JSON.parse(await readFile(new URL('../data/ke-insurers.json', import.meta.url)));
  const by = new Map(hospitals.map((x) => [x[0], x])), priced = hospitals.filter(pricesFor);
  assert.ok(priced.length > 40); for (const c of PRICE_COUNTIES) assert.ok(priced.some((x) => x[3] === c), c);
  for (const x of priced) { assert.equal(x[5], 'g', x[1]); const p = pricesFor(x); assert.match(p.src[1], /^https:\/\/[^/]*\.(go|or)\.ke\//); for (const [n, lo, hi] of p.rows) assert.ok(n && lo >= 0 && lo <= 100000 && (hi === undefined || hi > lo), n); }
  assert.equal(pricesFor(by.get('GK-013372')), null); assert.equal(pricesFor(by.get('GK-019492')), null); assert.equal(pricesFor(by.get('000487')), null);
  assert.equal(pricesFor(by.get('GK-014119')).rows[0][1], 150);
  for (const [id, tel] of Object.entries(CIC)) { assert.ok(by.has(id), id); assert.match(tel, /^$|^0\d{2,3} \d{3} \d{3,4}$/); }
  assert.ok(C.SPECIALIST('City Eye Hospital', '4') && C.SPECIALIST('X', '4B') && !C.SPECIALIST('Ahero Sub-County Hospital', '4'));
});

test('contact details are complete links or empty', async () => {
  const { CONTACT } = await import('../js/contact.js');
  for (const k of ['facebook', 'instagram', 'x', 'tiktok']) assert.match(CONTACT[k], /^$|^https:\/\/\S+$/, k);
  assert.match(CONTACT.email, /^$|^[^@\s]+@[^@\s]+\.\w+$/); for (const k of ['phone', 'whatsapp']) assert.match(CONTACT[k], /^$|^(\+254|0)[\d ]{9,12}$/, k);
});
