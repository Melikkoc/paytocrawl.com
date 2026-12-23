// Rebuild the static social preview and icons from the site's own assets.
// This step is optional. No browser is required at build or serving time.
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { GET as letterpress } from '../src/pages/letterpress.svg.ts';

const svg = await readFile('public/favicon.svg', 'utf8');
const font = await readFile('node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2');
const graphic = await letterpress().text();
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html>
    <style>
      @font-face { font-family: Jakarta; src: url(data:font/woff2;base64,${font.toString('base64')}); font-weight: 200 800 }
      body { margin: 0; height: 100vh; font-family: Jakarta, sans-serif; color: #101623; text-align: center;
        background: linear-gradient(172deg, #f8faff, #e1e9f9); overflow: hidden }
      header { padding-top: 68px; display: flex; align-items: center; justify-content: center;
        gap: 9px; font-size: 34px; font-weight: 800; letter-spacing: -.065em }
      header svg { width: 50px }
      small { font-size: .79em; font-weight: 610; letter-spacing: -.055em }
      h1 { margin: 38px 0 0; font-size: 76px; line-height: 1.095; font-weight: 690; letter-spacing: -.054em }
      h1 span { color: #204ff5 }
      body > svg { position: absolute; top: 416px; left: 0; width: 100% }
    </style>
    <header>${svg}<div>PayToCrawl<small>.com</small></div></header>
    <h1>Your complete web stack<br>for the <span>agentic internet</span></h1>
    ${graphic}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: 'public/social-card.png'});
  await page.setContent(`<style>body{display:grid;place-items:center;margin:0;background:#204ff5;height:100vh}svg{width:72vw}</style>
    ${svg.replace('#2154fa','#ffffff')}`);
  for (const [size,name] of [[512,'brand'], [180,'apple-touch-icon']]) {
    await page.setViewportSize({width: size, height: size});
    await page.screenshot({path: 'public/' + name + '.png'});
  }
} finally {
  await browser.close();
}
