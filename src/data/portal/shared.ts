import { docs } from '../docs';

export const origin = 'https://docs.paytocrawl.com';
export const home = '/docs/getting-started';
export const reference = '/reference/estimate';
export const mainSite = 'https://paytocrawl.com';
export type Link = [label:string, href:string, note?:string];
export type Section = { heading:string; body:string; links?:Link[]; code?:string };
export type Chapter = {
  path:string; title:string; summary:string; group:string; parent?:string;
  sections:Section[];
};
export const start = 'Getting Started';
export const site = 'Agent Sites';
export const connect = 'Integrations';
export const questions = 'FAQs';
export const owners = 'Content Owners';
export const dev = 'Developers';

export function guide(slug:string, title:string, summary:string, sections:Section[], parent?:string, group=owners):Chapter {
  return { path:'/docs/'+slug, title, summary, group, sections, parent };
}
export function section(heading:string, body:string, code?:string):Section {
  return { heading, body, code };
}
export function steps(heading:string, body:string, links:Link[]):Section {
  return { heading, body, links };
}
// Share the editorial and licensing rules with the platform overview.
export function topics(id:string):Section[] {
  return docs.find(d=>d.id===id)!.topics.map(([heading,body,extra])=>section(heading,[body,extra].filter(Boolean).join(' ')));
}

export const brands = 'Brands';
export const product = JSON.stringify({
  id:'forma-arc-one', title:'Arc One', canonical:'https://forma.example/headphones/arc-one',
  language:'en', attributes:{maxPlaybackHours:48, maxPlaybackHoursWithANC:36, priceUSD:249},
  actions:['compare_models','check_stock'],
},null,2);
