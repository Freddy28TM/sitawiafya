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
  // Other counties: read from each hospital's own website or charter, December 2026.
  'GK-006627': { find: 'makadara pgh', phone: '0722 207 868', s: ['er', 'mat', 'kid', 'surg', 'icu', 'cancer', 'heart', 'xray', 'lab', 'mental', 'physio'], ins: [], site: 'https://cgtrh.go.ke/' },
  '000437': { find: '', phone: '0713 656 186', s: ['kid', 'surg', 'renal', 'heart', 'xray', 'lab', 'eye', 'dental', 'ent', 'physio', 'hiv'], ins: [], site: 'https://pceachogoriahospital.org/' },
  '000575': { find: '', phone: '0711 043 120', s: ['er', 'mat', 'kid', 'surg', 'icu', 'renal', 'cancer', 'heart', 'xray', 'lab', 'eye', 'hiv', 'neuro'], ins: [], site: 'https://coptichospitals.com/' },
  '000964': { find: '', phone: '0722 231 438', s: ['er', 'mat', 'icu', 'renal', 'heart', 'ct', 'mri', 'xray', 'lab', 'dental', 'physio'], ins: [], site: 'https://www.eldorethospital.com/' },
  '006903': { find: 'gertrude', phone: '0709 529 000', s: ['kid', 'surg', 'icu', 'cancer', 'heart', 'xray', 'lab', 'eye', 'dental', 'ent', 'mental', 'physio', 'neuro'], ins: [], site: 'https://gerties.org/' },
  'GK-013372': { find: 'jootrh russia', phone: '0733 888 579', s: ['er', 'mat', 'kid', 'surg', 'icu', 'renal', 'cancer', 'heart', 'ct', 'mri', 'xray', 'lab', 'eye', 'dental', 'ent', 'mental', 'physio', 'hiv'], ins: [], site: 'https://jootrh.go.ke/' },
  '001200': { find: '', phone: '0702 222 222', s: ['mat', 'icu', 'renal', 'heart', 'xray', 'lab', 'dental'], ins: [], site: 'https://karenhospital.org/' },
  '001185': { find: '', phone: '0709 728 200', s: ['er', 'kid', 'surg', 'icu', 'cancer', 'xray', 'lab', 'dental', 'mental', 'physio'], ins: [], site: 'https://kijabehospital.or.ke/' },
  '001878': { find: 'pcea', s: ['er', 'mat', 'kid', 'surg', 'renal', 'heart', 'ct', 'mri', 'xray', 'lab', 'eye', 'dental', 'ent', 'physio', 'hiv', 'neuro'], ins: [], site: 'https://pceakikuyuhospital.org/' },
  'GK-016503': { find: 'kutrrh ku', phone: '0111 138 000', s: ['er', 'kid', 'surg', 'icu', 'renal', 'cancer', 'ct', 'mri', 'xray', 'lab', 'physio'], ins: [], site: 'https://www.kutrrh.go.ke/' },
  'GK-011575': { find: 'knh', phone: '0709 854 000', s: ['er', 'op', 'ip', 'mat', 'surg', 'icu', 'renal', 'mri'], ins: [], site: 'https://knh.or.ke/' },
  '000885': { find: '', phone: '0719 073 000', s: ['er', 'mat', 'kid', 'icu', 'renal', 'cancer', 'heart', 'xray', 'lab', 'dental', 'physio', 'hiv'], ins: [], site: 'https://www.materkenya.org/' },
  '000347': { find: '', s: ['kid', 'surg', 'icu', 'renal', 'heart', 'mri', 'xray', 'lab', 'eye', 'dental', 'ent', 'mental', 'physio'], ins: [], site: 'https://mombasahospital.com/' },
  '000863': { find: '', phone: '0707 044 115', s: ['er', 'mat', 'kid', 'surg', 'icu', 'renal', 'cancer', 'heart', 'ct', 'mri', 'xray', 'lab', 'dental', 'amb'], ins: [], site: 'https://www.mpshahhospital.org/' },
  '000569': { find: '', phone: '0734 600 663', s: ['mat', 'kid', 'surg', 'icu', 'heart', 'xray', 'lab', 'dental', 'ent', 'physio', 'amb'], ins: [], site: 'https://pandyahospital.org/' },
  '000312': { find: 'agc', phone: '0700 499 699', s: ['er', 'mat', 'kid', 'surg', 'icu', 'renal', 'cancer', 'heart', 'xray', 'lab', 'eye', 'dental', 'physio', 'hiv', 'neuro', 'amb'], ins: [], site: 'https://tenwekhosp.org/' },
  'GK-013517': { name: 'Nakuru County Referral and Teaching Hospital', find: 'pgh nakuru county referral teaching', phone: '0748 225 120', s: ['op', 'ip', 'mat', 'surg', 'renal', 'cancer', 'xray', 'lab', 'dental', 'mental', 'physio', 'hiv'], ins: [], note: 'SHA lists it by its old name, Rift Valley Provincial General Hospital. The phone number is the hospital\'s complaints line.' },
};

// What the Health Act 2017, First Schedule, says a Level 4 hospital provides. Level 5 and 6 add specialist care.
export const HEALTH_ACT = 'https://faolex.fao.org/docs/pdf/ken169966.pdf';
export const EXPECTED = ['op', 'ip', 'mat', 'kid', 'surg', 'xray', 'lab', 'dental'];
// Single-specialty hospitals do not follow that list: level 4B/4C, or a specialty in the name.
export const SPECIALIST = (name, level) => /^4[BC]/.test(level) || /\b(eyes?|dental|dialysis|renal|cancer|mental|psychiatr\w*|rehab\w*|orthop\w*|spin\w*|brain|surgical|children|maternity|fertility|imaging|diagnostics?|heart|skin|ent|treatment|specialist|speciali[sz]ed|infectious)\b/i.test(name);

// Licensed for medical insurance in 2026 (class 12). Source: Insurance Regulatory Authority, 30 March 2026.
export const IRA = 'https://www.ira.go.ke/assets/file/c6d2ff66-licensed-entities-2026.pdf';
export const INSURERS = [['AAR', 'https://aar-insurance.com/'], ['APA', 'https://www.apainsurance.org/'], ['CIC', 'https://ke.cicinsurancegroup.com/'], ['GA', 'https://www.gainsurance.com/'],
  ['ICEA LION', 'https://icealion.co.ke/'], ['Jubilee Health', 'https://jubileeinsurance.com/ke/'], ['Madison', 'https://www.madison.co.ke/'], ['Old Mutual', 'https://www.oldmutual.co.ke/'], ['Pioneer', 'https://pioneerinsurance.co.ke/']];
export const OTHER_INSURERS = 'Britam, Bupa Global, Definite, Equity General, Equity Health, Fidelity Shield, First Assurance, Heritage, Kenindia, Kenyan Alliance, MUA, Pacis, Sanlam Allianz, Star Discover, Takaful, Tausi';
