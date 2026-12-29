// Pure logic: no DOM, no storage. Everything here is covered by test/engine.test.js.

const DAY = 86400000;
export const parseDay = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return new Date(t).toISOString().slice(0, 10) === s ? t : null;
};
export const fmtDay = (t) => new Date(t).toISOString().slice(0, 10);
export const localToday = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function ageMonths(birth, today) {
  const b = parseDay(birth), n = parseDay(today);
  if (b === null || n === null || b > n) return null;
  const B = new Date(b), N = new Date(n);
  let m = (N.getUTCFullYear() - B.getUTCFullYear()) * 12 + N.getUTCMonth() - B.getUTCMonth();
  if (N.getUTCDate() < B.getUTCDate()) m--;
  return m;
}

// ---------- Pregnancy ----------
export const ANC_WEEKS = [12, 20, 26, 30, 34, 36, 38, 40];
export const dueFromLastPeriod = (lmp) => {
  const t = parseDay(lmp);
  return t === null ? null : fmtDay(t + 280 * DAY);
};
export function pregnancy(due, today) {
  const d = parseDay(due), n = parseDay(today);
  if (d === null || n === null) return null;
  const week = Math.floor((280 - (d - n) / DAY) / 7);
  if (week < 0 || week > 44) return null;
  const visits = ANC_WEEKS.map((w) => ({ week: w, date: fmtDay(d - (40 - w) * 7 * DAY) }));
  return { week, visits, next: visits.find((v) => parseDay(v.date) >= n) || null };
}

// ---------- Illness check ----------
// Returns urgency only, never a diagnosis. When in doubt it chooses the more urgent level.
export const fastBreathing = (group, breaths, months) => {
  if (!Number.isFinite(breaths) || breaths <= 0) return false;
  if (group === 'newborn') return breaths >= 60;
  if (group === 'child') return breaths >= (Number.isFinite(months) && months < 12 ? 50 : 40);
  return false;
};

export function assess({ group, signs = [], breaths = null, months = null, muac = null }, catalogue) {
  const has = new Set(signs);
  const list = catalogue[group];
  if (!list) throw new Error('Unknown group: ' + group);
  const red = list.filter((s) => s.level === 'red' && has.has(s.id)).map((s) => s.id);
  const yellow = list.filter((s) => s.level === 'yellow' && has.has(s.id)).map((s) => s.id);

  if (fastBreathing(group, breaths, months)) red.push('_fast');
  if (group === 'newborn' && Number.isFinite(breaths) && breaths > 0 && breaths < 20) red.push('_slow');
  if (group === 'child') {
    if (muac !== null && muac > 0 && (months === null || months >= 6)) {
      if (muac < 115) red.push('_muacRed');
      else if (muac < 125) yellow.push('_muacYellow');
    }
    // Severe dehydration: two severe signs. A general danger sign is already red by itself.
    if (has.has('pinchVerySlow') && has.has('sunkenEyes')) red.push('_dehydration');
    else {
      const some = ['sunkenEyes', 'thirsty', 'restless', 'pinchSlow', 'pinchVerySlow'].filter((x) => has.has(x));
      if (some.length >= 1) yellow.push(...some);
    }
  }
  const level = red.length ? 'red' : yellow.length ? 'yellow' : 'green';
  return { level, red: [...new Set(red)], yellow: [...new Set(yellow)] };
}

// ---------- Food planner ----------
// Daily planning targets. vitA = micrograms RAE, veg = grams of vegetables and fruit.
export const NEEDS = {
  man: { kcal: 2600, protein: 56, iron: 13.7, vitA: 600, veg: 400 },
  woman: { kcal: 2200, protein: 46, iron: 29.4, vitA: 500, veg: 400 },
  pregnant: { kcal: 2500, protein: 71, iron: 29.4, vitA: 800, veg: 400 },
  child1: { kcal: 1050, protein: 13, iron: 5.8, vitA: 400, veg: 150 },
  child4: { kcal: 1350, protein: 19, iron: 6.3, vitA: 450, veg: 250 },
  child7: { kcal: 1700, protein: 30, iron: 8.9, vitA: 500, veg: 300 },
  teen: { kcal: 2300, protein: 46, iron: 31, vitA: 600, veg: 400 },
};
// rich = protein that comes from beans, nuts, eggs, milk or fish: a planning rule of 30% of protein,
// so that a plan never relies on cereals alone.
export const NUTRIENTS = ['kcal', 'protein', 'rich', 'iron', 'vitA', 'veg'];
const RICH = new Set(['beans', 'greengrams', 'cowpeas', 'pigeonpeas', 'lentils', 'soya', 'groundnuts', 'eggs', 'milk', 'fish']);

export function needsGroup(member, today) {
  if (member.kind !== 'child') return NEEDS[member.kind] ? member.kind : null;
  const m = ageMonths(member.birth, today);
  if (m === null || m < 12) return null; // babies need breast milk and individual feeding advice
  if (m < 48) return 'child1';
  if (m < 84) return 'child4';
  if (m < 120) return 'child7';
  return m < 216 ? 'teen' : 'woman';
}

export function householdNeeds(members, today) {
  const total = Object.fromEntries(NUTRIENTS.map((n) => [n, 0]));
  let counted = 0;
  for (const m of members) {
    const g = needsGroup(m, today);
    if (!g) continue;
    counted++;
    for (const n of NUTRIENTS) total[n] += n === 'rich' ? 0.3 * NEEDS[g].protein : NEEDS[g][n];
  }
  return { total, counted };
}

// Maximise c.x subject to A.x <= b, x >= 0, with every b >= 0 (so x = 0 is a valid start).
export function simplex(A, b, c) {
  const m = A.length, n = c.length, E = 1e-9;
  if (b.some((v) => v < 0)) throw new Error('simplex needs b >= 0');
  const T = A.map((row, i) => [...row, ...Array.from({ length: m }, (_, j) => (i === j ? 1 : 0)), b[i]]);
  const z = [...c.map((v) => -v), ...Array(m).fill(0), 0];
  const basis = Array.from({ length: m }, (_, i) => n + i);
  for (let iter = 0; iter < 5000; iter++) {
    const col = z.findIndex((v, j) => j < n + m && v < -E); // Bland's rule: cannot cycle
    if (col < 0) {
      const x = Array(n).fill(0);
      basis.forEach((v, i) => { if (v < n) x[v] = T[i][n + m]; });
      return x;
    }
    let row = -1, best = Infinity;
    for (let i = 0; i < m; i++) {
      if (T[i][col] <= E) continue;
      const r = T[i][n + m] / T[i][col];
      if (r < best - E || (Math.abs(r - best) <= E && basis[i] < basis[row])) { best = r; row = i; }
    }
    if (row < 0) throw new Error('unbounded');
    const p = T[row][col];
    T[row] = T[row].map((v) => v / p);
    for (const R of [...T.filter((_, i) => i !== row), z]) {
      const f = R[col];
      if (f) for (let j = 0; j <= n + m; j++) R[j] -= f * T[row][j];
    }
    basis[row] = col;
  }
  throw new Error('no solution found');
}

const WEIGHT = { kcal: 3, protein: 1.5, rich: 1, iron: 1, vitA: 1, veg: 1 };

// Finds the food mix that covers needs best within a daily budget, then the cheapest such mix.
export function planFood({ members, foods, prices, budget, today }) {
  const { total, counted } = householdNeeds(members, today);
  const usable = foods.filter((f) => Number(prices[f.id]) > 0);
  if (!counted || !usable.length || !(budget > 0)) return null;
  const k = NUTRIENTS.length, n = usable.length;
  const per = (f, nut) => (nut === 'veg' ? (f.veg ? 100 : 0) : nut === 'rich' ? (RICH.has(f.id) ? f.protein : 0) : f[nut]); // per 100 g as bought
  const cost = usable.map((f) => Number(prices[f.id]) / 10); // price per kg -> per 100 g
  const A = [], b = [];
  NUTRIENTS.forEach((nut, j) => {
    // Coverage variables are fractions of the need, so rows are scaled by the need.
    A.push([...usable.map((f) => -per(f, nut) / total[nut]), ...NUTRIENTS.map((_, i) => (i === j ? 1 : 0))]);
    b.push(0);
    A.push([...Array(n).fill(0), ...NUTRIENTS.map((_, i) => (i === j ? 1 : 0))]);
    b.push(1);
  });
  A.push([...cost.map((v) => v / budget), ...Array(k).fill(0)]); b.push(1);
  A.push([...usable.map((f) => f.kcal / total.kcal), ...Array(k).fill(0)]); b.push(1.1);
  usable.forEach((f, i) => { // no single food may take over the plate
    A.push([...usable.map((_, j) => (i === j ? 1 : 0)), ...Array(k).fill(0)]);
    b.push((f.max / 100) * (total.kcal / 2100));
  });
  const c = [...cost.map((v) => (-0.05 * v) / budget), ...NUTRIENTS.map((x) => WEIGHT[x])];
  const x = simplex(A, b, c);
  const items = usable
    .map((f, i) => ({ id: f.id, grams: x[i] * 100, cost: x[i] * cost[i] }))
    .filter((it) => it.grams >= 5)
    .sort((p, q) => q.grams - p.grams);
  const coverage = Object.fromEntries(NUTRIENTS.map((nut) => [
    nut, items.reduce((s, it) => s + (it.grams / 100) * per(usable.find((f) => f.id === it.id), nut), 0) / total[nut],
  ]));
  return { items, coverage, cost: items.reduce((s, i) => s + i.cost, 0), counted, skipped: members.length - counted };
}

// ---------- Places ----------
export function distanceKm(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180, a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
}

// SHA contribution: 2.75% of monthly income, at least KES 300 a month.
export const shaMonthly = (income) => (Number.isFinite(income) && income >= 0 ? Math.max(300, Math.round(income * 0.0275)) : null);

// Price for one food: the user's own, then their region, then the country. null = no price known.
export function pickPrice(id, own, data, region) {
  if (own?.[id] !== undefined) return { p: own[id], from: 'own' };
  const local = data?.regions?.[region]?.[id];
  if (local) return { ...local, from: 'region' };
  return data?.national?.[id] ? { ...data.national[id], from: 'country' } : null;
}

// ---------- Health picture ----------
// Puts national figures next to this family's own answers. It orders topics, it never predicts illness:
// a gap at home counts most, then having someone in the family who is more at risk.
export function familyRisks({ members, house, health, catalogue, today }) {
  const pregnant = members.some((m) => m.kind === 'pregnant');
  const under5 = members.some((m) => m.kind === 'child' && (ageMonths(m.birth, today) ?? 99) < 60);
  return catalogue
    .filter((r) => health?.[r.id] && (!r.only || (r.only === 'pregnant' ? pregnant : under5)))
    .map((r) => {
      const gaps = r.home.filter((id) => house[id] === 'no');
      const unknown = r.home.filter((id) => !house[id]);
      const who = [r.who.includes('pregnant') && pregnant && 'pregnant', r.who.includes('under5') && under5 && 'under5'].filter(Boolean);
      return { ...r, stat: health[r.id], gaps, unknown, people: who, score: (gaps.length ? 3 + gaps.length : 0) + (who.length ? 2 : 0) };
    })
    .sort((a, b) => b.score - a.score);
}

// ---------- Home environment ----------
export function homeActions(answers, catalogue, members, today) {
  const vulnerable = members.some((m) => m.kind === 'pregnant' || (m.kind === 'child' && (ageMonths(m.birth, today) ?? 99) < 60));
  return catalogue
    .filter((q) => answers[q.id] === 'no')
    .map((q) => ({ ...q, score: q.weight + (vulnerable && q.vulnerable ? 2 : 0) }))
    .sort((a, b) => b.score - a.score);
}
