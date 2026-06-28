// Servizio Fear & Greed (sentiment di mercato). Cache 30 min.
import { getFearGreed, meta } from '../adapters/sentiment/alternativeMe.js';
import { getOrFetch, TTL } from '../cache.js';

export async function getFearGreedView() {
  const { data, stale, updatedAt, error } = await getOrFetch('fng', TTL.fearGreed, getFearGreed);
  return {
    ...(data || {}),
    provider: meta.name,
    fetchedAt: updatedAt,
    stale,
    error: error || null,
  };
}
