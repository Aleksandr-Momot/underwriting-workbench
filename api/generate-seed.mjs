// Deterministic seed generator: `npm run seed` rewrites seed.json at the repo root.
import { writeFileSync } from 'node:fs';

let state = 42;
const rnd = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const int = (min, max) => Math.floor(rnd() * (max - min + 1)) + min;
const pad = (n) => String(n).padStart(2, '0');

const names = [
  'Acme Logistics', 'Birchwood Foods', 'Cobalt Manufacturing', 'Delta Freight', 'Evergreen Health',
  'Fulton Construction', 'Granite Energy', 'Harbor Marine', 'Ironclad Security', 'Juniper Retail',
  'Keystone Metals', 'Lumen Software', 'Meridian Hotels', 'Northwind Traders', 'Orion Aerospace',
  'Pioneer Agriculture', 'Quartz Mining', 'Redwood Timber', 'Summit Pharma', 'Titan Automotive',
  'Union Textiles', 'Vertex Biotech', 'Westside Dental', 'Zenith Airlines',
];
const owners = ['Olivia Carter', 'Liam Johnson', 'Emma Davis', 'Noah Wilson', 'Ava Martinez'];
const segments = ['Enterprise', 'Mid-Market', 'Small Business'];
const statuses = ['Active', 'At Risk', 'Pending', 'Lapsed'];
const triages = ['High', 'Medium', 'Low'];
const lobs = ['Property', 'Casualty', 'Cyber', 'Marine', 'Auto'];
const policyStatuses = ['Active', 'Pending', 'Expired', 'Cancelled'];

const accounts = names.map((name, i) => ({
  id: i + 1,
  name,
  status: statuses[i % 4 === 3 ? 3 : int(0, 2)],
  segment: pick(segments),
  owner: pick(owners),
  triage: pick(triages),
  region: pick(['North America', 'EMEA', 'APAC']),
  premium: int(80, 950) * 1000,
  healthScore: int(35, 98),
  lastContact: `2026-${pad(int(9, 11))}-${pad(int(1, 28))}`,
  email: `contact@${name.toLowerCase().replace(/[^a-z]+/g, '')}.com`,
  broker: pick(['Marsh', 'Aon', 'WTW', 'Gallagher']),
  winnability: int(30, 95),
}));

const policies = [];
accounts.forEach((acc) => {
  const count = int(2, 4);
  for (let i = 0; i < count; i++) {
    const year = int(2025, 2026);
    const month = int(1, 12);
    policies.push({
      id: policies.length + 1,
      accountId: acc.id,
      policyNo: `POL-${String(acc.id).padStart(3, '0')}-${String(i + 1).padStart(3, '0')}`,
      lob: pick(lobs),
      premium: int(10, 300) * 1000,
      status: pick(policyStatuses),
      effective: `${year}-${pad(month)}-01`,
      expiration: `${year + 1}-${pad(month)}-01`,
    });
  }
});

const workTypes = ['Renewal', 'New Quote', 'Compliance Review', 'Endorsement', 'Claims Follow-up'];
const buckets = ['mine', 'team', 'escalated'];
const workQueue = Array.from({ length: 36 }, (_, i) => {
  const acc = accounts[i % accounts.length];
  return {
    id: i + 1,
    type: pick(workTypes),
    priority: pick(triages),
    account: acc.name,
    accountId: acc.id,
    due: `2026-12-${pad(int(1, 28))}`,
    bucket: buckets[i % 3],
  };
});

const goals = [
  { id: 1, label: 'Premium Written', current: 7.4, target: 10, unit: 'M USD' },
  { id: 2, label: 'Retention Rate', current: 86, target: 92, unit: '%' },
  { id: 3, label: 'New Accounts', current: 9, target: 20, unit: '' },
  { id: 4, label: 'Quote Turnaround', current: 28, target: 30, unit: 'h' },
];

const news = [
  { id: 1, title: 'Commercial property rates climb 6% in Q4 as reinsurers tighten capacity', source: 'Insurance Journal', publishedAt: '2026-12-02T08:30:00Z' },
  { id: 2, title: 'Cyber losses prompt carriers to revisit aggregate exposure limits', source: 'Reuters', publishedAt: '2026-12-01T14:10:00Z' },
  { id: 3, title: 'Regulators propose new disclosure rules for marine underwriters', source: "Lloyd's List", publishedAt: '2026-11-30T09:45:00Z' },
  { id: 4, title: 'Winter storm outlook raises catastrophe-loss concerns across the Midwest', source: 'Bloomberg', publishedAt: '2026-11-29T17:20:00Z' },
  { id: 5, title: 'Mid-market demand for parametric cover keeps growing', source: 'Artemis', publishedAt: '2026-11-28T11:05:00Z' },
];

const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const performance = [];
const winnability = [];
const messages = [];
const compliance = [];
const recommendations = [];
accounts.forEach((acc) => {
  months.forEach((month, idx) => {
    performance.push({
      id: performance.length + 1,
      accountId: acc.id,
      month,
      order: idx,
      premium: int(20, 120) * 1000,
      lossRatio: int(35, 85),
    });
  });
  ['Pricing fit', 'Appetite match', 'Relationship', 'Competition', 'Timing'].forEach((factor) => {
    winnability.push({ id: winnability.length + 1, accountId: acc.id, factor, score: int(30, 95) });
  });
  [
    ['Loss runs received', 'Complete'],
    ['KYC / Sanctions check', pick(['Complete', 'Pending'])],
    ['Broker agreement', pick(['Complete', 'Expired'])],
    ['Financial statements', pick(['Complete', 'Pending', 'Missing'])],
  ].forEach(([item, status]) => {
    compliance.push({ id: compliance.length + 1, accountId: acc.id, item, status });
  });
  [
    'Offer a multi-year agreement to improve retention.',
    'Request updated loss runs before the next renewal.',
    'Bundle cyber coverage to increase wallet share.',
  ].forEach((text) => {
    recommendations.push({ id: recommendations.length + 1, accountId: acc.id, text });
  });
  [
    ['Olivia Carter', 'Sent the renewal proposal to the broker, awaiting feedback.', true],
    [`${acc.broker} team`, 'Thanks! We need a revised premium for the property schedule.', false],
    ['Olivia Carter', 'Revised terms attached. Please confirm by Friday.', true],
  ].forEach(([author, body, attach], idx) => {
    messages.push({
      id: messages.length + 1,
      accountId: acc.id,
      author,
      body,
      sentAt: `2026-11-${pad(10 + idx * 3)}T10:00:00Z`,
      attachments: attach ? [`renewal-terms-v${idx + 1}.pdf`] : [],
    });
  });
});

writeFileSync(
  new URL('../seed.json', import.meta.url),
  JSON.stringify({ accounts, policies, workQueue, goals, news, performance, winnability, compliance, recommendations, messages }, null, 2),
);
console.log(`seed.json: ${accounts.length} accounts, ${policies.length} policies`);
