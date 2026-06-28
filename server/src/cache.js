// Cache aggressiva (obbligatoria: i free tier puniscono le chiamate eccessive).
// TTL differenziati per tipo di dato. Wrapper sopra node-cache con helper
// "getOrFetch" che fa anche da circuit-breaker leggero: se la fonte cade,
// restituisce l'ultimo valore buono marcato come "stale".
import NodeCache from 'node-cache';

const store = new NodeCache({ checkperiod: 60 });
// Ultima copia "buona" per ogni chiave, sopravvive alla scadenza del TTL:
// serve a mostrare dati stantii invece di rompere il pannello.
const lastGood = new Map();

// TTL consigliati (secondi) per tipo di dato.
export const TTL = {
  prices: 15, // snapshot REST crypto (il live vero arriva via WebSocket)
  crossAsset: 45, // DXY/indici/commodity
  calendar: 600, // calendario economico: 10 min
  news: 120, // news feed (Fase 2): 2 min
  fearGreed: 1800, // Fear & Greed: 30 min (cambia lentamente)
  derivatives: 30, // funding/OI: 30 s
  etf: 1800, // ETF flows: 30 min (dato giornaliero)
  macro: 3600, // serie storiche macro (FRED)
};

/**
 * Ritorna { data, stale, updatedAt, error }.
 * - se in cache e fresca -> stale:false
 * - se scaduta ma il fetch fallisce -> ultimo valore buono con stale:true
 */
export async function getOrFetch(key, ttlSeconds, fetcher) {
  const cached = store.get(key);
  if (cached !== undefined) return { ...cached, stale: false };

  try {
    const data = await fetcher();
    const entry = { data, updatedAt: new Date().toISOString(), error: null };
    store.set(key, entry, ttlSeconds);
    lastGood.set(key, entry);
    return { ...entry, stale: false };
  } catch (err) {
    const fallback = lastGood.get(key);
    if (fallback) {
      return { ...fallback, stale: true, error: String(err.message || err) };
    }
    return { data: null, updatedAt: null, stale: true, error: String(err.message || err) };
  }
}

export function peek(key) {
  return store.get(key) || lastGood.get(key) || null;
}
