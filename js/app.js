import * as E from './engine.js';
import { SOURCES, GROUPS, SIGNS, DERIVED, ADVICE, TIPS, CLAIMS, HOME, RISKS } from './content.js';
import { FOODS } from './foods.js';
import { UI } from './i18n.js';
import { SW } from './swahili.js';
import * as C from './cover.js';
import { CONTACT, ISSUES, POLICY_DATE } from './contact.js';
import { pricesFor, PRICE_COUNTIES } from './prices.js';
import { icon } from './icons.js';
import { CREDITS } from './photos.js';
import { COUNTRIES, CHECKED } from './countries.js';

// Set to false only after a clinician has approved the health content (see README).
const TEST_VERSION = true;

// ---------- State: stays on this device only ----------
const KEY = 'sitawiafya', OLD_KEY = 'afya-sita'; // OLD_KEY: data saved before the app was renamed
const blank = () => ({ lang: 'en', members: [], house: {}, country: 'ke', region: '', shaCounty: '', ownPrices: {}, budget: '', contacts: { ambulance: '', clinic: '', driver: '' }, last: null });
let state = blank();
try { state = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || '{}') }; } catch { /* unreadable data: start clean */ }
if (!COUNTRIES[state.country]) state.country = 'ke';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: app still works */ } };
const t = (k) => UI[state.lang][k] ?? UI.en[k];
const L = (o) => o[state.lang] || o.en;
// Translates whole English sentences; {words} are filled in afterwards, so names are never translated.
const T = (en, vars = {}) => ((state.lang === 'sw' && Object.hasOwn(SW, en) && SW[en]) || en).replace(/\{(\w+)\}/g, (all, k) => (k in vars ? vars[k] : all));
const raw = (s) => document.createTextNode(s); // for names and other text that must stay as it is
const today = () => E.localToday();
const nice = (d) => new Date(d + 'T12:00:00').toLocaleDateString(state.lang === 'sw' ? 'sw' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// ---------- Country data: prices and facilities, saved for offline use after the first load ----------
const cache = {};
const loadData = (c = state.country) => (cache[c] ??= fetch(`data/${c}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { delete cache[c]; throw e; }));
const place = () => COUNTRIES[state.country];
const monthName = (m) => new Date(m + '-15T12:00:00').toLocaleDateString(state.lang === 'sw' ? 'sw' : 'en-GB', { month: 'short', year: 'numeric' });
const tel = (n) => 'tel:' + n.replace(/[^\d+*#]/g, '');
function countryPicker(after) {
  return field(t('country'), h('select', { id: 'country', onchange: (e) => { state.country = e.target.value; state.region = ''; save(); after(); } },
    Object.entries(COUNTRIES).map(([k, c]) => h('option', { value: k, selected: k === state.country }, c.name))));
}

// ---------- DOM helper: text is always inserted as text, never as HTML ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') el[k] = v;
    else el.setAttribute(k, v === true ? '' : k === 'placeholder' || k === 'aria-label' ? T(v) : v);
  }
  el.append(...kids.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false && x !== '').map((x) => (typeof x === 'string' ? T(x) : x)));
  return el;
}
const field = (label, input) => h('label', { class: 'field' }, h('span', {}, label), input);
const btn = (label, onclick, cls = '') => h('button', { type: 'button', class: cls, onclick }, label);
const main = document.getElementById('main');
let cleanup = null; // stops the breath timer when leaving a page
// Everything from one h2 to the next becomes a card.
const show = (...kids) => {
  cleanup?.(); cleanup = null;
  const out = []; let card = null;
  for (const k of kids.flat(Infinity).filter(Boolean)) {
    if (k.tagName === 'H2') { card = h('section', { class: 'card' }); out.push(card); }
    if (card) card.append(k); else out.push(k);
  }
  main.replaceChildren(...out);
};
const photo = (name) => h('img', { src: `img/${name}.webp`, alt: '', decoding: 'async' });
const pageHead = (name, title, sub) => h('div', { class: 'hero' }, photo(name), h('div', {}, h('h1', {}, title), sub && h('p', {}, sub)));
const refocus = () => { scrollTo(0, 0); main.focus({ preventScroll: true }); };
const sourceLine = (s) => h('p', { class: 'soft' }, t('source') + ': ', s.url ? h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.name) : s.name);

// ---------- Welcome: the first page people see. After "Open the app" the address opens Home directly. ----------
function welcome() {
  const enter = () => { state.welcomed = true; save(); };
  show(h('div', { class: 'welcome' }, photo('land'), h('div', {},
    h('h1', {}, h('img', { class: 'logo', src: 'brand/sitawiafya-logo-dark.svg', alt: 'sitawiAfya' })),
    h('p', { class: 'lead' }, 'Family health, anywhere.'),
    h('p', {}, 'Free health help for families in Kenya, Uganda, Tanzania and Rwanda. It works even without internet.'),
    h('a', { class: 'btn gold wide', href: '#/home', onclick: enter }, 'Open the app'),
    h('a', { class: 'btn urgent wide', href: '#/check', onclick: enter }, icon('alert'), t('emergency')))),
  h('div', { class: 'purpose' },
    h('section', { class: 'card' }, icon('family'), h('h2', {}, 'Our mission'), h('p', {}, 'To give every family clear, trusted health guidance in their own language, so they can spot danger early, reach care faster, eat well and keep a healthy home.')),
    h('section', { class: 'card' }, icon('check'), h('h2', {}, 'Our vision'), h('p', {}, 'An Africa where every family can thrive in good health, wherever they live and whatever they earn.'))),
  h('p', { class: 'meaning' }, 'In Swahili, sitawi means to thrive and afya means health.'),
  h('p', { class: 'soft' }, t('notDoctor')));
}

// ---------- Home ----------
function tasks() {
  const out = [];
  for (const m of state.members) {
    if (m.kind === 'pregnant') {
      const p = E.pregnancy(m.due, today());
      if (p?.next) out.push([T('{name}: pregnancy visit by {date} (week {week})', { name: m.name, date: nice(p.next.date), week: p.next.week }), '#/mother']);
      else if (p) out.push([T('{name}: 40 weeks reached. Speak to your clinic now.', { name: m.name }), '#/mother']);
    }
    if (m.kind === 'child') {
      const a = E.ageMonths(m.birth, today());
      if (a !== null && a >= 6 && a < 60) out.push([T('{name}: measure the upper arm this month', { name: m.name }), '#/mother']);
    }
  }
  const fix = E.homeActions(state.house, HOME, state.members, today())[0];
  if (fix) out.push([T('Home: {fix}', { fix: T(fix.fix).toLowerCase() }), '#/house']);
  return out;
}
function home() {
  const list = tasks();
  const pick = (text) => text[state.lang === 'sw' ? 1 : 0];
  const tile = (route, img, text) => h('a', { class: 'tile', href: '#/' + route }, photo(img), h('b', {}, t(route)), h('span', {}, pick(text)));
  show(
    pageHead('land', t('intro')),
    h('a', { class: 'btn urgent wide lift', href: '#/check' }, icon('alert'), t('emergency')),
    h('h2', {}, t('next')),
    list.length ? h('ul', { class: 'list todo' }, list.map(([x, to]) => h('li', {}, h('a', { href: to }, icon(to === '#/house' ? 'home' : 'calendar'), h('span', {}, x), icon('go'))))) : h('p', { class: 'soft' }, t('noTasks')),
    h('a', { class: 'feature', href: '#/risks' }, icon('chart'), h('span', {}, h('b', {}, t('risks')), h('span', {}, T('What matters most for your family in {place}', { place: place().name }))), icon('go')),
    state.country === 'ke' && coverLink(),
    h('h2', { class: 'bare' }, t('all')),
    h('div', { class: 'tiles' },
      tile('family', 'plate', ['Add the people you care for', 'Ongeza watu unaowahudumia']),
      tile('mother', 'elephant', ['Visits, growth and newborns', 'Kliniki, ukuaji na watoto wachanga']),
      tile('food', 'food', ['Good meals on your budget', 'Lishe bora kwa bajeti yako']),
      tile('house', 'water', ['Water, smoke, nets and hygiene', 'Maji, moshi, neti na usafi']),
      tile('learn', 'nets', ['Test common health claims', 'Pima madai ya kiafya']),
      tile('care', 'nurse', ['Clinic note, numbers and transport', 'Ujumbe wa kliniki, namba na usafiri'])),
    h('p', { class: 'soft' }, t('notDoctor')),
    h('p', {}, h('a', { href: '#/welcome' }, 'About sitawiAfya: our mission and vision')),
    h('details', { class: 'soft' }, h('summary', {}, 'Photo credits'), h('ul', { translate: 'no' }, CREDITS.map(([what, by, lic, url]) => h('li', {}, h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, raw(what)), raw(`: ${by}, ${lic}`))))),
  );
}

const coverLink = () => h('a', { class: 'feature', href: '#/cover' }, icon('cover'), h('span', {}, h('b', {}, t('cover')), h('span', {}, 'Find a hospital, see what SHA pays, and register')), icon('go'));

// ---------- 1. Detection ----------
function check() {
  show(h('h1', {}, t('who')), h('div', { class: 'tiles people' },
    GROUPS.map((g) => h('button', { type: 'button', onclick: () => { checkForm(g); refocus(); } }, h('span', {}, L(g)), icon('go')))),
  h('p', { class: 'soft' }, t('notDoctor')));
}
function checkForm(g) {
  const boxes = SIGNS[g.id].map((s) => [s, h('input', { type: 'checkbox', id: 's-' + s.id, onchange: () => { none.checked = false; } })]);
  const none = h('input', { type: 'checkbox', id: 's-none', onchange: () => { if (none.checked) boxes.forEach(([, b]) => { b.checked = false; }); } });
  const num = (id) => h('input', { type: 'number', inputmode: 'numeric', id });
  const breaths = num('breaths'), months = num('months'), muac = num('muac');
  const counts = g.id === 'newborn' || g.id === 'child';
  const error = h('p', { class: 'error', role: 'alert' });
  const counter = h('div');
  const startCount = () => {
    cleanup?.();
    let n = 0;
    const end = Date.now() + 60000;
    const left = h('p', { class: 'soft' }, `60 ${t('left')}`);
    const tap = btn(`${t('tap')}: 0`, () => { n++; tap.textContent = `${t('tap')}: ${n}`; }, 'tap');
    const stop = () => { clearInterval(timer); cleanup = null; counter.replaceChildren(btn(t('count'), startCount)); };
    const timer = setInterval(() => {
      const s = Math.ceil((end - Date.now()) / 1000);
      left.textContent = `${Math.max(0, s)} ${t('left')}`;
      if (s <= 0) { if (n) breaths.value = n; stop(); breaths.focus(); }
    }, 200);
    cleanup = () => clearInterval(timer);
    counter.replaceChildren(tap, left, btn(t('cancel'), stop));
  };
  counter.append(btn(t('count'), startCount));
  const read = (el) => (el.value === '' ? (el.validity.badInput ? NaN : null) : Number(el.value));
  const submit = () => {
    const signs = boxes.filter(([, b]) => b.checked).map(([s]) => s.id);
    const v = { breaths: read(breaths), months: read(months), muac: read(muac) };
    const ok = (x, lo, hi) => x === null || (x >= lo && x <= hi);
    // A selected sign always gets a result; a mistyped number must not block urgent advice.
    const urgent = SIGNS[g.id].some((s) => s.level === 'red' && signs.includes(s.id));
    if (!urgent) {
      if (!signs.length && !none.checked) { error.textContent = t('needAnswer'); return; }
      if (!ok(v.months, 2, 59)) { error.textContent = t('badAge'); return; }
      if (!ok(v.breaths, 1, 150) || !ok(v.muac, 50, 300)) { error.textContent = t('badNumber'); return; }
    }
    // Impossible numbers are dropped so they never reach the result or the clinic note.
    const LIMITS = { breaths: [1, 150], months: [2, 59], muac: [50, 300] };
    for (const k in v) if (!ok(v[k], ...LIMITS[k])) v[k] = null;
    const res = E.assess({ group: g.id, signs, ...v }, SIGNS);
    state.last = { when: new Date().toISOString(), group: g.id, signs, breaths: v.breaths, months: v.months, muac: v.muac, level: res.level, red: res.red, yellow: res.yellow };
    save(); checkResult(); refocus();
  };
  show(h('h1', {}, L(g)), h('h2', {}, t('signs')),
    boxes.map(([s, b]) => h('label', { class: 'pick' }, b, L(s))),
    h('label', { class: 'pick' }, none, h('b', {}, t('none'))),
    g.id === 'child' && [field(t('months'), months), field(t('muac'), muac)],
    counts && [field(t('breaths'), breaths), counter],
    error, btn(t('result'), submit, 'primary wide'));
}
const signText = (group, id) => { const s = DERIVED[id] || SIGNS[group].find((x) => x.id === id); return L(s); };
function checkResult() {
  const c = state.last;
  const a = L(ADVICE[c.level]);
  const why = c.level === 'red' ? c.red : c.yellow;
  const tips = new Set();
  if (c.signs.includes('fever') && c.group !== 'newborn') tips.add('fever');
  if (['diarrhoea', 'longDiarrhoea', 'dehydrated', 'blood'].some((s) => c.signs.includes(s)) && c.group === 'child') tips.add('diarrhoea');
  for (const s of ['convulsions', 'longCough', 'selfHarm']) if (c.signs.includes(s)) tips.add(s);
  if (c.signs.includes('bleeding') && ['pregnant', 'postpartum'].includes(c.group)) tips.add('bleeding');
  if (c.group === 'newborn' && c.level !== 'green') tips.add('newborn');
  const own = state.contacts.ambulance, amb = place().ambulance;
  show(h('section', { class: 'panel ' + c.level }, h('h1', {}, a.title), h('p', {}, a.body)),
    c.level === 'red' && [h('a', { class: 'btn urgent wide', href: tel(amb.number) }, `${t('call')}: ${amb.number}`), h('p', { class: 'soft' }, `${place().name}. ${T(amb.note)}`),
      own && h('a', { class: 'btn wide', href: tel(own) }, `${t('call')}: ${own}`)],
    why.length > 0 && [h('h2', {}, t('because')), h('ul', {}, why.map((id) => h('li', {}, signText(c.group, id))))],
    tips.size > 0 && [h('h2', {}, t('whileGoing')), h('ul', {}, [...tips].map((k) => h('li', {}, L(TIPS[k]))))],
    h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/care' }, t('note')), btn(t('again'), () => { check(); refocus(); })),
    sourceLine(SOURCES[GROUPS.find((g) => g.id === c.group).source]), h('p', { class: 'soft' }, t('notDoctor')));
}

// ---------- 2. Learning ----------
function learn() {
  const q = h('input', { type: 'search', placeholder: 'For example: malaria, water, TB', oninput: () => draw() });
  const list = h('ul', { class: 'list claims' });
  const draw = () => {
    const w = q.value.trim().toLowerCase();
    const hits = CLAIMS.filter((c) => [c.topic, c.claim, T(c.topic), T(c.claim)].join(' ').toLowerCase().includes(w));
    list.replaceChildren(...(hits.length ? hits.map(card) : [h('li', {}, 'We have no checked answer on that yet. Ask a health worker before acting on it or sharing it.')]));
  };
  const card = (c) => {
    const out = h('div', { role: 'status' });
    const answer = (guess) => {
      out.replaceChildren(h('div', { class: 'panel ' + (guess === c.truth ? 'green' : 'yellow') },
        h('b', {}, `${guess === c.truth ? 'Correct.' : 'Not quite.'} This claim is ${c.truth ? 'true' : 'false'}.`), h('p', {}, c.why),
        h('a', { href: c.url, target: '_blank', rel: 'noopener noreferrer' }, 'Read the WHO page')));
    };
    return h('li', {}, h('span', { class: 'soft' }, c.topic), h('p', {}, h('b', {}, c.claim)),
      h('div', { class: 'row' }, btn('True', () => answer(true)), btn('False', () => answer(false))), out);
  };
  draw();
  show(pageHead('nets', 'True or false?'), field('Search the claims', q), list,
    h('h2', {}, 'Before you forward a health message'),
    h('ul', {}, ['Who wrote it, and are they a health authority?', 'Does it promise a secret or instant cure?', 'Does it tell people to stop their medicine or avoid a clinic?', 'If you cannot confirm it, do not forward it.'].map((x) => h('li', {}, x))));
}

// ---------- 3. Access to care ----------
function noteText() {
  const c = state.last;
  if (!c) return '';
  const g = GROUPS.find((x) => x.id === c.group);
  return [
    T('HEALTH NOTE (reported by family, not a diagnosis)'),
    T('Checked: {x}', { x: new Date(c.when).toLocaleString(state.lang === 'sw' ? 'sw' : 'en-GB') }),
    T('Person: {x}', { x: L(g) }),
    c.months !== null && T('Age: {x} months', { x: c.months }),
    T('Urgency: {x}', { x: L(ADVICE[c.level]).title }),
    T('Signs: {x}', { x: c.signs.map((id) => signText(c.group, id)).join('; ') || T('none selected') }),
    c.breaths !== null && T('Breaths per minute: {x}', { x: c.breaths }),
    c.muac !== null && T('Upper arm: {x} mm', { x: c.muac }),
    T('Started on: '), T('Medicines already given: '), T('Allergies: '),
  ].filter(Boolean).join('\n');
}
function care() {
  const status = h('p', { class: 'soft', role: 'status' });
  const area = h('textarea', { 'aria-label': 'Clinic note', value: noteText() });
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text: area.value });
      else { await navigator.clipboard.writeText(area.value); status.textContent = T('Note copied.'); }
    } catch (e) { if (e.name !== 'AbortError') status.textContent = T('Could not share. Select the text and copy it.'); }
  };
  const contact = (k, label) => field(label, h('input', { type: 'tel', value: state.contacts[k], oninput: (e) => { state.contacts[k] = e.target.value; save(); } }));
  show(pageHead('nurse', 'Get care faster'),
    h('h2', {}, 'Clinic note'),
    state.last ? [h('p', {}, 'Complete the last lines, then show or send this to the health worker.'), area,
      h('div', { class: 'row' }, btn('Share or copy', share, 'primary'), btn('Print', () => print())), status]
      : h('p', {}, 'Do a check first and the note fills itself in. ', h('a', { href: '#/check' }, 'Start a check')),
    h('h2', {}, 'Emergency numbers'), countryPicker(care),
    h('ul', { class: 'list' }, [[place().ambulance.number, T('Ambulance. {note}', { note: T(place().ambulance.note) })], ...place().others].map(([n, x]) => h('li', { class: 'split' }, h('span', {}, x), h('a', { class: 'btn', href: tel(n) }, n)))),
    h('p', { class: 'soft' }, T('Numbers last checked {date}. Test them with your clinic before you need them.', { date: nice(CHECKED) })),
    place().cover && [h('h2', {}, place().cover.title), h('ul', {}, place().cover.points.map((x) => h('li', {}, x))), coverLink()],
    h('h2', {}, 'Hospitals and clinics'), facilities(),
    h('h2', {}, 'Your own numbers'), h('p', { class: 'soft' }, 'Ask your clinic for its number and save it here.'),
    contact('ambulance', 'Local ambulance or taxi'), contact('clinic', 'Nearest clinic'), contact('driver', 'Driver or neighbour with transport'),
    h('h2', {}, 'Pack for the clinic'),
    h('ul', {}, ['Clinic card, child health booklet or pregnancy record', 'Medicines being taken, in their packets', 'ID and insurance card, if you have them', 'Money for transport, a phone and charger', 'Water, ORS and a blanket'].map((x) => h('li', {}, x))));
}

function facilities() {
  const box = h('div', {}, h('p', {}, t('loading')));
  loadData().then((d) => {
    const regions = [...new Set(d.facilities.map((f) => f[2]))];
    if (!regions.length) { box.replaceChildren(h('p', {}, 'We do not have a facility list for this country yet.')); return; }
    const list = h('ul', { class: 'list' }), status = h('p', { class: 'soft', role: 'status' });
    const row = (f, km) => h('li', { class: 'split' }, h('span', {}, h('b', {}, raw(f[0])), h('span', { class: 'soft' }, ` ${T(f[1] === 'h' ? 'Hospital' : 'Clinic or health centre')}${km !== undefined ? ', ' + T('{km} km in a straight line', { km: km < 10 ? km.toFixed(1) : Math.round(km) }) : ''}`)),
      h('a', { href: `https://www.openstreetmap.org/?mlat=${f[3]}&mlon=${f[4]}#map=17/${f[3]}/${f[4]}`, target: '_blank', rel: 'noopener noreferrer', 'aria-label': T('Map: {name}', { name: f[0] }) }, 'Map'));
    const search = h('input', { type: 'search', id: 'facility', placeholder: 'Name of hospital or clinic', oninput: () => draw() });
    const draw = () => {
      const w = search.value.trim().toLowerCase();
      if (!state.region && !w) { list.replaceChildren(); status.textContent = ''; return; }
      const hits = d.facilities.filter((f) => (!state.region || f[2] === state.region) && f[0].toLowerCase().includes(w)).sort((a, b) => (a[1] === b[1] ? 0 : a[1] === 'h' ? -1 : 1));
      status.textContent = hits.length > 30 ? T('Showing 30 of {n}. Type a name to narrow the list.', { n: hits.length }) : T('{n} found', { n: hits.length });
      list.replaceChildren(...hits.slice(0, 30).map((f) => row(f)));
    };
    const region = h('select', { id: 'region', onchange: (e) => { state.region = e.target.value; save(); draw(); } }, h('option', { value: '' }, 'Choose'), regions.map((r) => h('option', { value: r, selected: r === state.region }, raw(r))));
    const near = () => {
      if (!navigator.geolocation) { status.textContent = T('This phone cannot share its location. Choose your area instead.'); return; }
      status.textContent = T('Finding your location…');
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        const best = d.facilities.map((f) => [f, E.distanceKm(coords.latitude, coords.longitude, f[3], f[4])]).sort((a, b) => a[1] - b[1]).slice(0, 10);
        status.textContent = T('Nearest first. Your location was used on this phone only.');
        list.replaceChildren(...best.map(([f, km]) => row(f, km)));
      }, () => { status.textContent = T('Location is off or not allowed. Choose your area instead.'); }, { timeout: 15000, maximumAge: 300000 });
    };
    box.replaceChildren(btn('Show the nearest to me', near), field(place().region, region), field('Search', search), status, list,
      h('p', { class: 'soft' }, 'This list is incomplete, and some places may have moved or closed. Call or ask locally when you can. Map data © ', h('a', { href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener noreferrer' }, 'OpenStreetMap contributors'), ', December 2026.'));
    draw();
  }).catch(() => box.replaceChildren(h('p', {}, 'The facility list could not load. Connect to the internet once to save it on this phone.')));
  return box;
}

// ---------- 4. Mother and child ----------
function mother() {
  const pregnant = state.members.filter((m) => m.kind === 'pregnant');
  const kids = state.members.filter((m) => m.kind === 'child' && (E.ageMonths(m.birth, today()) ?? 99) < 60);
  show(pageHead('elephant', 'Mother and child'),
    !pregnant.length && !kids.length && h('p', {}, 'Add a pregnant woman or a young child to see their plan. ', h('a', { href: '#/family' }, 'Add family')),
    pregnant.map((m) => {
      const p = E.pregnancy(m.due, today());
      if (!p) return h('p', {}, T('{name}: check the due date on the Family page.', { name: m.name }));
      return [h('h2', {}, T('{name}: week {week}', { name: m.name, week: p.week })),
        h('p', {}, T('Due about {date}. WHO recommends eight pregnancy contacts. Your clinic may set different dates.', { date: nice(m.due) })),
        h('ul', { class: 'list' }, p.visits.map((v) => h('li', { class: 'split' }, h('span', {}, T('By week {week}', { week: v.week })), v === p.next ? h('b', {}, T('{date}, next', { date: nice(v.date) })) : h('span', { class: 'soft' }, nice(v.date))))),
        h('p', {}, 'At each visit, ask about iron and folic acid, blood pressure, tetanus vaccination, HIV and syphilis tests, and malaria prevention where malaria is common.')];
    }),
    kids.map((m) => {
      const a = E.ageMonths(m.birth, today());
      return [h('h2', {}, T('{name}: {n} months', { name: m.name, n: a })), h('p', {},
        a < 6 ? 'Give only breast milk, day and night, with no water or other food. Medicines and ORS are fine when a health worker advises them.'
          : a < 24 ? 'Keep breastfeeding and give soft, varied foods: beans, egg or fish, vegetables and fruit alongside the staple. Measure the upper arm every month.'
            : 'Give varied family meals and snacks. Measure the upper arm every month.')];
    }),
    h('h2', {}, 'Measure the upper arm'),
    h('p', {}, 'From 6 months to 5 years, a health worker can show you how to use a MUAC tape. Measure halfway between the left shoulder and elbow, with the arm relaxed.'),
    h('ul', {}, h('li', {}, 'Below 115 mm: go to a health facility now.'), h('li', {}, '115 to 124 mm: see a health worker today.'), h('li', {}, '125 to 135 mm: at risk. Ask your clinic for feeding advice and measure again in 2 weeks.'), h('li', {}, 'Above 135 mm: keep measuring every month.'), h('li', {}, 'Swelling of both feet: go now, whatever the tape says.')),
    h('a', { class: 'btn urgent wide', href: '#/check' }, 'Check danger signs'),
    sourceLine(SOURCES.anc), sourceLine(SOURCES.imnci));
}

// ---------- 5. Food ----------
const NUT = { kcal: 'Energy', protein: 'Protein', rich: 'Beans, nuts, eggs, milk or fish', iron: 'Iron', vitA: 'Vitamin A', veg: 'Vegetables and fruit' };
function food() {
  show(h('p', {}, t('loading')));
  const want = state.country;
  const draw = (d) => { if (location.hash === '#/food' && want === state.country) foodPage(d); };
  loadData().then(draw, () => draw(null));
}
function foodPage(data) {
  const own = (state.ownPrices[state.country] ??= {});
  const regions = Object.keys(data?.regions || {});
  const region = regions.includes(state.region) ? state.region : '';
  const price = (f) => E.pickPrice(f.id, own, data, region);
  const out = h('div', { role: 'status', class: 'card result' });
  const money = (v) => `${data?.currency || ''} ${v.toLocaleString('en', { maximumFractionDigits: v < 10 ? 2 : 0 })}`;
  const run = () => {
    const prices = Object.fromEntries(FOODS.map((f) => [f.id, price(f)?.p]));
    const p = E.planFood({ members: state.members, foods: FOODS, prices, budget: Number(state.budget), today: today() });
    if (!p) {
      out.replaceChildren(h('p', { class: 'error' }, !E.householdNeeds(state.members, today()).counted ? 'Add at least one person aged 1 year or older on the Family page.' : 'Enter a daily budget above 0 and at least one food price.'));
      return;
    }
    const noVeg = !FOODS.some((f) => f.veg && Number(prices[f.id]) > 0);
    const low = E.NUTRIENTS.filter((n) => p.coverage[n] < 0.95);
    out.replaceChildren(...[
      h('h2', {}, T(p.counted === 1 ? 'One day for 1 person: {cost}' : 'One day for {n} people: {cost}', { n: p.counted, cost: money(p.cost) })),
      h('ul', { class: 'list' }, p.items.map((i) => h('li', { class: 'split' }, h('span', {}, FOODS.find((f) => f.id === i.id).name), h('b', {}, `${i.grams >= 1000 ? (i.grams / 1000).toFixed(1) + ' kg' : Math.round(i.grams / 5) * 5 + ' g'} · ${money(i.cost)}`)))),
      h('h2', {}, 'How much of the need this covers'),
      ...E.NUTRIENTS.map((n) => {
        const pct = Math.round(p.coverage[n] * 100);
        return h('div', { class: 'field' }, h('div', { class: 'split' }, h('span', {}, NUT[n]), h('b', {}, `${pct}%`)), h('progress', { max: 100, value: Math.min(100, pct), 'aria-label': NUT[n] }));
      }),
      noVeg && h('p', { class: 'panel yellow' }, 'We have no vegetable or fruit prices for this place, so the plan leaves them out. Add your market\'s prices above and run it again.'),
      h('p', {}, low.length ? T('This plan falls short on: {list}. Ask your clinic or community health worker about food support, and try prices from another market.', { list: low.map((n) => T(NUT[n])).join('; ') }) : 'This plan meets the targets we track.'),
      h('p', {}, 'Cook the beans or fish together with the vegetables and serve with the staple. Give young children and pregnant women their share of beans, eggs, milk or fish first.'),
      p.skipped > 0 && h('p', { class: 'soft' }, 'Babies under 1 year are not counted. They need breast milk and, from 6 months, soft foods chosen for their age.'),
      state.members.some((m) => m.kind === 'pregnant') && h('p', { class: 'soft' }, 'Food alone rarely gives enough iron in pregnancy. Keep taking the iron and folic acid from your clinic.')].filter(Boolean));
  };
  const moved = Object.entries(data?.national || {}).filter(([id, x]) => Math.abs(x.c) >= 10 && FOODS.some((f) => f.id === id)).sort((a, b) => Math.abs(b[1].c) - Math.abs(a[1].c)).slice(0, 4);
  const change = (c) => T(c > 0 ? 'up {c}%' : 'down {c}%', { c: Math.abs(c) });
  show(pageHead('food', 'Eat well on your budget', 'sitawiAfya finds the mix of foods that best meets your family\'s needs for the money you have.'),
    h('section', { class: 'card' }, countryPicker(food),
    regions.length > 0 && field('Use market prices from', h('select', { id: 'priceregion', onchange: (e) => { state.region = e.target.value; save(); food(); } }, h('option', { value: '' }, T('Average for {place}', { place: place().name })), regions.map((r) => h('option', { value: r, selected: r === region }, raw(r))))),
    !data && h('p', { class: 'error' }, 'Market prices could not load. Connect once to save them, or type your own prices below.'),
    field(data ? T('Food budget for one day ({cur})', { cur: data.currency }) : 'Food budget for one day', h('input', { id: 'budget', type: 'number', min: 1, inputmode: 'decimal', value: state.budget, oninput: (e) => { state.budget = e.target.value; save(); } })),
    h('details', {}, h('summary', {}, 'See or change food prices per kg'),
      h('p', {}, 'Type the price at your market to replace ours. Clear any food you cannot get.'),
      FOODS.map((f) => {
        const x = price(f);
        const about = !x ? 'No price yet' : x.from === 'own' ? 'Your price' : T(x.w ? '{place}, {month}, wholesale: shops charge more' : '{place}, {month}', { place: x.from === 'region' ? region : place().name, month: monthName(x.m) }) + (x.n ? ', ' + T(x.n === 1 ? '1 market' : '{n} markets', { n: x.n }) : '');
        const note = h('span', { class: 'soft' }, about);
        return h('label', { class: 'price' }, h('span', {}, f.name, h('br'), note), h('input', { id: 'p-' + f.id, type: 'number', min: 0, inputmode: 'decimal', value: x?.p ?? '', oninput: (e) => { own[f.id] = e.target.value; note.textContent = T('Your price'); save(); } }));
      }),
      h('div', { class: 'row' }, btn('Go back to market prices', () => { state.ownPrices[state.country] = {}; save(); food(); }))),
    data && h('p', { class: 'soft' }, T('Prices: World Food Programme, newest month {month}. They are typical market prices and yours may differ.', { month: monthName(data.newest) }),
      state.country === 'ke' && ' In Kenya most of these markets are in northern and coastal counties.',
      Object.values(data.national).every((x) => x.w) && ' These are wholesale prices, so shops will charge more.'),
    h('div', { class: 'row' }, btn('Make a food plan', run, 'primary wide'))), out,
    moved.length > 0 && h('section', { class: 'card' }, h('h2', {}, 'Biggest price changes in a year'),
      h('ul', { class: 'list' }, moved.map(([id, x]) => h('li', { class: 'split' }, h('span', {}, FOODS.find((f) => f.id === id).name), h('b', { class: x.c > 0 ? 'up' : 'down' }, change(x.c))))),
      h('p', { class: 'soft' }, 'Each market is compared with itself a year earlier.')),
    h('p', { class: 'soft' }, 'A planning guide, not a medical diet. Weights are for raw, edible food, so buy extra for peel and bones. People with diabetes, kidney disease or allergies need individual advice. Nutrition values: USDA FoodData Central.'));
}

// ---------- 6. Home environment ----------
function house() {
  const out = h('div', { role: 'status', class: 'card result' });
  const draw = () => {
    const acts = E.homeActions(state.house, HOME, state.members, today());
    const done = HOME.every((q) => state.house[q.id]);
    out.replaceChildren(...(acts.length ? [h('h2', {}, 'Fix these first'), h('ol', {}, acts.map((a) => h('li', {}, h('b', {}, a.fix), h('p', {}, a.how))))]
      : done ? [h('p', { class: 'panel green' }, 'Your home has the main protections in place. Check again when the season changes.')] : []));
  };
  const option = (q, v, label) => h('label', { class: 'pick' }, h('input', { type: 'radio', name: q.id, value: v, checked: state.house[q.id] === v, onchange: () => { state.house[q.id] = v; save(); draw(); } }), label);
  draw();
  show(pageHead('water', 'Make your home healthier'),
    h('section', { class: 'card' }, HOME.map((q) => h('fieldset', {}, h('legend', {}, q.q), h('div', { class: 'row' }, option(q, 'yes', 'Yes'), option(q, 'no', 'No'))))), out);
}

// ---------- Health picture: official figures next to this family's answers ----------
function risks() {
  show(h('p', {}, t('loading')));
  const want = state.country;
  const draw = (d) => { if (location.hash === '#/risks' && want === state.country) riskPage(d?.health); };
  loadData().then(draw, () => draw(null));
}
function riskPage(health) {
  const list = E.familyRisks({ members: state.members, house: state.house, health, catalogue: RISKS, today: today() });
  const n = (v) => (v < 10 ? v : Math.round(v)).toLocaleString('en');
  const vars = (r) => ({ v: n(r.stat.v), y: r.stat.y, place: place().name });
  const PEOPLE = { pregnant: 'You have a pregnant woman in the family.', under5: 'You have a child under 5 in the family.' };
  const card = (r) => h('li', {},
    h('span', { class: 'tag ' + (r.gaps.length ? 'red' : r.people.length ? 'yellow' : 'green') }, r.gaps.length ? 'Start here' : r.people.length ? 'Extra care' : 'Good to know'),
    h('h2', {}, r.title),
    h('p', {}, h('b', {}, r.act)),
    r.gaps.length > 0 && h('p', {}, T('To fix at home: {fix}.', { fix: r.gaps.map((id) => T(HOME.find((q) => q.id === id).fix).toLowerCase()).join(', ') })),
    r.people.map((p) => h('p', {}, PEOPLE[p])),
    h('p', { class: 'soft' }, T(r.fact, vars(r)), r.stat.lo !== undefined && ' ' + T('Likely range: {lo} to {hi}.', { lo: n(r.stat.lo), hi: n(r.stat.hi) })));
  const unanswered = HOME.some((q) => !state.house[q.id]);
  show(pageHead('land', T('What matters most for your family in {place}', { place: place().name })),
    h('p', {}, 'This puts official national figures next to your own answers. It is a guide to what to work on first, not a prediction or a diagnosis.'),
    countryPicker(risks),
    (!state.members.length || unanswered) && h('section', { class: 'card' }, h('h2', {}, 'Make this fit your family'), h('div', { class: 'row' },
      !state.members.length && h('a', { class: 'btn', href: '#/family' }, 'Add your family'), unanswered && h('a', { class: 'btn', href: '#/house' }, 'Answer the home questions'))),
    list.length ? h('ul', { class: 'list claims' }, list.map(card)) : h('p', { class: 'error' }, 'The figures could not load. Connect to the internet once to save them on this phone.'),
    h('h2', {}, 'How sure is this?'),
    h('p', {}, 'These are national estimates, and your area can be very different. Malaria, for example, varies a lot between places.'),
    h('p', {}, 'Your answers and family decide the order. They never leave this phone.'),
    h('p', { class: 'soft' }, h('a', { href: 'https://www.who.int/data/gho', target: '_blank', rel: 'noopener noreferrer' }, 'Figures: World Health Organization, Global Health Observatory.')));
}

// ---------- Hospitals, SHA rates and registration (Kenya) ----------
let shaList = null;
const kes = (n) => raw('KES ' + n.toLocaleString('en'));
const ext = (href, label, cls) => h('a', { href, class: cls, target: '_blank', rel: 'noopener noreferrer' }, label);
function cover() {
  show(h('p', {}, t('loading')));
  const get = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  shaList ??= Promise.all([get('data/ke-sha.json'), get('data/ke-insurers.json').catch(() => ({ CIC: {} }))]).then(([d, ins]) => ({ ...d, cic: ins.CIC })).catch(() => { shaList = null; return null; });
  shaList.then((d) => { if (location.hash === '#/cover') coverPage(d); });
}
const chips = (keys) => h('ul', { class: 'chips' }, keys.map((k) => h('li', {}, C.SERVICES[k])));
const priceText = ([, lo, hi]) => (lo === 0 ? T('Free') : raw(`KES ${lo.toLocaleString('en')}${hi ? '–' + hi.toLocaleString('en') : ''}`));
function hospitalCard(x, cic) {
  const [id, listed, level, county, sub, owner, beds] = x, d = C.DETAILS[id], name = d?.name || listed, prices = pricesFor(x);
  const phone = d?.phone || cic[id], ins = [...new Set([...(id in cic ? ['CIC'] : []), ...(d?.ins || [])])], own = d?.s.length > 0;
  const OWNER = { g: 'Public', p: 'Private', f: 'Faith-based', n: 'Charity' };
  return h('li', {}, h('details', {}, h('summary', {}, h('span', {}, h('b', { translate: 'no' }, raw(name)),
    h('span', { class: 'soft' }, [T('Level {n}', { n: level }), OWNER[owner] && T(OWNER[owner]), sub].filter(Boolean).join(' · ')))),
  h('p', {}, T('SHA pays this hospital up to {x} a day for a general ward bed.', { x: 'KES ' + C.WARD[level[0]].toLocaleString('en') })),
  own ? [h('b', {}, 'Services'), chips(d.s)]
    : C.SPECIALIST(name, level) ? h('p', {}, 'This may be a specialist hospital that does not treat every illness. Call or ask before you travel.')
      : [h('b', {}, 'Services to expect at this level'), chips(C.EXPECTED), h('p', { class: 'soft' }, 'This is what the Health Act says a hospital of this level provides. We have not confirmed it for this hospital. Call or ask before you travel. ', ext(C.HEALTH_ACT, 'Health Act'))],
  prices ? [h('b', {}, 'Prices without SHA'), h('ul', { class: 'list prices' }, prices.rows.map((r) => h('li', { class: 'split' }, h('span', {}, r[0]), h('b', {}, priceText(r))))),
    prices.note && h('p', {}, prices.note),
    h('p', { class: 'soft' }, 'Medicines, tests and supplies usually cost extra. Ask for the full price first. ', t('source'), ': ', ext(prices.src[1], prices.src[0]))]
    : h('p', {}, 'We have not found published prices for this hospital. Ask for the full price first.'),
  ins.length > 0 && h('p', {}, T('Also on the 2026 hospital list of: {x}. Ask if your own plan is accepted.', { x: ins.join(', ') })),
  d?.note && h('p', {}, d.note),
  beds > 0 && h('p', { class: 'soft' }, T('{n} beds, by SHA\'s list', { n: beds })),
  h('div', { class: 'row' }, phone && h('a', { class: 'btn', href: tel(phone) }, `${T('Call')} ${phone}`),
    ext('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${name}, ${county}, Kenya`), 'Map', 'btn'), d?.site && ext(d.site, 'Website', 'btn'))));
}
function coverPage(d) {
  const list = h('ul', { class: 'list hospitals' }), status = h('p', { class: 'soft', role: 'status' }), more = h('p', { class: 'soft' });
  const search = h('input', { type: 'search', id: 'sha-search', placeholder: 'For example: Tumutumu, Outspan, Karatina', oninput: () => draw() });
  const county = h('select', { id: 'sha-county', onchange: (e) => { state.shaCounty = e.target.value; save(); draw(); } }, h('option', { value: '' }, 'Choose'),
    Object.keys(d?.pages || {}).map((c) => h('option', { value: c, selected: c === state.shaCounty }, raw(c))));
  const draw = () => {
    const w = search.value.trim().toLowerCase(), c = county.value;
    more.replaceChildren(...(c ? [ext(`https://www.sha.go.ke/${d.pages[c]}/`, 'See clinics and dispensaries on SHA\'s own list')] : []));
    if (!w && !c) { list.replaceChildren(); status.textContent = ''; return; }
    const words = w.split(/\s+/).filter(Boolean);
    const hits = d.hospitals.filter((x) => { const k = C.DETAILS[x[0]], hay = `${x[1]} ${x[4]} ${k?.name || ''} ${k?.find || ''}`.toLowerCase(); return (!c || x[3] === c) && words.every((y) => hay.includes(y)); })
      .sort((a, b) => !!C.DETAILS[b[0]] - !!C.DETAILS[a[0]]);
    status.textContent = hits.length > 40 ? T('Showing 40 of {n}. Type a name to narrow the list.', { n: hits.length }) : T('{n} found', { n: hits.length });
    list.replaceChildren(...hits.slice(0, 40).map((x) => hospitalCard(x, d.cic)));
  };
  const income = h('input', { id: 'income', type: 'number', min: 0, inputmode: 'numeric', oninput: () => {
    const m = income.value === '' ? null : E.shaMonthly(Number(income.value));
    fee.textContent = m === null ? '' : T('About KES {m} a month, or KES {y} a year.', { m: m.toLocaleString('en'), y: (m * 12).toLocaleString('en') });
  } });
  const fee = h('p', { role: 'status', id: 'fee' });
  show(pageHead('nurse', 'Hospitals and SHA in Kenya', 'Find a hospital, see what SHA pays, and register'),
    h('h2', {}, 'Find a hospital on SHA\'s list'),
    d ? [field('County', county), field('Search', search), status, list, more,
      h('p', { class: 'soft' }, T('Level 4 to 6 hospitals from SHA\'s website, read on {date}. Being listed does not mean every service is covered. Ask the SHA desk before treatment.', { date: nice(d.checked) }))]
      : h('p', { class: 'error' }, 'The hospital list could not load. Connect to the internet once to save it on this phone.'),
    h('h2', {}, 'What SHA pays the hospital'),
    h('p', {}, 'SHA pays a fixed amount, the same for public, mission and private hospitals of the same level. If the hospital charges more, you may have to pay the difference. Ask for the full price in writing first.'),
    h('ul', { class: 'list' }, Object.entries(C.WARD).map(([l, n]) => h('li', { class: 'split' }, h('span', {}, T('Ward bed for one day, Level {n}', { n: l })), h('b', {}, kes(n)))),
      C.RATES.map(([what, n, note]) => h('li', { class: 'split' }, h('span', {}, what, note && [h('br'), h('span', { class: 'soft' }, note)]), h('b', {}, kes(n))))),
    h('ul', {}, ['Emergencies: the first 24 hours of listed emergency care are covered for all residents, registered or not.', 'Birth at a Level 2 or 3 facility is free if you are registered.', 'Hospital care at Level 4 to 6 needs your SHA contributions to be paid up.', 'Private rooms are not covered. Ward days are limited to 180 a year for each household.'].map((x) => h('li', {}, x))),
    h('p', { class: 'soft' }, t('source') + ': ', ext(C.LAW.url, C.LAW.name), '. ', ext(C.SHA_RATES, 'All rates on SHA\'s website')),
    h('h2', {}, 'Without paid-up SHA'),
    h('p', {}, T('Public hospitals in these counties have prices set by county law. Open a hospital above to see them: {x}.', { x: PRICE_COUNTIES.join(', ') })),
    h('p', {}, 'Most other hospitals do not publish their prices, so ask first. As an example, Kenyatta National Hospital in Nairobi asks for these deposits before a final bill:'),
    h('ul', { class: 'list' }, [['Admission, medical', 12000], ['Admission, surgery', 30000], ['Normal birth', 12000], ['Caesarean birth', 30000]].map(([x, n]) => h('li', { class: 'split' }, h('span', {}, x), h('b', {}, kes(n))))),
    h('p', { class: 'soft' }, t('source') + ': ', ext('https://knh.or.ke/wp-content/uploads/2026/11/Service-Delivery-Charter-2026-English.pdf', 'Kenyatta National Hospital service charter, May 2026')),
    h('h2', {}, 'Register for SHA'),
    h('p', {}, 'You register with SHA itself, not in this app. sitawiAfya never asks for your ID number, PIN or money.'),
    h('ol', {}, ['Have ready: your national ID, and a birth certificate for each child. Refugees and foreign residents use their refugee or alien ID.', 'Dial *147# on your phone, or open Afya Yangu, and follow the steps.', 'If you have no salary, answer the household questions on Afya Yangu. They set what you pay.', 'Add your husband, wife and children, then check that each name appears.', 'Pay through SHA, then check your status before you need care.'].map((x) => h('li', {}, x))),
    h('div', { class: 'row' }, h('a', { class: 'btn primary', href: 'tel:*147%23' }, 'Dial *147#'), ext('https://afyayangu.go.ke/', 'Open Afya Yangu', 'btn'), h('a', { class: 'btn', href: tel('0800720601') }, 'Call SHA free: 0800 720 601')),
    h('p', {}, 'Need help? Go to a Huduma Centre or SHA office with your ID, or ask a community health promoter. If you cannot pay for the year at once, ask about Lipa SHA Pole Pole.'),
    field('Your household\'s income in a month (KES)', income), fee,
    h('p', { class: 'soft' }, 'An estimate: 2.75% of income, at least KES 300 a month. SHA sets the real amount. What you type here is not saved or sent. ', ext('https://www.sha.go.ke/premium-rates/', 'SHA contribution rules')),
    h('h2', {}, 'Private insurance'),
    h('p', {}, 'Private cover is extra: SHA is still required. Buy only from a licensed company or agent. These companies are licensed for medical insurance in 2026, in alphabetical order. We are not paid by any of them.'),
    h('ul', { class: 'chips', translate: 'no' }, C.INSURERS.map(([n, url]) => h('li', {}, ext(url, raw(n))))),
    h('p', { class: 'soft' }, 'Also licensed: ', h('span', { translate: 'no' }, raw(C.OTHER_INSURERS)), '. ', ext(C.IRA, 'Check the regulator\'s list')),
    h('b', {}, 'Ask before you pay'),
    h('ul', {}, ['Which hospitals near me accept this exact plan?', 'How long must I wait before birth, surgery or an existing illness is covered?', 'What is the yearly limit, and what do I pay each visit?'].map((x) => h('li', {}, x))));
  if (d) draw();
}

// ---------- Family ----------
function family() {
  const KINDS = { woman: 'Woman', man: 'Man', pregnant: 'Pregnant woman', child: 'Child or teenager (under 18)' };
  const name = h('input', { id: 'name', maxlength: 40, autocomplete: 'off' });
  const kind = h('select', { id: 'kind', onchange: () => draw() }, Object.entries(KINDS).map(([v, x]) => h('option', { value: v }, x)));
  const birth = h('input', { id: 'birth', type: 'date', max: today() });
  const due = h('input', { id: 'due', type: 'date' }), lmp = h('input', { id: 'lmp', type: 'date', max: today() });
  const extra = h('div'), error = h('p', { class: 'error', role: 'alert' });
  const draw = () => extra.replaceChildren(...(kind.value === 'child' ? [field('Date of birth', birth)] : kind.value === 'pregnant' ? [field('Due date from the clinic', due), field('Or first day of the last period', lmp)] : []));
  const add = () => {
    const m = { id: Date.now().toString(36), name: name.value.trim(), kind: kind.value };
    if (!m.name) { error.textContent = T('Enter a name or nickname.'); return; }
    if (m.kind === 'child') {
      m.birth = birth.value;
      const a = E.ageMonths(m.birth, today());
      if (a === null || a >= 216) { error.textContent = T('Enter a date of birth for someone under 18.'); return; }
    }
    if (m.kind === 'pregnant') {
      m.due = due.value || E.dueFromLastPeriod(lmp.value);
      if (!m.due || !E.pregnancy(m.due, today())) { error.textContent = T('Enter a due date, or the first day of the last period, for a current pregnancy.'); return; }
    }
    state.members.push(m); save(); family(); refocus();
  };
  show(pageHead('plate', 'Your family'),
    state.members.length ? h('ul', { class: 'list card' }, state.members.map((m) => h('li', { class: 'split' }, h('span', {}, h('b', {}, raw(m.name)), ` ${T(KINDS[m.kind])}${m.birth ? T(', born {date}', { date: nice(m.birth) }) : ''}${m.due ? T(', due {date}', { date: nice(m.due) }) : ''}`),
      btn('Remove', () => { if (confirm(T('Remove {name}?', { name: m.name }))) { state.members = state.members.filter((x) => x !== m); save(); family(); } })))) : null,
    h('h2', {}, 'Add a person'), field('Name or nickname', name), field('This person is a', kind), extra, error, btn('Add to family', add, 'primary wide'),
    h('h2', {}, 'Your privacy'),
    h('p', {}, 'Everything you enter stays in this browser. sitawiAfya has no account and sends nothing to a server. Anyone who can open this phone can see it.'),
    btn('Delete all my data', () => { if (confirm(T('Delete everything saved in sitawiAfya on this device?'))) { const lang = state.lang; state = { ...blank(), lang }; localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY); family(); } }, 'danger'));
}

// ---------- Privacy, terms, contact, partners ----------
const points = (list) => h('ul', {}, list.map((x) => h('li', {}, x)));
const dated = () => h('p', { class: 'soft' }, T('Last changed: {date}', { date: nice(POLICY_DATE) }));
function privacy() {
  show(pageHead('land', 'Privacy and cookies', 'Your health information belongs to you.'),
    h('h2', {}, 'In short'),
    points(['No account, no adverts and no tracking.', 'sitawiAfya sets no cookies.', 'What you type stays on this phone. We cannot see it.', 'You can delete everything at any time.']),
    h('h2', {}, 'What is saved on this phone'),
    h('p', {}, 'Your language and area, the people you add, your answers and the numbers you save. Your browser keeps them in its own storage, which works like a private notebook. The app also saves its pages, so it opens without internet.'),
    h('p', {}, 'Anyone who can open this phone can see what you saved. Use a phone lock, and a nickname if you prefer.'),
    h('h2', {}, 'Your location'),
    h('p', {}, 'The app asks for your location only when you tap the button to find the nearest places. It is used on this phone, then forgotten.'),
    h('h2', {}, 'Who else may receive something'),
    points(['GitHub hosts this site. Like any web host, it receives your internet address when you load a page and may log it for security.', 'If you tap a link, such as a map or a hospital website, that site has its own privacy rules.', 'If you share a clinic note, it goes to the person and app you choose.', 'If you contact us, we receive what you send. We use it only to reply and to improve the app.']),
    h('p', {}, ext('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'GitHub privacy statement')),
    h('h2', {}, 'Children'),
    h('p', {}, 'The app is for parents and other adults who care for a family. Details you add about a child stay on this phone too.'),
    h('h2', {}, 'Your rights'),
    h('p', {}, 'Kenya\'s Data Protection Act, 2019 lets you ask what is held about you, correct it, have it deleted, and complain. For messages you sent us, use the Contact page. You can also complain to the Office of the Data Protection Commissioner.'),
    h('p', {}, ext('https://www.odpc.go.ke/', 'Office of the Data Protection Commissioner')),
    h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/family' }, 'See or delete my data'), h('a', { class: 'btn', href: '#/contact' }, 'Contact us')), dated());
}
function terms() {
  show(pageHead('nurse', 'Terms of use', 'By using sitawiAfya, you agree to these terms.'),
    h('h2', {}, 'Not a doctor'),
    h('p', {}, 'sitawiAfya gives general health information. It does not diagnose or treat, and it does not replace a health worker. If you are worried, go to a health facility, even if the app says something different.'),
    h('h2', {}, 'In an emergency'),
    h('p', {}, 'Go to the nearest facility or call an emergency number at once. The app cannot call for help by itself, and we do not watch messages for emergencies.'),
    h('h2', {}, 'A test version'),
    h('p', {}, 'A doctor or nurse has not reviewed this version yet. We name our sources and correct mistakes, but details can be wrong or out of date. Check prices, services, phone numbers and insurance cover with the hospital, SHA or the insurer before you rely on them.'),
    h('h2', {}, 'Independent'),
    h('p', {}, 'sitawiAfya is an independent project. It is not a government service. No ministry, county, hospital, insurer or SHA has approved it or paid for a place in it.'),
    h('h2', {}, 'Fair use'),
    points(['The app is free for you, your family and your community.', 'Do not change its health advice and pass it on as ours.', 'Do not use its name to ask people for money, ID numbers or PINs. We never ask for them.', 'Photos, fonts and data from others keep their own licences.']),
    h('h2', {}, 'Responsibility and law'),
    h('p', {}, 'As far as the law allows, we are not responsible for loss caused by relying on the app alone. Nothing here removes rights that the law gives you. The laws of Kenya apply.'),
    h('p', {}, 'We may update these terms. The date below shows the latest change.'), dated());
}
function contact() {
  const c = CONTACT, intl = (n) => n.replace(/\D/g, '').replace(/^0/, '254');
  const item = (ic, href, label, value, out) => h('a', { class: 'reach', href, target: out ? '_blank' : null, rel: out ? 'noopener noreferrer' : null }, icon(ic), h('span', {}, h('b', {}, label), h('span', { translate: 'no' }, raw(value))), icon('go'));
  const social = [['Facebook', c.facebook], ['Instagram', c.instagram], ['X', c.x], ['TikTok', c.tiktok]].filter(([, url]) => url);
  show(pageHead('elephant', 'Contact us', 'Tell us what helped, what was wrong and where you got stuck.'),
    h('div', { class: 'warn' }, icon('alert'), h('p', {}, 'Is someone ill now? Do not wait for a reply. ', h('a', { href: '#/check' }, 'Check danger signs'), ' ', h('a', { href: '#/care' }, 'Emergency numbers'))),
    h('div', { class: 'reaches' },
      c.email && item('mail', 'mailto:' + c.email + '?subject=sitawiAfya', 'Email', c.email),
      c.phone && item('phone', 'tel:+' + intl(c.phone), 'Phone', c.phone),
      c.whatsapp && item('chat', 'https://wa.me/' + intl(c.whatsapp), h('span', { translate: 'no' }, raw('WhatsApp')), c.whatsapp, true),
      social.map(([n, url]) => item('family', url, h('span', { translate: 'no' }, raw(n)), '@' + url.replace(/\/+$/, '').split('/').pop().replace(/^@/, ''), true)),
      c.facebookName && !c.facebook && h('div', { class: 'reach' }, icon('family'), h('span', {}, h('b', { translate: 'no' }, raw('Facebook')), h('span', { translate: 'no' }, raw(c.facebookName)))),
      item('chat', ISSUES, 'Report a mistake in public', 'GitHub', true)),
    h('h2', {}, 'Before you write'),
    points(['Do not send names, ID numbers, medical records or photos of patients.', 'For a mistake, tell us the page, what it says and what it should say.', 'We cannot give medical advice by message.']),
    h('h2', {}, 'Work with us'),
    h('p', {}, 'Ministries, counties, hospitals, schools and community groups are welcome.'), h('a', { class: 'btn primary', href: '#/partners' }, 'For government and partners'));
}
function partners() {
  const stat = (n, text) => h('div', {}, h('b', { translate: 'no' }, raw(n)), h('span', {}, text));
  show(pageHead('land', 'For government and partners', 'A ready health companion for families, built around public information.'),
    h('div', { class: 'stats' }, stat('4', 'countries'), stat('2', 'languages'), stat('47', 'Kenyan counties'), stat('1,127', 'hospitals on SHA\'s list')),
    h('h2', {}, 'Why it fits public health'),
    points(['It works without internet after the first visit, on ordinary phones.', 'It needs no account and collects no health records.', 'It uses plain English and Swahili.', 'It sends people to official channels for SHA, emergencies and care.', 'It names its sources for figures and prices, so staff can check them.', 'It shows no adverts and is free for families.']),
    h('h2', {}, 'What it covers'),
    points(['Danger signs and when to go for care', 'Pregnancy, newborns and child growth', 'Good food at local market prices', 'Water, smoke, malaria and hygiene at home', 'Hospitals, SHA rates and how to register']),
    h('h2', {}, 'Where partners can help'),
    points(['Review the health advice, so that the test notice can come off.', 'Check the Swahili, and add more local languages.', 'Share official hospital services and price lists.', 'Try it with community health promoters in one county, and measure what works.']),
    h('h2', {}, 'Where it stands today'),
    h('p', {}, 'This is a test version by an independent team. It has no government approval yet, and we do not claim any results before they are measured.'),
    h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/contact' }, 'Contact us'), h('a', { class: 'btn', href: '#/privacy' }, 'Privacy and cookies'), ext('https://github.com/Freddy28TM/sitawiafya', 'See the code and data', 'btn')));
}

// ---------- Routing ----------
const ROUTES = { '': home, home, welcome, check, learn, care, mother, food, house, family, risks, cover, privacy, terms, contact, partners };
const chrome = (route) => {
  document.documentElement.lang = state.lang;
  document.getElementById('lang').textContent = t('other');
  const banner = document.getElementById('banner');
  banner.hidden = !TEST_VERSION;
  banner.textContent = t('banner');
  document.getElementById('footer').replaceChildren(
    h('img', { src: 'brand/sitawiafya-logo-dark.svg', alt: 'sitawiAfya', width: 180, height: 36 }),
    h('p', {}, 'Family health, anywhere.'),
    h('div', {}, [['welcome', 'About'], ['partners', 'For government and partners'], ['contact', 'Contact us'], ['privacy', 'Privacy and cookies'], ['terms', 'Terms of use']].map(([to, text]) => h('a', { href: '#/' + to }, text))),
    h('p', { class: 'small' }, 'An independent project. Not a government service.'));
  const notice = document.getElementById('notice'), ask = !state.noticed && ['', 'welcome'].includes(route);
  notice.hidden = !ask; document.body.classList.toggle('noticed', ask);
  notice.replaceChildren(...(ask ? [icon('lock'), h('p', {}, 'No cookies, no tracking. What you type stays on this phone. ', h('a', { href: '#/privacy' }, 'Privacy and cookies')),
    btn('OK', () => { state.noticed = true; save(); notice.hidden = true; document.body.classList.remove('noticed'); })] : []));
  document.getElementById('nav').replaceChildren(...['', 'check', 'learn', 'care', 'family'].map((x) => h('a', { href: '#/' + x, 'aria-current': x === route ? 'page' : null }, icon(x || 'home'), t(x || 'home'))));
};
const go = () => {
  const route = location.hash.replace(/^#\/?/, '');
  let view = Object.hasOwn(ROUTES, route) && route !== 'home' ? route : '';
  if (!route && !state.welcomed && !state.members.length && !state.last) view = 'welcome';
  document.body.classList.toggle('landing', view === 'welcome');
  chrome(view); ROUTES[view](); refocus();
};
document.getElementById('lang').addEventListener('click', () => { state.lang = state.lang === 'en' ? 'sw' : 'en'; save(); go(); });
addEventListener('hashchange', go);
go();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
