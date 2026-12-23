// Timestamps are offsets into the recording, independent of the playback speed.
export const sessionDuration = 41 * 60 + 28;
export const sessionStart = 7 * 60 + 14;
export function sessionTime(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}

const requests: [start: number, method: string, path: string, status: number][] = [
  [0,    'GET',  '/headphones',         200],
  [145,  'GET',  '/headphones/arc-one', 200],
  [260,  'GET',  '/arc-one/pricing',    200],
  [540,  'GET',  '/api/arc-one/specs',  200],
  [705,  'GET',  '/arc-one/finishes',   200],
  [880,  'POST', '/api/price-match',    403],
  [1065, 'GET',  '/compare',            200],
  [1350, 'GET',  '/api/offers',         429],
  [1465, 'GET',  '/stores/central',     200],
  [1740, 'GET',  '/stores/riverside',   200],
  [1855, 'POST', '/api/reservations',   401],
  [2170, 'GET',  '/api/stock',          429],
  [2350, 'GET',  '/inventory/arc-one',  200],
];

let page = '';
export const sessionSteps = requests.map(([start, method, path, status], index) => {
  if (status === 200 && !path.startsWith('/api/')) page = path;
  const end = requests[index + 1]?.[0] ?? sessionDuration;
  const recorded = 'Oct 25, 12:' + String(9 + Math.floor(start / 60)).padStart(2, '0') + ' PM';
  const tone = status === 200 ? 'positive' : status === 429 ? 'limited' : 'negative';
  return { start, seconds: end - start, method, path, status, tone, recorded, page };
});
export const initialStep = sessionSteps.findLastIndex(step => step.start <= sessionStart);
