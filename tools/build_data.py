#!/usr/bin/env python3
"""Turns open data into small per-country files in ../data/ for the app.

  python3 tools/build_data.py SOURCE_DIR [ke ug tz rw]     build from files in SOURCE_DIR
  python3 tools/build_data.py --download SOURCE_DIR [...]  fetch the newest files first

Prices:     WFP food prices via HDX (CC BY-IGO)
Facilities: OpenStreetMap contributors via HOT/HDX (ODbL)
Health:     WHO Global Health Observatory national figures
"""
import csv, json, re, subprocess, sys, zipfile
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from statistics import median
from urllib.parse import urlencode
from urllib.request import Request, urlopen

OUT = Path(__file__).resolve().parent.parent / 'data'
COUNTRIES = {  # code: (iso3, HDX name, column that names the region)
    'ke': ('ken', 'kenya', 'admin2'),
    'ug': ('uga', 'uganda', 'admin1'),
    'tz': ('tza', 'united-republic-of-tanzania', 'admin1'),
    'rw': ('rwa', 'rwanda', 'admin1'),
}
MONTHS = 6  # prices older than this, counted from the newest month in the file, are ignored

# First match wins. Processed or odd forms are left out on purpose.
FOODS = [
    ('maizeflour', r'^maize (flour|meal)'), ('maize', r'^maize( \((white|white, dry|yellow)\))?$'),
    ('rice', r'^rice'), ('wheat', r'^wheat flour'), ('sorghum', r'^sorghum( \((red|white|brown)\))?$'), ('millet', r'^millet( \(finger\))?$'),
    ('cassava', r'^cassava( \(fresh\))?$'), ('sweetpotato', r'^sweet potatoes'), ('potato', r'^potatoes'),
    ('plantain', r'^(bananas \(matoke\)|plantains?|cooking bananas?|bananas \(cooking\))'),
    ('pigeonpeas', r'^pigeon peas'), ('cowpeas', r'^cowpeas( \(dry\))?$'), ('beans', r'^beans(?!.*(green|fresh|mung))'),
    ('greengrams', r'^(beans \(mung\)|green grams)'), ('groundnuts', r'^groundnuts( \((shelled|dry|small, shelled|large, shelled)\))?$'), ('soya', r'^soybeans'),
    ('kale', r'^kale'), ('spinach', r'^spinach'), ('amaranth', r'^(amaranth|leafy vegetables)'), ('cabbage', r'^cabbage'), ('tomato', r'^tomatoes'), ('onion', r'^onions'),
    ('mango', r'^mango'), ('avocado', r'^avocado'),
    ('eggs', r'^eggs'), ('milk', r'^milk(?!.*powder)'), ('fish', r'^fish \((dagaa|omena|sardine|small)'),
    ('oil', r'^oil \((vegetable|palm|sunflower|cooking)'),
]
# WHO Global Health Observatory indicators. Maternal deaths are left out on purpose: in December 2026
# WHO's database gave Kenya 379 per 100,000 births for 2023 and the World Bank 149.
HEALTH = {
    'malaria': 'MALARIA_EST_INCIDENCE',         # cases per 1,000 people at risk
    'stunting': 'NUTSTUNTINGPREV',              # % of children under 5
    'measles': 'WHS8_110',                      # % of 1-year-olds with a first measles vaccine
    'water': 'WSH_WATER_BASIC',                 # % of people with at least basic drinking water
    'toilet': 'WSH_SANITATION_BASIC',           # % of people with at least basic sanitation
    'fuel': 'PHE_HHAIR_PROP_POP_CLEAN_FUELS',   # % of people cooking mainly with clean fuels
    'newborn': 'WHOSIS_000003',                 # deaths in the first 28 days per 1,000 births
    'tb': 'MDG_0000000020',                     # new cases per 100,000 people a year
}
DENSITY = {'oil': 0.92, 'milk': 1.03}  # kg per litre


def kg_per_unit(unit, food):
    m = re.fullmatch(r'([\d.]+)?\s*(KG|G|L|ML)', unit.strip().upper())
    if not m:
        return None  # "Unit", "Bunch", "Head" have no fixed weight
    n = float(m[1] or 1)
    if m[2] == 'KG': return n
    if m[2] == 'G': return n / 1000
    return n * DENSITY.get(food, 1) / (1 if m[2] == 'L' else 1000)


def month_index(d):
    return int(d[:4]) * 12 + int(d[5:7])


def yearly_change(rows, newest):
    """Percent change in a year. Each market is compared only with itself in the same month a year earlier,
    so a change in which markets report cannot look like a price change. Each region counts once, and at least
    3 regions are needed: many Kenyan markets are in the Kakuma and Dadaab refugee camps and move together."""
    markets = defaultdict(lambda: defaultdict(list))
    for r in rows: markets[(r[2], r[6], r[4])][r[0]].append(r[5])
    ratios = defaultdict(list)
    for (region, _, _), months in markets.items():
        pairs = [median(months[m]) / median(months[m - 12]) for m in months if m > newest - MONTHS and m - 12 in months]
        if pairs: ratios[region].append(median(pairs))
    return round((median(median(v) for v in ratios.values()) - 1) * 100) if len(ratios) >= 3 else None


def build_health(src, iso):
    out = {}
    for key, code in HEALTH.items():
        path = src / f'who_{code}.json'
        if not path.exists(): continue
        rows = [r for r in json.loads(path.read_text())['value'] if r['SpatialDim'] == iso.upper() and r['NumericValue'] is not None
                and r['Dim1'] in (None, 'SEX_BTSX', 'RESIDENCEAREATYPE_TOTL') and r['Dim2'] in (None, 'AGEGROUP_DAYS0-27') and not r['Dim3']]
        if not rows: continue
        r = max(rows, key=lambda x: x['TimeDim'])
        if sum(x['TimeDim'] == r['TimeDim'] for x in rows) > 1: sys.exit(f'{iso} {code}: more than one national value for {r["TimeDim"]}')
        out[key] = {'v': round(r['NumericValue'], 1), 'y': r['TimeDim']}
        if r['Low'] is not None and r['High'] is not None: out[key].update(lo=round(r['Low'], 1), hi=round(r['High'], 1))
    return out


def build_prices(path, region_col):
    rows = []
    with open(path, newline='', encoding='utf-8') as fh:
        for r in csv.DictReader(fh):
            if not re.match(r'\d{4}-\d\d-\d\d$', r['date'] or ''):
                continue
            name = r['commodity'].strip().lower()
            food = next((f for f, p in FOODS if re.search(p, name)), None)
            kg = food and kg_per_unit(r['unit'], food)
            try: price = float(r['price'])
            except ValueError: continue
            if food and kg and price > 0 and r['priceflag'] != 'forecast':
                rows.append((month_index(r['date']), r['date'][:7], (r[region_col] or r['admin1']).strip(), food, r['pricetype'], price / kg, r['market'], r['currency']))
    newest = max(r[0] for r in rows)
    history = rows
    rows = [r for r in rows if r[0] > newest - MONTHS]

    def summarise(sel):
        """Median over markets, where each market counts once with the median of its latest 3 months.
        This smooths one-month noise and typing errors in the source. Then each region counts once, so that
        places with many markets (such as refugee camps) do not decide the national price."""
        markets = defaultdict(lambda: defaultdict(list))
        for r in sel: markets[(r[6], r[4], r[2])][r[0]].append(r)
        used = {}
        for key, months in markets.items():
            recent = sorted(months)[-3:]
            used[key] = (median(median(r[5] for r in months[m]) for m in recent), months[recent[-1]][0][1])
        retail = {k: v for k, v in used.items() if k[1] == 'Retail'}
        chosen, places = retail or used, defaultdict(list)
        for key, (p, _) in chosen.items(): places[key[2]].append(p)
        out = {'p': float(f'{median(median(v) for v in places.values()):.4g}'), 'm': max(m for _, m in chosen.values()), 'n': len(chosen), 'r': len(places)}
        if not retail: out['w'] = 1  # only wholesale prices exist: shops will charge more
        return out

    by_food, by_region = defaultdict(list), defaultdict(lambda: defaultdict(list))
    retail_exists = any(r[4] == 'Retail' for r in rows)  # Tanzania publishes wholesale only
    for r in rows:
        by_food[r[3]].append(r)
        if r[2] and (r[4] == 'Retail' or not retail_exists): by_region[r[2]][r[3]].append(r)
    currency = max(rows)[7]
    national = {f: summarise(v) for f, v in sorted(by_food.items())}
    for f, v in national.items():
        kind = 'Wholesale' if v.get('w') else 'Retail'
        change = yearly_change([r for r in history if r[3] == f and r[4] == kind], newest)
        if change is not None: v['c'] = change
    return currency, national, {
        reg: {f: summarise(v) for f, v in sorted(foods.items())} for reg, foods in sorted(by_region.items()) if len(foods) >= 3}


KINDS = {'hospital': 'h', 'clinic': 'c', 'doctors': 'c', 'centre': 'c', 'health_centre': 'c', 'dispensary': 'c', 'health_post': 'c'}


def centre(geom):
    pts = []
    def walk(c):
        if isinstance(c[0], (int, float)): pts.append(c)
        else:
            for x in c: walk(x)
    walk(geom['coordinates'])
    return sum(p[1] for p in pts) / len(pts), sum(p[0] for p in pts) / len(pts)


def build_facilities(path, level):
    with zipfile.ZipFile(path) as z:
        data = json.loads(z.read(next(n for n in z.namelist() if n.endswith('.geojson'))))
    seen, out = set(), []
    for f in data['features']:
        p = f['properties']
        kind = KINDS.get(p.get('amenity')) or KINDS.get(p.get('healthcare'))
        name = ' '.join((p.get('name') or '').split())
        region = p.get(level + '_name') or ''
        if not kind or not name or not region: continue
        if re.search(r'\b(vet|veterinary|animal|pharmacy|chemist|dental|optic\w*|herbal|mortuary|morgue|ward|laundry|parking)\b', name, re.I): continue
        lat, lon = centre(f['geometry'])
        key = (name.lower(), round(lat, 2), round(lon, 2))
        if key in seen: continue
        seen.add(key); out.append([name[:80], kind, region, round(lat, 4), round(lon, 4)])
    return sorted(out, key=lambda x: (x[2], x[0]))


def fetch_parts(url, target, pieces=6):
    """Slow connections to HDX are much faster in several pieces. The size is checked at the end."""
    head = subprocess.run(['curl', '-fsSL', '-r', '0-0', '-D', '-', '-o', '/dev/null', url], check=True, capture_output=True, text=True).stdout
    size = int(re.findall(r'(?im)^content-range: bytes 0-0/(\d+)', head)[-1])
    step = -(-size // pieces)
    def one(i):
        end = min(size, (i + 1) * step) - 1
        return subprocess.run(['curl', '-fsSL', '--retry', '4', '--speed-limit', '500', '--speed-time', '30', '-r', f'{i * step}-{end}', url], check=True, capture_output=True).stdout
    with ThreadPoolExecutor(pieces) as pool: body = b''.join(pool.map(one, range(pieces)))
    if len(body) != size: sys.exit(f'{target.name}: got {len(body)} of {size} bytes, please run again')
    target.write_bytes(body)


def download(src, code):
    iso, hdx, _ = COUNTRIES[code]
    def package(name):
        req = Request('https://data.humdata.org/api/3/action/package_show?id=' + name, headers={'User-Agent': 'data-builder/1.0'})
        with urlopen(req, timeout=40) as r: return json.load(r)['result']['resources']
    prices = next(x['url'] for x in package('wfp-food-prices-for-' + hdx) if f'wfp_food_prices_{iso}.csv' in x['url'])
    fac = next(x['url'] for x in package(f'hotosm_{iso}_health_facilities') if x['url'].endswith('geojson.zip'))
    for url, name in ((prices, f'wfp_food_prices_{iso}.csv'), (fac, f'{iso}.zip')):
        fetch_parts(url, src / name)


def download_health(src):
    countries = ','.join(f"'{iso.upper()}'" for iso, _, _ in COUNTRIES.values())
    query = urlencode({'$filter': f'SpatialDim in ({countries}) and TimeDim ge 2015'})
    def one(code):
        req = Request(f'https://ghoapi.azureedge.net/api/{code}?{query}', headers={'User-Agent': 'data-builder/1.0'})
        with urlopen(req, timeout=40) as r: (src / f'who_{code}.json').write_bytes(r.read())
    with ThreadPoolExecutor(4) as pool: list(pool.map(one, HEALTH.values()))


def main():
    args = sys.argv[1:]
    fetch = '--download' in args
    args = [a for a in args if a != '--download']
    if not args: sys.exit(__doc__)
    src, codes = Path(args[0]), args[1:] or list(COUNTRIES)
    src.mkdir(parents=True, exist_ok=True); OUT.mkdir(exist_ok=True)
    if fetch:
        download_health(src)
        for c in codes: download(src, c)
    for code in codes:
        iso, _, col = COUNTRIES[code]
        currency, national, regions = build_prices(src / f'wfp_food_prices_{iso}.csv', col)
        zip_path = src / f'{iso}.zip'
        fac = build_facilities(zip_path, 'adm1' if code == 'ke' else 'adm2') if zip_path.exists() else []
        data = {'currency': currency, 'newest': max(v['m'] for v in national.values()), 'national': national, 'regions': regions, 'health': build_health(src, iso), 'facilities': fac}
        (OUT / f'{code}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        print(f"{code}: {currency}, newest {data['newest']}, {len(national)} foods, {len(regions)} regions, {len(fac)} facilities, {(OUT / f'{code}.json').stat().st_size // 1024} KB")
        print('   ' + ', '.join(f"{f} {v['p']:g}{' wholesale' if v.get('w') else ''} ({v['n']}, {v['m']}, {v.get('c', '?')}%)" for f, v in national.items()))
        print('   ' + str(data['health']))


main()
