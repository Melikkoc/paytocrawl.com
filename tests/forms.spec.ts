import { test,expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';

const endpoint='/api/requests.json';
const sample={kind:'demo',email:'demo@local.example',firstName:'Sam',lastName:'Sample',company:'Local Example'};

test('rejects invalid submissions, excess fields, cross-origin submissions and non-POST requests', async ({request})=>{
  for(const invalid of [{},{email:'invalid',kind:'feedback'},{...sample,email:'no-domain'},{...sample,company:'   '},
    {...sample,website:'unexpected'},{...sample,lastName:'Name\nLine'},{...sample,custom:'extra'},{...sample,kind:'unknown'}]) {
    expect((await request.post(endpoint,{data:invalid})).status()).toBe(400);
  }
  expect((await request.post(endpoint,{data:sample,headers:{Origin:'https://site.example'}})).status()).toBe(403);
  expect((await request.post(endpoint,{data:'text message',headers:{'content-type':'text/plain'}})).status()).toBe(415);
  expect((await request.post(endpoint,{data:{...sample,company:'X'.repeat(8500)}})).status()).toBe(413);
  expect((await request.get(endpoint)).status()).toBe(405);
  expect((await request.get('/.data/requests.sqlite')).status()).toBe(404);
});

test('server persists each valid request once and returns a receipt without personal data', async({request})=>{
  const key=randomUUID();
  for(let i=0;i<2;i++){
    const res=await request.post(endpoint,{data:{...sample,key}});
    expect(res.status(), await res.text()).toBe(201);
    expect(res.headers()['cache-control']).toBe('no-store');
    expect(await res.json()).toMatchObject({reference:key.slice(0,8),saved:true});
    expect(await res.text()).not.toContain(sample.email);
  }
  const conflict=await request.post(endpoint,{data:{...sample,key:key.toUpperCase(),company:'Different company'}});
  expect(conflict.status()).toBe(409);
  expect(await conflict.text()).not.toContain(sample.company);
  const db=new DatabaseSync(join(process.env.PTC_TEST_DIR!,'requests.sqlite'),{readOnly:true});
  try {
    const rows=db.prepare('SELECT * FROM requests WHERE id=?').all(key);
    expect(rows).toHaveLength(1);
    expect(JSON.parse(String(rows[0].payload))).toMatchObject(sample);
  } finally {db.close()}
});

for(const route of ['/contact-us?site=pioneer-daily','/book-a-demo','/feedback','/trends']){
  test('saves a sample through the '+route+' form',async({page})=>{
    await page.goto(route);
    const form=page.locator('[data-inbox]');
    await form.getByLabel('Email').fill(sample.email);
    if(route==='/feedback'){
      await form.getByLabel('Type').selectOption({label:'Feature request'});
      await form.getByLabel('Subject').fill('Sample only');
      await form.getByLabel('Details').fill('A test record from the local browser suite.');
      await form.getByLabel('Product').selectOption({label:'Network'});
    }else{
      await form.getByLabel('First name').fill(sample.firstName);
      await form.getByLabel('Last name').fill(sample.lastName);
      await form.getByLabel('Company name').fill(sample.company);
      if(route.includes('?'))await expect(form.getByLabel('Message')).toHaveValue(/pioneer-daily/);
    }
    const response=page.waitForResponse(r=>r.url().endsWith(endpoint));
    await form.locator('button').click();
    const res=await response;
    expect(res.status(), await res.text()).toBe(201);
    await expect(page.getByRole('heading',{name:'Request saved'})).toBeVisible();
    await expect(page.locator('[data-reference]')).toHaveText(/Reference [A-F0-9]{8}/);
  });
}

test('demo workspace requires no credentials and supports switching tools',async({page})=>{
  await page.goto('/sign-in');
  await expect(page.locator('input')).toHaveCount(0);
  await page.getByText('Continue as guest').click();
  await expect(page).toHaveURL(/workspace\/analytics/);
  await page.locator('[data-scope]').selectOption({label:'Germany'});
  await expect(page.locator('[data-total]')).toHaveText('46,000');
  await page.getByRole('link',{name:'Content Controls'}).click();
  await expect(page).toHaveURL(/workspace\/content-controls/);
  await expect(page.locator('[data-workspace]')).toHaveAttribute('data-workspace','content-controls');
  await expect(page.getByRole('link',{name:'View product'})).toHaveAttribute('href','/products/content-controls');
  await page.goBack();
  await expect(page.locator('[data-workspace]')).toHaveAttribute('data-workspace','analytics');
  await expect(page.locator('[data-scope]')).toHaveValue('Germany');
  await page.goForward();
  await expect(page.locator('[data-workspace]')).toHaveAttribute('data-workspace','content-controls');
});

test('a native form with JavaScript off returns an HTML receipt without personal information',async({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,javaScriptEnabled:false,viewport:{width:375,height:815}});
  try{
    await page.goto('/book-a-demo');
    const form=page.locator('[data-inbox]');
    await form.getByLabel('First name').fill(sample.firstName);
    await form.getByLabel('Last name').fill(sample.lastName);
    await form.getByLabel('Company name').fill(sample.company);
    await form.getByLabel('Email').fill(sample.email);
    const result=page.waitForResponse(r=>r.url().endsWith('/request-receipt'));
    await form.locator('button[type=submit]').click();
    const response=await result;
    expect(response.status()).toBe(201);
    expect(response.headers()['cache-control']).toBe('no-store');
    expect(response.headers()['x-robots-tag']).toBe('noindex');
    await expect(page.getByRole('heading',{name:'Request saved'})).toBeVisible();
    await expect(page.locator('article small')).toHaveText(/Reference [A-F0-9]{8}/);
    expect(await page.content()).not.toContain(sample.email);
    expect(await page.content()).not.toContain(sample.company);
  }finally{await page.close()}
});

test('native form errors use the same validation without reflecting submitted fields',async({request,baseURL})=>{
  const foreign=await request.post('/request-receipt',{
    headers:{Origin:'https://other.example','Sec-Fetch-Site':'cross-site'},
    form:sample,
  });
  expect(foreign.status()).toBe(403);
  const res=await request.post('/request-receipt',{
    headers:{Origin:baseURL!,'Sec-Fetch-Site':'same-origin'},
    form:{...sample,company:'   '},
  });
  expect(res.status()).toBe(400);
  expect(res.headers()['cache-control']).toBe('no-store');
  const content=await res.text();
  expect(content).toContain('Request not saved');
  expect(content).not.toContain(sample.email);
  const direct=await request.get('/request-receipt',{maxRedirects:0});
  expect(direct.status()).toBe(303);
  expect(direct.headers().location).toBe('/contact-us');
});
