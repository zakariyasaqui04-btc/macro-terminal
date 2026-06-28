// Adapter news — RSS crypto (KEYLESS, default). Aggrega più feed, deduplica, ordina.
//
// Fonti: vedi NEWS_FEEDS in config.js (Cointelegraph, CoinDesk, Decrypt, Bitcoin Magazine).
// Rate limit: nessuna key. Cache news 2 min. Se un feed cade, gli altri reggono.
// Sentiment: naive (keyword). Per sentiment reali + filtro per coin usa CryptoPanic.
import { XMLParser } from 'fast-xml-parser';
import { fetchText } from '../../util/http.js';
import { NEWS_FEEDS } from '../../config.js';
import { categorize, sentiment, detectCoins } from './classify.js';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });

function hashId(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'n_' + (h >>> 0).toString(36);
}
const strip = (html) =>
  String(html ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

async function parseFeed(feed) {
  const xml = await fetchText(feed.url, { timeout: 9000, retries: 1 });
  const obj = parser.parse(xml);
  let items = obj?.rss?.channel?.item;
  if (!items && obj?.feed?.entry) items = obj.feed.entry; // Atom
  items = Array.isArray(items) ? items : items ? [items] : [];

  return items
    .map((it) => {
      const title = strip(it.title?.['#text'] ?? it.title);
      let link = typeof it.link === 'string' ? it.link : it.link?.['@_href'] || it.link?.['#text'];
      if (!link) link = typeof it.guid === 'string' ? it.guid : it.guid?.['#text'];
      const pub = it.pubDate || it.published || it.updated || it['dc:date'];
      const dt = pub ? new Date(pub) : null;
      const summary = strip(it.description || it.summary || it['content:encoded']);
      const text = `${title} ${summary}`;
      return {
        id: hashId(title + feed.source),
        title,
        url: typeof link === 'string' ? link : '',
        source: feed.source,
        publishedAt: dt && !Number.isNaN(dt.getTime()) ? dt.toISOString() : null,
        category: categorize(text),
        sentiment: sentiment(text),
        coins: detectCoins(text),
      };
    })
    .filter((x) => x.title && x.url);
}

export async function getNews() {
  const settled = await Promise.allSettled(NEWS_FEEDS.map(parseFeed));
  const all = [];
  for (const r of settled) if (r.status === 'fulfilled') all.push(...r.value);
  if (!all.length) throw new Error('RSS: nessun feed disponibile');

  all.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
  const seen = new Set();
  const out = [];
  for (const a of all) {
    const key = a.title.toLowerCase().slice(0, 80);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  return out.slice(0, 40);
}

export const meta = { name: 'rss', keyless: true, realSentiment: false };
