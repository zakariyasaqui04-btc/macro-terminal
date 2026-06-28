// Adapter news — CryptoPanic (richiede CRYPTOPANIC_API_KEY). Upgrade rispetto a RSS:
// sentiment reali (dai voti della community) + coin già taggate + filtro per valuta.
//
// Endpoint: https://cryptopanic.com/api/v1/posts/?auth_token=...&public=true
// Rate limit free: generoso per uso personale. Cache news 2 min.
import { fetchJson } from '../../util/http.js';
import { NEWS } from '../../config.js';
import { categorize, detectCoins } from './classify.js';

const BASE = 'https://cryptopanic.com/api/v1/posts/';

export async function getNews() {
  const url =
    `${BASE}?auth_token=${encodeURIComponent(NEWS.cryptopanicKey)}` +
    `&public=true&kind=news&currencies=BTC,ETH,SOL,UNI`;
  const json = await fetchJson(url, { timeout: 9000, retries: 1 });
  const results = Array.isArray(json?.results) ? json.results : [];

  return results
    .map((r) => {
      const v = r.votes || {};
      const pos = (v.positive || 0) + (v.liked || 0);
      const neg = (v.negative || 0) + (v.disliked || 0) + (v.toxic || 0);
      const coins = (r.currencies || []).map((c) => c.code).filter(Boolean);
      return {
        id: 'cp_' + r.id,
        title: r.title,
        url: r.url,
        source: r.source?.title || 'CryptoPanic',
        publishedAt: r.published_at ? new Date(r.published_at).toISOString() : null,
        category: categorize(r.title),
        sentiment: pos > neg ? 'positive' : neg > pos ? 'negative' : 'neutral',
        coins: coins.length ? coins : detectCoins(r.title),
      };
    })
    .filter((x) => x.title && x.url);
}

export const meta = { name: 'cryptopanic', keyless: false, realSentiment: true };
