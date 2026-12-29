#!/usr/bin/env python3
"""Builds ../data/ke-sha.json: Level 4 to 6 hospitals on the Social Health Authority's public county lists.

  python3 tools/build_sha.py --download DIR   fetch the 47 county pages from sha.go.ke, then build
  python3 tools/build_sha.py DIR              build from pages already in DIR
"""
import html, json, re, sys
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen

SITE = 'https://www.sha.go.ke'
OUT = Path(__file__).resolve().parent.parent / 'data' / 'ke-sha.json'
OWNER = {'COUNTY GOVERNMENT': 'g', 'GOVERNMENT OF KENYA (GOK)': 'g', 'STATE CORPORATION': 'g', 'PRIVATE': 'p',
         'FAITH BASED ORGANIZATION (FBO)': 'f', 'MISSION': 'f', 'NON GOVERNMENT ORGANIZATION (NGO)': 'n'}
KEEP = {'KNH', 'PCEA', 'ACK', 'AIC', 'MP', 'SDA', 'KMTC', 'AAR', 'II', 'III', 'IV', 'CHAK', 'NCCK', 'GK', 'KU', 'PCEA.', 'P.C.E.A', 'A.C.K', 'A.I.C'}


def get(url):
    with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0 (data-builder)'}), timeout=40) as r: return r.read()


def title(s):
    s = ' '.join(re.sub(r"\s+'", "'", s).split())
    return ' '.join(w if w.upper() in KEEP else re.sub(r"[A-Za-z]+('[A-Za-z])?", lambda m: m[0][0].upper() + m[0][1:].lower(), w) for w in s.split())


def main():
    args = [a for a in sys.argv[1:] if a != '--download']
    if not args: sys.exit(__doc__)
    src = Path(args[0]); src.mkdir(parents=True, exist_ok=True)
    if '--download' in sys.argv:
        slugs = sorted(set(re.findall(r'/(contracted-facilities-[a-z-]+)', get(SITE + '/contracted-facilities/').decode())))
        with ThreadPoolExecutor(4) as pool: list(pool.map(lambda s: (src / f'{s}.html').write_bytes(get(f'{SITE}/{s}/')), slugs))
    seen, out, counties = set(), [], {}
    for f in sorted(src.glob('contracted-facilities-*.html')):
        for tr in re.findall(r'(?s)<tr[^>]*>(.*?)</tr>', f.read_text(errors='ignore')):
            c = [' '.join(html.unescape(re.sub('<[^>]+>', ' ', x)).split()) for x in re.findall(r'(?s)<td[^>]*>(.*?)</td>', tr)]
            if len(c) < 10 or not c[5].upper().startswith('LEVEL'): continue
            counties[title(c[6])] = f.stem
            level = c[5].split()[-1]
            if level[0] not in '456' or c[0] in seen: continue
            seen.add(c[0])
            beds = int(c[3]) if c[3].isdigit() else 0
            out.append([c[0], title(c[1]), level, title(c[6]), title(c[7]), OWNER.get(c[9], ''), beds])
    if len(counties) != 47: sys.exit(f'expected 47 counties, found {len(counties)}: {sorted(counties)}')
    out.sort(key=lambda r: (r[3], -int(r[2][0]), r[1]))
    checked = date.fromtimestamp(max(f.stat().st_mtime for f in src.glob('contracted-facilities-*.html'))).isoformat()
    OUT.write_text(json.dumps({'checked': checked, 'pages': dict(sorted(counties.items())), 'hospitals': out}, ensure_ascii=False, separators=(',', ':')))
    print(len(out), 'hospitals,', OUT.stat().st_size // 1024, 'KB'); print([r for r in out if r[3] == 'Nyeri'])


main()
