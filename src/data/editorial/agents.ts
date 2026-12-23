import type { Note } from '../journal';

export const agentNotes:Note[]=[
  {
    slug:'introducing-agent-session-replays',category:'Commerce',example:'sessions',href:'/products/analytics',
    title:'Watch an agent try to find a pair of headphones',
    intro:'A shopper asks whether a store has the Arc One in stock. The assistant finds the right model in two seconds, then loses the trail on a page that no longer exists.',
    sections:[
      ['Start at the last successful step','In the Forma demo, the first request finds a product page. The next one selects Portland. Only then does the assistant need a stock count. If the inventory lookup fails, the product team can leave the search experience alone and look at the link between the store and the item.','A replay groups the events in order. It shows which route was requested, how long the response took and what came back. A request log cannot tell you what the assistant was thinking. It can show you exactly which information the site supplied.'],
      ['The missing link','Imagine the original page points to /stock. That path returns a 404. A second request reaches /inventory/arc-one and finds eight units. An aggregate success rate hides the failed attempt. A timeline puts it in the middle of the purchase journey.'],
      ['Give the fix a test','Update the agent edition to point directly to the product-specific lookup. Repeat the Portland question and check for three things. The model stays the same, the store stays the same and the answer includes an inventory count. Then try another city that has no stock. A clear negative answer is also a completed task.'],
    ],
  },
  {
    slug:'what-every-website-will-look-like-in-2-years',category:'Strategy',example:'protocol',href:'/products/agent-site',
    title:'What will a website need when a visitor can ask it a question?',
    intro:'A product page already serves a screen reader, a search engine and someone standing in a store. An assistant adds another way to reach the same facts.',
    sections:[
      ['A different starting point','A shopper can skim a hero image, compare finishes and open a size guide. An assistant might arrive with a narrower question. Does the navy version fit inside a bag that is 28 centimetres wide? The product name matters less than the packed dimensions and the units attached to them.'],
      ['Publish one fact in several forms','Give the catalogue a single field for packed width. Display it in the size guide and include the same value in the agent record. A correction then has one owner. A copywriter can improve the explanation without becoming responsible for a second inventory system.'],
      ['Separate reading from doing','Looking up a dimension needs a stable record. Checking a local store needs current data. Reserving inventory requires a decision about who can authorize it. Sketch those three steps before choosing a delivery format.','A small first project could be a comparison page for two frequently confused models. Ask a teammate to answer ten real customer questions using only its agent edition. The unanswered questions are your next editorial brief.'],
    ],
  },
  {
    slug:'types-of-ai-visitors',category:'Analytics',example:'requests',href:'/bot-index',
    title:'Three AI visitors that look alike in a traffic chart',
    intro:'A search crawler, a research collector and an assistant following a link can each request the same article. Their reasons for visiting are different.',
    sections:[
      ['A crawler building a search index','A discovery service may revisit an old page to check whether the title changed. For the publisher, update frequency and which sections receive attention are useful measures. The number of requests alone tells you little about the questions users ask.'],
      ['A collector preparing material','A collection workflow may request a large set of pages over a defined period. Look at breadth, recency and the agreement that covers the material. Distinguish the reported purpose of a client from any permission your organization has actually granted.'],
      ['An assistant working for a person','A user-directed request can be the step between a question and a citation. For a storefront, that request might look up size or stock. For a newsroom, it might retrieve a recent correction.','Keep an unclassified bucket. A name in a request header can be incomplete or misleading. Record uncertainty alongside the category and make sure a classification change is visible in the next report.'],
    ],
  },
  {
    slug:'optimizing-ecommerce-sites-for-ai-agents',category:'Commerce',example:'actions',href:'/solutions/commerce',
    title:'A shopping agent needs the variant, the store and the time',
    intro:'“Available” can mean in a warehouse, at a nearby store or ready to collect this afternoon. A useful answer has to say which one.',
    sections:[
      ['Give every variant an identity','Start with a common product family. Graphite and Cobalt may share the same headline while carrying different prices or fulfilment options. Give each selection a stable identifier and return the chosen finish with the quote.'],
      ['Put a boundary around stock','An inventory response should say which location supplied the count and when it was checked. If the customer changes stores, run the lookup for that store. Retaining a result from the previous location creates a convincing but incorrect answer.'],
      ['Make the handoff inspectable','The last step before checkout is a good place to repeat the selected model, price, location and pickup window. Give the customer a link that opens the same selection.','To test the handoff, start with a model that the first store has and the second store lacks. Change location halfway through the exchange. Look for an honest out-of-stock response and a way to choose the next store.'],
    ],
  },
  {
    slug:'agent-sites-markdown',category:'Publishing',example:'protocol',href:'/white-paper',
    title:'What survives when a product page becomes Markdown?',
    intro:'The fastest way to judge a simplified page is to ask someone to use it. Give them only the text and ask which model includes a case.',
    sections:[
      ['Keep the relationships','A browser shows two product cards side by side. Beneath them sit two prices and a row of checkmarks. If conversion flattens the whole block into a stream of text, every word can survive while the relationship between the items disappears.','Use a separate heading for each model or a table with explicit row and column labels. Include a currency beside each price. Keep any condition that changes the meaning of the number in the same paragraph.'],
      ['A small example','“48 hours” sounds precise until the customer switches on active noise cancellation. In the demo catalogue the answer becomes 36 hours in that mode. Keep both values and their conditions together. A shorter statement can make the answer less useful.'],
      ['Choose a format by task','Markdown works well for ordinary prose and a linked list of sources. A machine-readable record can preserve units and stock locations more precisely. A live inventory lookup belongs behind an action with a defined result.'],
      ['Count the work left for the reader','Take a set of real questions and score each answer against the approved facts. Measure response size as a separate outcome. A shorter page that loses the warranty condition has failed the editorial test.'],
    ],
  },
  {
    slug:'agent-cms-release',category:'Publishing',example:'editor',href:'/products/agent-cms#editor',
    title:'How to correct a product answer before the next release',
    intro:'The support desk notices that assistants quote the battery life for the wrong mode. The correct answer is already in a footnote on the product page.',
    sections:[
      ['Find the approved wording','Check the product record with the team that owns the specification. Identify which number applies to which mode and whether the claim needs a qualifier such as “up to.” Keep a link to the approved source with the draft.'],
      ['Write the answer as a complete thought','An assistant may receive a short passage without the surrounding heading. Include the model name in the first sentence. Put both modes in the same answer so that neither figure is presented as universal.'],
      ['Review the other editions','A dedicated platform override can keep an old value after the default copy changes. Open each active edition in the preview, compare the units and remove unnecessary overrides.','After publishing, repeat the original support question and capture the version that was served. The response from your system is the part you can verify directly. An external assistant may take time to refresh its own sources.'],
    ],
  },
  {
    slug:'agent-task-benchmarks',category:'Commerce',example:'benchmark',href:'/products/agent-cms#benchmarks',
    title:'Build a benchmark around a task a customer can finish',
    intro:'“Find a store” is too broad for a useful benchmark. “Find a Portland location with a Graphite Arc One available today” has a result a reviewer can check.',
    sections:[
      ['Write the expected outcome first','List the exact attributes that must survive the journey. For the Portland example they are model, finish, store and availability. Decide how to score a correct answer when every nearby location is sold out.'],
      ['Freeze what can change','Inventory and opening hours can change between runs. Start with a saved catalogue and a fixed stock response, then run a separate test with current data. This lets you distinguish a change to the experience from a change in the store.'],
      ['Inspect the first miss','If three steps pass and the fourth fails, check what the third response actually contained. An assistant cannot choose the right store if the preceding step discarded the location identifier.','Keep two records after each run. One records the task outcome. The other records the exact source and action where the first mismatch occurred. An owner can then decide whether the fix belongs in copy, catalogue data or application logic.'],
    ],
  },
];
