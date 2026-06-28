// Adapter crypto — CoinGecko (KEYLESS; una Demo key opzionale alza i limiti).
//
// Endpoint markets: /coins/markets?vs_currency=eur&ids=...
// Endpoint storico: /coins/{id}/market_chart?vs_currency=eur&days=1  (per i mini-grafici)
// Rate limit: free senza key ~5-15 chiamate/min (variabile). Con cache snapshot 15s +
//            storico 120s si resta nei limiti. Demo key (header x-cg-demo-api-key) ~30/min.
// Prezzi richiesti in EUR (requisito fisso del progetto).
import { fetchJson } from '../../util/http.js';
import { config, CRYPTO_ASSETS } from '../../config.js';

const BASE = 'https://api.coingecko.com/api/v3';

function headers() {
  return config.crypto.coingeckoKey ? { 'x-cg-demo-api-key': config.crypto.coingeckoKey } : {};
}

// Snapshot di tutti gli asset principali in un'unica chiamata.
export async function getMarkets() {
  const ids = CRYPTO_ASSETS.map((a) => a.coingeckoId).join(',');
  const url = `${BASE}/coins/markets?vs_currency=eur&ids=${ids}&price_change_percentage=24h`;
  const list = await fetchJson(url, { retries: 2, timeout: 9000, headers: headers() });
  if (!Array.isArray(list)) throw new Error('CoinGecko: risposta inattesa');

  const byId = new Map(list.map((c) => [c.id, c]));
  return CRYPTO_ASSETS.map((a) => {
    const c = byId.get(a.coingeckoId) || {};
    const price = Number(c.current_price);
    const pct = Number(c.price_change_percentage_24h);
    const open24h = Number.isFinite(price) && Number.isFinite(pct) ? price / (1 + pct / 100) : null;
    return {
      symbol: a.symbol,
      name: a.name,
      coingeckoId: a.coingeckoId,
      priceEur: Number.isFinite(price) ? price : null,
      changePct24h: Number.isFinite(pct) ? pct : null,
      open24h,
      high24h: Number.isFinite(Number(c.high_24h)) ? Number(c.high_24h) : null,
      low24h: Number.isFinite(Number(c.low_24h)) ? Number(c.low_24h) : null,
    };
  });
}

// Serie intraday per il mini-grafico (lightweight-charts vuole {time, value}).
export async function getHistory(coingeckoId, days = 1) {
  const url = `${BASE}/coins/${encodeURIComponent(coingeckoId)}/market_chart?vs_currency=eur&days=${days}`;
  const json = await fetchJson(url, { retries: 1, timeout: 9000, headers: headers() });
  const prices = Array.isArray(json?.prices) ? json.prices : [];
  // lightweight-charts: time in secondi UNIX, valori ordinati e con time crescente unico
  const seen = new Set();
  const points = [];
  for (const [ms, value] of prices) {
    const time = Math.floor(ms / 1000);
    if (seen.has(time)) continue;
    seen.add(time);
    points.push({ time, value });
  }
  return points;
}

export const meta = { name: 'coingecko', keyless: true };
