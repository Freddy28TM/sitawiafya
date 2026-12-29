# Data sources and licences

These files are made by `tools/build_data.py`.

- **Prices** (`national`, `regions`): World Food Programme price data, from the Humanitarian Data Exchange. CC BY-IGO. Medians calculated by sitawiAfya: each market counts once, then each region counts once, so that places with many markets (such as the Kakuma and Dadaab refugee camps) do not decide the national price. `c` is the percent change in a year, comparing each market with itself, and is shown only when at least 3 regions support it.
- **SHA hospitals** (`ke-sha.json`, made by `tools/build_sha.py`): Level 4 to 6 hospitals from the Social Health Authority's public county lists, https://www.sha.go.ke/contracted-facilities/. Facts only: registration number, name, level, county, sub-county, owner, beds.
- **Insurer hospital list** (`ke-insurers.json`, made by `tools/build_insurers.py`): hospitals on both SHA's and CIC's 2026 lists, with CIC's phone number. Matched only when county and name agree.
- **Health figures** (`health`): World Health Organization, Global Health Observatory, https://www.who.int/data/gho (national estimates; `v` value, `y` year, `lo`/`hi` likely range). Maternal deaths are left out because WHO's database and the World Bank gave very different values for Kenya (379 and 149) in December 2026.
- **Hospitals and clinics** (`facilities`): (c) OpenStreetMap contributors, exported by the Humanitarian OpenStreetMap Team. Available under the Open Database License (ODbL): https://opendatacommons.org/licenses/odbl/
