// Kenya: cash prices for people without paid-up SHA. Only enacted county laws and hospitals' own charters.
// Drafts, bills and proposals are left out. Rows: [label, KES, highest KES if the source lists more than one].
const F = {
  kisumu: ['Kisumu County Finance Act, 2026', 'https://www.kisumu.go.ke/wp-content/uploads/The-Kisumu-County-Finance-Act-2026-New.pdf'],
  kwale: ['Kwale County Finance Act, 2025', 'https://kwale.go.ke/wp-content/uploads/2026/09/THE-KWALE-COUNTY-FINANCE-ACT-2025.pdf'],
  nyamira: ['Nyamira County Finance Act, 2025', 'https://nyamira.go.ke/static/documents/13_03_2026_10_15_18_am_The_Nyamira_County_Finance_Act,_2025_compressed_(1).pdf'],
  machakos: ['Machakos County Finance Act, 2025', 'https://machakosassembly.go.ke/wp-content/uploads/2025/11/THE-MACHAKOS-COUNTY-FINANCE-ACT-2025.pdf'],
  makueni: ['Makueni County Finance Act, 2025', 'https://makueni.go.ke/sandbox/site/files/2025/10/THE-MAKUENI-COUNTY-FINANCE-ACT-2025.pdf'],
  tharaka: ['Tharaka Nithi County Finance Act, 2025', 'https://tharakanithi.go.ke/wp-content/uploads/2026/04/THE-THARAKA-NITHI-COUNTY-FINANCE-ACT-2025.pdf'],
  kitui: ['Kitui County Finance Act, 2025', 'https://kitui.go.ke/uploads/THE_KITUI_COUNTY_FINANCE_ACT_2025_9db7659a53.pdf'],
};
const SEE = 'Seeing a health worker', FILE = 'Registration', ADM = 'Admission fee', DEP = 'Admission deposit', BED = 'Ward bed, each day', SVD = 'Normal birth', CS = 'Caesarean birth', DIAL = 'Dialysis, each session', ICU = 'Intensive care, each day';

// By hospital: SHA registration number.
const ONE = {
  'GK-013132': { src: F.kisumu, rows: [[SEE, 100], [ADM, 300], [BED, 750, 1000], [SVD, 5000], [CS, 10000, 15000], [DIAL, 10000]] },
  'GK-011416': { src: F.kwale, rows: [[SEE, 150], [ADM, 200], [SVD, 8000], [CS, 10000], [DIAL, 7500]] },
  'GK-009907': { src: F.makueni, rows: [[FILE, 60], [BED, 500, 1000], [SVD, 4200], [CS, 10000], [ICU, 10000]], note: 'Makueni also sells its own health card: KES 1,000 a year for each household.' },
  'GK-013517': { src: ['Hospital service charter, on the Nakuru County website', 'https://resourcecenter.nakuru.go.ke/document/nakuru-county-referral-and-teaching-hospital-pgh-service-delivery-charter/'], rows: [[BED, 550], ['Operation', 3400, 6400], ['Maternity', 0]] },
  'GK-016503': { src: ['Hospital service charter, 2026', 'https://www.kutrrh.go.ke/wp-content/uploads/2026/09/1.-KUTRRH-CORPORATE-SDC_ENGLISH.pdf'], rows: [[SEE, 700], ['Specialist clinic', 1000], [DEP, 20000], ['Admission pack, paid once', 1500], [BED, 2500], ['Nursing, each day', 1500], [DIAL, 9500]] },
  'GK-011575': { src: ['Hospital service charter, May 2026', 'https://knh.or.ke/wp-content/uploads/2026/11/Service-Delivery-Charter-2026-English.pdf'], rows: [['Specialist clinic', 1500], ['Deposit, medical admission', 12000], ['Deposit, surgery', 30000], ['Deposit, normal birth', 12000], ['Deposit, caesarean birth', 30000], ['Deposit, intensive care', 100000]] },
};
// By county: its other public Level 4 and 5 hospitals.
const COUNTY = {
  Kisumu: { src: F.kisumu, rows: [[SEE, 50], [DEP, 2000], [BED, 400], ['Meals, each day', 400], [SVD, 5000], [CS, 20000]] },
  Kwale: { src: F.kwale, rows: [[SEE, 50], [ADM, 100], [BED, 500]] },
  Nyamira: { src: F.nyamira, rows: [[SEE, 100], [ADM, 500], [BED, 3500], [SVD, 11200], [CS, 32600]] },
  Machakos: { src: F.machakos, rows: [[FILE, 100], [BED, 300], [CS, 3500, 5000], [ICU, 2000]] },
  Makueni: { src: F.makueni, rows: [[FILE, 50], [BED, 700, 750], [SVD, 4200], [CS, 10000]], note: 'Makueni also sells its own health card: KES 1,000 a year for each household.' },
  'Tharaka-Nithi': { src: F.tharaka, rows: [[FILE, 100], [SEE, 100], [ADM, 1000], [BED, 400], ['Admission fee, maternity', 10000], [SVD, 1500], [CS, 5000]] },
  Kitui: { src: F.kitui, rows: [[SEE, 50], [ADM, 300], [BED, 300], [ICU, 2500]] },
};
const NATIONAL = new Set(['GK-019492']); // police hospital: not run by the county
export const PRICE_COUNTIES = Object.keys(COUNTY);
export function pricesFor([id, , level, county, , owner]) {
  if (ONE[id]) return ONE[id];
  if (owner !== 'g' || level[0] === '6' || NATIONAL.has(id) || !COUNTY[county]) return null;
  const p = COUNTY[county];
  return county === 'Machakos' && level[0] === '5' ? { ...p, rows: [[FILE, 150], ...p.rows.slice(1)] } : p;
}
