// Build Open Graph art once from the public pages, using the same local logo,
// fonts and product vectors as the site. No browser is needed by the server.
import { readFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { chromium } from '@playwright/test';

const read = name => readFile(name, 'utf8');
const font = async name => (await readFile('node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2')).toString('base64');
const logo = await read('public/favicon.svg');
const headphones = (await readFile('public/arc-one.svg')).toString('base64');
const sitemap = await read('dist/client/sitemap.xml');
const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,url])=>new URL(url).pathname).filter(path=>path!=='/');
const headings = {
  '/book-a-demo':'Book a product demo', '/contact-us':'Contact PayToCrawl', '/faq':'Frequently asked questions',
  '/blog':'Field notes from PayToCrawl', '/reports':'State of the Bots',
  '/network':'Explore the publisher network', '/solutions':'AI for publishers, brands and commerce',
  '/products':'Products for the agent web', '/white-paper':'How well can an AI agent use a storefront?',
};
const types = {
  '/trends':'Topic explorer', '/reports':'AI traffic reports', '/white-paper':'Agent Site white paper',
  '/network':'Network', '/docs':'Platform guide', '/developers':'Developer resources',
  '/blog':'Publishing and technology', '/bot-index':'Reference', '/scraper-index':'Reference',
};
function caption(path,html){
  if(path.startsWith('/blog/')){
    const match=html.match(/<div class="edition-line"[^>]*>\s*<span[^>]*>([^<]+)<\/span>\s*Field note (\d+)/);
    return match?'Field note '+match[2]+' · '+match[1]:'Field notes';
  }
  if(path.startsWith('/reports/'))return 'State of the Bots';
  if(path.startsWith('/solutions'))return 'Solutions';
  if(path.startsWith('/products')||['/licensing-platform','/web-access','/bot-management'].includes(path))return 'Products';
  return types[path]||'Company';
}
function design(path,category) {
  if(/analytics|trends|reports|paywall|referral|pricing|traffic|ad-money/.test(path)||category.includes('Analytics'))return 'bars';
  if(/commerce|agent-cms|white-paper|shopping|agent-session|task-benchmarks/.test(path)||category.includes('Commerce'))return 'shop';
  return /products|solutions|blog\/|bot-|docs|developers|network|index|licensing/.test(path)?'pages':'brand';
}
const range = (n,render)=>Array.from({length:n},(_,i)=>render(i)).join('');
const sheets=range(4,i=>'<div class="sheet"><div class="paper">'+(i===3?logo:'')+'</div></div>');
// Draw the farthest column first. Each face shares the same projected edges.
const columns=`<svg viewBox="0 0 510 630">
  <defs>
    <linearGradient id="light" x1="0" x2="0.15" y1="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dce8ff"/></linearGradient>
    <linearGradient id="bright" x1="0" x2="0.15" y1="0" y2="1"><stop stop-color="#4f86ff"/><stop offset="1" stop-color="#1545ee"/></linearGradient>
  </defs>
  ${range(7,j=>{
    const i=6-j,h=[78,130,101,166,224,193,288][i];
    return `<g transform="translate(${42+i*56} ${510-i*19-h})">
      <path d="M0 0L42 18v${h}L0 ${h}Z" fill="${i>3?'url(#bright)':'url(#light)'}"/>
      <path d="M42 18L72 4v${h}L42 ${h+18}Z" fill="${i>3?'#1436b9':'#adc3eb'}"/>
      <path d="M0 0L30 -14L72 4L42 18Z" fill="${i>3?'#86adff':'white'}"/>
      <path d="M0 0L42 18L72 4 M42 18v${h}" fill="none" stroke="#fff" stroke-opacity=".46"/>
    </g>`;
  })}
</svg>`;
const layers=range(16,i=>'<div style="transform:translateY('+(-i*2.7)+'px)">'+logo+'</div>');
const template=`<!doctype html>
<meta charset="UTF-8">
<style>
@font-face { font-family:Jakarta; src:url(data:font/woff2;base64,${await font('plus-jakarta-sans')}); font-weight:200 800 }
@font-face { font-family:Mono; src:url(data:font/woff2;base64,${await font('geist-mono')}); font-weight:100 900 }
* { box-sizing:border-box }
body { margin:0; color:#101623; font-family:Jakarta,sans-serif; -webkit-font-smoothing:antialiased; background:#f3f7fe }
main { height:630px; width:1200px; position:relative; isolation:isolate; display:grid; overflow:hidden;
 background: radial-gradient(ellipse at 86% 90%,#ccdafa,transparent 58%),linear-gradient(123deg,#fafcff,#edf3fe) }
header { position:absolute; top:68px; left:73px; display:flex; gap:9px; align-items:center; font-size:36px; letter-spacing:-.065em; font-weight:800 }
header svg { width:52px }
header small { font-size:.78em; font-weight:610; letter-spacing:-.05em }
section { position:absolute; left:76px; width:644px; top:165px; bottom:54px; display:flex; flex-direction:column; justify-content:center }
section span { color:#1845dc; font:500 19px Mono; text-transform:uppercase; display:flex; gap:17px; align-items:center; letter-spacing:.06em; margin-bottom:22px }
section span::before { content:''; width:40px; height:2px; background:#204ff5 }
h1 { margin:0; font-size:68px; line-height:1.115; font-weight:700; letter-spacing:-.056em; text-wrap:balance }
aside { z-index:-1; position:absolute; inset:0 0 0 auto; width:510px }
aside::before { content:''; position:absolute; inset:-20px; background:radial-gradient(circle,#4366a95c 1.15px,transparent 1.65px) 0 0/19px 19px;
 mask-image:radial-gradient(ellipse at center,#000 22%,transparent 73%) }
aside::after { content:''; position:absolute; z-index:-1; inset:78% 12% 9% 13%; border-radius:100%; background:#1a3e9144; filter:blur(29px) }
aside>div { display:none; position:absolute; inset:0 }
.pages .stack,.bars .columns,.shop .product,.brand .sculpture { display:block }
.sheet { position:absolute; width:284px; height:284px; left:113px; top:292px; transform:scaleY(.526) rotate(45deg); border-radius:23px;
 background:linear-gradient(100deg,#d9e5ff,#7a99d8); box-shadow:18px 22px 40px #11387941 }
.sheet:nth-child(2) { top:211px }
.sheet:nth-child(3) { top:130px }
.sheet:nth-child(4) { top:49px; background:linear-gradient(100deg,#2551dc,#0e2fad) }
.paper { position:absolute; inset:0; transform:translate(-23px,-23px); border-radius:23px; background:linear-gradient(152deg,#fff,#e4edff); border:2px solid white;
 outline:solid 1.5px #caD9f5; outline-offset:-16px; display:grid; place-items:center }
.sheet:last-child .paper { background:linear-gradient(136deg,#6799ff,#2154fa 46%,#1035d5); border-color:#c3d6fd; outline-color:#95b3ff96 }
.paper svg { width:48%; fill:white }
.columns { filter:drop-shadow(3px 25px 20px #25479935) }
.bars aside::after { transform:translateY(-42px) rotate(-17deg) }
.product img { position:absolute; width:432px; height:432px; top:96px; left:34px; transform:rotate(11deg); filter:drop-shadow(0 26px 19px #10306a22) }
.sculpture { transform:translate(57px,128px) rotate(-12deg) skewY(.5deg) }
.sculpture div { position:absolute; inset:0; width:398px }
.sculpture svg { fill:#1337b4 }
.sculpture div:last-child svg { fill:#2257fb; stroke:#628cff; stroke-width:.14 }
</style>
<main>
<header>${logo}<div>PayToCrawl<small>.com</small></div></header>
<section><span></span><h1></h1></section>
<aside>
  <div class="stack">${sheets}</div>
  <div class="columns">${columns}</div>
  <div class="product"><img src="data:image/svg+xml;base64,${headphones}"></div>
  <div class="sculpture">${layers}</div>
</aside>
</main>`;
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL??'chrome'});
try {
  const page=await browser.newPage({viewport:{width:1200,height:630}});
  await page.setContent(template);
  for(const path of routes){
    const html=await read('dist/client'+path+'/index.html');
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.+?)<\/script>/s)[1])['@graph'];
    const entity=graph.find(item=>item['@id']?.endsWith('#page'));
    let headline=headings[path]||entity.name.replace(/ \| PayToCrawl\.com$/,'');
    let category=caption(path,html);
    if(path.startsWith('/reports/')){
      const [,period,title]=headline.split(' · ');
      category+=' · '+period;
      headline=title;
    }
    const art=design(path,category);
    const valid=await page.evaluate(async({headline,category,art})=>{
      const section=document.querySelector('section');
      const heading=document.querySelector('h1');
      heading.textContent=headline;
      document.querySelector('main').className=art;
      document.querySelector('section span').textContent=category;
      await document.fonts.ready;
      for(let size=70;size>=48;size-=2){
        heading.style.fontSize=size+'px';
        if(heading.clientHeight<310&&heading.scrollWidth<=heading.clientWidth)break;
      }
      return heading.clientHeight<=310&&section.scrollHeight<=section.clientHeight&&section.scrollWidth<=section.clientWidth;
    },{headline,category,art});
    if(!valid)throw Error('Social preview overflow on '+path);
    const file='public/social'+path+'.jpg';
    await mkdir(dirname(file),{recursive:true});
    await page.screenshot({path:file,quality:93,animations:'disabled'});
  }
  console.log('Created '+routes.length+' local sharing previews.');
} finally { await browser.close() }
