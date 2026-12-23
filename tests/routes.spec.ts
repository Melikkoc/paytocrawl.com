import { test,expect } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { issues,whitepaper } from '../src/data/research';
import { profiles } from '../src/data/network';

test('every page is served by Node with its own canonical URL and the security policy',async({request})=>{
  const paths=readdirSync('dist/client',{recursive:true})
    .map(name=>name.toString().replaceAll('\\','/'))
    .filter(name=>name.endsWith('index.html'))
    .map(name=>'/'+name.replace(/\/?index\.html$/,''));
  expect(paths).toEqual(expect.arrayContaining(['/','/network','/products','/solutions','/trends']));
  expect(paths.filter(path=>path.startsWith('/network/')).sort()).toEqual(profiles.map(p=>p.href).sort());
  const failures:string[]=[];
  const workers=Array.from({length:6},async()=>{
    for(;;){
      const path=paths.pop();
      if(!path)break;
      const response=await request.get(path,{maxRedirects:0});
      const csp=response.headers()['content-security-policy']||'';
      if(response.status()!==200)failures.push(path+' HTTP '+response.status());
      if(!csp.includes("frame-ancestors 'none'")||csp.includes('unsafe-inline'))failures.push(path+' policy');
      if(!(await response.text()).includes('rel="canonical" href="https://paytocrawl.com'+path+'"'))failures.push(path+' canonical');
      await response.dispose();
    }
  });
  await Promise.all(workers);
  expect(failures).toEqual([]);
});

test('legacy links land on internal product, solution, report and support pages',async({request})=>{
  const redirects=[
    ['/agent-site-for-brands/','/products/agent-cms'],
    ['/whitepaper/agent-sites/','/white-paper'],
    ['/state-of-the-bots/','/reports'],
    ['/faqs/','/faq'],['/contact/','/contact-us'],['/workspace','/workspace/analytics'],
    ['/solutions/marketers','/solutions/brands'],
    ['/solutions/?audience=marketers','/solutions/brands#brands'],
    ['/solutions/?audience=commerce&ref=guide','/solutions/commerce?ref=guide#commerce'],
    ['/solutions?audience=publishers','/solutions/publishers#publishers'],
    ['/analytics/?ref=network','/products/analytics?ref=network'],
    ...['analytics','agent-site','agent-cms','bot-paywall','content-controls','scraper-audit','licensed-rag']
      .map(slug=>['/'+slug+'/','/products/'+slug]),
    ...issues.map(issue=>['/state-of-the-bots/'+issue.slug+'/',issue.path]),
  ];
  for(const [url,to] of redirects){
    const res=await request.get(url,{maxRedirects:0});
    expect(res.status(),url).toBe(301);
    expect(res.headers().location,url).toBe(to);
    expect((await request.get(to)).status(),to).toBe(200);
  }
  expect((await request.get('/solutions?audience=other',{maxRedirects:0})).status()).toBe(200);
});

test('all research downloads are served as PDF and CSV files with matching totals',async({request})=>{
  for(const path of [whitepaper.pdf,...issues.map(issue=>issue.pdf)]){
    const file=await request.get(path);
    expect(file.status(),path).toBe(200);
    expect(file.headers()['content-type'],path).toContain('application/pdf');
    expect((await file.body()).subarray(0,5).toString('ascii')).toBe('%PDF-');
  }
  for(const issue of issues){
    const file=await request.get(issue.csv);
    expect(file.status(),issue.csv).toBe(200);
    expect(file.headers()['content-type']).toContain('text/csv');
    const [head,row]= (await file.text()).trim().split(/\r?\n/).map(line=>line.split(','));
    expect(head.length).toBe(row.length);
    expect(row[0]).toBe(issue.slug);
    expect(row[1]).toBe('illustrative');
    const buckets=row.slice(2,8).map(Number);
    const [reads,visits,paid,rate,gross]=row.slice(8).map(Number);
    expect(buckets).toEqual(issue.buckets);
    expect(buckets.reduce((sum,n)=>sum+n,0)).toEqual(reads);
    expect(visits).toBe(issue.referrals);
    expect(paid).toBe(issue.paid);
    expect(paid).toBeLessThanOrEqual(reads);
    expect(rate).toBe(issue.rate);
    expect(paid*rate/100000).toBeCloseTo(gross,2);
  }
});

test('social images are available for every indexed page without client scripting',async({request})=>{
  const sitemap=await (await request.get('/sitemap.xml')).text();
  const paths=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),entry=>new URL(entry[1]).pathname);
  for(const path of paths){
    const file=path==='/'?'/social-card.png':'/social'+path+'.jpg';
    const reply=await request.get(file);
    expect(reply.status(),path).toBe(200);
    expect(reply.headers()['content-type'],path).toContain(path==='/'?'image/png':'image/jpeg');
    expect((await reply.body()).byteLength).toBeGreaterThan(2000);
    await reply.dispose();
  }
});

for(const width of [1440,390]) {
  test('navigation links work from subpages at '+width+'px',async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/products/agent-cms');
    const nav=page.locator('#primary');
    if(width<1024)await page.locator('.mobile-toggle summary').click();
    await nav.locator('summary').filter({hasText:'Resources'}).click();
    await nav.locator('a[href="/bot-index"]').click();
    await expect(page).toHaveURL(/\/bot-index$/);
    await expect(nav.locator('a[href="/bot-index"]')).toHaveAttribute('aria-current','page');
    await page.locator('footer a[href="/reports"]').click();
    await expect(page).toHaveURL(/\/reports$/);
    await expect(page.locator('h1')).toContainText('State of the Bots');
  });
}
