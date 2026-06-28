// Adapter cross-asset — Twelve Data (richiede TWELVE_DATA_API_KEY).
//
// Endpoint: https://api.twelvedata.com/quote?symbol=...&apikey=...
// Rate limit free tier: ~800 richieste/giorno, 8 richieste/minuto. Una sola chiamata
//            multi-symbol per refresh (vedi sotto) + cache 45s = ~80 chiamate/ora, ok.
// Nota: copertura di indici/commodity/yield nel free tier puo' variare; i simboli non
//            disponibili tornano come tile in errore (il pannello li marca "n/d").
import { fetchJson } from '../../util/http.js';
import { config, CROSS_ASSETS } from '../../config.js';

const BASE = 'https://api.twelvedata.com/quote';

export async function getQuotes() {
  const symbols = CROSS_ASSETS.map((a) => a.twelvedata).join(',');
  const url = `${BASE}?symbol=${encodeURIComponent(symbols)}&apikey=${encodeURIComponent(
    config.crossAsset.twelveDataKey
  )}`;
  const json = await fetchJson(url, { retries: 1, timeout: 9000 });

  const out = {};
  for (const asset of CROSS_ASSETS) {
    // risposta multi-symbol: oggetto keyed per simbolo; singolo: oggetto piatto
    const node = json?.[asset.twelvedata] ?? (CROSS_ASSETS.length === 1 ? json : null);
    if (!node || node.status === 'error' || node.code) {
      out[asset.key] = { key: asset.key, ok: false, error: node?.message || 'simbolo non disponibile' };
      continue;
    }
    const price = parseFloat(node.close);
    const prevClose = parseFloat(node.previous_close);
    const changePct = node.percent_change != null ? parseFloat(node.percent_change) : ((price - prevClose) / prevClose) * 100;
    if (!Number.isFinite(price)) {
      out[asset.key] = { key: asset.key, ok: false, error: 'prezzo non valido' };
      continue;
    }
    out[asset.key] = { key: asset.key, price, prevClose, change: price - prevClose, changePct, ok: true };
  }
  return out;
}

export const meta = { name: 'twelvedata', keyless: false };
