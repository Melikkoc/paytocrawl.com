import { test,expect } from '@playwright/test';
import { issues,format } from '../src/data/research';
import { stories,impressions,reads } from '../src/data/trends';

test('the FAQ structured data matches the visible questions and answers',async({page})=>{
  await page.goto('/faq');
  const schema=JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  const faq=schema['@graph'].find((item:Record<string,string>)=>item['@type']==='FAQPage');
  const entries=page.locator('.questions details');
  expect(faq.mainEntity.length).toBeGreaterThan(30);
  await expect(entries).toHaveCount(faq.mainEntity.length);
  for(const [index,item] of faq.mainEntity.entries()){
    await expect(entries.nth(index).locator('summary')).toHaveText(item.name);
    await expect(entries.nth(index).locator('p')).toHaveText(item.acceptedAnswer.text);
  }
  await page.locator('nav[aria-label=Topics] a[href="#setup"]').click();
  await page.locator('#setup summary').first().press('Enter');
  await expect(page.locator('#setup details p').first()).toBeVisible();
});

test('network filters and page size survive a reload and returning from a profile',async({page})=>{
  await page.goto('/network');
  const results=page.locator('[data-network] .property');
  const search=page.locator('[data-find]');
  await expect(results).toHaveCount(6);
  await page.locator('[data-more]').click();
  await expect(results).toHaveCount(15);
  await expect(page.locator('[data-more]')).toBeHidden();
  const links = await results.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
  expect(new Set(links).size).toBe(15);
  await page.reload();
  await expect(results).toHaveCount(15);
  await search.fill('ground germany');
  await page.locator('[data-method]').selectOption('MCP');
  await expect(page.locator('[data-results]')).toHaveText('No sites match these filters.');
  await page.locator('[data-method]').selectOption('API');
  await expect(results).toHaveCount(1);
  const saved=page.url();
  await results.first().click();
  await expect(page).toHaveURL(/network\/ground-loop$/);
  await expect(page.locator('h1')).toHaveText('Ground Loop');
  await expect(page.locator('dl')).toContainText('Germany');
  await expect(page.locator('.property-grid a')).toHaveCount(3);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/);
  await page.locator('[data-back]').click();
  await expect(page).toHaveURL(saved);
  await expect(results).toHaveCount(1);
  await page.locator('[data-clear]').click();
  await expect(search).toHaveValue('');
  await expect(page.locator('[data-results]')).toHaveText('Showing 6 of 15 sample sites');
  await expect(page).toHaveURL(/\/network$/);
  for (const width of [1467, 390, 320]) {
    await page.setViewportSize({width, height: 800});
    const filter=page.getByRole('combobox',{name:'Access method'});
    await filter.selectOption('Direct access');
    const fits=await filter.evaluate(node=>{
      const style=getComputedStyle(node);
      const arrowSpace=parseFloat(style.paddingRight);
      const label=document.createElement('canvas').getContext('2d')!;
      label.font=style.fontSize+' '+style.fontFamily;
      return style.backgroundImage!=='none' && arrowSpace>=32 &&
        label.measureText('Direct access').width <= node.clientWidth - parseFloat(style.paddingLeft) - arrowSpace + 1 &&
        node.getBoundingClientRect().right<=innerWidth-16;
    });
    expect(fits,'Filter at '+width+'px').toBe(true);
  }
});

test('both indexes combine text search with categories and recover from no hits',async({page})=>{
  const rows=page.locator('[data-entry]:visible');
  await page.goto('/bot-index');
  await expect(page.locator('[data-matches]')).toHaveText('134 results');
  await expect(rows).toHaveCount(12);
  await page.locator('[data-show-rows]').click();
  await expect(rows).toHaveCount(24);
  await page.locator('[data-query]').fill('GPTBot OpenAI');
  await page.locator('[data-category]').selectOption('Training');
  await expect(rows).toHaveCount(1);
  await expect(rows.locator('h2')).toHaveText('GPTBot');
  await page.locator('[data-query]').fill('unrecognized-search-term');
  await expect(page.locator('[data-matches]')).toHaveText('No results');
  await page.locator('[data-reset-query]').click();
  await expect(rows).toHaveCount(12);
  await page.goto('/scraper-index');
  await expect(rows).toHaveCount(10);
  await page.locator('[data-category]').selectOption('Archive');
  await page.locator('[data-query]').fill('Common Crawl');
  await expect(rows).toHaveCount(1);
  await expect(rows.locator('a')).toHaveAttribute('href',/^https:\/\/commoncrawl.org\//);
});

test('the documentation search supports keyboard navigation to page sections',async({page})=>{
  await page.goto('/docs');
  await page.keyboard.press('Control+k');
  const search=page.locator('[data-search] input');
  await expect(search).toBeFocused();
  await search.fill('analytics');
  const first=page.locator('#search-results a').first();
  await expect(first).toBeVisible();
  const hash=await first.getAttribute('href');
  await search.press('ArrowDown');
  await expect(first).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(()=>new URL(page.url()).hash).toBe(hash);
  await expect(page.locator(hash!)).toBeInViewport();
  await expect(search).toHaveValue('');
});

test('the API console calculates a real server response',async({page})=>{
  await page.goto('/developers');
  const form=page.locator('[data-console]');
  await form.locator('[name=reads]').fill('350000');
  await form.locator('[name=rateCents]').fill('800');
  const response=page.waitForResponse(r=>r.url().includes('/api/estimate.json?'));
  await form.locator('button').click();
  expect((await response).status()).toBe(200);
  await expect(page.locator('.api-state')).toContainText('Quote received');
  const result=await page.locator('[data-api-output]').textContent();
  expect(JSON.parse(result!)).toMatchObject({reads:350000,grossCents:280000,currency:'USD'});
});

test('blog topics persist in the URL and lead to a complete article',async({page})=>{
  await page.goto('/blog');
  const notes=page.locator('[data-category-note]:visible');
  await expect(notes).toHaveCount(29);
  await page.getByRole('button',{name:'Licensing',exact:true}).click();
  await expect(page).toHaveURL(/topic=Licensing/);
  await page.reload();
  expect(await notes.count()).toBeGreaterThan(0);
  expect(await notes.count()).toBeLessThan(29);
  for(const note of await notes.all())await expect(note).toHaveAttribute('data-category-note','Licensing');
  const route=await notes.first().getAttribute('href');
  await notes.first().click();
  await expect(page).toHaveURL(route!);
  await expect(page.locator('article')).toBeVisible();
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content','article');
});

test('the research archive chart, accessible table and all editions agree',async({page})=>{
  await page.goto('/reports');
  await page.getByRole('button',{name:'Cumulative'}).click();
  await expect(page.locator('#volume-0')).toBeHidden();
  await expect(page.locator('#volume-1')).toContainText(format(issues[0].reads));
  await page.locator('figure summary').click();
  await expect(page.locator('figure tbody td').last()).toHaveText(format(issues[0].reads));
  for(const issue of issues){
    await page.locator('.issues a[href="'+issue.path+'"]').click();
    await expect(page.locator('h1')).toContainText(issue.name);
    await expect(page.locator('.numbers tr').first()).toContainText(format(issue.reads));
    await expect(page.locator('a[download][href="'+issue.pdf+'"]')).toBeVisible();
    await expect(page.locator('a[download][href="'+issue.csv+'"]')).toBeVisible();
  }
});

for(const width of [1440,375]){
  test('trends update the selected topic, date, detail panel and focus at '+width+'px',async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/trends');
    const chart=page.locator('[data-plot]');
    const bubbles=chart.locator('[data-bubble]');
    const info=chart.locator('[data-details]');
    await expect(bubbles).toHaveCount(stories.length);
    await bubbles.nth(1).click();
    await expect(info).toBeVisible();
    await expect(info).toContainText(stories[1][0]);
    await expect(page.locator('[data-feed] li').first()).toHaveAttribute('data-story','1');
    await chart.locator('[data-day]').press('Home');
    await expect(page.locator('[data-impressions]')).toHaveText(format(impressions(0)));
    await expect(info).toContainText(format(reads(0,1))+' reads');
    await expect(info).toContainText('A week ago');
    await chart.locator('[data-chart-view]').last().click();
    await expect(chart.locator('#measurement')).toBeVisible();
    await expect(info).toBeHidden();
    await chart.locator('[data-chart-view]').first().click();
    await chart.locator('[data-expand]').click();
    await expect(chart).toHaveClass(/expanded/);
    await expect(page.locator('.site-header')).toHaveAttribute('inert','');
    if(width===375) {
      await page.setViewportSize({width:667,height:375});
      await expect(chart.locator('[data-expand]')).toBeInViewport({ratio:1});
      await expect(chart.locator('[data-day]')).toBeInViewport({ratio:1});
      await expect(info).toBeInViewport({ratio:1});
      await expect.poll(()=>chart.evaluate(el=>el.scrollHeight-el.clientHeight)).toBeLessThan(2);
    }
    await page.keyboard.press('Escape');
    await expect(chart).not.toHaveClass(/expanded/);
    await expect(chart.locator('[data-expand]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(info).toBeHidden();
    await expect(bubbles.nth(1)).toBeFocused();
  });
}
