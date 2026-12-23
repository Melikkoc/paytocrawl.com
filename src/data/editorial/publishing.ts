import type { Note } from '../journal';

export const publishingNotes:Note[]=[
  {
    slug:'ad-money',category:'Strategy',example:'referrals',href:'/solutions/publishers',
    title:'An AI read and an ad impression belong in different columns',
    intro:'A newsroom can see more requests at its edge while the number of people viewing articles stays flat. Revenue planning gets easier once those events are counted separately.',
    sections:[
      ['Follow the page through delivery','A browser request can lead to a visible article, a subscription offer or an advertising opportunity. A retrieval service may stop after it receives text. The server sees a request in both cases. The commercial events that follow depend on what the visitor actually did.'],
      ['Build a small bridge between reports','For each section, list successful AI reads, visits attributed to AI services and licensed deliveries. In a separate column, keep the revenue associated with measured reader activity. Use the same dates and publication boundaries for both sets of figures.'],
      ['Avoid counting the same benefit twice','A licensed excerpt can lead to a visit that produces an ad impression. That is a sequence of two events. A reader who would have arrived through another channel complicates any claim about incremental value.','Choose one section for a pilot and agree on a decision in advance. If licensed volume grows while the referral mix changes, examine both outcomes before expanding to the rest of the publication.'],
    ],
  },
  {
    slug:'the-rights-of-a-single-story',category:'Licensing',example:'access',href:'/products/content-controls',
    title:'One story, four different sets of rights',
    intro:'The reporter wrote the text. A wire service provided the photograph. A data partner supplied the chart, and readers added comments. A single page contains at least four decisions.',
    sections:[
      ['Start with the editorial template','List the components a story can contain. Record who supplied each one and where its permissions are documented. A generic page label such as “premium” says little about an individual photograph.'],
      ['Create a minimal licensed edition','Build a sample response from the headline, canonical URL, byline and approved body. Add a chart or image only after its intended use is clear. Consider captions, credits and transcripts when mapping the rights of an asset.'],
      ['Plan for a template change','A redesign can introduce a new recommendation block or move a chart into a different component. Keep representative articles with each kind of asset in a review set. Compare those responses whenever a template changes.','An editor should be able to answer two questions from the preview. What leaves the site, and which recorded rule explains that decision? If the second answer is unclear, the workflow needs another review step.'],
    ],
  },
  {
    slug:'citation-summary-full-text',category:'Licensing',example:'license',href:'/products/licensed-rag',
    title:'What changes between a citation, a summary and a full article?',
    intro:'An assistant answering “when does the train leave?” may need one sentence. A research application preparing a source packet may need the complete story.',
    sections:[
      ['Start with what the user sees','A citation usually needs a title and an accurate link. A summary adds a statement based on the source. Full display can reproduce much more of the original material. Give each outcome a concrete example when describing an offer.'],
      ['Separate input from output','An application may need to retrieve several paragraphs to produce a short answer. Specify both the material the system can receive and what it can present to a user. An output limit alone leaves the input question open.'],
      ['Define the life of a copy','A response assembled for a live question has a different lifetime from a search index refreshed every week. Record retention, update and deletion expectations next to the allowed use.','Before launch, ask a developer to describe the path of one example article from retrieval through display and expiry. Compare each step with the offer. Any disagreement is easier to resolve before the first billable event.'],
    ],
  },
  {
    slug:'the-cost-of-a-missing-canonical-url',category:'Publishing',example:'pages',href:'/docs#content',
    title:'The small field that takes a reader back to the right story',
    intro:'An agent may retrieve a document from a special hostname, a cached copy or a partner feed. A reader following a citation needs the public article.',
    sections:[
      ['Keep two paths','Name the delivery location separately from the canonical URL. An agent subdomain can supply text while the original publication holds the reader-facing article, its corrections and its subscription experience.'],
      ['Choose the correct edition','A story translated into three languages has three audiences. Keep the language and market next to each canonical link. If an assistant quotes the French version, the reader should land on that version when it is available.'],
      ['Try a correction','Update a headline or change the public path of a sample story. Check the citation in the current record and in the result of a scheduled refresh. Follow the link on a phone as well as a desktop browser.','Include the canonical reference in your report on top pages. It gives the editorial team a way to group related requests and provides a stable route back to the work being discussed.'],
    ],
  },
  {
    slug:'a-correction-after-delivery',category:'Publishing',example:'requests',href:'/docs#delivery',
    title:'A correction has to travel as far as the original story',
    intro:'The first edition of a transit story gives the wrong opening date. The correction reaches the website at noon. What does an application using yesterday’s feed know?',
    sections:[
      ['Give an update a stable identity','Use a content identifier that survives a headline change. Store the original publication time separately from the revision time. A receiver can then distinguish a correction to yesterday’s story from a new item published today.'],
      ['Check each delivery channel','A live response, a licensed export and a search catalogue can refresh on different schedules. Record when each one last received the update. If the article is withdrawn, define which signal tells a buyer to stop using it.'],
      ['Test the receiver’s view','Ask the same question that exposed the original error. Keep the retrieved record beside the answer. If the record is current and the answer still repeats the old date, the remaining issue lies further along the delivery path.','Make a correction drill part of onboarding. A single changed date is enough to reveal whether both sides can locate the current version and explain the delay.'],
    ],
  },
  {
    slug:'launching-a-publisher-pilot',category:'Strategy',example:'traffic',href:'/web-access',
    title:'Plan a publisher pilot around one section of the site',
    intro:'A transport desk is a good starting point. It has a clear audience, a range of story formats and facts that change often enough to test updates.',
    sections:[
      ['Week one · observe','Collect a full week of traffic for the chosen section. Record the most requested paths, the proportion that return a usable article and the visits that carry an AI referrer. Separate exceptional news days from ordinary ones.'],
      ['Week two · compare','Create a sample agent edition using ten representative stories. Include a correction, a subscriber article, an embedded chart and an archive item. Ask an editor and a developer to review the same responses independently.'],
      ['Week three · decide','Choose a single offer or a single route. Agree in advance on the conditions that would stop the experiment, such as a missing attribution field or a discrepancy in the permitted text.','At the end, document what the pilot actually established. A well-formed response demonstrates technical delivery. A buyer’s willingness to pay requires a separate conversation and a transaction.'],
    ],
  },
  {
    slug:'news-archives',category:'Licensing',example:'sources',href:'/licensing-platform',
    title:'The archive deserves its own license review',
    intro:'An archive contains different templates, bylines, wire agreements and editorial policies. A rule designed for this morning’s reporting can be a poor fit for a story from 2006.',
    sections:[
      ['Divide by source history','Identify periods when the publication changed ownership, switched content systems or added a partner feed. These boundaries often make better sampling groups than equal calendar decades.'],
      ['Look for missing metadata','A recent story may carry a detailed rights record while an older story has only a date and headline. Treat missing provenance as a review queue. Start the initial collection with material the team can confidently describe.'],
      ['Describe coverage to buyers','Publish the included dates, sections, language and expected gaps. A developer evaluating historical coverage needs to understand when a collection begins and which types of story are absent.','Set aside a small, well-documented selection for testing. A successful response should preserve the original date and distinguish it from the date the archive was digitized or republished.'],
    ],
  },
  {
    slug:'two-futures',category:'Strategy',example:'price',href:'/network',
    title:'Two ways a travel guide can reach an AI answer',
    intro:'Imagine someone planning a train trip. They ask whether a late connection is possible. The same guide could help through an attributed visit or a licensed answer.',
    sections:[
      ['A visit to the guide','An assistant can present the guide’s title and a link. The reader opens the full itinerary, checks a station map and considers the alternatives. Success for the publisher might be a subscription, a saved itinerary or simply an informed visit.'],
      ['An answer using the guide','A licensed response could supply the relevant transfer time and the date the author checked it. The assistant cites the source and warns the traveler to confirm the current timetable. The publisher records a permitted retrieval.'],
      ['Measure both paths','Keep referral visits and paid reads side by side. They have different units, and the same interaction can contribute to both. The most useful report identifies the guide, the requested passage and the measured result of each delivery.','A publisher can try one approach for current news and the other for a frequently consulted reference guide. The decision should follow the work the article does for readers.'],
    ],
  },
];
