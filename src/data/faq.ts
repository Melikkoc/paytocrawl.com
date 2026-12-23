import { profiles } from './network';

export type Questions = [string,string][];
export const siteQuestions: Questions = [
  ['What is an Agent Site?', 'An Agent Site is a version of your website for crawlers and assistants. It presents the fields you approve in formats such as HTML or Markdown on a dedicated hostname.'],
  ['Does this change what people see?', 'Your website continues to serve readers through its current routes. You choose which identified agents your CDN directs to the agent edition.'],
  ['Can I keep a section out of AI responses?', 'Yes. Start with a rule for a path, then narrow the response to selected elements. Test an article with third-party media before applying the rule to a whole section.'],
  ['Do I have to charge for every request?', 'No. A publisher can offer public headlines, included reads for a partner and a priced full article side by side.'],
  ['How do I check that a rule works?', 'Use a known sample from each affected template. Compare the output with the editorial policy, then review the request log after the route is enabled.'],
];
export const brandQuestions: Questions = [
  ['Can editors change agent content without a release?', 'The Agent CMS separates the agent edition from the storefront. An editor can draft a product answer, preview the result and publish an update without changing the layout shoppers see.'],
  ['Can one page have more than one version?', 'Yes. Keep a default version and add an override where a platform needs a different format. Product facts should agree across versions.'],
  ['What is an agent action?', 'An action gives an assistant a specific task it can request, such as a store lookup. Your application still controls permissions and any customer approval needed to complete the task.'],
  ['How do benchmarks work?', 'Choose a task and define a successful result. Compare outputs on the same set of questions over time. The interactive examples here use illustrative results.'],
  ['Will editing an Agent Site guarantee a citation?', 'No. An agent edition can make information easier to retrieve. Each AI service makes its own decisions about indexing, ranking and citations.'],
];
export const analyticsQuestions: Questions = [
  ['Why do CDN logs show different traffic from page analytics?', 'Page analytics often depend on JavaScript running in a browser. An edge log records the request even when a client only retrieves the HTML.'],
  ['What counts as an AI read?', 'In these examples, a read is a successful retrieval of an eligible page by a classified AI client. Denied requests, asset downloads and failures are tracked separately.'],
  ['What is an AI referral?', 'A referral is an incoming visit that carries an identifiable AI source. Some clients omit the referrer, so this measure can miss visits.'],
  ['How is the reads-to-referrals ratio calculated?', 'Divide successful AI reads by attributed referral visits for the same scope and time period. If there are no measured referrals, show the counts separately.'],
  ['Can I compare multiple publications?', 'Use a portfolio view to compare sites over one period, then narrow the view to the host, platform or page you want to understand.'],
];
export const questionGroups = [
  {id:'about',title:'About PayToCrawl',items:[
    ['What is PayToCrawl?', 'PayToCrawl helps web publishers see AI requests, choose the content an assistant can receive and set a price for a permitted read. Brands and stores can use an Agent Site to supply current information and shopping actions.'],
    ['Which teams use these tools?', 'A newsroom might compare reads with the visits an AI answer sends back. A brand team can check which warranty an agent sees. A developer can review the terms for quoting a source in an answer.'],
    ['How many sites are in the network?', `The preview includes ${profiles.length} fictional publications. You can compare their topics, markets and delivery methods. These examples do not represent customer relationships.`],
    ['What does PayToCrawl cost?', 'The public examples are free to try. Rates in the demos illustrate what a publisher might charge a buyer. For platform pricing, describe your traffic, properties and delivery needs in a demo request.'],
  ] as Questions},
  {id:'setup',title:'Getting started',items:[
    ['Can I try the platform without creating an account?', 'Yes. Open the sample workspace from Sign in. It uses example data, and changes stay in your browser for the current page.'],
    ['What should I bring to a walkthrough?', 'Choose a property, a page that receives AI traffic and a question you want to answer. A summary of request volume is useful. Please keep credentials, raw server logs and private content out of the contact form.'],
    ['Do I need to change my CDN?', 'You can start by reviewing logs from your existing setup. Before routing requests, check the log fields, hostname controls and routing options available on your current CDN plan.'],
    ['How will a rollout affect ordinary visitors?', 'Start with observation and compare a representative set of reader pages before and after a routing change. Review response times, error rates, cache hits and subscriber access before extending the pilot.'],
  ] as Questions},
  {id:'agent-site', title:'Agent Site', items:siteQuestions},
  {id:'analytics', title:'AI traffic analytics', items:analyticsQuestions},
  {id:'agent-cms', title:'Brands and commerce', items:brandQuestions},
  {id:'access',title:'AI access controls',items:[
    ['Which requests should I allow?', 'Start with your publishing goals. You might offer a headline and link for discovery, require an agreement for an excerpt and withhold subscriber-only archives. Review the policy with the people who own each collection.'],
    ['Is a robots.txt file enough to control access?', 'Robots.txt describes your preferences to cooperating crawlers. A server-side access decision determines which response a requester ultimately receives. Check the actual outcome in your logs.'],
    ['Can a publication exclude licensed photos?', 'Yes. A sample rule can include your own text and omit a syndicated image. Test the caption, related links and structured fields alongside the visible article.'],
    ['Do I need a public web page for every record?', 'A catalogue can describe a collection with stable identifiers and source links. For a private feed, agree on delivery, provenance and permitted use with the buyer before making a record available.'],
  ] as Questions},
  {id:'licensing', title:'Payments and licensing', items:[
    ['How is a bot paywall different from a reader subscription?', 'The buyer pays for a permitted automated use, such as retrieving a story for an answer. Existing reader accounts and subscriptions stay on your main site.'],
    ['What does RAG mean?', 'Retrieval-augmented generation is a way for an application to retrieve relevant sources while it prepares an answer. A license can specify what that application may retrieve and display.'],
    ['Does an answer license include model training?', 'That depends on the agreement. The sample offers on this site cover retrieval for an answer. Training is a separate use and should be addressed explicitly.'],
    ['Are the rates in the calculator binding?', 'No. The calculator multiplies the sample number of paid reads by your example rate. It does not account for fees, taxes or the number of buyers willing to pay.'],
    ['How do I handle a direct licensing deal?', 'Map the buyer and approved collection to that agreement. Give it a distinct rate or exemption, set an expiry date and check one delivery against the terms before enabling the whole collection.'],
  ] as Questions},
];
