import { origin, type Chapter } from './portal/shared';
import { setup } from './portal/setup';
import { integrations } from './portal/integrations';
import { sites } from './portal/sites';
import { support } from './portal/support';
import { developers, apiReference } from './portal/developers';

export { home, reference, mainSite, origin, type Chapter } from './portal/shared';

export const chapters:Chapter[] = [
  ...setup,
  ...integrations,
  ...sites,
  ...support,
  ...developers,
  ...apiReference,
];

export function anchor(title:string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
}

export function markdown(page:Chapter) {
  return ['# '+page.title,page.summary,...page.sections.flatMap(s=>[
    '## '+s.heading, s.body, s.code && '~~~\n'+s.code+'\n~~~',
    s.links?.map(([text,href,note],i)=>(i+1)+'. ['+text+']('+new URL(href,origin).href+') '+(note??'')).join('\n'),
  ])].filter(Boolean).join('\n\n')+'\n';
}
