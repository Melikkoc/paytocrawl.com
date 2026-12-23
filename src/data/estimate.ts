export const usage = { min: 10000, max: 1000000, step: 10000, value: 180000 };
export const rate = { min: 50, max: 2500, step: 50, value: 500 };

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function estimate(reads: number, rateCents: number) {
  // The range uses multiples of 1,000 reads, so billing units and cents are integers.
  const grossCents = (reads / 1000) * rateCents;
  return { reads, rateCents, grossCents, currency: 'USD', unit: 1000 };
}

export function asMoney(cents: number) {
  return usd.format(cents / 100);
}
