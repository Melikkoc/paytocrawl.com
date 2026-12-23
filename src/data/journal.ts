import type { Example } from './solutions';
import { agentNotes } from './editorial/agents';
import { measurementNotes } from './editorial/measuring';
import { publishingNotes } from './editorial/publishing';
import { integrationNotes } from './editorial/integration';

export type Note={
  slug:string;category:'Commerce'|'Strategy'|'Analytics'|'Publishing'|'Engineering'|'Licensing';
  title:string;intro:string;sections:[string,string,string?][];example:Example;href:string;
};
const collection=[...agentNotes,...measurementNotes,...publishingNotes,...integrationNotes];
export const journal=collection.map((item,i)=>({
  ...item,hrefNote:'/blog/'+item.slug,
  number:String(collection.length-i).padStart(2,'0'),
  minutes:Math.max(1,Math.ceil([item.intro,...item.sections.flat()].join(' ').split(/\s+/).length/175)),
  published:'2026-12-22',
}));
export type Article=typeof journal[number];
export const topics=Array.from(new Set(journal.map(item=>item.category))).sort();
export const related=(current:Article)=>journal.filter(item=>item.slug!==current.slug&&item.category===current.category).slice(0,2);
