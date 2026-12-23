# PayToCrawl.com

An English marketing site and working product previews for publishers, brands, commerce teams and AI developers. Astro renders the HTML at build time. The standalone Node server serves the documentation portal and handles two dynamic API routes, compression, redirects and response headers. The site serves its fonts, logos, charts and visual effects locally.

## Local development

Use Node.js 24 and npm. The version is recorded in `.nvmrc`. This workspace already has the dependencies installed. On a fresh checkout run `npm ci` once.

```sh
npm run dev
```

Open [the local homepage](http://127.0.0.1:4321/). To run a production build alongside the development server, use the following commands.

```sh
npm run check
npm run build
npm run verify
npm start
```

Open [the production preview](http://127.0.0.1:4381/). The standalone server defaults to `127.0.0.1:4321` and tries `4381` if that local port is busy. An explicit `PORT` always takes precedence. Use `npm start` for the same headers, redirect rules and compression as production.

## Documentation host

The marketing site keeps its platform overview at `/docs` and the existing developer examples at `/developers`. Follow **Resources → API & Integrations** to open the technical portal. Preview the [documentation host](http://docs.localhost:4321/) or use [the direct guide](http://127.0.0.1:4321/docs/getting-started) when the browser cannot resolve subdomains of localhost.

For production, point `docs.paytocrawl.com` at the same Node service, provision HTTPS for that hostname and preserve the original Host header at the reverse proxy. Forward all paths to `server.mjs`, including `/`, `/robots.txt`, `/sitemap.xml` and `/llms.txt`. Cache by host and path. Serving only the static client folder bypasses the documentation router. Activate the hostname before publishing the new navigation.

Edit `src/data/portal.ts` to update the chapter tree, search, Markdown and sitemap together. The API console uses the existing read-only estimate route.

## Explore the site

| Area | How to try it |
| --- | --- |
| [Homepage](http://127.0.0.1:4321/) | Scroll through the six Agent Site examples, change the analytics period and try the four chapters in the WebGL revenue example. Sound starts muted. |
| [Products](http://127.0.0.1:4321/products) | Open any preview. Try a price rule, a license, a field selection or a sample audit. |
| [Agent CMS](http://127.0.0.1:4321/products/agent-cms) | Configure the headphones and watch the agent response change. Edit an answer for one assistant, preview it and run the stock benchmark. |
| [Solutions](http://127.0.0.1:4321/solutions) | Follow the shopper's journey, select a business and jump between the layers of the diagram. |
| [Network](http://127.0.0.1:4321/network) | Search 15 fictional publications by name, market or subject. Change the delivery method, load more and return from a profile. |
| [Documents](http://127.0.0.1:4321/docs) and [developer guide](http://127.0.0.1:4321/developers) | Use Ctrl or Cmd + K to search. In the API console, request an estimate from the Node server. |
| [Bot index](http://127.0.0.1:4321/bot-index) and [scraper index](http://127.0.0.1:4321/scraper-index) | Filter entries by operator or category. The source links go to third-party references. |
| [Reports](http://127.0.0.1:4321/reports), [white paper](http://127.0.0.1:4321/white-paper) and [trends](http://127.0.0.1:4321/trends) | Compare chart modes, download PDFs and report CSVs, or change the day and inspect a topic. |
| [Field notes](http://127.0.0.1:4321/blog), [FAQ](http://127.0.0.1:4321/faq), [press](http://127.0.0.1:4321/press) and [team](http://127.0.0.1:4321/team) | Browse 29 articles by theme, read answers, download brand assets and explore team roles. |
| [Guest workspace](http://127.0.0.1:4321/sign-in) | Switch between five sample dashboards without creating an account. Reload to reset the examples. |
| [Book a demo](http://127.0.0.1:4321/book-a-demo), [contact](http://127.0.0.1:4321/contact-us) and [feedback](http://127.0.0.1:4321/feedback) | Submit fictional information to the server's private inbox. See the [preview privacy notice](http://127.0.0.1:4321/privacy-policy). |

The pause button and the operating system's reduced-motion preference control autoplay. The homepage and product galleries follow page scrolling on desktops when the full gallery fits below the header. Each supports swipe and keyboard navigation, including with reduced motion. The comparison card shows the storefront and Agent Site side by side. The WebGL scene has a still fallback.

The sample product, analytics, shopper sessions, offers, research figures and publisher profiles are illustrative. No live CMS, payment provider, LLM, identity service, crawler enforcement or external email service is connected. A request to book a demo saves an inquiry. It does not reserve a calendar slot. The [agreement outlines](http://127.0.0.1:4321/legal) are drafts for review.

## API and storage

[GET /api/estimate.json](http://127.0.0.1:4321/api/estimate.json?reads=180000&rateCents=500) supports GET and HEAD. It accepts 10,000–1,000,000 reads in steps of 10,000 and 50–2,500 cents per thousand reads in steps of 50. For 180,000 reads at $5.00 per thousand, `grossCents` is 90,000. The client uses the same integer calculation while dragging the controls. Invalid parameters return HTTP 400.

`POST /api/requests.json` accepts a validated JSON payload or a same-origin form, up to 8,192 bytes. Without JavaScript, the browser posts to `/request-receipt` and receives a server-rendered confirmation with the same validation and storage. See `src/data/contact.ts` for the three field sets. A UUID makes identical retries from the enhanced form safe. A different payload using the same key returns HTTP 409. The in-memory limit allows ten submissions per client address in ten minutes per server process. Only form fields, the receipt key and creation time go to SQLite.

The first accepted form creates `.data/requests.sqlite`. To place it on a persistent private volume, set `PAYTOCRAWL_DATA_DIR` to an absolute directory outside the web root. Use the same variable for the inbox command. It prints the latest 100 records to the local terminal. Keep that output private.

```sh
npm run inbox
```

There is no public inbox route. Entries older than 30 days are deleted on the next save. For a multi-instance deployment, plan shared durable storage and a shared rate limiter, and configure the proxy to preserve the trusted client address.

## Editing the project

| File or directory | Purpose |
| --- | --- |
| `src/pages/` | Page routes, dynamic path lists, the two APIs, sitemap and downloads |
| `src/layouts/` | Shared page shell, product and solution presentations, research issue layout |
| `src/components/` | Navigation, product mockups, interactive workspaces and resource tools |
| `src/data/navigation.ts`, `src/data/products.ts`, `src/data/solutions.ts` | Menus, copy, destinations and solution layers |
| `src/data/editorial/`, `src/data/research/` | Article content and the shared figures for reports, charts and downloads |
| `src/data/network.ts`, `src/data/bots.ts`, `src/data/scrapers.ts` | Directory entries and sources |
| `src/styles/global.css` | Typography, brand colors and layout variables |
| `src/scripts/` | Charts, motion controls, gallery, WebGL film, trend packing and interactions |
| `src/server/inbox.ts` | SQLite storage, retry protection and throttling |
| `redirects.mjs`, `server.mjs` | Clean URL aliases and standalone production server |

Run `npm run brand` to rebuild the homepage preview and PNG icons with Playwright. Each indexed subpage also has a 1200 × 630 image in `public/social/`. When titles, routes or branding change, run `npm run build`, `npm run social`, then `npm run build` and `npm run verify`. The preview renderer reads the built sitemap and page metadata. Normal builds use the included assets.

The six PDF downloads live in `output/pdf/`. They are included with the project, so the build and web server need no Python installation. After editing report data, recreate the PDFs in a Python 3.11+ virtual environment before building.

```sh
python3 -m pip install -r scripts/requirements-pdf.txt
python3 scripts/research-pdfs.py
```

## Validation

`npm run verify` checks the built HTML for titles, metadata, structured data, internal links, fragments and consistency with the sitemap and machine-readable guides. Run it after `npm run build`. Shared paths and page fragments are verified once per destination. The build itself does not run this optional audit.

`npm test` rebuilds the project and starts the standalone server on port 4365. Tests use an isolated temporary database. The default browser is installed Google Chrome. Use `BROWSER_CHANNEL=chromium` with a Playwright Chromium installation. Run these commands separately so the test port is free between runs.

```sh
npm test
npm audit
PLAYWRIGHT_BROWSERS_PATH=.playwright npx playwright install webkit firefox
TEST_BROWSER=webkit PLAYWRIGHT_BROWSERS_PATH=.playwright npm test
TEST_BROWSER=firefox PLAYWRIGHT_BROWSERS_PATH=.playwright npm test
```

## Publishing checklist

- Confirm the brand, approved product claims, contact details, real research data and rights to any partner material. Replace the sample profiles and review the legal and privacy drafts before using real submissions.
- Check the canonical origin in `astro.config.mjs`, `public/robots.txt`, `public/llms.txt`, `scripts/verify-build.mjs` and the tests. The build generates `/llms-full.txt` and `/sitemap.xml`. Demo profiles, legal drafts, guest dashboards and the sign-in preview use `noindex`.
- Deploy `server.mjs`, `redirects.mjs`, the full `dist/` directory, `package.json`, `package-lock.json` and production dependencies. Run `npm start` behind a TLS endpoint with a private writable volume for submissions.
- When using a CDN, retain the per-page security headers in `dist/_headers.json`, server redirects, query strings, download headers, API access and genuine HTTP 404 responses. Never cache form responses. Only fingerprinted assets should use long immutable caches.

## Design and sources

The product structure follows the [TollBit website](https://tollbit.com/). PayToCrawl uses original English copy, a custom logo, vector product illustrations and local demos. Provider links in the directories identify reference sources. Logos identify example tools and do not imply partnerships.

The homepage references research and reporting from [Pew Research Center](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/), [Nieman Lab](https://www.niemanlab.org/2025/07/cloudflare-will-block-ai-scraping-by-default-and-launches-new-pay-per-crawl-marketplace/) and [Digiday](https://digiday.com/media/media-briefing-ai-payouts-may-be-entering-a-new-era/). Font and icon credits are in [third-party notices](public/third-party-notices.txt).
