export type Example = 'traffic'|'access'|'price'|'license'|'readability'|'editor'|'actions'|'sessions'|'benchmark'|'protocol'|'sources'|'requests'|'pages'|'referrals';
export type Layer = {
  id: Example; label: string; verb: string; title: string; copy: string;
  tags: [string,string,string]; href: string; link: string;
};
type Audience = {
  slug: string; name: string; intro: string; copy: string; title: string; headline: string;
  layers: Layer[];
};

const overview: Layer = {
  id:'traffic', label:'Analytics', verb:'Measure', title:'Meet the readers your page tags miss',
  copy:'Crawlers can read a story without loading a tracking script. Connect CDN logs to see who requests a page, whether it loads and which platforms refer readers.',
  tags:['Server-side traffic','AI referrals','Portfolio view'], href:'/products/analytics', link:'Explore Analytics',
};
const actions: Layer = {
  id:'actions', label:'Agent actions', verb:'Connect', title:'Give an assistant a useful next step',
  copy:'Choose the tasks an agent can start. Let it check stock by location or compare two products, then send the shopper to your site for confirmation.',
  tags:['Product comparison','Store availability','User confirmation'],href:'/products/agent-cms#agent-cms',link:'Explore agent actions',
};
export const audiences: Audience[] = [
  {
    slug:'publishers',name:'Publishers',title:'AI Traffic & Content Monetization for Publishers',
    headline:'What happens when AI reads your reporting?',
    intro:'Earn revenue from AI readership',
    copy:'An assistant can read an entire investigation before sending you a single visitor. Measure that demand, protect your reporting and offer a license for the next read.',
    layers:[
      overview,
      {
        id:'access', label:'Content Controls', verb:'Control', title:'Decide which parts of a story leave your site',
        copy:'A headline can stay public while a photograph, a chart or a subscriber-only paragraph stays out of the agent response. Check a sample before you publish.',
        tags:['Page rules','Element filters','Response preview'],href:'/products/content-controls',link:'Explore Content Controls',
      },
      {
        id:'price', label:'Bot Paywall', verb:'Monetize', title:'Charge for the read itself',
        copy:'Offer a price for a single retrieval or a negotiated rate for a large collection. Set exceptions for the buyers and paths covered by existing agreements.',
        tags:['Usage pricing','Path exceptions','Revenue reporting'],href:'/products/bot-paywall',link:'Explore Bot Paywall',
      },
      {
        id:'license', label:'Licensing', verb:'Grow', title:'Put your archive to work in AI answers',
        copy:'Specify what a buyer can quote, when it must link back and how long it may keep a copy. Send the agreed terms with the licensed content.',
        tags:['RAG licenses','Attribution','Usage records'],href:'/products/licensed-rag',link:'Explore licensed access',
      },
    ],
  },
  {
    slug:'brands', name:'Brands', title:'AI Search Visibility & Agent CMS for Brands',
    headline:'What do AI assistants know about your brand?',
    intro:'Make your brand easy for AI to understand',
    copy:'A product specification hidden in a menu can disappear from an answer. Find the missing detail, edit the version agents read and give customers a path back to your site.',
    layers:[
      {...overview,title:'See which AI platforms look up your products',copy:'Find the guides, product pages and support articles that bring AI to your domain. Compare agent visits with the people who click through from an answer.'},
      {
        id:'readability',label:'Readability',verb:'Inspect', title:'Read the product page as an agent would',
        copy:'Check whether the agent can see the size chart, the return window or the services offered at a local store. Compare the source with the fields available to an assistant.',
        tags:['Agent preview','Missing fields','Source comparison'],href:'/products/agent-site',link:'Explore Agent Site',
      },
      {
        id:'editor',label:'Agent CMS',verb:'Publish',title:'Correct a detail between site releases',
        copy:'Write an answer, choose its audience and preview it in context. Keep an AI-specific page up to date from the same editorial workspace.',
        tags:['Agent-only pages','Platform overrides','Editorial preview'],href:'/products/agent-cms#editor',link:'Try Agent CMS',
      },
      actions,
    ],
  },
  {
    slug:'commerce',name:'Commerce',title:'Agentic Commerce for Retail & Shopping',
    headline:'Can a shopping agent use your store?',
    intro:'Help shopping agents complete a task',
    copy:'Follow the steps between a product question and a purchase. Find where an assistant gets stuck, test a fix and expose the actions your customers need.',
    layers:[
      {
        id:'sessions',label:'Analytics',verb:'Observe',title:'Follow a shopping session across requests',
        copy:'A customer asks about a model, narrows the search by location and checks availability. A session view shows which steps the assistant finished and where it stopped.',
        tags:['Agent sessions','Request timeline','Task outcomes'],href:'/products/analytics',link:'Explore session analytics',
      },
      {
        id:'benchmark',label:'Benchmarks',verb:'Test',title:'Test the tasks that matter at checkout',
        copy:'Try the same shopping question across a set of assistants. Check if the response contains the right model, location, stock status and next step.',
        tags:['Repeatable tasks','Platform comparison','Outcome history'],href:'/products/agent-cms#benchmarks',link:'See a sample benchmark',
      },
      {...actions,title:'Let agents check availability before a handoff'},
      {
        id:'protocol',label:'Protocols',verb:'Deliver',title:'Serve a simple crawler or a shopping assistant',
        copy:'Give basic crawlers a readable product description. Offer a tool definition to assistants that can look up live inventory or prepare a reservation.',
        tags:['Markdown','MCP tools','Structured data'],href:'/developers',link:'View developer resources',
      },
    ],
  },
];
const overviewAudience:Audience={
  slug:'overview', name:'Web teams', title:'AI Solutions for Publishers, Brands & Commerce',
  headline:'When AI visits your site, what happens next?',
  intro:'One product question, three different websites',
  copy:'A shopper asks an assistant to find a pair of headphones for a long flight. It reads a review, checks the battery life with the brand and looks up a shop with a pair in stock.',
  layers:[
    {
      ...overview,title:'Follow the first request',
      copy:'The assistant opens a buying guide. Its visit appears in the publisher’s server logs, even if the shopper never clicks through to the original page. Compare reads and referrals to see both sides.',
    },
    {
      ...audiences[0].layers[3],title:'License a passage from the review',
      copy:'The publisher offers a short extract about cabin noise. The assistant can include the passage with attribution and a link to the full test.',
      href:'/solutions/publishers',link:'Explore publisher solutions',
    },
    {
      ...audiences[1].layers[2],title:'Check a specification with the brand',
      copy:'Does the battery estimate include noise cancellation? The brand can publish a precise answer for the assistant to read alongside the product specifications.',
      href:'/solutions/brands',link:'Explore brand solutions',
    },
    {
      ...audiences[2].layers[1],title:'Find a pair in a nearby store',
      copy:'The shopper needs to pick up the headphones before a flight. Run the sample test to see whether the assistant can identify the model, select a location and check local stock.',
      href:'/solutions/commerce',link:'Explore commerce solutions',
    },
  ],
};
export const solutionFor = (slug?: string) => slug ? audiences.find(group=>group.slug===slug)! : overviewAudience;
export const insights: [Example,string,string,string][] = [
  ['sources','Properties','Find the busiest publication','Compare demand across regional editions before you decide where to test a new policy.'],
  ['requests','Request log','See the result of a policy','Follow a request through a successful read, a license offer or a denial.'],
  ['traffic','AI platforms','Spot changes in readership','Compare daily patterns across the platforms that retrieve your content.'],
  ['referrals','Referrals','Count the visits that come back','Pair incoming clicks with reads to put a busy crawler in context.'],
  ['pages','Page paths','Find the articles agents return to','Identify repeat demand for one guide, a section of your archive or a breaking story.'],
];
