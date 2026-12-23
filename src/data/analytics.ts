// The same example traffic powers the dashboard, question examples and licensing calculator.
// In thousands, with daily buckets for the week and five-day buckets for the month.
export const agents = [
  { title: 'OpenAI', bot: 'OAI-SearchBot', samples: [[10,18,14,22,17,18,21], [54,67,61,97,96,105]], referrals: [600, 2400] },
  { title: 'Anthropic', bot: 'Claude-SearchBot', samples: [[7,11,9,13,8,11,13], [51,45,38,53,75,63]], referrals: [420, 1900] },
  { title: 'Perplexity', bot: 'PerplexityBot', samples: [[8,7,5,8,10,6,4], [31,35,28,44,32,25]], referrals: [180, 700] },
].map(agent => ({
  ...agent,
  reads: agent.samples.map(values => values.reduce((total,n) => total + n * 1000, 0)),
}));

export const sites = [
  { code: 'US', name: 'United States', reads: [116000,498000], referrals: [592,2500] },
  { code: 'UK', name: 'United Kingdom', reads: [78000,320000], referrals: [360,1495] },
  { code: 'DE', name: 'Germany', reads: [46000,182000], referrals: [248,1005] },
];

export function plot(samples: number[]) {
  const max = Math.max(...samples), min = Math.min(...samples);
  const points = samples.map((value,i) => ({
    x: Math.round(200 * i / (samples.length - 1)),
    y: Math.round(51 - 43 * (value - min) / Math.max(1, max - min)),
  }));
  const d = points.map(({x,y},i) => {
    if (!i) return 'M0 ' + y;
    const prev = points[i-1];
    const mid = Math.round((prev.x+x)/2);
    return 'C' + mid + ' ' + prev.y + ' ' + mid + ' ' + y + ' ' + x + ' ' + y;
  }).join('');
  return { points, d };
}

export const rankings = [
  { name: 'Arc One', path: '/headphones/arc-one', reads: [64000, 272000] },
  { name: 'Compare models', path: '/compare', reads: [52000, 191000] },
  { name: 'Store availability', path: '/inventory', reads: [33600, 128000] },
];

export const sessions = [
  ['200', 'OK', 'Agent Site', '/headphones/arc-one'],
  ['404', 'Not Found', 'Main site', '/stock'],
  ['403', 'Forbidden', 'Main site', '/members'],
  ['200', 'OK', 'Agent Site', '/inventory/arc-one'],
];

export const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
export function totals(period: number) {
  const reads = agents.reduce((sum, item) => sum + item.reads[period], 0);
  const referrals = agents.reduce((sum, item) => sum + item.referrals[period], 0);
  return { reads, referrals, ratio: Math.round(reads / referrals) };
}
