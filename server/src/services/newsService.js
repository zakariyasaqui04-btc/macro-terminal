// Servizio news: aggrega dall'adapter (via cache 2 min) e fornisce i conteggi per
// categoria/sentiment per i filtri del frontend.
import { getNews, newsMeta } from '../adapters/news/index.js';
import { getOrFetch, TTL } from '../cache.js';

export async function getNewsView() {
  const { data, stale, updatedAt, error } = await getOrFetch('news:list', TTL.news, getNews);
  const items = Array.isArray(data) ? data : [];
  const meta = newsMeta();

  const byCategory = {};
  const bySentiment = { positive: 0, neutral: 0, negative: 0 };
  for (const n of items) {
    byCategory[n.category] = (byCategory[n.category] || 0) + 1;
    if (bySentiment[n.sentiment] != null) bySentiment[n.sentiment]++;
  }

  return {
    items,
    count: items.length,
    byCategory,
    bySentiment,
    provider: meta.name,
    realSentiment: meta.realSentiment,
    updatedAt,
    stale,
    error: error || null,
  };
}
