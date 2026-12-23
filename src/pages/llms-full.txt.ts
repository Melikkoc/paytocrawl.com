import type {APIRoute} from 'astro';
import { docs } from '../data/docs';
import { allProducts,productURL } from '../data/products';
import { questionGroups } from '../data/faq';
import { journal } from '../data/journal';
import { issues,methodology } from '../data/research';
export const GET:APIRoute=({site})=>{
  const absolute=(path:string)=>new URL(path,site).href;
  const lines=[
    '# PayToCrawl platform guide',
    'This is a product demonstration. Traffic volumes, offers, task outcomes, network profiles and report data are examples. They do not establish commercial terms, customer relationships or measurements of live traffic.',
    '## Products',
    ...allProducts.flatMap(p=>['### ['+p.name+']('+absolute(productURL(p))+')',p.description]),
    '## Documentation',
    ...docs.flatMap(section=>[
      '### ['+section.title+']('+absolute('/docs#'+section.id)+')',section.summary,
      ...section.topics.flatMap(([label,body,more])=>['#### '+label,body,...(more?[more]:[])]),
    ]),
    '## Frequently asked questions',
    ...questionGroups.flatMap(group=>['### '+group.title,...group.items.flatMap(([question,answer])=>['#### '+question,answer])]),
    '## Worked examples',methodology,
    ...issues.flatMap(issue=>['### ['+issue.title+']('+absolute(issue.path)+')',issue.abstract]),
    '## Field notes',
    ...journal.flatMap(note=>['### ['+note.title+']('+absolute(note.hrefNote)+')',note.intro]),
  ];
  return new Response(lines.join('\n\n')+'\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}});
};
