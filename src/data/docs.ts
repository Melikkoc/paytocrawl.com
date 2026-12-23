import type { Example } from './solutions';
export type Section = {
  id:string; name:string; title:string; summary:string;
  topics:[string,string,string?][]; sample?:Example; link?:[string,string];
};
export const docs:Section[]=[
  {
    id:'onboarding',name:'Onboarding & identity',title:'Set up an organization and a site',
    summary:'A publisher account groups the people, sites and agreements that belong together. Begin with one property so the team can check traffic before changing delivery.',
    topics:[
      ['Define the organization','The organization owns the commercial relationship. A property represents a domain or edition with its own traffic, routing and editorial access policy. A newspaper with two regional sites can keep one organization and two properties.','Give the people who approve access a distinct role from the people who review performance. Agree on a contact for policy changes before you add a second publication.'],
      ['Confirm which domain you control','Record the public hostname and the intended hostname for agents. The demo uses forma.example for people and ai.forma.example for selected automated requests. Confirm ownership with the site administrator before planning any route.'],
      ['Establish a traffic baseline','Start in observation mode. Collect the request time, property, path, response status and a traffic classification from your CDN. Exclude credentials and unnecessary query data from reporting. Compare one full week of activity with the previous week.'],
      ['Choose a settlement owner','Before offering a price, identify the account responsible for reporting, billing currency and review of adjustments. The sample workspace uses US dollars and cannot accept payments.'],
    ],sample:'sources',link:['Open sample analytics','/products/analytics#preview'],
  },
  {
    id:'licenses',name:'License management',title:'Define what each buyer may do',
    summary:'An offer describes an eligible collection, its permitted uses and the price. A grant records which buyer has accepted which version.',
    topics:[
      ['Start with one use','A citation can provide a title and a link. An excerpt can include a short passage. A full-display license can allow a complete article to appear in an approved experience. Give each option its own identifier.'],
      ['Describe the boundaries','Specify eligible hosts and paths, quotation limits, attribution format and how long a buyer can retain a copy. Model training and live answer generation are different purposes. Record which uses the agreement covers.'],
      ['Handle existing agreements','For an existing partner, match the relevant collection to that agreement and give the exception an end date. Review a known partner request to check that it uses the intended rate.'],
      ['Publish an offer','Check a preview of the source fields and the commercial summary. A network profile helps buyers discover coverage. Its presence does not itself grant content access.'],
    ],sample:'license',link:['Explore licensed access','/products/licensed-rag'],
  },
  {
    id:'content',name:'Content & rights',title:'Build a clean response for agents',
    summary:'Start with the publication’s source of truth. Select the fields an agent needs, preserve citations and review third-party material separately.',
    topics:[
      ['Identify the article','Keep the title, canonical link, language, byline and publication date together. An update timestamp lets downstream systems recognize a correction without confusing it with a new story.'],
      ['Separate asset rights','A syndicated image can have a narrower agreement than the surrounding text. Remove excluded media from the agent response and check that captions or alternative representations do not introduce it again.'],
      ['Match paths and templates','Begin with an explicit set of paths. Test a standard story, a feature and an older page that uses the previous template. Log the policy version alongside the result.'],
      ['Respect release windows','Use a publication time and any embargo to determine eligibility. Confirm the timezone and test the state before and after the change. Remove withdrawn articles from subsequent delivery.'],
      ['Publish the agent edition','Choose structured HTML, Markdown or a defined data record. Retain headings and relationships between table columns. Keep the original URL available for a human who wants the full story.'],
    ],sample:'access',link:['Try Content Controls','/products/content-controls#preview'],
  },
  {
    id:'economics',name:'Pricing & value',title:'Turn eligible reads into an estimate',
    summary:'Separate attempted requests from delivered content. Settle only the units specified by the agreement.',
    topics:[
      ['Define one unit','A request can be denied, return an error or serve a licensed response. A paid read in this example is one successful, eligible retrieval under an active offer. Track duplicates and retries separately.'],
      ['Set an initial rate','Use expected volume and the relevance of the collection to the buyer. A current market bulletin, a historical document and a public headline can have different economics.'],
      ['Work through the example','At $5 per thousand, 180,000 licensed reads produce 180 billing units. Multiply 180 by $5 for $900 in gross revenue. The result excludes fees, taxes and any contractual adjustments.'],
      ['Review changes in volume','Compare the original estimate with accepted reads and buyer renewals. A price increase can change usage, so compare revenue as well as the unit rate.'],
    ],sample:'price',link:['Try the pricing calculator','/products/bot-paywall#pricing'],
  },
  {
    id:'integrations',name:'Integration models',title:'Choose a delivery model',
    summary:'AI teams can plan around live access at answer time, a licensed feed or a combination of discovery and retrieval.',
    topics:[
      ['Live retrieval','A live answer can use a current source when the user asks a question. Request the smallest authorized representation that contains the necessary evidence and keep the original citation with it.'],
      ['Periodic delivery','A licensed collection can be delivered on an agreed schedule. Preserve the source revision, delivery time and permitted retention period in your receiving system.'],
      ['Hybrid discovery','Use a lightweight catalogue to discover relevant items and retrieve the licensed article when needed. A listing may include a title and excerpt while the body requires a separate grant.'],
    ],sample:'protocol',link:['Explore sample collections','/network'],
  },
  {
    id:'delivery',name:'Content delivery',title:'Keep content and attribution together',
    summary:'A response should tell the application which work it received, who published it and how to link to the original.',
    topics:[
      ['Map the catalogue','Use stable identifiers for the property and item. Treat the public URL and the URL used for delivery as separate fields. Display the public URL in a citation.'],
      ['Handle updates','When a newer version arrives, retain its revision time and update dependent summaries where required. Provide a clear path for a correction or withdrawal.'],
      ['Choose a response format','Use Markdown for ordinary prose and an explicit schema for product facts or structured results. Preserve units, variant identifiers and the meaning of table headers.'],
      ['Account for availability','Treat a missing item, a policy decision and a delivery error as separate results. If a source is unavailable, state that the answer lacks current evidence.'],
    ],link:['Inspect the sample response','/developers#content'],
  },
  {
    id:'identity',name:'Identity & permissions',title:'Connect the request to a grant',
    summary:'A client name in an HTTP header is a clue for analytics. A private content grant needs a buyer identity and a defined scope.',
    topics:[
      ['Separate buyer and application','Represent a buyer and each application independently so that a change to one integration need not change another. Review which environment, property and content use each grant covers.'],
      ['Keep the preview separate','This public site has no buyer credentials or production tokens. The API console only accesses a read-only estimate endpoint. It never needs a password, token or customer data.'],
      ['Define outcomes','An application should distinguish an available resource, an offer for a paid use, an access denial and an absent resource. Keep any terms associated with the response available to the calling system.'],
    ],sample:'requests',link:['Read the API reference','/developers#estimate'],
  },
  {
    id:'ledger',name:'Analytics & records',title:'Reconcile delivered reads',
    summary:'An aggregated report makes it easier to reconcile usage when the team can inspect the records that produced it.',
    topics:[
      ['Define a reporting period','Agree on a timezone and a boundary for each reporting interval. Store the request timestamp, buyer, policy revision, content reference, result and billable unit count.'],
      ['Match statements to requests','Group units by buyer, collection and price. Review duplicate events and adjustments before applying the rate for that version of the agreement.'],
      ['Interpret referral data','A recorded referral and a content read describe different events. Some clients omit referral information. Present the two counts beside their ratio to keep the size of the sample visible.'],
    ],sample:'referrals',link:['Explore the sample reports','/reports'],
  },
];
