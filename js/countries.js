// Emergency numbers were checked against news and programme reports on CHECKED.
// Test-dial or confirm each with its operator before release, and re-check every few months.
export const CHECKED = '2026-12-29';
export const COUNTRIES = {
  ke: {
    name: 'Kenya', region: 'County',
    ambulance: { number: '922', note: 'National ambulance line, launched August 2026. Reported free from any network.' },
    others: [['999', 'Police and general emergency (112 also works)'], ['1199', 'Kenya Red Cross']],
    cover: {
      title: 'Paying for care in Kenya (SHA)',
      points: [
        'In an emergency, go or call 922 first. The government says ambulance transport and the first 24 hours of emergency treatment are covered, even if you are not registered.',
        'Basic care at public dispensaries and health centres (levels 2 and 3) is paid for by the Primary Healthcare Fund.',
        'Giving birth at a level 2 or 3 facility is free for people registered with SHA, under rules announced in 2026.',
        'Register free by dialling *147#.',
      ],
    },
  },
  ug: {
    name: 'Uganda', region: 'District',
    ambulance: { number: '912', note: 'The official ambulance number, but it may not answer in every district. Save your nearest hospital\'s number too.' },
    others: [['999', 'Police and general emergency (112 also works)']],
  },
  tz: {
    name: 'Tanzania', region: 'District',
    ambulance: { number: '115', note: 'Free m-mama transport line, mainly for pregnant women, new mothers and newborns.' },
    others: [['112', 'Police and general emergency']],
  },
  rw: {
    name: 'Rwanda', region: 'District',
    ambulance: { number: '912', note: 'National ambulance service (SAMU).' },
    others: [['112', 'Police and general emergency']],
  },
};
