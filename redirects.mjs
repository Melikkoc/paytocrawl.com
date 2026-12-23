// Both the local Vite server and the standalone app accept the short public
// paths. Only explicit internal destinations are used for redirects.
const pages=new Map([
  ['/agent-site-for-brands','/products/agent-cms'],
  ['/whitepaper/agent-sites','/white-paper'],
  ['/state-of-the-bots','/reports'],
  ['/faqs','/faq'],
  ['/contact','/contact-us'],
  ['/workspace','/workspace/analytics'],
  ['/solutions/marketers','/solutions/brands'],
  ...['analytics','agent-site','agent-cms','content-controls','licensed-rag','bot-paywall','scraper-audit']
    .map(name=>['/'+name,'/products/'+name]),
  ...['q1-q2-2026','q3-q4-2025','q2-2025','q1-2025','q4-2024']
    .map(name=>['/state-of-the-bots/'+name,'/reports/'+name]),
]);
const audiences=new Map([['marketers','brands'],['brands','brands'],['commerce','commerce'],['publishers','publishers']]);

export function marketingRedirect(req,res,next) {
  const url=req.url||'/';
  const query=url.indexOf('?');
  const path=(query<0?url:url.slice(0,query)).replace(/\/+$/,'');
  const host=(req.headers.host||'').toLowerCase().replace(/:\d+$/,'');
  const docsHost=host==='docs.paytocrawl.com'||host==='docs.localhost';
  const portal=/^\/(docs|reference)\//.test(path);
  const suffix=query<0?'':url.slice(query);
  if(docsHost) {
    if(!path||path==='/docs'||path==='/reference') {
      const entry=path==='/reference'?'/reference/estimate':'/docs/getting-started';
      res.writeHead(302,{Location:entry+suffix});
      return res.end();
    }
    if(['/robots.txt','/sitemap.xml','/llms.txt'].includes(path)) {
      req.url='/docs'+path+suffix;
      return next();
    }
    const asset=/^\/(?:_astro|@vite|@id|@fs|src|node_modules|\.vite|@astrojs)\//.test(path);
    if(!portal&&!asset&&!['/favicon.svg','/api/estimate.json'].includes(path)) {
      res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});
      return res.end('Documentation page not found.');
    }
    return next();
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return next();
  if(portal&&(host==='paytocrawl.com'||host==='www.paytocrawl.com')) {
    res.writeHead(302,{Location:'https://docs.paytocrawl.com'+path+suffix});
    return res.end();
  }
  if(!pages.has(path)&&path!=='/solutions')return next();
  const params=new URLSearchParams(query<0?'':url.slice(query+1));
  let target=pages.get(path);
  const business=path==='/solutions'&&audiences.get(params.get('audience'));
  if(business) {
    target='/solutions/'+business;
    params.delete('audience');
  }
  if(!target)return next();
  const location=target+(params.size?'?'+params:'')+(business?'#'+business:'');
  res.writeHead(301,{'Location':location,'Cache-Control':'public, max-age=3600','Content-Length':'0'});
  res.end();
}
