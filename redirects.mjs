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
  if(req.method!=='GET'&&req.method!=='HEAD')return next();
  const url=req.url||'/';
  const query=url.indexOf('?');
  const path=(query<0?url:url.slice(0,query)).replace(/\/+$/,'');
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
