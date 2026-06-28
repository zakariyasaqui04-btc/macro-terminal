// Servizio risk gauge cross-asset (la "bussola"): DXY, Nasdaq, VIX, US10Y, Oro, WTI.
// Ogni tile porta valore, variazione % e l'etichetta di correlazione con la crypto.
import { getQuotes, crossAssetMeta } from '../adapters/crossAsset/index.js';
import { getOrFetch, TTL } from '../cache.js';
import { CROSS_ASSETS } from '../config.js';

const CACHE_KEY = 'crossAsset:quotes';

export async function getRiskGauge() {
  const { data, stale, updatedAt, error } = await getOrFetch(CACHE_KEY, TTL.crossAsset, getQuotes);
  const quotes = data || {};
  const meta = crossAssetMeta();

  const tiles = CROSS_ASSETS.map((a) => {
    const q = quotes[a.key] || { ok: false };
    return {
      key: a.key,
      label: a.label,
      name: a.name,
      correlation: a.correlation, // 'inverse' | 'direct' (rispetto alla crypto)
      unit: a.unit,
      price: q.ok ? q.price : null,
      change: q.ok ? q.change : null,
      changePct: q.ok ? q.changePct : null,
      ok: !!q.ok,
      error: q.ok ? null : q.error || 'n/d',
    };
  });

  return {
    tiles,
    provider: meta.name,
    updatedAt,
    stale,
    error: error || null,
  };
}

// Helper per il bias engine: direzione del DXY (driver principale del bias crypto).
export async function getDxyState() {
  const { tiles } = await getRiskGauge();
  const dxy = tiles.find((t) => t.key === 'dxy');
  return dxy && dxy.ok ? { changePct: dxy.changePct, price: dxy.price } : null;
}
