export type SiteLink = { title: string; href: string; description: string };
export type ProductGroup = {
  title: string;
  section: string;
  artwork: 'pages' | 'shield' | 'cube' | 'layers';
  items: SiteLink[];
};

export const solutions: SiteLink[] = [
  { title: 'Publishers', href: '/solutions/publishers', description: 'Earn revenue from AI readership' },
  { title: 'Brands', href: '/solutions/brands', description: 'Give agents accurate brand information' },
  { title: 'Commerce', href: '/solutions/commerce', description: 'Help agents complete purchases' },
];

export const products: ProductGroup[] = [
  {
    title: 'Publishers', section: 'analytics', artwork: 'pages',
    items: [
      { title: 'PayToCrawl Analytics', href: '/products/analytics', description: 'See which bots read your content' },
      { title: 'Agent Site', href: '/products/agent-site', description: 'Give AI traffic its own destination' },
      { title: 'Bot Paywall', href: '/products/bot-paywall', description: 'Set a price for every AI read' },
    ],
  },
  {
    title: 'Compliance', section: 'compliance', artwork: 'shield',
    items: [
      { title: 'Content Controls', href: '/products/content-controls', description: 'Choose what agents can read' },
      { title: 'Licensed RAG Access', href: '/products/licensed-rag', description: 'License content for AI answers' },
      { title: 'Scraper Audit', href: '/products/scraper-audit', description: 'Check what crawlers can retrieve' },
    ],
  },
  {
    title: 'Brands', section: 'agent-site', artwork: 'cube',
    items: [
      { title: 'Agent Site & CMS', href: '/products/agent-cms', description: 'Publish and edit content for AI agents' },
    ],
  },
  { title: 'Solutions', section: 'solutions', artwork: 'layers', items: solutions }
];

export const resources: SiteLink[] = [
  { title: 'Platform Docs', href: '/docs', description: 'Set up your first site' },
  { title: 'API & Integrations', href: 'https://docs.paytocrawl.com/docs/getting-started', description: 'Connect your existing tools' },
  { title: 'Bot Index', href: '/bot-index', description: 'Look up AI crawlers by name' },
  { title: 'Scraper Index', href: '/scraper-index', description: 'Identify third-party scraping tools' },
  { title: 'State of the Bots', href: '/reports', description: 'Explore AI traffic trends' },
  { title: 'Agent Site White Paper', href: '/white-paper', description: 'Measure how agents use a site' },
];

export const about: SiteLink[] = [
  { title: 'Press', href: '/press', description: 'Media resources and industry news' },
  { title: 'FAQ', href: '/faq', description: 'Answers to common questions' },
  { title: 'Blog', href: '/blog', description: 'Read the latest from our team' },
  { title: 'Team', href: '/team', description: 'Meet the people behind PayToCrawl' },
];

export const menus = [
  { title: 'Products', items: [] },
  { title: 'Solutions', items: solutions.map(item => ({ ...item, title: 'For ' + item.title.toLowerCase() })) },
  { title: 'Resources', items: resources },
  { title: 'Network', href: '/network' },
  { title: 'About', items: about },
];

export const footerLinks: Record<string, Array<[string,string]>> = {
  Products: [
    ['Analytics', '/products/analytics'], ['Scraper Audit', '/products/scraper-audit'],
    ['Bot Paywall', '/products/bot-paywall'], ['Agent Site', '/products/agent-site'],
    ['Content Controls', '/products/content-controls'], ['Licensed RAG Access', '/products/licensed-rag'], ['Agent CMS', '/products/agent-cms'],
  ],
  Solutions: solutions.map(item => ['For ' + item.title.toLowerCase(), item.href]),
  Resources: [
    ['Network', '/network'], ['Platform docs', '/docs'], ['API & integrations documentation', 'https://docs.paytocrawl.com/docs/getting-started'],
    ['State of the Bots reports', '/reports'], ['Traffic trends', '/trends'], ['Feedback', '/feedback'], ['Legal', '/legal'],
  ],
  About: [['FAQ', '/faq'], ['Press', '/press'], ['Blog', '/blog'], ['Team', '/team'], ['Careers', '/careers'], ['Contact', '/contact-us']],
};
