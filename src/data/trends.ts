export const stories = [
  ['Rail travel','Night train service returns to the coast','pioneerdaily','news/night-train','OAI-SearchBot'],
  ['Battery life','Comparing Arc One battery settings','formasound','headphones/arc-one','Claude-User'],
  ['Grand Prix','East Bay Grand Prix qualifying results','trackside','races/east-bay','PerplexityBot'],
  ['Solar power','The new power grid takes shape','groundloop','energy/grid','Claude-SearchBot'],
  ['Book fairs','A guide to independent book fairs','pagelantern','guides/book-fairs','ChatGPT-User'],
  ['Wildlife','Where the wetlands are returning','fieldatlas','habitats/wetlands','Amazonbot'],
  ['City parks','Five new parks in the planning stages','civicnotebook','parks/plan','GPTBot'],
  ['Tennis','The road to the final, match by match','centercourt','tennis/schedule','OAI-SearchBot'],
  ['Architecture','A warehouse reopens as a public library','blueprintledger','projects/library','Perplexity-User'],
  ['Night sky','What to look for in the evening sky','observatory','sky/calendar','ClaudeBot'],
  ['Live music','The weekend’s best small venues','airwave','live/this-week','Applebot'],
  ['Cooking','Market cooking with seasonal ingredients','brassandbirch','kitchen/season','Googlebot'],
  ['Bicycles','A closer look at folding city bikes','copperwheel','mobility/folding','ChatGPT-User'],
] as const;
export const intervals=['A week ago','6 days ago','5 days ago','4 days ago','3 days ago','2 days ago','Yesterday','Today'];
export const volumes=[
  [47,81,35,75,97,51,86,46,74,63,34,41,66],
  [54,79,41,80,61,56,81,52,84,66,34,40,58],
  [65,71,48,88,54,49,78,56,83,60,44,55,48],
  [72,74,62,90,55,47,83,48,72,61,47,54,30],
  [80,70,78,66,50,45,68,43,78,53,60,61,30],
  [87,65,84,57,51,43,66,51,67,60,66,49,34],
  [96,65,76,64,46,35,63,46,67,69,67,37,42],
  [98,86,81,68,62,58,56,51,47,43,39,34,29],
];
export const reads=(day:number,index:number)=>volumes[day][index]*1370;
export const impressions=(day:number)=>stories.reduce((sum,_,i)=>sum+reads(day,i),0);
