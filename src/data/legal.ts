export interface LegalPage {
  slug:string; title:string; summary:string;
  sections: [heading:string, text:string][];
}
export const agreements: LegalPage[]=[
  {
    slug:'brand-terms-of-service', title:'Brand Terms of Service',
    summary:'A framework for a brand’s use of an Agent Site and its editorial workspace.',
    sections:[
      ['Account and property','The final agreement should identify the brand, the service operator and the domains covered by the arrangement. A property owner identifies the people authorized to approve content and changes to routing.'],
      ['Editorial responsibilities','The brand supplies the product facts, source references and permitted use of brand assets. The publication workflow should include a review of availability, currency, dates and any product claims.'],
      ['Agent experiences','The configuration should describe which agents may retrieve published content, which tools are available and which actions require a further decision by a customer.'],
      ['Reporting and scope','A service order should list the properties, reporting intervals, data fields and contacts for reviewing an issue. Example dashboards on this site contain fictional data.'],
      ['Commercial details','Pricing, billing, service levels, the term of the engagement and the process for ending it require an approved commercial agreement. None of those details is set by this preview.'],
      ['Changes and exit','Before activation, the parties should agree on how to change the scope, export approved material, remove access and return traffic to its prior route.'],
    ],
  },
  {
    slug:'brand-products-terms-of-service', title:'Brand Products Terms of Service',
    summary:'Product-specific considerations for analytics, Agent CMS and agent actions.',
    sections:[
      ['Analytics','The service description should specify the sources used to classify activity, how to handle unclassified traffic and the units used in each report. Agent counts can vary with coverage and identity confidence.'],
      ['Agent Site','The configuration describes eligible paths, output formats, publication schedules and source references. It also identifies any data that must be omitted or limited to an authorized audience.'],
      ['Agent CMS','A publication policy should distinguish a draft from a released response. The people responsible for approval should review platform-specific overrides when a source changes.'],
      ['Action tools','An action description should list accepted inputs, expected outcomes and the system responsible for confirming the final transaction. A successful demonstration on this site does not place an order.'],
      ['Benchmarks','A benchmark should retain the question, expected outcome and conditions of the test. Sample results illustrate the interface. An assistant’s future answer or a specific citation cannot be promised.'],
      ['Order details','The production order should specify which products are in scope, the fees, availability commitments and contacts responsible for the deployment.'],
    ],
  },
  {
    slug:'publisher-platform-agreement', title:'Publisher Platform Agreement',
    summary:'Topics for a publisher agreement covering content delivery, rights and usage accounting.',
    sections:[
      ['Publication scope','The final agreement should identify the publisher, the platform operator and the sources the publisher is entitled to make available. List excluded domains and separately licensed collections.'],
      ['Permitted content','A content schedule should describe the eligible text, metadata and media. It should include the treatment of agency material, corrections, withdrawn stories, embargoes and subscription-only content.'],
      ['License offers','Each offer should identify its buyer class, permitted uses, attribution, retention, eligible content and price. Live answer generation, republication and model training can be specified separately.'],
      ['Technical delivery','The parties should identify which system applies the access decision, how a successful delivery is measured and which records are available when an exception is disputed.'],
      ['Usage and settlement','The commercial schedule should specify the unit, currency, billing period, fees, tax treatment and process for resolving adjustments. Sample prices in the calculator are illustrative.'],
      ['Changes and withdrawals','Define the effective time of a policy change, how developers receive corrections and how each party handles previously delivered copies.'],
      ['End of access','The final terms should address the return of traffic, closure of buyer access, handling of records and any obligations that remain after the agreement ends.'],
    ],
  },
  {
    slug:'developer-platform-agreement', title:'Developer Platform Agreement',
    summary:'Topics for a developer agreement covering applications, licensed uses and access records.',
    sections:[
      ['Application registration','Identify the organization, the applications that will request material and the contact responsible for each integration. Production and test configurations should be distinguishable.'],
      ['Content selection','The network describes available collections. A separate grant should define which items the application can retrieve, which uses are permitted and which version of the offer applies.'],
      ['Attribution and display','The final license should describe how to identify the publisher and original source when an application displays an excerpt or a generated answer.'],
      ['Storage and updates','Document retention periods, cache behavior, republication limits and the handling of corrected or withdrawn material. Rights for other uses should be recorded separately.'],
      ['Usage records','The integration should identify chargeable events and the reports available to both parties. Document the treatment of retries, partial responses and disputed entries.'],
      ['Access changes','Agree on the process for changing an application’s scope, replacing an integration and ending access. The production terms should specify notification and support procedures.'],
    ],
  },
];
export const privacy:[string,string,string][]=[
  ['information','Information submitted','The contact and demo forms ask for a name, an email address and a company. Contact can also include a message. Feedback asks for an email address, product, subject, category and description. Use fictional information when testing this preview.'],
  ['purpose','How the preview uses data','A valid form submission creates a record in a local server inbox with the submission time and a reference. There is no email, CRM, scheduling or payment integration. The guest workspace uses sample data and never requests a password.'],
  ['technical','Technical processing','A server receives connection information when it handles a request. The form endpoint uses the client address in an in-memory counter to limit submissions. The address is excluded from the saved submission. Hosting and proxy logs depend on the deployment.'],
  ['analytics','Site analytics and local state','The marketing site does not load an advertising pixel or a third-party analytics script. The diagrams, dashboards and session views use example data. Searches in the network directory can appear in the page URL and browser history. The calculator sends the selected read count and price to this server.'],
  ['access','Storage and access','Only people with access to the server’s private database can review saved forms through the supplied local tools. The application provides no public inbox or message lookup. Records older than 30 days are removed on the next save. They can remain longer when there are no new submissions.'],
  ['third-parties','External links','The bot directory and press pages link to external sources. Following one of those links opens a separate site with its own practices. Fonts and illustrations used on this website are served locally.'],
  ['updates','Changes to the service','This notice describes the current demonstration. A production notice needs the actual operator, hosting arrangements, service providers, retention policy and applicable privacy contacts.'],
  ['contact','Privacy contact','For this local preview, contact the person operating your installation. Keep your submission reference if you want the operator to locate a test message.'],
];
