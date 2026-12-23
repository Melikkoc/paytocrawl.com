import { test,expect } from '@playwright/test';
import { issues,format } from '../src/data/research';
import { productFor } from '../src/data/products';

test('publisher windows meet the next section without a gap or clipped terminal text',async({page})=>{
  await page.goto('/products/agent-site');
  await page.evaluate(()=>document.fonts.ready);
  for(const width of [320,390,493,540,541,768,1024,1467,1920]){
    await page.setViewportSize({width,height:900});
    const layout=await page.locator('.twins').evaluate(root=>{
      const rect=(selector:string)=>root.querySelector(selector)!.getBoundingClientRect();
      const terminal=rect('.machine');
      const command=rect('.command');
      return {
        gap:Math.abs(root.getBoundingClientRect().bottom-terminal.bottom),
        bottom:terminal.bottom-command.bottom,
        right:terminal.right-command.right,
        offset:Math.abs(terminal.bottom-rect('.human').bottom),
        sideBySide:terminal.left>=rect('.times table').right-1 && terminal.top<rect('.human').top
      };
    });
    expect(layout.gap).toBeLessThan(1);
    expect(layout.bottom).toBeGreaterThan(0);
    expect(layout.right).toBeGreaterThan(0);
    expect(layout.offset).toBeLessThan(1);
    expect(layout.sideBySide).toBe(true);
  }
});

test('the configurator updates both the storefront and the machine-readable view',async({page})=>{
  await page.goto('/products/agent-cms');
  await expect(page.locator('[data-price]')).toHaveText('$249');
  await page.locator('[data-finish]').selectOption({label:'Cobalt'});
  await page.locator('[data-bundle]').selectOption({label:'Travel case'});
  await expect(page.locator('[data-price]')).toHaveText('$294');
  await expect(page.locator('[data-usd]')).toHaveText('294.00 USD');
  await expect(page.locator('.twins [data-selected]')).toHaveText('Cobalt');
  await expect(page.locator('.twins [data-pack]')).toHaveText('Travel case');
  for(const width of [320,390,493,730,731]){
    await page.setViewportSize({width,height:844});
    const fits=await page.locator('.twins').evaluate(root=>{
      const store=root.querySelector('.human')!.getBoundingClientRect();
      const agent=root.querySelector('.machine')!.getBoundingClientRect();
      return store.right<=agent.left && Math.abs(store.top-agent.top)<1 &&
        [...root.querySelectorAll('select,.code-choice')].every(el=>el.clientWidth>=el.scrollWidth-1);
    });
    expect(fits).toBe(true);
  }
});

test('the CMS keeps drafts separate, previews plain text and runs a sample benchmark',async({page})=>{
  await page.goto('/products/agent-cms#editor');
  const draft=page.locator('[data-draft]');
  const audience=page.locator('[data-audience]');
  const answer=page.locator('[data-response]');
  const publish=page.locator('[data-publish]');
  const initial=await draft.inputValue();
  const custom='Up to 36 hours <b>with noise cancellation</b>.';
  await draft.fill('');
  await expect(publish).toBeDisabled();
  await draft.fill(custom);
  await expect(answer).toHaveText(custom);
  await expect(answer.locator('b')).toHaveCount(0);
  await publish.click();
  await expect(page.locator('[data-state]')).toHaveText('Published in demo');
  await expect(publish).toBeDisabled();
  await audience.selectOption({label:'ChatGPT'});
  await expect(draft).not.toHaveValue(custom);
  await draft.fill('Travel time');
  await audience.selectOption({index:0});
  await expect(draft).toHaveValue(custom);
  await expect(publish).toBeDisabled();
  await page.locator('[data-revert]').click();
  await expect(draft).toHaveValue(initial);
  await audience.selectOption({label:'ChatGPT'});
  await expect(draft).toHaveValue('Travel time');
  await page.locator('[data-run]').click();
  await expect(page.locator('[data-run-result]')).toHaveText('3 of 3 sample steps passed');
  await expect(page.locator('[data-pass].positive')).toHaveCount(3);
});

test('analytics scopes and the carousel change the visible data',async({page})=>{
  await page.goto('/products/analytics');
  const preview=page.locator('#preview');
  await expect(preview.locator('.eyebrow')).toHaveText('Analytics');
  for(const [name,path] of [['Book a demo','/book-a-demo'],['Sign in','/sign-in'],['Read the docs','/docs']]) {
    await expect(preview.getByRole('link',{name,exact:true})).toHaveAttribute('href',path);
  }
  const panel=page.locator('[data-workspace]');
  await panel.locator('[data-scope]').selectOption({label:'Germany'});
  await expect(panel.locator('[data-total]')).toHaveText('46,000');
  await expect(panel.locator('[data-refs]')).toHaveText('248');
  await expect(panel.locator('[data-series]:visible')).toHaveCount(1);
  const deck=page.getByRole('region',{name:'Analytics examples'});
  const offset=()=>deck.locator('.gallery-window').evaluate(el=>el.scrollLeft);
  await deck.locator('.gallery-window').press('ArrowRight');
  await expect.poll(offset).toBeGreaterThan(50);
  await deck.locator('.gallery-window').press('ArrowLeft');
  await expect.poll(offset).toBeLessThan(2);
});

test('switching demos changes the product page around a stationary header and dashboard',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/products/licensed-rag');
  await page.evaluate(()=>document.fonts.ready);
  const demo=page.locator('[data-workspace]');
  await demo.evaluate(el=>scrollBy({top:el.getBoundingClientRect().top-105,behavior:'instant'}));
  await expect(page.locator('.site-header.floating .nav-shell')).toHaveCSS('height','66px');
  await page.locator('.nav-shell').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
  const position=()=>page.evaluate(()=>({
    header:document.querySelector('.nav-shell')!.getBoundingClientRect().toJSON(),
    frame:document.querySelector('[data-workspace] .shell')!.getBoundingClientRect().top,
  }));
  const before=await position();
  await demo.getByRole('switch',{name:'Archive license'}).check();
  for(const tool of ['analytics','content-controls','bot-paywall','scraper-audit','licensed-rag']) {
    const product=productFor(tool);
    await demo.locator('[data-tool="'+tool+'"]').click();
    await expect(page).toHaveURL('/products/'+tool+'#preview');
    await expect(page.locator('h1')).toHaveText(product.title);
    await expect(page.locator('#closing-title')).toHaveText(product.close);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://paytocrawl.com/products/'+tool);
    await expect(page.locator('.site-header [aria-current=page]')).toHaveAttribute('href','/products/'+tool);
    await expect(demo).toHaveAttribute('data-workspace',tool);
    await expect(demo.locator('[data-board]:visible')).toHaveAttribute('data-board',tool);
    const after=await position();
    expect(after.header).toEqual(before.header);
    expect(Math.abs(after.frame-before.frame)).toBeLessThan(1);
    expect(await page.locator('.nav-shell,.ws-top,.portal .shell,.rail').evaluateAll(nodes=>
      nodes.flatMap(node=>node.getAnimations().map(a=>a.playState)))).toEqual([]);
  }
  await expect(demo.getByRole('switch',{name:'Archive license'})).toBeChecked();
  await page.goBack();
  await expect(page.locator('h1')).toHaveText(productFor('scraper-audit').title);
  await expect(demo).toHaveAttribute('data-workspace','scraper-audit');
  expect(Math.abs((await position()).frame-before.frame)).toBeLessThan(1);
  await page.goForward();
  await expect(page.locator('h1')).toHaveText(productFor('licensed-rag').title);
  await expect(demo.getByRole('switch',{name:'Archive license'})).toBeChecked();
});

test('mobile demo navigation loads working sections above and below the dashboard',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/products/content-controls');
  await page.evaluate(()=>document.fonts.ready);
  const demo=page.locator('[data-workspace]');
  await demo.evaluate(el=>scrollBy({top:el.getBoundingClientRect().top-105,behavior:'instant'}));
  const top=()=>demo.evaluate(el=>el.getBoundingClientRect().top);
  const before=await top();
  await demo.getByRole('link',{name:'Analytics'}).click();
  await expect(page.locator('.portfolio-intro .eyebrow')).toHaveText('Analytics');
  expect(Math.abs(await top()-before)).toBeLessThan(1);
  const period=page.getByRole('button',{name:'30 days'});
  await period.click();
  await expect(period).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.gallery-progress')).toHaveAttribute('style',/--progress/);
  await demo.getByRole('link',{name:'Bot Paywall'}).click();
  await expect(page.locator('#pricing')).toBeVisible();
  const estimate=page.locator('[data-estimate]');
  for(const slider of await estimate.getByRole('slider').all()) await slider.press('End');
  await expect(estimate.locator('[data-gross]')).toHaveText('$25,000.00');
  await page.goBack();
  await expect(period).toHaveAttribute('aria-pressed','true');
});

test('paywall policies and the calculator work at narrow mobile width',async({page})=>{
  await page.setViewportSize({width:320,height:710});
  await page.goto('/products/bot-paywall');
  const panel=page.locator('[data-workspace] [data-board]:not([inert])');
  await panel.locator('[data-policy]').first().selectOption('Blocked');
  await expect(panel.locator('[data-count]')).toHaveText('0K priced reads');
  await panel.locator('[data-reset]').click();
  await expect(panel.locator('[data-count]')).toHaveText('120K priced reads');
  const calculator=page.locator('[data-estimate]');
  for(const slider of await calculator.getByRole('slider').all())await slider.press('End');
  await expect(calculator.locator('[data-gross]')).toHaveText('$25,000.00');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('field switches, license choices and sample audits change their summaries',async({page})=>{
  const panel=page.locator('[data-workspace] [data-board]:not([inert])');
  await page.goto('/products/content-controls');
  const switches=panel.locator('[data-field]');
  await switches.nth(3).check();
  await expect(panel.locator('[data-fragment]').nth(3)).toBeVisible();
  for(const field of await switches.all())await field.uncheck();
  await expect(panel.locator('[data-empty]')).toBeVisible();
  await panel.locator('[data-reset]').click();
  await expect(panel.locator('[data-fragment]:visible')).toHaveCount(3);
  await page.goto('/products/licensed-rag');
  await panel.locator('[data-offer]').last().check();
  await expect(panel.locator('[data-count]')).toHaveText('4 of 4 licenses available');
  await panel.locator('[data-reset]').click();
  await expect(panel.locator('[data-count]')).toHaveText('3 of 4 licenses available');
  await page.goto('/products/scraper-audit');
  await panel.locator('[data-audit-choice]').selectOption({label:'Signal Review'});
  await expect(panel.locator('[data-count]')).toHaveText('30 of 30 checks');
  await expect(panel.locator('meter[value="6"]')).toHaveCount(5);
});

test('solution anchors sync the sticky stack and the audience selector',async({page})=>{
  await page.goto('/solutions');
  for(const audience of ['publishers','brands','commerce']){
    await page.locator('.chooser [href="/solutions/'+audience+'"]').click();
    await expect(page.locator('.chooser [aria-current=page]')).toHaveAttribute('href','/solutions/'+audience);
    const steps=page.locator('[data-step]');
    await expect(steps).toHaveCount(4);
    for(const i of [1,3,0]){
      const step=steps.nth(i);
      await step.click();
      await expect(page.locator('[data-current-step]')).toHaveText('0'+(i+1));
      await expect(page.locator('[data-layer]').nth(i)).toHaveClass(/active/);
      await expect(step).toHaveAttribute('aria-current','step');
      expect(new URL(page.url()).hash).toBe(await step.getAttribute('href'));
    }
  }
});

test('the access simulator routes each example visitor on a phone',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.goto('/bot-management#preview');
  const simulator=page.locator('[data-edge]');
  for(const [visitor,decision,status] of [
    ['Answer engine','Agent Site','402 Offer'],
    ['Unknown bot','Access denied','403 Denied'],
    ['Subscriber','Main website','200 OK'],
  ]){
    const choice=simulator.getByRole('button',{name:visitor});
    await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed','true');
    const panel=simulator.locator('.scenario:visible');
    await expect(panel).toHaveCount(1);
    await expect(panel).toContainText(decision);
    await expect(panel).toContainText(status);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
});

test('the web access preview links each set of numbers to the correct report',async({page})=>{
  await page.goto('/web-access');
  const panel=page.locator('[data-figures]');
  await panel.scrollIntoViewIfNeeded();
  for(const [i,issue] of issues.entries()){
    await panel.locator('select').selectOption({index:i});
    await expect(panel.locator('dd')).toHaveText([
      format(issue.reads),format(issue.referrals),format(issue.paid),'$'+format(issue.gross),
    ]);
    await expect(panel.locator('a')).toHaveAttribute('href',issue.path);
  }
  await page.locator('.paths a[href="#access"]').click();
  await expect(page.locator('#access h2')).toBeInViewport();
});

test('license setup checklists open the corresponding docs sections',async({page})=>{
  await page.goto('/licensing-platform');
  const sections=page.locator('.capabilities details');
  await expect(sections).toHaveCount(3);
  for(const section of await sections.all()){
    await section.locator('summary').click();
    await expect(section.locator('li')).toHaveCount(3);
    await expect(section.locator('a')).toBeVisible();
  }
  await sections.last().locator('a').click();
  await expect(page).toHaveURL(/\/docs#ledger$/);
  await expect(page.locator('#ledger h2')).toBeInViewport();
});
