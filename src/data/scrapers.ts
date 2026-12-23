export const scrapers = [
  ['Jina Reader','Reader','Page content','Markdown','A reading service that represents web documents as text for language applications.','https://jina.ai/reader/'],
  ['Firecrawl','Reader','Page content','Markdown and JSON','A service for converting web content into documents and structured fields.','https://docs.firecrawl.dev/introduction'],
  ['Diffbot','Extraction','Articles and entities','Structured records','Identifies content types and extracts fields such as headlines and authors.','https://www.diffbot.com/products/extract/'],
  ['Common Crawl','Archive','Web snapshots','Web archives','A public archive with raw snapshots, extracted text and metadata.','https://commoncrawl.org/get-started'],
  ['Bright Data','Datasets','Industry datasets','Tabular records','A commercial catalogue of prepared data across multiple markets.','https://brightdata.com/products/datasets'],
  ['Zyte','Extraction','Pages and products','Structured records','Provides data extraction for a range of page types.','https://www.zyte.com/zyte-api/'],
  ['ScrapingBee','Extraction','Web pages','HTML and JSON','A hosted web data service that supports both page and field responses.','https://www.scrapingbee.com/'],
  ['Scrapy','Framework','Project dependent','Configurable','An open-source software framework. Its name alone cannot identify the operator.','https://docs.scrapy.org/en/latest/intro/overview.html'],
  ['Octoparse','Extraction','Tables and listings','Tabular records','A visual service for organizing information from a page into a table.','https://www.octoparse.com/'],
  ['Apify','Platform','Project dependent','Datasets','A platform for hosted data collection software with project-specific output.','https://apify.com/'],
];
export const types=Array.from(new Set(scrapers.map(item=>item[1]))).sort();
