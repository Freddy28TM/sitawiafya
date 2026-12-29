# sitawiAfya

*Afya ya familia, popote.* Family health, anywhere. From Swahili *sitawi* (to flourish) and *afya* (health);
*sita*, six, stands for the six health areas. Logo files are in `brand/`.

A family health companion for East Africa: Kenya first, plus Uganda, Tanzania and Rwanda. It works offline, needs no account, and keeps all data on the device.

| Area | What it does |
|---|---|
| Detection | Danger-sign check for five groups, with a one-minute breath counter |
| Education | Checked true/false answers to common health claims |
| Access | Clinic note to share or print, emergency numbers, offline list of hospitals and clinics, SHA cover in Kenya |
| Mother and child | Pregnancy visit dates, feeding advice, arm measurement limits |
| Nutrition | Finds the food mix that best meets a family's needs within a budget, using real market prices |
| Environment | Home check for water, smoke, nets and hygiene, with fixes in priority order |

## Run and test

    npm start      # then open http://localhost:8080
    npm test       # needs Node 20.10+ and Chromium; there are no packages to install

## Where things are

- `js/content.js`: health wording and sources
- `js/engine.js`: all rules and calculations, no interface code
- `js/foods.js`: nutrition values from USDA
- `js/app.js`: screens
- `js/swahili.js`: Swahili for most screens, written so a reviewer can edit it without coding
- `js/countries.js`: emergency numbers and health cover, with the date they were checked
- `data/`: prices and facilities per country, made by `tools/build_data.py`
- `sw.js`: offline support. Raise `CACHE` when releasing changes.

## Refresh the data (monthly)

    python3 tools/build_data.py --download ~/afya-data
    npm test       # also checks the new prices and locations for errors

Prices: World Food Programme via HDX, CC BY-IGO. Facilities: OpenStreetMap contributors via HOT, ODbL.
Each market counts once, with the median of its latest three months. Known gaps: Kenyan shop prices come
mostly from northern and coastal counties, Tanzania has wholesale prices only, and the facility lists are incomplete.

## Publish on GitHub Pages

The app is plain files with relative links, so there is nothing to build.

1. Put this folder in a public GitHub repository called `sitawiafya`, on the `main` branch.
2. In the repository: Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.
3. The app appears at `https://YOUR-NAME.github.io/sitawiafya/` after a minute or two.

For every update, raise the `CACHE` number in `sw.js`. Phones show the new version the second time the app is opened.

The test banner is switched by `TEST_VERSION` in `js/app.js`. `index.html` also asks search engines not to list the app.
Change both only after the reviews below are done.

## Before real families use it

1. A clinician must review `content.js` and the rules in `engine.js`. The signs for people over 5 are general warning signs with no guideline cited yet.
2. A fluent Swahili-speaking health worker must review the Swahili draft. It is in `js/swahili.js`, `js/content.js` and `js/i18n.js`.
3. Check guidance against each country's national guidelines. The child rules follow Kenya's 2018 IMNCI booklet; confirm whether a newer edition exists, and check the other countries' own booklets.
4. A nutritionist must review the daily targets in `engine.js`, which are planning estimates.
5. Test every emergency number. Reports disagree on whether Uganda's 912 is always answered.

## Photos and font

Photos in `img/` come from Wikimedia Commons under open licences and were cropped and compressed. Credits are in `js/photos.js` and appear at the bottom of the home screen; keep them there. The Figtree font is under the SIL Open Font License (`fonts/OFL.txt`).

## Health picture

`familyRisks` in `js/engine.js` orders topics by the family's own answers, then by who is in the family. WHO national figures are shown for context only and do not change the order or the danger-sign check.

## Contact, privacy and terms

Public contact details are in `js/contact.js`; empty ones are hidden. The app sets no cookies and has no analytics: if that ever changes, change the privacy page first. Update `POLICY_DATE` with any change to the privacy page or terms.

## Hospitals and SHA (Kenya)

Rates, hospital services and insurers are in `js/cover.js`, each with its source. Rates come from Legal Notice 56 of 2025 as amended on 8 May 2026 and were compared with SHA's website. Services come from each hospital's own website; where we have none, the app shows what the Health Act 2017 expects of that level and says it is unconfirmed. Prices without SHA are in `js/prices.js`: enacted county Finance Acts and hospital charters only, never drafts. The app does not register anyone: it sends people to SHA's own channels and never asks for ID numbers. Re-run `tools/build_sha.py --download DIR` and re-check `js/cover.js` before each release.
