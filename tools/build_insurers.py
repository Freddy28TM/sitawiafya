#!/usr/bin/env python3
"""Builds ../data/ke-insurers.json: SHA-listed hospitals that are also on CIC's 2026 provider lists, with CIC's phone number.

Download the PDFs from https://ke.cicinsurancegroup.com/, then:
  pdftotext -layout CORPORATE.pdf corporate.txt; pdftotext -layout AFYA-BORA.pdf afyabora.txt
  python3 tools/build_insurers.py corporate.txt afyabora.txt

A hospital is matched only when county and name agree and the match is unique on both sides.
"""
import json, re, sys
from collections import defaultdict
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / 'data'
GENERIC = {'hospital', 'hospitals', 'limited', 'ltd', 'the', 'and', 'centre', 'center', 'medical', 'nursing', 'home', 'maternity', 'of', 'health', 'mission', 'services', 'care'}


def key(county, name):
    words = re.findall(r'[a-z0-9]+', name.lower().replace("'", '').replace('st.', 'st'))
    return re.sub('[^a-z]', '', county.lower().replace('county', '')), frozenset(w for w in words if w not in GENERIC)


def phone(text):
    for part in re.split(r'[/|,]', text):
        d = re.sub(r'\D', '', part)
        d = re.sub('^(254|0)', '', d)
        if re.fullmatch(r'[71]\d{8}', d): return f'0{d[:3]} {d[3:6]} {d[6:]}'
        if re.fullmatch(r'20\d{7}', d): return f'020 {d[2:5]} {d[5:]}'
    return ''


def main():
    if len(sys.argv) != 3: sys.exit(__doc__)
    ours = defaultdict(list)
    for h in json.loads((DATA / 'ke-sha.json').read_text())['hospitals']: ours[key(h[3], h[1])].append(h[0])
    out = {}
    for path, col in zip(sys.argv[1:], (3, 1)):
        for line in Path(path).read_text().splitlines():
            c = re.split(r'\s{2,}', line.strip())
            if len(c) < 4 or 'county' not in c[0].lower() or (col == 3 and 'hospital' not in c[1].lower()): continue
            k = key(c[0], c[col])
            if k[1] and len(ours.get(k, [])) == 1:
                i = ours[k][0]; out[i] = out.get(i) or phone(c[-1 if col == 3 else -2])
    (DATA / 'ke-insurers.json').write_text(json.dumps({'CIC': dict(sorted(out.items()))}, separators=(',', ':')))
    print(len(out), 'hospitals;', sum(1 for v in out.values() if v), 'with a phone number')


main()
