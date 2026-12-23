import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

test('only same-origin assets load, and the 3D module loads near the revenue example', async ({page, baseURL}) => {
  const issues: string[] = [];
  const assets: string[] = [];
  page.on('pageerror', error => issues.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') issues.push(message.text());
  });
  page.on('request', request => {
    if (request.url().startsWith('data:')) return;
    if (new URL(request.url()).origin !== baseURL) issues.push('Unexpected request to ' + request.url());
    assets.push(request.url());
  });
  page.on('response', r => { if (r.status() >= 400) issues.push('Failed to load ' + r.url()) });
  await page.goto('/');
  await expect(page.locator('.data-wave')).toHaveJSProperty('width',1440);
  expect(assets.some(url => url.includes('/renderer.'))).toBeFalsy();
  for (const selector of ['.agent-preview', '.gallery-stage', '#analytics', '.ask', '#compliance', '#how-it-works', '#solutions', '.film', '.ecosystem', '.closing']) {
    await page.locator(selector).evaluate(node => node.scrollIntoView({block:'center', behavior:'instant'}));
    if (selector === '.film') {
      await expect.poll(() => assets.some(url => url.includes('/renderer.'))).toBeTruthy();
      await expect(page.locator('.playback')).toHaveAccessibleName('Pause animation');
      await expect(page.locator('.film-progress i')).not.toHaveCSS('transform', 'none');
    }
  }
  await expect.poll(() => page.locator('.letterpress img').first().evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(issues).toEqual([]);
});

test('motion settings keep the page readable and every example interactive', async ({page}) => {
  await page.goto('/');
  const button = page.locator('[data-motion]');
  await button.click();
  await expect(page.locator('html')).toHaveAttribute('data-paused','');
  await expect(button).toHaveAccessibleName('Resume site animations');
  await expect(page.locator('.gallery')).not.toHaveClass(/pinned/);
  await expect(page.locator('.agent-response')).toHaveCSS('opacity','1');
  await expect(page.locator('.agent-logos .marquee-track')).toHaveCSS('animation-play-state','paused');
  await page.getByRole('button',{name:'Errors'}).click();
  await expect(page.locator('.conversation:visible p')).toHaveCSS('opacity','1');
  await expect(page.locator('.playback')).toHaveAccessibleName('Play animation');
  await page.locator('.stats button').nth(1).click();
  await expect(page.locator('.film-copy div:visible')).toHaveCSS('opacity','1');
  await page.getByRole('button',{name:/Nieman Lab/}).click();
  await expect(page.locator('blockquote:visible')).toHaveCSS('opacity','1');
  await page.locator('.closing').evaluate(el => el.scrollIntoView({behavior:'instant'}));
  await expect(page.locator('.letterpress .pay')).toHaveCSS('transform','none');
  await button.click();
  await expect(button).toHaveAccessibleName('Pause site animations');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.gallery')).not.toHaveClass(/pinned/);
  await expect(page.locator('.playback')).toHaveAccessibleName('Play animation');
});

test('agent session plays continuously under the pointer and pauses only on request', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  const session = page.locator('[data-session]');
  await session.evaluate(node => node.scrollIntoView({block:'center', inline:'start', behavior:'instant'}));
  await expect(session).toBeInViewport({ratio:.95});
  const last = session.locator('.timeline span').last();
  await last.hover();
  const marker = session.locator('.playhead');
  const position = () => marker.evaluate(node => node.getBoundingClientRect().left);
  const sessionHeight = await session.evaluate(node => node.clientHeight);
  const clock = session.locator('[data-time]');
  const time = await clock.textContent();
  const start = await position();
  await expect.poll(position).toBeGreaterThan(start + 2);
  await expect(clock).not.toHaveText(time!);
  await expect(session.locator('.session-time')).toContainText('/ 41:28');
  await expect(session.locator('[data-route]')).toHaveText('/api/arc-one/specs');
  await expect(session.locator('[data-last-page]')).toHaveText('/arc-one/pricing');
  await expect(session.locator('[data-recorded]')).toHaveText('Oct 25, 12:18 PM');
  expect(await session.evaluate(node => node.clientHeight)).toBe(sessionHeight);
  await expect(session.locator('.timeline .active')).toHaveCount(1);
  const active = await session.locator('.timeline .active').boundingBox();
  expect(await position()).toBeGreaterThanOrEqual(active!.x - 1);
  expect(await position()).toBeLessThan(active!.x + active!.width);
  const color = (selector: string) => session.locator(selector).first().evaluate(node => getComputedStyle(node,'::before').backgroundColor);
  expect(await color('.timeline span:last-of-type')).not.toBe(await color('.timeline .active'));
  expect(await color('.timeline .failed')).not.toBe(await color('.timeline .active'));
  await session.getByRole('button',{name:'Pause session'}).click();
  await marker.evaluate(async node => { await node.getAnimations()[0].ready });
  const paused = await position();
  await page.waitForTimeout(250);
  expect(await position()).toBe(paused);
  await session.getByRole('button',{name:'Play session'}).click();
  await expect.poll(position).toBeGreaterThan(paused + 2);
});

test('desktop scroll drives the horizontal gallery and shows both comparison previews', async ({page}) => {
  await page.goto('/');
  const gallery = page.locator('.gallery');
  if (await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)) {
    await expect(gallery).toHaveClass(/pinned/);
    await gallery.evaluate(node => node.scrollIntoView({behavior:'instant'}));
    await expect(page.locator('.route-card')).toBeInViewport({ratio:.7});
    await page.evaluate(() => window.scrollBy({top:670,behavior:'instant'}));
    await expect(page.locator('.route-card')).not.toBeInViewport();
    await expect(page.locator('.session-card')).toBeInViewport({ratio:.8});
    const rail = gallery.locator('.gallery-window');
    await rail.press('ArrowRight');
    await expect(page.locator('.compare-card')).toBeInViewport({ratio:.9});
    const compare = page.locator('[data-compare]');
    await expect(compare.getByRole('group',{name:'Website'})).toBeInViewport({ratio:.9});
    await expect(compare.getByRole('group',{name:'Agent Site'})).toBeInViewport({ratio:.9});
    await rail.press('End');
    await expect(gallery.locator('.gallery-progress')).toHaveAttribute('style', /--progress: 1;/);
    await expect(page.locator('.cms-card')).toBeInViewport({ratio:.9});
  }
});

test('analytics trends and bars draw only once their rows come into view', async ({page}) => {
  await page.goto('/');
  const card = page.locator('.agent-table-card');
  const charts = page.locator('.trend-plot .spark, .ranking .meter i');
  await card.evaluate(node => window.scrollBy({
    top: node.getBoundingClientRect().top - innerHeight + 100, behavior: 'instant'
  }));
  await expect(card).toBeInViewport();
  await expect(charts.first()).not.toBeInViewport();
  await expect(charts.first()).toHaveCSS('animation-name', 'none');
  await card.evaluate(node => node.scrollIntoView({block:'center', behavior:'instant'}));
  await expect.poll(() => charts.evaluateAll(nodes => nodes.filter(node =>
    node.getAnimations().some(animation => Number(animation.effect?.getTiming().duration) >= 2000)
  ).length)).toBe(6);
  await charts.evaluateAll(nodes => nodes.forEach(node => node.getAnimations().forEach(a => a.finish())));
  await card.getByRole('button', {name:'30 days'}).click();
  await expect.poll(() => charts.first().evaluate(node => node.getAnimations()[0]?.playState)).toBe('running');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(charts.first()).toHaveCSS('clip-path', 'none');
  await expect(charts.last()).toHaveCSS('transform', 'none');
});

test('analytics galleries stay aligned, follow page scroll and retain the current card on resize', async ({page}) => {
  for (const path of ['/products/analytics','/products/agent-site']) {
    const directLink=path==='/products/agent-site';
    await page.setViewportSize(directLink ? {width:1440,height:950} : {width:1467,height:826});
    await page.goto(path+(directLink ? '#insights-heading' : ''));
    await page.evaluate(() => document.fonts.ready);
    const gallery=page.getByRole('region',{name:'Analytics examples'});
    const cards=gallery.locator('article');
    const left=()=>cards.first().evaluate(card=>card.getBoundingClientRect().left);
    const pinned=await page.evaluate(()=>matchMedia('(hover:hover) and (pointer:fine)').matches);
    if(pinned) {
      await expect(gallery).toHaveClass(/pinned/);
      if(!directLink) await gallery.evaluate(el=>scrollBy({top:el.getBoundingClientRect().top-parseFloat(el.style.getPropertyValue('--offset')),behavior:'instant'}));
      await expect(gallery.locator('h2')).toBeInViewport({ratio:1});
      const inset=await gallery.locator('h2').evaluate(el=>el.getBoundingClientRect().left);
      expect(inset).toBeGreaterThan(32);
      await expect.poll(async()=>Math.abs(await left()-inset)).toBeLessThan(2);
      await expect(gallery.locator('.gallery-progress')).toBeInViewport({ratio:1});
      const step=await cards.evaluateAll(els=>els[1].getBoundingClientRect().left-els[0].getBoundingClientRect().left);
      await page.evaluate(top=>scrollBy({top,behavior:'instant'}),step);
      await expect.poll(async()=>Math.abs(await left()+step-inset)).toBeLessThan(2);
      await expect(gallery.locator('h2')).toBeInViewport({ratio:1});
      await page.evaluate(top=>scrollBy({top:-top,behavior:'instant'}),step);
      await expect.poll(async()=>Math.abs(await left()-inset)).toBeLessThan(2);
      await gallery.locator('.gallery-window').press('ArrowRight');
      await expect.poll(async()=>Math.abs(await left()+step-inset)).toBeLessThan(2);
    }
    await page.setViewportSize({width:390,height:844});
    await expect(gallery).not.toHaveClass(/pinned/);
    const rail=gallery.locator('.gallery-window');
    if(pinned) await expect.poll(()=>cards.nth(1).evaluate(el=>Math.round(el.getBoundingClientRect().left))).toBe(18);
    await rail.press('End');
    await expect(gallery.locator('.gallery-progress')).toHaveAttribute('style', /--progress: 1;/);
    await rail.press('Home');
    await expect.poll(left).toBe(18);
    expect(await cards.nth(1).evaluate(el=>el.getBoundingClientRect().left)).toBeGreaterThanOrEqual(389);
  }
});

test('small screens keep native scrolling and keyboard navigation', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.locator('.gallery')).not.toHaveClass(/pinned/);
  await expect(page.locator('[data-next],[data-prev]')).toHaveCount(0);
  const rail = page.locator('.gallery-window');
  await rail.evaluate(node => node.scrollIntoView({block:'center',behavior:'instant'}));
  for (const cls of ['actions','session','compare','cms','protocols']) {
    await rail.press('ArrowRight');
    await expect(page.locator('.' + cls + '-card')).toBeInViewport({ ratio: .7 });
    await expect.poll(() => page.locator('.' + cls + '-card').evaluate(card => card.getBoundingClientRect().x)).toBeLessThan(32);
  }
  await expect(page.locator('.gallery-progress')).toHaveAttribute('style', /--progress: 1;/);
});

test('the 3D feature falls back to a visible brand mark if graphics are unavailable', async ({page}) => {
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype;
    const getContext = canvas.getContext;
    Object.defineProperty(canvas, 'getContext', { value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      return type === 'webgl2' ? null : Reflect.apply(getContext, this, [type,...args]);
    }});
  });
  await page.goto('/');
  const module = page.waitForResponse(r => r.url().includes('/renderer.'));
  await page.locator('.film').evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
  await module;
  await expect(page.locator('.fallback-coin')).toBeVisible();
  await page.locator('.stats button').last().click();
  await expect(page.locator('.film-copy div:visible')).toContainText('$900');
});

test('direct CMS URL shows the editor on a desktop with pinned scrolling', async ({page}) => {
  await page.goto('/#agent-cms');
  await expect(page.locator('[data-cms]')).toBeInViewport({ratio:.9});
  await page.locator('[data-cms-next]').click();
  await expect(page.locator('[data-answer]')).toBeInViewport({ratio:.9});
});

test('direct links below the gallery arrive under the floating navigation', async ({page}) => {
  for (const id of ['analytics', 'compliance', 'solutions']) {
    await page.goto('/#' + id);
    await expect.poll(() => page.locator('#' + id).evaluate(el => {
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      return Math.abs(el.getBoundingClientRect().top - inset);
    }), { message: 'Anchor offset for ' + id }).toBeLessThan(2);
    await page.goto('about:blank');
  }
});
