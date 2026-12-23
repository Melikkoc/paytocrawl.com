import { chapters, origin, markdown } from './portal';

function file(text:string, type='text/plain') {
  return new Response(text,{headers:{'Content-Type':type+'; charset=utf-8','X-Content-Type-Options':'nosniff'}});
}

export function portalRoute(path:string) {
  switch(path) {
    case '/docs/robots.txt':
      return file('User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
    case '/docs/sitemap.xml':
      return file('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
        chapters.map(c=>'<url><loc>'+origin+c.path+'</loc></url>').join('\n')+'\n</urlset>','application/xml');
    case '/docs/llms.txt':
      return file('# PayToCrawl Documentation\n\n'+chapters.map(c=>'- ['+c.title+']('+origin+c.path+'.md): '+c.summary).join('\n'));
  }
  const page=chapters.find(c=>c.path===path.replace(/\.md$/,''));
  if(!page) return new Response('Documentation page not found.',{status:404});
  return path.endsWith('.md') ? file(markdown(page),'text/markdown') : page;
}
