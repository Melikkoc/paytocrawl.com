import { test, expect } from '@playwright/test';
import { chapters, origin, home, reference } from '../src/data/portal';

test('documentation host serves every chapter, export and index separately from the main site',async({request})=>{
  const headers={host:'docs.paytocrawl.com'};
  for (const [path,entry] of [['/',home],['/docs',home],['/reference',reference]]) {
    const res=await request.get(path,{headers,maxRedirects:0});
    expect(res.headers().location).toBe(entry);
  }
  expect((await request.get('/products/analytics',{headers})).status()).toBe(404);
  expect((await request.get('/docs/missing',{headers})).status()).toBe(404);
  const moved=await request.get(home+'?test=1',{headers:{host:'paytocrawl.com'},maxRedirects:0});
  expect(moved.headers().location).toBe(origin+home+'?test=1');
  const sitemap=await (await request.get('/sitemap.xml',{headers})).text();
  const index=await (await request.get('/llms.txt',{headers})).text();
  expect(await (await request.get('/robots.txt',{headers})).text()).toContain(origin+'/sitemap.xml');
  const urls=chapters.map(c=>c.path);
  expect(new Set(urls).size).toBe(urls.length);
  for (const path of urls) {
    expect(sitemap).toContain('<loc>'+origin+path+'</loc>');
    expect(index).toContain(origin+path+'.md');
    const page=await request.get(path,{headers});
    expect(page.status(),path).toBe(200);
    const html=await page.text();
    expect(html).toContain('href="'+origin+path+'"');
    for(const [,target] of html.matchAll(/href="(\/(?:docs|reference)\/[^"]+)"/g)) {
      expect(urls,path).toContain(target.replace(/\.md$/,''));
    }
    const md=await request.get(path+'.md',{headers});
    expect(md.headers()['content-type']).toContain('text/markdown');
    expect(await md.text()).toMatch(/^# .+/);
  }
});

test('portal navigation, search, theme and live console',async({page,baseURL,browserName})=>{
  const errors:string[]=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  if(browserName==='chromium') {
    const local=new URL(baseURL!);
    local.hostname='docs.localhost';
    await page.goto(local.href);
    await expect(page).toHaveURL(local.origin+home);
  } else await page.goto(home);
  await page.getByRole('button',{name:'Toggle Integrations'}).click();
  await page.getByRole('link',{name:'Cloudflare',exact:true}).click();
  await expect(page.locator('h1')).toHaveText('Cloudflare');
  await page.locator('#theme').click();
  const theme=await page.locator('html').getAttribute('data-theme');
  await page.keyboard.press('Control+k');
  const search=page.locator('#find input');
  await search.fill('quickstart');
  await search.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toHaveText('Quickstart');
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme!);
  await page.getByRole('link',{name:'API Reference',exact:true}).click();
  await page.getByRole('button',{name:'Python'}).click();
  await page.locator('#request input[name=reads]').fill('100000');
  await expect(page.locator('#request code').first()).toContainText('urllib.request');
  await page.getByRole('button',{name:'Try It!'}).click();
  await expect(page.locator('[data-api-output]')).toContainText('"grossCents": 50000');
  expect(errors).toEqual([]);
});

test('chapter links expand and collapse smoothly and skip keyboard focus when closed',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(home);
  const toggle=page.getByRole('button',{name:'Toggle Integrations'});
  const links=page.locator('#sub-integrations');
  for(const expanded of [true,false]) {
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded',String(expanded));
    await expect(links).toHaveJSProperty('inert',!expanded);
    await links.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
    await expect(links).toBeVisible({visible:expanded});
  }
  await links.locator('a').first().evaluate(link=>link.focus());
  await expect(toggle).toBeFocused();
});

test('one mobile drawer contains every guide and API chapter',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto(home);
  const trigger=page.getByRole('button',{name:'Open menu'});
  const menu=page.getByRole('dialog',{name:'Documentation menu'});
  await expect(page.locator('.mast [data-open="menu"]')).toHaveCount(1);
  await expect(page.getByRole('button',{name:/Guides|API Reference/})).toHaveCount(0);
  await trigger.click();
  await expect(menu.locator('.tree a')).toHaveCount(chapters.length);
  await menu.getByText('Step 1: Verify Property').click();
  await expect(page.locator('h1')).toContainText('Verify Property');
  await trigger.click();
  await menu.locator('a[href="'+reference+'"]').click();
  await expect(page.locator('h1')).toContainText('estimate.json');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await trigger.click();
  await expect(menu.locator('[aria-current]')).toBeInViewport();
  await expect(menu.getByText('Error responses')).toBeVisible();
  await expect(menu.getByText('Getting Started')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.setViewportSize({width:1200,height:800});
  await expect(menu).not.toBeVisible();
  await expect(page.locator('.rail').getByText('Error responses')).toBeVisible();
  await expect(page.locator('.rail').getByText('Getting Started')).toBeHidden();
});
