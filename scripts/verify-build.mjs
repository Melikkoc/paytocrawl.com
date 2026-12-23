// Validate the real pre-rendered output, including pages that have no JS.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const client='dist/client';
const home='https://paytocrawl.com';
const files=new Set(readdirSync(client,{recursive:true}).map(name=>name.replaceAll('\\','/')));
const htmlFiles=[...files].filter(name=>name.endsWith('.html'));
const read=name=>readFileSync(join(client,name),'utf8');
const siteUrls=new Set(Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]));
const errors=new Set();
const pages=new Map();
const titles=new Map();
const previews=new Set();
const referenced=new Set(['/']);
const targets=new Map();

function validate(condition,message){
  if(!condition)errors.add(message);
}

// Resolve relative URLs at the source. Check each resulting path and each
// fragment once, retaining a referring page for useful error messages.
function collect(source, raw, fromPage=true) {
  const url=new URL(raw.replaceAll('&amp;','&'),home+source);
  if(url.origin!==home) return;
  const path=url.pathname;
  if(fromPage && path!==source) referenced.add(path);
  if(!targets.has(path)) targets.set(path,{source,anchors:new Map()});
  const anchors=targets.get(path).anchors;
  if(url.hash && !anchors.has(url.hash)) anchors.set(url.hash,source);
}

for(const file of htmlFiles){
  const html=read(file);
  const path=file==='404.html'?'/404':'/'+file.replace(/(?:\/)?index\.html$/,'');
  const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const title=html.match(/<title>(.+?)<\/title>/)?.[1];
  const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  const indexable=html.includes('name="robots" content="index,');
  const ids=new Set();
  for(const [,id] of html.matchAll(/\sid="([^"]+)"/g)){
    if(ids.has(id)) errors.add(path+' repeats id '+id);
    ids.add(id);
  }
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.+?)<\/script>/s)?.[1]||'{}');
  const image=html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  const twitter=html.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1];
  for(const [,raw] of html.matchAll(/<(?:a|link|img|script|source|use)\s[^>]*?(?:href|src)="([^"]+)"/g)){
    collect(path,raw);
  }
  validate(!titles.has(title),path+' shares a title with '+titles.get(title));
  titles.set(title,path);
  validate(Boolean(title&&description),path+' lacks metadata');
  validate(canonical===home+path,path+' canonical '+canonical);
  validate(indexable===siteUrls.has(home+path),path+' mismatch between indexing directive and sitemap');
  validate((html.match(/<h1(?:\s|>)/g)||[]).length===1,path+' needs one primary heading');
  validate(schema['@graph']?.some(node=>node.url===canonical&&node.name),path+' lacks a matching structured entity');
  if(indexable) {
    const file=path==='/'?'social-card.png':'social'+path+'.jpg';
    validate(image===home+'/'+file&&twitter===image,path+' social metadata mismatch');
    validate(files.has(file),path+' needs a social preview. Run npm run social and rebuild.');
    validate(!previews.has(image),path+' repeats an indexed social preview');
    validate(schema['@graph']?.some(node=>node.primaryImageOfPage?.url===image),path+' structured preview mismatch');
    previews.add(image);
  }
  validate(!html.toLowerCase().includes('tollbit'),path+' contains an old brand reference');
  pages.set(path,ids);
}

for(const file of ['llms.txt','llms-full.txt']){
  for(const [,raw] of read(file).matchAll(/\]\((https:\/\/paytocrawl\.com[^)]+)\)/g)){
    collect('/'+file,raw,false);
  }
}
for(const [path,{source,anchors}] of targets){
  const ids=pages.get(path);
  if(!ids) {
    validate(files.has(path.slice(1)),source+' points to an absent page or asset '+path);
    continue;
  }
  for(const [hash,from] of anchors){
    validate(ids.has(hash.slice(1)),from+' points to an absent anchor '+path+hash);
  }
}
for(const url of siteUrls) {
  const page=new URL(url).pathname;
  validate(pages.has(page),page+' in sitemap with no page');
  validate(referenced.has(page),page+' has no incoming links');
}
for(const issue of errors) console.error(issue);
console.log(pages.size+' HTML documents, '+siteUrls.size+' sitemap URLs, '+errors.size+' errors');
if(errors.size)process.exitCode=1;
