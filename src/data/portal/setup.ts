import { guide, section, steps, mainSite, reference, start, product } from './shared';

export const setup = [
  guide('getting-started',start,'Follow a reader and an AI agent to the same page. See what each receives, how to measure a read and when a price applies.',[
    section('An Agent Site for your content','Imagine a reader opening a train story on Pioneer Daily. They see the headline, article, photograph and comments. An assistant answering a question about the journey might need only the route, journey time and a link. An Agent Site is a separate representation of the same source. The publisher chooses which fields each use permits.'),
    section('What you can try today','The guest workspace contains saved examples. Switch publications, change a crawler policy or edit an answer without signing in. Reloading a preview restores its defaults. The estimate console sends a real calculation to this installation. The walkthrough never changes your DNS, connects a CDN, publishes to your site or bills a buyer.'),
    steps('Overview','Start with the publication example. Each step has a result you can check before moving on.',[
      ['Open sample Analytics',mainSite+'/workspace/analytics','Select All publications. The seven-day view shows 240,000 reads and 1,200 referred visits.'],
      ['Inspect Content Controls',mainSite+'/workspace/content-controls','Turn off Article body. The headline and byline remain in the agent preview.'],
      ['Compare access policies',mainSite+'/workspace/bot-paywall','Change OpenAI from Priced to Allowed. The volume marked as priced falls to zero. Reset to restore the initial policy.'],
      ['Calculate an estimate',reference,'Enter 120000 reads and 500 rateCents. The result is 60000 US cents, or $600, if all of those reads qualify.'],
    ]),
    section('Keep the examples separate','The Analytics total describes a portfolio. The policy controls show a sample publication. The estimate takes numbers you supply. Changing a policy in one preview leaves the other examples untouched. In a real review, match the same property, time window and license before combining figures.'),
    steps('Getting started','For your own planning exercise, choose a public page, a restricted page and a page that recently changed. Keep a copy of the expected result for each.',[
      ['Verify a property','/docs/verify-property','Identify who controls the domain and how a visitor reaches the page.'],
      ['Enable analytics','/docs/enable-analytics','Count deliveries and separate them from attempts and referrals.'],
      ['Configure an Agent Site','/docs/configure-agent-site','Compare the reader version with the proposed agent response.'],
      ['Add a brand property','/docs/adding-your-property','Work through a storefront with prices, variants and regional pages.'],
      ['Developer quickstart','/docs/quickstart','Reproduce the calculation from a terminal.'],
    ]),
  ]),
  guide('verify-property','Step 1: Verify Property','Prepare a property record that a domain administrator and an editor can both check.',[
    section('Define the organization','A property is the website or edition you want to measure and manage. One publisher might own several properties. Treat two editions separately when they have different publishing teams, languages or content permissions. The same CDN account can serve both.'),
    section('Confirm which domain you control','Open one published article in a signed-out browser. Write down the address you entered, any redirects, the final hostname and the canonical URL declared by the page. Repeat with a second section. If both hosts redirect to the same article, list the alternate name as an alias and count the final page once.'),
    section('Record the scope','Use this example as a worksheet. The .example addresses are fictional. Leave the proposed agent hostname marked as proposed until its owner confirms availability.','Organization    Pioneer Media\nProperty        Pioneer Daily\nPublic host     pioneer.example\nAlias           www.pioneer.example\nAgent host      ai.pioneer.example (proposed)\nIncluded        /stories/*\nExcluded        /members/*, /account/*, drafts\nTest page       /stories/overnight-rail\nOwner           Publishing operations'),
    section('Check ownership and DNS','Ask the DNS administrator to confirm the authoritative zone and whether the proposed name already serves another application. Ask the CDN administrator to match the public hostname to the active distribution. Confirm who would approve a change and who could restore the previous route. The demo issues no verification record. Leave existing TXT, CNAME and address records unchanged.'),
    section('Resolve mismatches','A public brand and its checkout may use different operators. If the checkout leaves the approved hostname, exclude it. If two regional sites share a domain but publish under separate prefixes, record both prefixes and the reviewer for each. Stop at an unrecognized redirect and ask the domain owner to identify the destination.'),
    section('Confirm the result','Give the worksheet to a second reviewer. They should be able to open the public article, recognize a restricted path and name the person responsible for DNS. A completed worksheet records the proposed scope. It does not grant access or verify ownership in the demo.'),
    steps('Establish a traffic baseline','Keep the reviewed hostname beside your sample requests.',[
      ['Choose a logging source','/docs/integrations'],['Review the first week','/docs/enable-analytics'],
    ]),
  ],start),
  guide('enable-analytics','Step 2: Enable Analytics','Read a seven-day sample and reconcile it with a small set of edge requests before planning a feed.',[
    steps('Inspect the demo','Open the guest workspace. The publication selector changes the sample while the chart stays on seven days.',[
      ['Open Analytics',mainSite+'/workspace/analytics','Choose All publications and record the three totals above the chart.'],
      ['Explore the Analytics product',mainSite+'/products/analytics','Use the separate platform comparison for the seven-day and 30-day views. Return to the workspace for the figures below.'],
    ]),
    section('Compare the counts','Choose each market in turn. Divide reads by referred visits and round to the nearest whole number. To recover the portfolio ratio, add the reads and visits first. An average of the displayed ratios gives each market the same weight, even though their volumes differ.','Scope   AI reads   Visits   Ratio\nUS       116,000      592     196\nUK        78,000      360     217\nGermany   46,000      248     185\nAll      240,000    1,200     200'),
    section('Choose a source','For a real analysis, find the layer that records completed visitor requests, including cache hits. Ask for a small, approved, sanitized sample from one host. Record the timezone, sampling rate, collection interval and any excluded paths. This walkthrough uses existing records. PayToCrawl has no live log receiver in the demo.'),
    section('Define a read','For the exercise, count one completed GET for an eligible document with status 200. Separate redirects, thumbnails, health checks, rejected requests and HEAD requests. Keep unknown clients in their own group. A crawler name can help classify traffic, but it does not establish a paid relationship.'),
    section('Work through one hour','Suppose the edge reports 125 requests. Remove 12 images, five redirects, three errors and five duplicate export rows. That leaves 100 document deliveries. If 32 were cache hits, an origin log might show only 68 corresponding fetches. Investigate remaining differences by request ID before changing the definition.'),
    steps('Check your baseline','Repeat the same calculation for a second interval. Keep the filters alongside the result so another person can reproduce it.',[
      ['Map the provider fields','/docs/general-route'],['Investigate missing reads','/docs/analytics-faq'],['Compare delivery routes','/docs/configure-agent-site'],
    ]),
  ],start),
  guide('configure-agent-site','Step 3: Configure Agent Site','Draft a routing decision for one public URL and check the response against the original page.',[
    section('Select a test page','Use the Forma Arc One product page for this exercise. A visitor sees a storefront. An assistant needs the current specifications, price and a stable link back. Copy the public URL and identify which team maintains each fact. Keep checkout, account details and private recommendations outside the sample.'),
    section('Plan the two routes','Both requests arrive at the existing CDN. A reader follows the ordinary website route. A selected agent may receive an agent edition if the property, path and intended use are eligible. The example uses a separate delivery hostname while keeping the original URL for citations. These are planning examples. No traffic is forwarded by the preview.','Reader     → CDN → forma.example/headphones/arc-one\nEligible   → CDN → agent delivery → ai.forma.example/headphones/arc-one\nCitation   → https://forma.example/headphones/arc-one'),
    section('Compare the two versions','Check the model, currency and battery conditions separately. The maximum is 48 hours with noise cancellation off and 36 with it on. The action names describe possible next steps. They do not invoke inventory or checkout services.',product),
    steps('Try the editor','Use the same product in the existing preview.',[
      ['Open Agent CMS',mainSite+'/products/agent-cms#editor','Select Default answer. Include both battery figures and their conditions in the answer.'],
      ['Review the Agent Site illustration',mainSite+'/products/agent-site','After choosing Publish to demo in the editor, compare its Agent view with the storefront example. The two previews run independently.'],
    ]),
    section('Test access','Write the intended result for a reader, an approved assistant and an unknown client. Check an eligible product, a missing item and a private page. A private page must remain private even when the request names a familiar crawler. For a missing product, omit availability claims and retain the original failure in your notes.'),
    section('Review a change','Use a fictional price correction from $249 to $229. Check the storefront, the proposed agent record and any answer that includes the old price. If they disagree, identify the stale revision before proposing wider coverage. Keep the ordinary reader route intact throughout the review.'),
    steps('Continue the review','Choose the next guide based on the problem you found.',[
      ['Field selection','/docs/content-controls'],['Route or content mismatch','/docs/agent-site-faq'],['Storefront variants','/docs/adding-your-property'],
    ]),
  ],start),
];
