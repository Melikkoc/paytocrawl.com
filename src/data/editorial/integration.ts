import type { Note } from '../journal';

export const integrationNotes:Note[]=[
  {
    slug:'connecting-a-cdn',category:'Engineering',example:'traffic',href:'/bot-management',
    title:'What to ask your CDN team before routing an AI request',
    intro:'A routing project begins with a map. Which hosts serve the publication, which ones serve assets and which systems decide whether a visitor has access?',
    sections:[
      ['Find the decision point','Ask the team to draw the path of a normal article request. Mark the place where a cache can answer it and the place where the application checks subscriber state. Both affect what an agent edition should receive.'],
      ['Agree on the first observation','Choose a single host and a time window. Compare counts from the edge and the origin. A cached response can appear in the first report without a matching origin request. That difference is useful when estimating how much traffic an origin-only view misses.'],
      ['Describe the fallback','Ask what should happen when the agent destination is unavailable. The right outcome depends on the content policy. A public headline and a paid research note may have different fallback rules.','Write down the owner of the change and a way to restore the previous route. Check the original reader experience alongside the new path before widening the rollout.'],
    ],
  },
  {
    slug:'wordpress-editorial-workflow',category:'Engineering',example:'access',href:'/products/content-controls',
    title:'Map a WordPress story to an agent edition',
    intro:'A publication can start with one ordinary post. Put its title, author, body and category next to a preview of the same fields in an agent response.',
    sections:[
      ['Identify the editorial source','Start with the fields the newsroom actually updates. A page may also contain a related-story rail, comments and promotional copy. Decide which parts belong to the story before selecting a rendering format.'],
      ['Review reusable blocks','A reusable editorial block may appear across dozens of posts. Check an article containing a table, an embedded graphic and a promotional block. The agent version should preserve the table’s headings and apply the correct rights decision to the graphic.'],
      ['Give updates an owner','Record which team owns the mapping between the source post and the agent response. Check it after a theme or content-model change.','For a practical acceptance test, correct a date in the source and verify the resulting text, canonical URL and revision time in the preview. Then unpublish the example and check the response again. Those two tests cover more of the editorial lifecycle than a screenshot of a new post.'],
    ],
  },
  {
    slug:'a-question-in-an-assistant',category:'Engineering',example:'actions',href:'/developers#content',
    title:'From a customer question to an application action',
    intro:'“Do you have this in Graphite?” asks for information. “Reserve one for me” changes the state of a store. Design the boundary between those two steps deliberately.',
    sections:[
      ['Name the input','A stock lookup needs the model, variant and store. A request missing a location should ask for one or return the available choices. Picking a default location silently can turn a valid stock count into an incorrect answer.'],
      ['Describe the result','Return the resolved product and store identifiers alongside the quantity, units and time of the check. The assistant can then repeat the exact choice when it hands the customer back to the storefront.'],
      ['Keep approval in the transaction','The customer needs a chance to confirm the final item, price and pickup details before a reservation is made. Record the outcome from the system that actually owns the reservation.','The demo separates discovery, comparison and stock lookup. Use that sequence to decide how far your own agent interface should go and where the customer should take over.'],
    ],
  },
  {
    slug:'testing-access-decisions',category:'Engineering',example:'requests',href:'/docs#identity',
    title:'A small test matrix for an AI access policy',
    intro:'A public guide, a licensed article and a private page provide three different cases. Run each through the same review before applying a new policy.',
    sections:[
      ['Choose the expected result','For the public guide, record the fields that should be visible. For the licensed article, list the version covered by the example grant. For the private page, specify the unavailable result and check that the title itself is safe to disclose.'],
      ['Check content and outcome together','A successful status code tells you a document arrived. It does not say whether the body held the expected content. Compare the actual fields with the policy and keep the result alongside the status.'],
      ['Include a change over time','Repeat the sample with an expired grant and with a corrected article. A decision that was right yesterday might be wrong after a change to the agreement or the source.','Use a controlled test property with authorized fixtures. Store the expected result for each case so the next review can compare outcomes without guessing what the first reviewer intended.'],
    ],
  },
  {
    slug:'authoring-for-answers',category:'Publishing',example:'editor',href:'/products/agent-cms',
    title:'Natural-language answers begin with a better source record',
    intro:'A customer asks about replacing ear pads. A support guide supplies six steps, a video and a list of compatible models. The key detail may be a single line above the video.',
    sections:[
      ['Make the answer self-contained','Write a short opening statement naming the supported model and the part. Keep the compatibility condition in the sentence. A reader who receives only the opening paragraph should know whether the guide applies.'],
      ['Leave the detailed procedure intact','A short answer can tell someone that a part is replaceable and point to the official procedure. Keep any diagrams, prerequisites and exceptions available at the original link.'],
      ['Keep the review close to support','Give the support team a preview of the answer and the question that prompted it. If two versions disagree, check the source record before editing a platform override.','Start with the ten questions support receives most often. For each, record the approved answer, the relevant model, the public source and a review date. The result is a manageable first collection for the agent edition.'],
    ],
  },
  {
    slug:'a-multilingual-agent-site',category:'Publishing',example:'sources',href:'/network',
    title:'A translated page can still point to the wrong store',
    intro:'An English product description, a German price and an American pickup link can all be valid separately. Together they describe an order the shopper cannot place.',
    sections:[
      ['Keep language and market separate','A customer in Canada might prefer either English or French. The price and available inventory still belong to a Canadian store. Store the display language and the commercial market as distinct fields.'],
      ['Follow a single variant','Compare the same product across two editions. Look for changes in currency, accessory bundle, return policy and fulfilment. Include explicit units and the correct local product reference in each response.'],
      ['Test the destination','Follow the public link from the translated answer in a fresh browser session. Confirm the currency, selected variant and destination market. A redirect based on the reviewer’s own location can disguise a broken link.','Keep a small set of bilingual test questions and repeat them after catalogue updates. A language change alone should preserve the underlying product selection whenever that variant is offered in both languages.'],
    ],
  },
  {
    slug:'why-paytocrawl',category:'Strategy',example:'license',href:'/products',
    title:'What does it mean to pay for a crawl?',
    intro:'One article can inform a reader, supply a citation and contribute to a generated answer. Each use raises a practical question about what was delivered.',
    sections:[
      ['Start with the work','A publisher spent time reporting, checking and maintaining an article. A developer wants an accurate source for a particular question. A useful agreement connects that source to a permitted use and a way to measure it.'],
      ['Make a read observable','A request should have an outcome. Did the buyer receive a public headline, an authorized excerpt or a complete licensed response? Keep that decision alongside the source reference and the terms in effect at the time.'],
      ['Leave room for free discovery','A publisher might keep headlines open, include access for existing partners and set a price on a specialist archive. The appropriate mix depends on the publication and the reason a buyer wants the content.','The PayToCrawl examples follow that sequence. Try the traffic view, choose the fields to share and change a sample rate. The goal is to make the decisions visible before any agreement goes live.'],
    ],
  },
];
