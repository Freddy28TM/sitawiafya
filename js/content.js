// Health content. Change wording here, not in app.js. Every group names its source.
// Swahili text is a DRAFT: a fluent health worker must review it before public release.

export const SOURCES = {
  imnci: { name: 'Kenya Ministry of Health IMNCI guidelines, 2018 edition', url: 'https://media.path.org/documents/IMNCI_BOOKLET.pdf' },
  pcpnc: { name: 'WHO Pregnancy, Childbirth, Postpartum and Newborn Care, 3rd ed.', url: 'https://www.afro.who.int/sites/default/files/2019-06/07%2012%2017%20EDITTED%20PCPNC%20GUIDELINES%203RD%20EDITION%202016%20Dec%202017.pdf' },
  anc: { name: 'WHO antenatal care recommendations, 2016', url: 'https://www.who.int/news/item/07-11-2016-new-guidelines-on-antenatal-care-for-a-positive-pregnancy-experience' },
  general: { name: 'General first-aid warning signs (needs clinician review)', url: '' },
};

export const GROUPS = [
  { id: 'newborn', source: 'pcpnc', en: 'Baby under 2 months', sw: 'Mtoto chini ya miezi 2' },
  { id: 'child', source: 'imnci', en: 'Child 2 months to 5 years', sw: 'Mtoto wa miezi 2 hadi miaka 5' },
  { id: 'pregnant', source: 'pcpnc', en: 'Pregnant woman', sw: 'Mama mjamzito' },
  { id: 'postpartum', source: 'pcpnc', en: 'Woman who gave birth in the last 6 weeks', sw: 'Mama aliyejifungua ndani ya wiki 6' },
  { id: 'older', source: 'general', en: 'Anyone else over 5 years', sw: 'Mtu mwingine zaidi ya miaka 5' },
];

const r = (id, en, sw) => ({ id, level: 'red', en, sw });
const y = (id, en, sw) => ({ id, level: 'yellow', en, sw });
const n = (id, en, sw) => ({ id, level: 'info', en, sw }); // counted in combination by the engine

export const SIGNS = {
  newborn: [
    r('notFeeding', 'Not feeding at all', 'Hanyonyi kabisa'),
    r('convulsions', 'Convulsions (fits)', 'Degedege'),
    r('breathing', 'Difficulty breathing', 'Anapumua kwa shida'),
    r('temperature', 'Fever, or feels cold', 'Ana homa, au mwili ni baridi'),
    r('bleeding', 'Bleeding', 'Anatokwa na damu'),
    r('vomiting', 'Vomiting', 'Anatapika'),
    r('diarrhoea', 'Diarrhoea', 'Anaharisha'),
    r('verySmall', 'Very small and just born', 'Mdogo sana na amezaliwa sasa hivi'),
    r('notMoving', 'Does not move, or moves only when touched', 'Hasogei, au husogea akiguswa tu'),
    r('bloodStool', 'Blood in the stool', 'Damu kwenye kinyesi'),
    r('swollenBelly', 'Very swollen belly', 'Tumbo limevimba sana'),
    r('cry', 'High-pitched cry, or bulging soft spot on the head', 'Kilio chembamba kikali, au utosi umevimba'),
    y('feedPoor', 'Difficulty feeding, or feeds fewer than 5 times in 24 hours', 'Ananyonya kwa shida, au chini ya mara 5 kwa saa 24'),
    y('yellowSkin', 'Yellow skin', 'Ngozi ya manjano'),
    y('cord', 'Cord stump is red or has pus', 'Kitovu ni chekundu au kina usaha'),
    y('eyes', 'Pus from the eyes', 'Usaha machoni'),
    y('pustules', 'Skin pustules', 'Vipele vyenye usaha'),
    y('noStool', 'Not passing stool', 'Hapati choo'),
  ],
  child: [
    r('cannotDrink', 'Cannot drink or breastfeed', 'Hawezi kunywa au kunyonya'),
    r('vomitsAll', 'Vomits everything', 'Anatapika kila kitu'),
    r('convulsions', 'Convulsions (fits), now or in this illness', 'Degedege, sasa au katika ugonjwa huu'),
    r('lethargic', 'Very sleepy, hard to wake, or unconscious', 'Amelegea sana, haamki kwa urahisi, au amezimia'),
    r('indrawing', 'Lower chest pulls in when breathing in, or breathing is hard', 'Kifua kinaingia ndani anapovuta pumzi, au anapumua kwa shida'),
    r('stiffNeck', 'Stiff neck', 'Shingo imekakamaa'),
    r('swollenFeet', 'Swelling of both feet', 'Miguu yote miwili imevimba'),
    y('fever', 'Fever, or body feels hot', 'Homa, au mwili una joto'),
    y('blood', 'Blood in the stool', 'Damu kwenye kinyesi'),
    y('longCough', 'Cough for more than 14 days', 'Kikohozi zaidi ya siku 14'),
    y('longDiarrhoea', 'Diarrhoea for 14 days or more', 'Kuharisha kwa siku 14 au zaidi'),
    n('diarrhoea', 'Diarrhoea (shorter than 14 days)', 'Kuharisha (chini ya siku 14)'),
    n('sunkenEyes', 'Sunken eyes', 'Macho yameingia ndani'),
    n('thirsty', 'Very thirsty, drinks eagerly', 'Ana kiu sana, anakunywa kwa pupa'),
    n('restless', 'Restless and irritable', 'Hatulii na analia sana'),
    n('pinchSlow', 'Pinched belly skin goes back slowly', 'Ngozi ya tumbo ikifinywa hurudi polepole'),
    n('pinchVerySlow', 'Pinched belly skin takes longer than 2 seconds to go back', 'Ngozi ya tumbo ikifinywa huchukua zaidi ya sekunde 2 kurudi'),
  ],
  pregnant: [
    r('bleeding', 'Vaginal bleeding', 'Kutokwa na damu ukeni'),
    r('convulsions', 'Convulsions (fits)', 'Degedege'),
    r('headache', 'Severe headache with blurred vision', 'Maumivu makali ya kichwa na kuona ukungu'),
    r('feverWeak', 'Fever and too weak to get out of bed', 'Homa na udhaifu wa kushindwa kuamka'),
    r('abdominal', 'Severe abdominal pain', 'Maumivu makali ya tumbo'),
    r('breathing', 'Fast or difficult breathing', 'Kupumua haraka au kwa shida'),
    r('labour', 'Waters have broken, or painful contractions every 20 minutes or less', 'Chupa imepasuka, au uchungu kila dakika 20 au chini'),
    y('fever', 'Fever', 'Homa'),
    y('mildAbdominal', 'Abdominal pain that is not severe', 'Maumivu ya tumbo yasiyo makali'),
    y('swelling', 'Swelling of fingers, face or legs', 'Kuvimba vidole, uso au miguu'),
    y('ill', 'Feels ill', 'Anajisikia mgonjwa'),
  ],
  postpartum: [
    r('bleeding', 'Heavy bleeding, or bleeding that is increasing', 'Damu nyingi, au damu inayoongezeka'),
    r('convulsions', 'Convulsions (fits)', 'Degedege'),
    r('breathing', 'Fast or difficult breathing, or chest pain', 'Kupumua haraka au kwa shida, au maumivu ya kifua'),
    r('feverWeak', 'Fever and too weak to get out of bed', 'Homa na udhaifu wa kushindwa kuamka'),
    r('abdominal', 'Severe abdominal pain', 'Maumivu makali ya tumbo'),
    r('calf', 'Calf pain, redness or swelling', 'Maumivu, wekundu au uvimbe wa ndama ya mguu'),
    r('selfHarm', 'Thoughts of harming herself or the baby', 'Mawazo ya kujidhuru au kumdhuru mtoto'),
    y('fever', 'Fever', 'Homa'),
    y('mildAbdominal', 'Abdominal pain that is not severe', 'Maumivu ya tumbo yasiyo makali'),
    y('breast', 'Swollen, red or tender breasts, or sore nipples', 'Matiti yamevimba, mekundu au yanauma, au chuchu zina vidonda'),
    y('urine', 'Leaking urine, or pain when passing urine', 'Mkojo unavuja, au maumivu wakati wa kukojoa'),
    y('discharge', 'Foul-smelling discharge, or pus', 'Uchafu wenye harufu mbaya, au usaha'),
    y('sad', 'Very low mood that does not lift', 'Huzuni kubwa isiyoisha'),
    y('ill', 'Feels ill', 'Anajisikia mgonjwa'),
  ],
  older: [
    r('unconscious', 'Unconscious, confused, or hard to wake', 'Amezimia, amechanganyikiwa, au haamki kwa urahisi'),
    r('breathing', 'Difficulty breathing', 'Kupumua kwa shida'),
    r('convulsions', 'Convulsions (fits)', 'Degedege'),
    r('chest', 'Severe chest pain', 'Maumivu makali ya kifua'),
    r('stroke', 'Sudden face droop, weak arm or leg, or trouble speaking', 'Ghafla uso kupinda, mkono au mguu dhaifu, au kushindwa kuongea'),
    r('bleeding', 'Bleeding that will not stop', 'Damu isiyokoma'),
    r('stiffNeck', 'Fever with a stiff neck', 'Homa na shingo kukakamaa'),
    r('cannotDrink', 'Cannot drink, or vomits everything', 'Hawezi kunywa, au anatapika kila kitu'),
    r('dehydrated', 'Severe watery diarrhoea with weakness or little urine', 'Kuharisha maji sana na udhaifu au mkojo kidogo'),
    r('selfHarm', 'Thoughts of suicide or self-harm', 'Mawazo ya kujiua au kujidhuru'),
    y('fever', 'Fever', 'Homa'),
    y('blood', 'Blood in stool or in spit', 'Damu kwenye kinyesi au makohozi'),
    y('longCough', 'Cough for 2 weeks or more', 'Kikohozi kwa wiki 2 au zaidi'),
    y('weightLoss', 'Losing weight without trying, or heavy night sweats', 'Kupungua uzito bila sababu, au jasho jingi usiku'),
  ],
};

export const DERIVED = {
  _fast: { en: 'Breathing is faster than normal for this age', sw: 'Anapumua haraka kuliko kawaida kwa umri huu' },
  _slow: { en: 'Breathing is dangerously slow', sw: 'Anapumua polepole kwa kiwango cha hatari' },
  _muacRed: { en: 'Arm measurement below 115 mm', sw: 'Kipimo cha mkono chini ya 115 mm' },
  _muacYellow: { en: 'Arm measurement 115 to 124 mm', sw: 'Kipimo cha mkono 115 hadi 124 mm' },
  _dehydration: { en: 'Signs of severe dehydration', sw: 'Dalili za upungufu mkubwa wa maji' },
};

export const ADVICE = {
  red: {
    en: { title: 'Go to a health facility now', body: 'Do not wait, day or night.' },
    sw: { title: 'Nenda kituo cha afya sasa', body: 'Usisubiri, mchana au usiku.' },
  },
  yellow: {
    en: { title: 'See a health worker today', body: 'If any new danger sign appears on the way or while waiting, treat it as an emergency.' },
    sw: { title: 'Muone mhudumu wa afya leo', body: 'Dalili mpya ya hatari ikitokea, ichukulie kama dharura.' },
  },
  green: {
    en: { title: 'No danger signs were selected', body: 'This does not mean the person is well. Check again if anything changes, and see a health worker if you are worried.' },
    sw: { title: 'Hakuna dalili ya hatari iliyochaguliwa', body: 'Hii haimaanishi kwamba mtu ni mzima. Angalia tena hali ikibadilika, na muone mhudumu wa afya ukiwa na wasiwasi.' },
  },
};

export const TIPS = {
  fever: { en: 'Ask for a malaria test today. Do not take malaria medicine without a test if one is available.', sw: 'Omba kipimo cha malaria leo. Usitumie dawa ya malaria bila kipimo kama kipimo kipo.' },
  diarrhoea: { en: 'Give ORS in small sips after each loose stool and keep feeding or breastfeeding. If the child vomits, wait 10 minutes and continue more slowly. Ask a health worker for zinc.', sw: 'Mpe ORS kidogo kidogo baada ya kila choo laini na endelea kumlisha au kumnyonyesha. Akitapika, subiri dakika 10 kisha endelea polepole. Muulize mhudumu wa afya kuhusu zinki.' },
  convulsions: { en: 'Lay the person on their side. Do not put anything in the mouth.', sw: 'Mlaze kwa ubavu. Usiweke kitu chochote mdomoni.' },
  longCough: { en: 'Ask for a TB test.', sw: 'Omba kipimo cha kifua kikuu (TB).' },
  bleeding: { en: 'Do not travel alone. Keep warm and lying down on the way if possible.', sw: 'Usisafiri peke yako. Kaa na joto na ulale njiani ikiwezekana.' },
  selfHarm: { en: 'Stay with the person, move dangerous items away, and get help from someone you trust now.', sw: 'Kaa na mtu huyo, ondoa vitu vya hatari, na tafuta msaada wa mtu unayemwamini sasa.' },
  newborn: { en: 'Keep the baby skin-to-skin and warm, and keep offering the breast on the way.', sw: 'Mweke mtoto ngozi kwa ngozi apate joto, na endelea kumpa titi njiani.' },
};

const fs = (slug) => `https://www.who.int/news-room/fact-sheets/detail/${slug}`;
export const CLAIMS = [
  { topic: 'Malaria', claim: 'You can tell it is malaria from the fever alone.', truth: false, why: 'Many illnesses cause fever. Only a test can confirm malaria, and treating the wrong illness wastes time.', url: fs('malaria') },
  { topic: 'Malaria', claim: 'Sleeping under an insecticide-treated net helps prevent malaria.', truth: true, why: 'The net blocks mosquitoes and the insecticide kills them. Pregnant women and young children need it most.', url: fs('malaria') },
  { topic: 'Child health', claim: 'A child with diarrhoea should stop eating and drinking.', truth: false, why: 'Stopping makes dehydration and malnutrition worse. Give more fluids, ORS and zinc, and keep feeding.', url: fs('diarrhoeal-disease') },
  { topic: 'Child health', claim: 'Babies under 6 months need water in hot weather.', truth: false, why: 'Breast milk already contains the water a baby needs. Extra water can bring infection.', url: fs('infant-and-young-child-feeding') },
  { topic: 'Medicines', claim: 'Antibiotics cure colds and flu.', truth: false, why: 'Colds and flu are caused by viruses. Antibiotics only work on bacteria, and misuse makes them stop working.', url: fs('antimicrobial-resistance') },
  { topic: 'TB', claim: 'TB can be cured with the right medicine.', truth: true, why: 'TB is curable when the full treatment is finished. Stopping early can lead to drug-resistant TB.', url: fs('tuberculosis') },
  { topic: 'HIV', claim: 'You can get HIV by sharing food or hugging.', truth: false, why: 'HIV does not spread through ordinary contact such as hugging, shaking hands or sharing food and water.', url: fs('hiv-aids') },
  { topic: 'HIV', claim: 'A pregnant woman with HIV can protect her baby with treatment.', truth: true, why: 'Taking antiretroviral treatment as advised greatly lowers the chance of passing HIV to the baby.', url: fs('hiv-aids') },
  { topic: 'Epilepsy', claim: 'Epilepsy is contagious or caused by a curse.', truth: false, why: 'Epilepsy is a brain condition and cannot be caught. Most people with it could live free of seizures with treatment.', url: fs('epilepsy') },
  { topic: 'Water', claim: 'Clear water is always safe to drink.', truth: false, why: 'Germs are invisible. Water from an unsafe source needs boiling, chlorine or a proper filter, even if it looks clean.', url: fs('drinking-water') },
  { topic: 'Cholera', claim: 'Most people with cholera can be treated with ORS.', truth: true, why: 'Prompt ORS treats most cases. Severe cases need drips urgently, because cholera can kill within hours.', url: fs('cholera') },
  { topic: 'Air', claim: 'Cooking smoke is unpleasant but harmless.', truth: false, why: 'Smoke from wood, charcoal and kerosene is linked to pneumonia in children, and to stroke, heart and lung disease.', url: fs('household-air-pollution-and-health') },
];

export const HOME = [
  { id: 'water', weight: 5, vulnerable: true, q: 'Is your drinking water piped and safe, or treated before drinking?', fix: 'Treat drinking water', how: 'Bring it to a rolling boil for 1 minute (3 minutes on high ground above about 2,000 m), cool it covered, and store it in a clean closed container. If you use chlorine, follow the dose on the packet. Boiling does not remove chemicals.' },
  { id: 'smoke', weight: 4, vulnerable: true, q: 'Do you cook outdoors, with good airflow, or with gas or electricity?', fix: 'Cut cooking smoke', how: 'Cook outside or beside an open window and door, use dry fuel, and keep babies and pregnant women away from the smoke. Never bring a charcoal stove into a room where people sleep: its gas can kill. Move to gas or electricity when you can.' },
  { id: 'nets', weight: 4, vulnerable: true, q: 'Does everyone sleep under a treated net, or is there no malaria where you live?', fix: 'Sleep under treated nets', how: 'If there are not enough nets, protect pregnant women and children under 5 first. Tuck the net in and repair holes. Ask your clinic about free nets.' },
  { id: 'standing', weight: 2, vulnerable: false, q: 'Is the area around your home free of standing water?', fix: 'Remove standing water', how: 'Once a week, empty or cover buckets, tyres and containers, and clear blocked drains.' },
  { id: 'soap', weight: 4, vulnerable: true, q: 'Is there soap and water near the toilet and the kitchen?', fix: 'Set up a handwashing spot', how: 'Hang a jug or tippy-tap with soap. Wash after the toilet, after cleaning a child, and before cooking, eating or feeding a child.' },
  { id: 'toilet', weight: 3, vulnerable: false, q: 'Does everyone use a toilet or latrine, including for children\'s stool?', fix: 'Keep stool away from people and water', how: 'Put children\'s stool in the latrine, cover the hole, and keep latrines away from wells and downhill from them.' },
  { id: 'rubbish', weight: 2, vulnerable: false, q: 'Is rubbish removed or buried, not burned near the home?', fix: 'Stop burning rubbish near home', how: 'Compost food waste, reuse or collect plastic, and bury what is left away from water. Burning plastic makes toxic smoke.' },
];

// National figures come from data/<country>.json (WHO). home = ids in HOME, who = people more at risk,
// only = shown only when the family has such a person.
export const RISKS = [
  { id: 'malaria', home: ['nets', 'standing'], who: ['pregnant', 'under5'], title: 'Malaria', fact: 'About {v} cases a year for every 1,000 people at risk in {place} ({y}).', act: 'Sleep under treated nets, and ask for a malaria test for any fever.' },
  { id: 'water', home: ['water', 'soap', 'toilet'], who: ['under5'], title: 'Diarrhoea from unsafe water', fact: 'About {v} in 100 people in {place} have at least basic drinking water ({y}).', act: 'Treat drinking water, wash hands with soap, and keep ORS at home.' },
  { id: 'fuel', home: ['smoke'], who: ['pregnant', 'under5'], title: 'Cooking smoke and breathing illness', fact: 'About {v} in 100 people in {place} cook mainly with clean fuel ({y}).', act: 'Cook with good airflow, and keep babies and pregnant women away from the smoke.' },
  { id: 'newborn', only: 'pregnant', home: [], who: ['pregnant'], title: 'A safe birth and first month', fact: 'About {v} in 1,000 newborns in {place} do not survive the first 28 days ({y}). Good care at birth prevents many of these deaths.', act: 'Plan to give birth at a health facility, and learn the danger signs for newborns.' },
  { id: 'stunting', only: 'under5', home: [], who: ['under5'], title: 'Child growth', fact: 'About {v} in 100 children under 5 in {place} are too short for their age ({y}).', act: 'Give beans, eggs, milk or fish often, and have the child measured at the clinic.' },
  { id: 'measles', only: 'under5', home: [], who: ['under5'], title: 'Missed vaccines', fact: 'About {v} in 100 one-year-olds in {place} had a first measles vaccine ({y}).', act: 'Take the child\'s clinic card to the clinic and ask if any vaccine is missing.' },
  { id: 'tb', home: [], who: [], title: 'TB', fact: 'About {v} new cases a year for every 100,000 people in {place} ({y}).', act: 'If anyone coughs for 2 weeks or more, ask for a TB test.' },
];
