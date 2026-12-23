import { test, expect } from '@playwright/test';
import { sites, totals } from '../src/data/analytics';

const endpoint = '/api/estimate.json';

test('all example markets add up to the per-platform totals', () => {
  for (const period of [0,1]) {
    const sample = totals(period);
    for (const key of ['reads','referrals'] as const) {
      expect(sites.reduce((sum,site) => sum + site[key][period],0)).toEqual(sample[key]);
    }
    expect(sample.ratio).toBe(200);
  }
});

test('prerenders an indexable homepage with consistent metadata and no client scripts required', async ({ browser, baseURL, request }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  const result = await page.goto(baseURL + '/');
  expect(result?.status()).toBe(200);
  const headers = result!.headers();
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['content-security-policy']).not.toContain('unsafe-inline');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['content-encoding']).toMatch(/^(br|gzip)$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('agentic internet');
  await expect(page.getByText('Publish directly from Agent CMS')).toBeAttached();
  await expect(page.locator('footer')).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://paytocrawl.com/');
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /AI crawler traffic/);
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data['@graph'].map((node: Record<string, string>) => node['@type'])).toEqual([
    'Organization', 'WebSite', 'WebPage', 'WebApplication',
  ]);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const indexed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url])=>url);
  expect(new Set(indexed).size).toEqual(indexed.length);
  expect(indexed.length).toBeGreaterThan(55);
  for (const path of ['/','/products/analytics','/solutions/publishers','/docs','/network','/blog','/reports','/team']) {
    expect(indexed).toContain('https://paytocrawl.com'+path);
  }
  expect(indexed.filter(url=>/\/(sign-in|workspace|legal|network\/|api\/)/.test(url))).toEqual([]);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://paytocrawl.com/sitemap.xml');
  const summary = await (await request.get('/llms.txt')).text();
  const anchors = [...summary.matchAll(/\/#([\w-]+)/g)];
  expect(anchors.length).toBeGreaterThan(4);
  for (const [,anchor] of anchors) await expect(page.locator('#' + anchor)).toHaveCount(1);
  for (const image of ['social-card.png', 'brand.png', 'apple-touch-icon.png', 'arc-one.svg', 'favicon.svg', 'letterpress.svg', 'stack.svg']) {
    const file = await request.get('/' + image);
    expect(file.ok()).toBeTruthy();
    expect(file.headers()['content-type']).toMatch(/^image\//);
  }
  await page.close();
});

test('homepage actions lead to working pages, and unknown routes return 404s', async ({ page, request }) => {
  await page.goto('/');
  const links = await page.locator('a').evaluateAll(nodes => nodes.map(node => [node.getAttribute('href')!, node.getAttribute('rel') ?? '']));
  const routes = new Set<string>();
  for (const [url, rel] of links) {
    if (url === '/') continue;
    if (url.startsWith('#')) {
      await expect(page.locator(url)).toHaveCount(1);
    } else {
      expect(url).toMatch(/^\/[a-z][a-z\/-]*$/);
      expect(rel).not.toContain('nofollow');
      routes.add(url);
    }
  }
  expect(routes.size).toBeGreaterThan(23);
  for (const route of routes) {
    const response = await request.get(route);
    expect(response.status(),route).toBe(200);
    const origin = route.startsWith('/docs/') ? 'https://docs.paytocrawl.com' : 'https://paytocrawl.com';
    expect(await response.text()).toContain('href="'+origin+route+'"');
  }
  for(const path of ['/missing-page','/network/missing','/products/missing','/blog/missing']) {
    expect((await request.get(path)).status(),path).toBe(404);
  }
});

test('calculates gross USD in integer cents at both bounds and for the sample month', async ({request}) => {
  for (const [reads,rateCents,grossCents] of [[10_000,50,500],[180_000,500,90_000],[1_000_000,2500,2_500_000]]) {
    const response = await request.get(endpoint, { params: { reads, rateCents } });
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toContain('s-maxage=3600');
    expect(response.headers()['x-robots-tag']).toBe('noindex');
    expect(await response.json()).toEqual({reads,rateCents,grossCents,unit:1000,currency:'USD'});
  }
  const head = await request.head(endpoint + '?reads=180000&rateCents=500');
  expect(head.status()).toBe(200);
  expect((await head.body()).byteLength).toBe(0);
});

test('rejects unsupported, ambiguous and out-of-range estimates', async ({request}) => {
  for (const query of [
    '', 'reads=10000', 'reads=0&rateCents=500', 'reads=9999999&rateCents=500',
    'reads=12500&rateCents=500', 'reads=10000&rateCents=2501', 'reads=1e5&rateCents=500',
    'reads=10000&rateCents=55', 'reads=10000&rateCents=-50', 'reads=10000&rateCents=0',
    'reads=10000&rateCents=50&rateCents=500', 'reads=10000&rateCents=50&other=true',
  ]) {
    const response = await request.get(endpoint + '?' + query);
    expect(response.status(),query).toBe(400);
    expect(response.headers()['cache-control']).toBe('no-store');
    expect((await response.json()).error).toContain('supported');
  }
  const post = await request.post(endpoint);
  expect(post.status()).toBe(405);
  expect(post.headers().allow).toBe('GET, HEAD');
});
