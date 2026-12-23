import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { issues } from '../../data/research';

export const getStaticPaths=()=>['agent-sites',...issues.map(i=>'state-of-the-bots-'+i.slug)]
  .map(name=>({params:{name}}));

export const GET:APIRoute=async ({params})=>{
  const file=params.name+'.pdf';
  const content=await readFile('output/pdf/'+file);
  return new Response(new Uint8Array(content),{headers:{
    'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+file+'"',
    'X-Robots-Tag':'noindex',
  }});
};
