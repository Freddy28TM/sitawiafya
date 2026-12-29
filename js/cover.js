// Kenya: hospital cover, rates and registration. Every figure names its source. Re-check before each release.
export const COVER_CHECKED = '2026-12-29';
export const LAW = { name: 'Legal Notice 56 of 2025, as amended on 8 May 2026', url: 'https://new.kenyalaw.org/akn/ke/act/ln/2025/56/eng@2026-05-08' };
export const SHA_RATES = 'https://www.sha.go.ke/benefit-tariffs/';
export const WARD = { 3: 2240, 4: 3360, 5: 3920, 6: 4480 }; // KES a day for a general ward bed

// [what, KES, note]
export const RATES = [
  ['Normal birth and newborn care', 10000, ''],
  ['Caesarean birth and newborn care', 30000, ''],
  ['Appendix removal', 67200, ''],
  ['Hernia repair, one side', 56000, ''],
  ['Cataract surgery', 33600, ''],
  ['Womb removal (hysterectomy)', 89600, ''],
  ['Dialysis, each session', 10650, 'up to 2 a week'],
  ['CT scan', 6900, 'up to 2 a year for each household'],
  ['MRI scan', 11000, 'up to 2 a year for each household'],
  ['Cancer care, yearly limit', 400000, 'for each person'],
  ['Tooth removal', 650, 'dental limit 2,000 a year for each household'],
];

// Listed by the hospitals themselves, unless the note says otherwise. Keys are SHA registration numbers.
// ins: insurers whose own 2026 hospital lists include it (CIC, July; Old Mutual, April). s: ids in SERVICES.
export const SERVICES = {
  er: 'Emergency, 24 hours', op: 'Outpatient', ip: 'Admission', mat: 'Maternity', kid: 'Children', surg: 'Surgery', icu: 'Intensive care', renal: 'Dialysis', kidney: 'Kidney clinic',
  cancer: 'Cancer care', heart: 'Heart clinic', ct: 'CT scan', mri: 'MRI scan', xray: 'X-ray and ultrasound', lab: 'Laboratory', eye: 'Eye care', dental: 'Dental', ent: 'Ear, nose and throat',
  mental: 'Mental health', physio: 'Physiotherapy', hiv: 'HIV care', tb: 'TB clinic', neuro: 'Brain and spine surgery', amb: 'Ambulance',
};
export const DETAILS = {
  'GK-016683': { name: 'Mwai Kibaki Referral Hospital, Othaya', find: 'kenyatta knh othaya', phone: '0782 620 353', site: 'https://mkrh.go.ke/', s: ['er', 'amb', 'mat', 'kid', 'surg', 'icu', 'cancer', 'heart', 'kidney', 'neuro', 'ct', 'lab', 'eye', 'dental', 'ent', 'mental', 'physio'], ins: [], note: 'SHA still lists it as Kenyatta National Hospital, Othaya. It became independent in July 2026. For planned care, get a referral first.' },
  'GK-008136': { find: 'pgh provincial', phone: '0714 259 930', site: 'https://nyerireferralhospital.or.ke/', s: ['er', 'op', 'mat', 'kid', 'icu', 'renal', 'xray', 'lab', 'eye', 'dental', 'ent', 'mental', 'physio', 'tb'], ins: [] },
  '000637': { find: 'mathari consolata', phone: '0702 697 344', site: 'https://cmatharihospital.co.ke/', s: ['er', 'op', 'ip', 'mat', 'surg', 'icu', 'cancer', 'ct', 'mri', 'xray', 'ent', 'physio', 'hiv'], ins: ['CIC', 'Old Mutual'] },
  '000487': { find: '', phone: '0722 696 901', site: 'https://outspanhospital.org/', s: ['er', 'op', 'ip', 'mat', 'kid', 'surg', 'icu', 'renal', 'cancer', 'heart', 'ct', 'mri', 'eye', 'dental', 'ent', 'mental', 'physio'], ins: ['CIC', 'Old Mutual'] },
  '000561': { find: 'tumu tumu', phone: '0720 948 474', site: 'https://pceatumutumuhospital.org/', s: ['er', 'op', 'ip', 'mat', 'kid', 'surg', 'xray', 'lab', 'eye', 'dental', 'hiv', 'tb'], ins: ['CIC', 'Old Mutual'] },
  '002985': { find: 'muiga catholic', phone: '0723 576 106', s: ['op', 'ip'], ins: ['CIC'], note: 'A Catholic hospital. We could not open its own website, so these details come from CIC. Call to ask about other services.' },
  '000963': { find: '', phone: '0712 275 175', s: [], ins: ['CIC'], note: 'We have not found a service list for this hospital. Call before you travel.' },
  '020212': { find: '', phone: '0718 794 981', s: ['op', 'ip'], ins: ['CIC'], note: 'These details come from CIC. Call to ask about other services.' },
};

// Licensed for medical insurance in 2026 (class 12). Source: Insurance Regulatory Authority, 30 March 2026.
export const IRA = 'https://www.ira.go.ke/assets/file/c6d2ff66-licensed-entities-2026.pdf';
export const INSURERS = [['AAR', 'https://aar-insurance.com/'], ['APA', 'https://www.apainsurance.org/'], ['CIC', 'https://ke.cicinsurancegroup.com/'], ['GA', 'https://www.gainsurance.com/'],
  ['ICEA LION', 'https://icealion.co.ke/'], ['Jubilee Health', 'https://jubileeinsurance.com/ke/'], ['Madison', 'https://www.madison.co.ke/'], ['Old Mutual', 'https://www.oldmutual.co.ke/'], ['Pioneer', 'https://pioneerinsurance.co.ke/']];
export const OTHER_INSURERS = 'Britam, Bupa Global, Definite, Equity General, Equity Health, Fidelity Shield, First Assurance, Heritage, Kenindia, Kenyan Alliance, MUA, Pacis, Sanlam Allianz, Star Discover, Takaful, Tausi';
