import type { Note } from '../journal';

export const measurementNotes:Note[]=[
  {
    slug:'portfolio-analytics',category:'Analytics',example:'sources',href:'/products/analytics#preview',
    title:'What a portfolio average hides about your busiest site',
    intro:'Three editions record 240,000 AI reads and 1,200 incoming visits in a week. The overall ratio is 200 reads per visit. None of the three editions lands exactly on it.',
    sections:[
      ['Keep both counts','The US edition accounts for 116,000 reads and 592 visits. The UK edition receives 78,000 reads and 360 visits. The German edition receives 46,000 reads and 248 visits. The smaller site generates fewer visits in total while yielding more visits per read.'],
      ['Calculate the portfolio from the totals','For each edition, divide reads by visits. You get roughly 196, 217 and 185. An unweighted average gives a small site the same influence as a larger one. To describe the whole portfolio, first sum the reads and the visits, then divide.','Keep the denominators visible in both views. A site with one referral can double its apparent efficiency with a single additional click.'],
      ['Choose the next question','The UK result suggests a useful comparison. Are its most requested pages reference material that an answer can fully summarize? Or are visitors arriving through applications that omit referral data? Check page mix and measurement coverage before deciding that a change in content caused the difference.'],
    ],
  },
  {
    slug:'reads-and-referrals',category:'Analytics',example:'referrals',href:'/reports',
    title:'When 200 reads per referral is the beginning of a question',
    intro:'A ratio gives two very different events a shared scale. An AI service can retrieve the same page many times before anyone follows a citation.',
    sections:[
      ['Use the same window','In the sample week, three platforms together account for 240,000 eligible reads and 1,200 attributed visits. The result is 200 reads per referral. A request at the end of one month can contribute to an answer in the next, so a short window adds uncertainty.'],
      ['Look at the underlying sources','One service in the example records 120,000 reads and 600 visits. Another records 48,000 reads and 180 visits. Those ratios differ even though both services appear in the same report. Check which topics and page types each service requests.'],
      ['Keep missing data visible','For a page with no attributed visits, show its read count and an empty ratio. Treating the ratio as zero would make a page with no measured referrals look especially efficient.','A referrer can be missing even when a person followed a link. Use this metric to compare repeated observations under similar conditions. It cannot establish the exact number of citations or the causal effect on traffic.'],
    ],
  },
  {
    slug:'scraper-index-and-audit',category:'Publishing',example:'access',href:'/products/scraper-audit',
    title:'A directory and an audit answer different publisher questions',
    intro:'A directory helps you interpret a client name. An audit starts with a different piece of evidence, the response from a page you control.',
    sections:[
      ['Write down the intended response','Ask the rights team what a visitor should receive from the chosen template. A headline and a two-sentence preview might be public while body text, commissioned graphics and comments have separate policies. Record the expected state for each field.'],
      ['Compare examples of the same kind','Use authorized, saved responses from a free story, a metered story and a subscriber-only story. Split archive templates from the current design. A single chart of the whole publication can hide an older template that needs attention.'],
      ['Give the issue an owner','The audit example counts matches between an expected policy and a saved response. A mismatch calls for review. It does not establish who collected the content or what happened to it.','Assign each finding to the person responsible for that field or template. After a change, repeat the comparison against the same examples and record what improved. A repeatable checklist is more useful than a score with no history.'],
    ],
  },
  {
    slug:'reading-a-request-log',category:'Analytics',example:'requests',href:'/docs#ledger',
    title:'A five-minute review of the request log',
    intro:'Start with the three most common response outcomes on a single page. The first useful question is whether each outcome matches the rule you intended.',
    sections:[
      ['Find a known page','Choose one article whose public and licensed versions you can inspect. Note the canonical path, its section and the policy currently assigned to it. A useful log view also identifies which version of that policy was active at the time.'],
      ['Separate outcomes','A successful response means a page was delivered. In the example, an unlicensed request receives a priced offer, while a request outside the permitted collection receives a denial. Each is a different business event. An offer alone cannot be counted as paid delivery.'],
      ['Trace one sequence','Find two requests to the same content reference a few seconds apart. A failed first attempt and a successful retry may describe one retrieval. Check the billing unit in the agreement before aggregating attempts.','Write down one example of a correct decision and one unexplained result. Those two records give the next reviewer a baseline and a specific investigation.'],
    ],
  },
  {
    slug:'busiest-pages',category:'Analytics',example:'pages',href:'/products/analytics',
    title:'What to do when a single guide leads the AI traffic report',
    intro:'Arc One receives 64,000 reads in a week. The comparison page records 52,000. The pages overlap, yet the questions behind them may be very different.',
    sections:[
      ['Map the pages to editorial jobs','A model page has to answer a precise question about one product. A comparison page has to preserve differences between models. The same battery number can appear on both pages while the surrounding text serves different needs.'],
      ['Check how reads are counted','A guide may have alternate routes for a campaign, a translated edition and an older template. Group true duplicates by canonical item. Retain the requested route in a second view so a stale link remains visible.'],
      ['Schedule an editorial review','Check the most frequently requested page for stale prices, superseded claims and missing units. Read the corresponding comparison row immediately afterward. A correction that reaches only one surface can create a contradiction.','Track reads, successful responses and incoming visits after the edit. Review the content itself alongside those counts. A popular page can remain popular even when an answer is wrong.'],
    ],
  },
  {
    slug:'questions-for-analytics',category:'Analytics',example:'traffic',href:'/products/analytics#analytics',
    title:'Three questions to ask before exporting another dashboard',
    intro:'An analyst asks which source moved the most this week. A useful answer names the source, shows its counts and explains the comparison window.',
    sections:[
      ['Which count changed?','“Traffic is up” could refer to attempts, successful reads or incoming visits. Ask for the two weekly counts behind the percentage. A rise from one to three requests looks dramatic when it is presented as a growth rate.'],
      ['Where did the change happen?','Break the total down by platform and publication. If the increase is concentrated in one edition, check the page list for a new section or a recently published guide. Leave the other sites visible as a comparison group.'],
      ['What would change your conclusion?','A missing day of logs, a newly recognized agent or a rule update can alter the series without any change in demand. Ask for the coverage and classification history before assigning a cause.','Save the question, filters and date range next to the exported answer. Another analyst should be able to reproduce the conclusion from the original counts without relying on the phrasing of an assistant.'],
    ],
  },
  {
    slug:'pricing-a-read',category:'Licensing',example:'price',href:'/products/bot-paywall#pricing',
    title:'How much is one thousand licensed reads worth?',
    intro:'At five dollars per thousand, one licensed read is worth half a cent. The hard part of the estimate is deciding which reads someone will actually buy.',
    sections:[
      ['Start with eligible demand','The sample month includes one million AI reads. Of these, 180,000 qualify for a specific paid offer. The remaining reads can include public material, included access and requests outside the buyer’s collection.'],
      ['Calculate the gross amount','Divide 180,000 by 1,000 to obtain 180 units. Multiplying by $5 gives $900. A spreadsheet can keep the rate in cents until the final display to avoid rounding each fractional read.','Now test a lower-volume case. If only 90,000 reads qualify and the rate stays the same, gross revenue falls to $450. Any business case should show both scenarios.'],
      ['Revisit the estimate after purchase','Compare the offer with the number of paid deliveries and the value a buyer receives. A higher rate that reduces volume can produce less revenue overall. Review fees and contract adjustments separately before describing the result as income.'],
    ],
  },
];
