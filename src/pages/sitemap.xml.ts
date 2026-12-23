import type {APIRoute} from 'astro';
import { allProducts, productURL } from '../data/products';
import { audiences } from '../data/solutions';
import { issues } from '../data/research';
import { journal } from '../data/journal';

const paths=[
  '/', '/products', ...allProducts.map(productURL),
  '/solutions', ...audiences.map(item=>'/solutions/'+item.slug),
  '/network','/docs','/developers','/bot-index','/scraper-index','/trends',
  '/reports', ...issues.map(issue=>issue.path), '/white-paper',
  '/blog', ...journal.map(note=>note.hrefNote),
  '/press','/faq','/team','/careers','/book-a-demo','/contact-us','/feedback',
];
export const GET:APIRoute=({site})=>{
  const urls=paths.map(path=>'  <url><loc>'+new URL(path,site).href+'</loc></url>');
  return new Response(['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...urls,'</urlset>',''].join('\n'),{
    headers:{'Content-Type':'application/xml; charset=utf-8'},
  });
};
