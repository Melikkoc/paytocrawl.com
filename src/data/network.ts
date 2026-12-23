// One fictional publication per profile. Its market is a filter, not a separate route.
const languages = {
  Global: 'English', 'United States': 'English', 'United Kingdom': 'English',
  Italy: 'Italian', Canada: 'English and French', France: 'French', Spain: 'Spanish',
  Germany: 'German', Australia: 'English', Japan: 'Japanese', Netherlands: 'Dutch', Brazil: 'Portuguese',
};
const methods = {
  All: ['API', 'MCP', 'Direct access'],
  'API + MCP': ['API', 'MCP'],
  'API + Direct': ['API', 'Direct access'],
  'MCP + Direct': ['MCP', 'Direct access'],
  API: ['API'], MCP: ['MCP'], Direct: ['Direct access'],
};
type Source = [
  name: string, market: keyof typeof languages, delivery: keyof typeof methods,
  description: string, subjects: string[], feed: string, use: string,
];
const sources: Source[] = [
  ['Pioneer Daily', 'United States', 'API + MCP', 'News from the cities, people and places shaping the week.',['Local affairs','Public transit','Housing','Education'],'daily news briefings','summarize changes to a city’s transit plan'],
  ['Field Atlas', 'United Kingdom', 'All', 'A field guide to landscapes, conservation and wildlife.',['Habitats','Conservation','Species profiles','Field journals'],'field notes and regional guides','compare two wetland habitats'],
  ['Signal Review', 'Global', 'All', 'Reporting on the business of software and connected devices.',['Cloud computing','Chips','Devices','Software releases'],'technology explainers','trace the release history of a device'],
  ['Trackside', 'Italy', 'API', 'Race results, driver profiles and analysis from the paddock.',['Qualifying','Race results','Drivers','Circuits'],'session results and driver profiles','answer a question about a qualifying position'],
  ['Forma Sound', 'Canada', 'All', 'Product notes and service information for home and portable audio.',['Headphones','Product care','Specifications','Accessories'],'product specifications','compare headphone battery life'],
  ['Blueprint Ledger', 'France', 'API + Direct', 'Design criticism and case studies of buildings in use.',['Architecture','Materials','Interiors','Urban design'],'project case studies','find examples of adaptive reuse'],
  ['Brass & Birch', 'Spain', 'MCP', 'Tested recipes and practical notes from a seasonal kitchen.',['Recipes','Ingredients','Equipment','Techniques'],'seasonal recipe cards','plan a meal around ingredients in season'],
  ['Ground Loop', 'Germany', 'API + Direct', 'News and analysis of energy networks and storage.',['Grid upgrades','Solar','Batteries','Wind power'],'energy project updates','summarize changes in energy storage capacity'],
  ['Bench Press Review', 'United Kingdom', 'API + MCP', 'Equipment comparisons and reporting from amateur sport.',['Cycling','Running','Training gear','Events'],'equipment comparisons','find the differences between two running shoes'],
  ['Civic Notebook', 'United States', 'Direct', 'Accessible reporting on public services and city planning.',['Planning','Libraries','Parks','Public works'],'public meeting summaries','find the date a proposed park was discussed'],
  ['Page Lantern', 'Italy', 'MCP + Direct', 'Reviews of new writing and conversations with authors.',['Books','Interviews','Essays','Translation'],'book reviews','find other work by a featured translator'],
  ['Center Court Wire', 'Australia', 'API + MCP', 'Match reports and tournament draws from the tennis calendar.',['Tournaments','Draws','Players','Rankings'],'match summaries','recap a player’s route through a tournament'],
  ['Night Observatory', 'Japan', 'API', 'Clear explanations of astronomy and the night sky.',['Planets','Stars','Observatories','Missions'],'sky calendars and mission reports','find events in a monthly sky calendar'],
  ['Airwave Notes', 'Netherlands', 'MCP + Direct', 'New music, venue guides and conversations with performers.',['Live music','Venues','Albums','Interviews'],'venue listings','check a concert venue and date'],
  ['Copper Wheel', 'Brazil', 'All', 'A transport desk covering electric vehicles and urban mobility.',['EVs','Transit','Charging','Mobility'],'vehicle specifications and infrastructure news','compare the range of two vehicles'],
];

export const profiles = sources.map(([title, market, delivery, description, subjects, feed, use], index) => {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  return {
    slug, title, href: '/network/' + slug, host: slug + '.example',
    short: title.split(' ').map(word => word[0]).join('').replace('&','').slice(0,2),
    mark: index % 10, description, subjects, feed, use, access: methods[delivery],
    market, language: languages[market],
    format: index % 2 ? 'Markdown' : 'JSON',
    terms: ['Attribution required','Attributed excerpt','Licensed summary'][index % 3],
    cadence: ['Daily','Every six hours','Weekly','Twice daily'][index % 4],
  };
});

export type Profile = typeof profiles[number];
export function filterProfiles(query:string,access:string) {
  const words=query.toLowerCase().trim().split(/\s+/);
  return profiles.filter(p=>{
    if(access && !p.access.includes(access)) return false;
    const haystack = [p.title,p.description,p.host,p.market,p.language,...p.subjects].join(' ').toLowerCase();
    return words.every(word=>haystack.includes(word));
  });
}
