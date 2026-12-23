import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [1440, 390]) {
  test('WCAG A and AA scan at ' + width + 'px', async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'])
      .analyze();
    expect(results.violations.map(({id,nodes}) => ({
      id, count: nodes.length, sample: nodes.slice(0,3).map(n => [n.target, n.failureSummary]),
    }))).toEqual([]);
  });
}

test('the navigation and page fit narrow screens, tablet breakpoints and large displays', async ({page}) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320,375,430,614,615,767,768,820,960,1023,1024,1181,1280,1440,1920,2560]) {
    await page.setViewportSize({width,height:900});
    const result = await page.evaluate(() => {
      const logo = document.querySelector('.site-header .wordmark')!.getBoundingClientRect();
      const actions = document.querySelector('.nav-actions')!.getBoundingClientRect();
      const nav = document.querySelector('#primary')!.getBoundingClientRect();
      const heading = document.querySelector('h1')!;
      return {
        width: document.documentElement.scrollWidth,
        headingFits: heading.scrollWidth <= heading.clientWidth + 2,
        menuFits: nav.width ? logo.right < nav.left && nav.right < actions.left : logo.right < actions.left,
      };
    });
    expect(result, 'Layout at ' + width + 'px').toEqual({width,headingFits:true,menuFits:true});
  }
});
