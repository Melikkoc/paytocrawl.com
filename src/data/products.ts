export type Chapter = [heading: string, context: string, points: string[], ending?: string];
export type Product = {
  slug: string; name: string; title: string; description: string; pageTitle: string;
  close: string; chapters: Chapter[];
};

export const catalogue: Product[] = [
  {
    slug: 'analytics', name: 'PayToCrawl Analytics for publishers',
    pageTitle: 'AI Bot Traffic Analytics for Publishers',
    title: 'See which AI bots read your site and what they send back',
    description: 'Follow every AI request from your CDN to the article it reaches. Compare reads, blocks and referral visits across all your publications.',
    close: 'Get to know your AI audience', chapters: [],
  },
  {
    slug: 'agent-site', name: 'Agent Site for publishers',
    pageTitle: 'Agent Site for Publishers & AI Content Delivery',
    title: 'Give AI agents their own way to read your publication',
    description: 'Keep your reader experience intact. Serve a clean version of each story to approved agents, with your access rules and licensing terms built in.',
    close: 'Build a home for AI readers', chapters: [],
  },
  {
    slug: 'agent-cms', name: 'Agent Site & CMS for brands',
    pageTitle: 'Agent Site & CMS for AI Search and Shopping',
    title: 'Shape what AI agents see and do on your site',
    description: 'Give assistants current product details, publish answers just for AI and test tasks like finding a store. Your team can make edits without a site release.',
    close: 'Put your brand in the right words', chapters: [],
  },
  {
    slug: 'bot-paywall', name: 'Bot Paywall',
    pageTitle: 'Bot Paywall & Pay-Per-Crawl Pricing',
    title: 'Set the price of an AI read',
    description: 'Decide what AI platforms pay to read each part of your site. Offer different rates for breaking news, archives and premium research.',
    close: 'Turn demand into licensing revenue',
    chapters: [
      ['Problem', 'A single assistant can retrieve hundreds of articles to answer a handful of questions. A subscription built for one person cannot capture the difference between an occasional citation and a continuous feed.', [
        'A popular story can draw thousands of automated reads before its first referral.',
        'Evergreen guides and exclusive reporting carry different costs.',
        'A flat fee hides large changes in demand between renewals.',
      ]],
      ['Benefits', 'Start with one section and see how a rate would affect your income before extending it across the site.', [
        'Match the price to the section, the buyer and the permitted use.',
        'Keep search discovery open while charging for full-text retrieval.',
        'Review usage and earnings in the same report.',
      ]],
      ['Solution', 'The Bot Paywall checks a request against your current policy. An approved buyer receives the licensed version, and a paid read appears in your usage ledger.', [
        'Set a default price for the site and exceptions for specific paths.',
        'Offer rates to a single licensee or list them in the network.',
        'Route unlicensed requests to an offer with clear terms.',
      ], 'Readers continue to use your existing subscription and checkout experience.'],
    ],
  },
  {
    slug: 'content-controls', name: 'Content Controls',
    pageTitle: 'AI Content Controls for Sites, Pages & Elements',
    title: 'Choose exactly what AI can read on your site',
    description: 'Include the article, leave out licensed photos and keep subscriber extras private. Preview each rule against the copy your Agent Site delivers.',
    close: 'Publish the right version for every agent',
    chapters: [
      ['Problem', 'One article can contain several sets of rights. A publisher may own the reporting while a partner supplies charts, a wire service supplies photographs and readers contribute comments.', [
        'Page-wide switches treat every element the same way.',
        'Changes in templates can bring new material into a feed.',
        'A crawler preference alone cannot restrict the response from your server.',
      ]],
      ['Benefits', 'A separate AI edition gives editorial teams a place to review exactly which parts of a page leave the site.', [
        'Preserve bylines, original links and publication dates.',
        'Exclude embedded assets or whole paths that have separate agreements.',
        'Share a preview with rights and editorial teams before rollout.',
      ]],
      ['Solution', 'Begin with a domain policy, narrow it by section and apply exclusions for elements in the article template. Test a representative story after each change.', [
        'Match a page by URL or a group of pages by path.',
        'Select headlines, body copy, images, tables or other elements.',
        'Inspect the rendered response and monitor requests against the rule.',
      ], 'The rule applies to the Agent Site response. Keep origin access controls in place for private material.'],
    ],
  },
  {
    slug: 'licensed-rag', name: 'Licensed RAG Access',
    pageTitle: 'Content Licensing for Retrieval-Augmented Generation',
    title: 'License your content for AI answers',
    description: 'Set terms for retrieval-augmented generation (RAG). Define how an assistant can quote, summarize and attribute your work when it answers a question.',
    close: 'Offer a license for the next answer',
    chapters: [
      ['Problem', 'An answer engine might need one paragraph today and a complete article tomorrow. A broad license can leave both the publisher and the developer guessing about what each response permits.', [
        'A quotation and a generated summary use source material differently.',
        'Buyers need a way to distinguish access from permission to retain a copy.',
        'A citation is only useful when it leads back to the original article.',
      ]],
      ['Benefits', 'Describe the allowed use next to the content and its rate. Both sides can connect a request to the terms that applied when it was made.', [
        'Separate retrieval for a live answer from training rights.',
        'Choose an attribution format and define a retention window.',
        'Track which offers receive requests by buyer and publication.',
      ]],
      ['Solution', 'Create an offer for a specific collection. Give the buyer a preview of the response, its price and the source information that should travel with it.', [
        'Offer a headline, a limited excerpt or the full story.',
        'Review the buyer and the purpose before granting access.',
        'Associate each delivered item with a license reference and a timestamp.',
      ], 'Publishers and buyers can use the same request record to reconcile usage.'],
    ],
  },
  {
    slug: 'scraper-audit', name: 'Scraper Audit',
    pageTitle: 'Scraper Audit for Publisher Content Protection',
    title: 'Check what a crawler can read behind your paywall',
    description: 'Compare the content your policy allows with the response an automated visitor receives. Explore a sample audit across three publishing setups.',
    close: 'Review your content exposure',
    chapters: [
      ['Problem', 'An article may look locked in a browser even when the response contains the full story. A screenshot cannot tell a publisher which fields crossed the boundary.', [
        'Subscriber text can appear in more than one representation of a page.',
        'Archives often use different templates from recent stories.',
        'Editorial and security teams need a shared view of the affected content.',
      ]],
      ['What the audit shows', 'Compare a policy with saved, authorized samples from the same publication. The report separates article text, metadata and media and flags differences for review.', [
        'Compare the expected and observed visibility for each content type.',
        'Group results by template to find repeat issues.',
        'Save an initial result and compare it with a later review.',
      ]],
      ['Sample findings', 'The example daily paper permits a headline and a short preview. Two older templates also return body text, so the editorial lead can send those templates to the site team for review.', [
        'Separate intended discovery from an unexpected full read.',
        'Prioritize paid reporting and licensed assets.',
        'Check the same sample after a template change.',
      ]],
      ['Start a review', 'Choose a property you operate and confirm who can approve the review. Document which fields a visitor should receive before collecting any results.', [
        'Include free, registered and subscriber-only stories.',
        'Run the comparison on approved samples.',
        'Assign a reviewer and record the next check.',
      ], 'The preview above uses saved examples. It makes no requests to external websites.'],
    ],
  },
];

export const guides: Product[] = [
  {
    slug: 'bot-management', name: 'Bot Management', pageTitle: 'AI Bot Management Across CDNs',
    title: 'Manage AI traffic at the edge of your site',
    description: 'Keep your current CDN. Identify automated requests, apply a routing policy and review the result for every publication.',
    close: 'Keep control at your edge',
    chapters: [
      ['The challenge', 'Search bots, AI assistants and automated collection services can all appear in the same traffic report. Your readers need a fast site while different visitors need different access.', [
        'Separate verified agents from traffic with an unconfirmed identity.',
        'Make an exception for a partner with an existing license.',
        'Check that ordinary readers keep the same experience.',
      ]],
      ['Your infrastructure', 'Start with log delivery from the CDN you already use. Review which hosts, paths and agents should move to a new route with your operations team.', [
        'Map the hostname to its publication and access policy.',
        'Keep application security and cache settings under your control.',
        'Test the Agent Site on one path before extending coverage.',
      ]],
      ['Ongoing control', 'Review allowed, priced and denied requests alongside one another. Keep a record of policy changes so a spike in traffic has context.', [
        'Compare the same segment before and after a change.',
        'Revisit exceptions as agreements expire.',
        'Review new or unclassified requests separately.',
      ]],
    ],
  },
  {
    slug: 'licensing-platform', name: 'Licensing Platform', pageTitle: 'AI Content Licensing Platform for Publishers',
    title: 'Give every license a working delivery channel',
    description: 'Bring buyer permissions, fresh content and usage reports together. Offer developers a reliable way to retrieve approved material from your publication.',
    close: 'Connect an agreement to real usage',
    chapters: [
      ['Custom access', 'Give each buyer access to the collection covered by its agreement. Define the paths, fields and uses that belong in that collection.', [
        'Separate current news from archives.',
        'Manage rights for each buyer individually.',
        'Include source and attribution fields with every response.',
      ]],
      ['Fresh content', 'Use a single editorial source for the public story and the licensed version. Review corrections on both surfaces.', [
        'Keep canonical URLs and publication dates together.',
        'Update the agent edition when a source changes.',
        'Remove withdrawn content from future delivery.',
      ]],
      ['Usage analytics', 'Match delivered content to a buyer and a term. Give the business team a monthly view that can be reconciled with request records.', [
        'Compare demand across publications.',
        'Inspect the most frequently retrieved paths.',
        'Review exceptions before invoicing.',
      ]],
    ],
  },
  {
    slug: 'web-access', name: 'Web Access', pageTitle: 'Monitor, Manage & Monetize AI Web Access',
    title: 'Make AI readership work for your publication',
    description: 'Find the stories AI services rely on, decide which requests to serve and offer a paid way to retrieve the full text.',
    close: 'Start with your most requested story',
    chapters: [
      ['Measure traffic', 'Start with the AI requests already in your server logs. Compare popular pages with incoming visits from answer engines.', [
        'Group requests by platform, publication and date.',
        'Review the paths that account for most successful reads.',
        'Identify the sources sending readers back.',
      ]],
      ['Manage access', 'Offer an agent edition at your own subdomain and select which parts of a story belong in it.', [
        'Preserve reader subscriptions and advertising on the main site.',
        'Exclude third-party material.',
        'Test a preview with the editorial team.',
      ]],
      ['Price a read', 'Choose an initial rate and a clear use case. Compare purchased reads with the demand you measured in the first step.', [
        'Allow free headline discovery.',
        'Offer excerpts and full articles separately.',
        'Review recorded usage with buyers.',
      ]],
    ],
  },
];

export const allProducts = [...catalogue,...guides];
export const productURL = (p: Product) => (guides.includes(p) ? '/' : '/products/') + p.slug;
export const productFor = (slug: string) => allProducts.find(p => p.slug === slug)!;
