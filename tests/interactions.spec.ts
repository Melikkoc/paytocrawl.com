import { test, expect, type Locator, type Page } from '@playwright/test';

async function open(page: Page) {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.gallery-progress')).toHaveAttribute('style', /--progress/);
}

async function center(item: Locator) {
  await item.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
}

test('mouse and keyboard can open the desktop menus and Escape restores focus', async ({page}) => {
  await open(page);
  const products = page.locator('.nav-group').first();
  const resources = page.locator('.nav-group').nth(2);
  await products.locator('summary').hover();
  await expect(products.locator('.directory')).toBeVisible();
  await resources.locator('summary').hover();
  await expect(resources.locator('a').first()).toBeVisible();
  await expect(products.locator('.directory')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(resources.locator('summary')).toBeFocused();
  await page.mouse.move(6,450);
  await products.locator('summary').focus();
  await page.keyboard.press('ArrowDown');
  await expect(products.locator('a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(products.locator('summary')).toBeFocused();
  await page.locator('a[href="#compliance"]').click();
  await expect(page).toHaveURL(/#compliance$/);
  await expect(page.locator('#compliance-title')).toBeInViewport();
  await expect(page.locator('[data-header]')).toHaveClass(/floating/);
});

test('phone menu keeps actions visible and restores page position after closing', async ({page}) => {
  await page.setViewportSize({width:375, height:812});
  await open(page);
  await page.evaluate(()=>scrollTo({top:420,behavior:'instant'}));
  const trigger = page.getByLabel('Toggle navigation');
  await trigger.click();
  const nav = page.locator('#primary');
  await expect(nav).toBeVisible();
  await nav.getByText('Products', {exact:true}).click();
  await expect(nav.getByText('Bot Paywall',{exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nav.getByText('Bot Paywall',{exact:true})).toBeHidden();
  await expect(nav).toBeVisible();
  await expect(page.locator('main')).toHaveAttribute('inert','');
  await page.setViewportSize({width:568,height:320});
  await nav.getByText('Products', {exact:true}).click();
  await nav.evaluate(el=>{el.scrollTop=el.scrollHeight});
  await expect(nav.getByText('About', {exact:true})).toBeInViewport({ratio:1});
  await nav.getByText('About', {exact:true}).click();
  await expect(nav.getByText('Press', {exact:true})).toBeInViewport({ratio:1});
  await expect(trigger).toBeInViewport({ratio:1});
  for(const name of ['Sign in','Book a demo']) {
    await expect(page.locator('.mobile-actions').getByRole('link',{name})).toBeInViewport({ratio:1});
  }
  const position=await page.evaluate(()=>scrollY);
  await trigger.click();
  await expect(nav).toBeHidden();
  await expect(page.locator('main')).not.toHaveAttribute('inert','');
  expect(await page.evaluate(()=>scrollY)).toBe(position);
  await trigger.click();
  await expect.poll(()=>nav.evaluate(el=>el.scrollTop)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('action switches, agent timeline, comparison tabs and CMS state work together', async ({page}) => {
  await open(page);
  const gallery = page.locator('.gallery-window');
  await center(gallery);
  await gallery.focus();
  await page.keyboard.press('ArrowRight');
  const reserve = page.getByRole('switch', {name:/Reserve/});
  await expect(reserve).toBeInViewport();
  await reserve.click();
  await expect(reserve).toHaveAttribute('aria-checked','true');
  await expect(page.locator('[data-action-count]')).toHaveText('3 enabled');
  await gallery.press('ArrowRight');
  await page.getByRole('button',{name:'Inventory lookup'}).click();
  await expect(page.locator('[data-route]')).toHaveText('/stock');
  await expect(page.locator('[data-code]')).toHaveText('404 Not Found');
  await page.getByRole('button',{name:'Stock confirmation'}).click();
  await expect(page.locator('[data-code]')).toHaveText('200 OK');
  await gallery.press('ArrowRight');
  const compare = page.locator('[data-compare]');
  await expect(compare).toBeInViewport();
  const website = compare.getByRole('tab',{name:'Website'});
  const agent = compare.getByRole('tab',{name:'Agent Site'});
  await website.press('End');
  await expect(agent).toBeFocused();
  await expect(compare.getByRole('tabpanel',{name:'Agent Site'})).toBeVisible();
  await agent.press('Home');
  await expect(website).toBeFocused();
  await expect(compare.getByRole('tabpanel',{name:'Website'})).toBeVisible();
  const update = page.locator('[data-cms-next]');
  await gallery.press('ArrowRight');
  await expect(update).toBeInViewport();
  await expect(page.locator('.editor-idea')).toBeVisible();
  await update.click();
  await expect(page.locator('.editor-update')).toBeVisible();
  await expect(update).toHaveText('Publish to demo', {useInnerText:true});
  await update.click();
  await expect(page.locator('[data-cms]')).toHaveAttribute('data-state','published');
  await update.click();
  await expect(page.locator('.editor-update')).toBeHidden();
  await expect(page.locator('.editor-idea')).toBeVisible();
});

test('analytics date range, referral totals, request log and CLI stay consistent', async ({page}) => {
  await open(page);
  const analytics = page.locator('[data-analytics]');
  const graph = analytics.locator('.trend-plot input').first();
  await graph.press('Home');
  await expect(graph).toHaveAttribute('aria-valuetext','Day 1, 10,000 reads');
  await analytics.getByText('30 days', {exact:true}).click();
  await expect(analytics.locator('[data-total-reads]')).toHaveText('1M');
  await expect(analytics.locator('[data-total-refs]')).toHaveText('5K');
  await expect(analytics.locator('[data-reads]').first()).toHaveText('480K');
  await graph.press('End');
  await expect(graph).toHaveAttribute('aria-valuetext','Days 26–30, 105,000 reads');
  await expect(analytics.locator('[data-market-reads]').first()).toHaveText('498K');
  await analytics.getByText('7 days', {exact:true}).click();
  await expect(analytics.locator('[data-total-reads]')).toHaveText('240K');
  await expect(analytics.locator('[data-total-refs]')).toHaveText('1.2K');
  await analytics.getByText('Next request').click();
  await expect(analytics.locator('[data-status]')).toHaveText('403');
  await analytics.getByText('Next request').click();
  await expect(analytics.locator('[data-status]')).toHaveText('200');
  await expect(analytics.locator('[data-page]')).toHaveText('/inventory/arc-one');
  await page.locator('[data-replay] button').click();
  await expect(page.locator('[data-replay-state]')).toContainText('Replay complete');
  await page.getByRole('button', {name:'Top pages'}).click();
  await expect(page.locator('[data-client]')).toHaveText('Claude Code');
  await expect(page.locator('.conversation:visible')).toContainText('64,000 reads');
  await page.getByRole('button',{name:'Errors'}).click();
  await expect(page.locator('[data-client]')).toHaveText('Codex');
  await expect(page.locator('.conversation:visible')).toContainText('/inventory/arc-one');
});

test('content filters, live pricing API and scraper audit respond to controls', async ({page}) => {
  await open(page);
  await page.getByRole('button', {name:'Video'}).click();
  await expect(page.locator('[data-filter-count]')).toHaveText('4 filters active');
  const reads = page.locator('input[name=reads]');
  const rate = page.locator('input[name=rateCents]');
  const gross = page.locator('[data-gross]');
  await expect(gross).toHaveText('$900.00');
  const quote = page.waitForResponse(r => r.url().includes('reads=1000000&rateCents=2500'));
  await reads.press('End');
  await rate.press('End');
  await expect(gross).toHaveText('$25,000.00');
  expect((await (await quote).json()).grossCents).toBe(2500000);
  await page.locator('[data-audit] button').click();
  await expect(page.locator('[data-audit] button')).toBeDisabled();
  await expect(page.locator('[data-audit] button')).toBeEnabled();
  await expect(page.locator('.audit-status')).toContainText('No paid text exposed');
});

test('estimate remains responsive if the server is offline', async ({page}) => {
  await page.route('**/api/estimate.json*', route => route.abort());
  await open(page);
  const settle = page.waitForEvent('requestfailed', req => req.url().includes('estimate.json'));
  await page.locator('input[name=reads]').press('Home');
  await settle;
  await expect(page.locator('[data-gross]')).toHaveText('$50.00');
});

test('sample revenue chapters, pause and industry quotes work without autoplay', async ({page}) => {
  await open(page);
  const film = page.locator('.film');
  await center(film);
  await expect(film.locator('.playback')).toHaveAccessibleName('Play animation');
  await page.locator('.stats button').last().click();
  await expect(film.locator('.film-copy div:visible')).toContainText('$900');
  await film.locator('.playback').click();
  await expect(film.locator('.playback')).toHaveAccessibleName('Pause animation');
  await film.locator('.playback').click();
  await expect(film.locator('.playback')).toHaveAccessibleName('Play animation');
  await page.getByRole('button', {name:/Digiday/}).click();
  await expect(page.locator('blockquote:visible')).toContainText('attribution tools');
});

for (const width of [1440,390]) {
  test('deep-linked Agent CMS publishes edited plain text in the local comparison at ' + width + 'px', async ({page}) => {
    await page.setViewportSize({width,height:900});
    await open(page);
    await page.getByRole('link',{name:'Try the CMS demo'}).click();
    await expect(page).toHaveURL(/#agent-cms$/);
    const editor = page.locator('[data-cms]');
    const button = editor.locator('[data-cms-next]');
    await expect(editor).toBeInViewport({ratio:.9});
    await button.click();
    const field = editor.getByRole('textbox',{name:'Edit answer'});
    await field.fill('    ');
    await expect(button).toBeDisabled();
    const text = 'Yes. Choose <Arc One> replacement pads & turn them clockwise.';
    await field.fill(text);
    await field.press('ArrowLeft');
    await expect(editor).toBeInViewport({ratio:.9});
    await button.click();
    await expect(editor.locator('[data-published-answer]')).toHaveText(text);
    await editor.getByRole('link',{name:'Check agent view'}).click();
    const copy = page.locator('[data-agent-answer]');
    await expect(copy).toHaveText(text);
    await expect(copy).toBeInViewport({ratio:.95});
    await expect(copy.locator('*')).toHaveCount(0);
    await page.goBack();
    await expect(editor).toBeInViewport({ratio:.9});
    await button.click();
    await expect(copy).toBeHidden();
    await button.click();
    await expect(field).toHaveValue(/^Yes. Twist/);
  });
}
