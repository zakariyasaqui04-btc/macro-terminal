// Adapter cross-asset — Yahoo Finance (KEYLESS, default).
//
// Endpoint: https://query1.finance.yahoo.com/v8/finance/chart/{symbol}
// Rate limit: non documentato/non ufficiale. Con la cache (TTL ~45s) e' tranquillo.
//            Endpoint pubblico, nessuna key. Per qualcosa di "ufficiale" usa Twelve Data.
// Copre in un colpo: DXY, Nasdaq, VIX, US10Y (yield), Oro (XAU/USD via GC=F), WTI.
import { fetchJson } from '../../util/http.js';
import { CROSS_ASSETS } from '../../config.js';

const HOST = 'https://query1.finance.yahoo.com/v8/finance/chart';

async function fetchOne(asset) {
  const url = `${HOST}/${encodeURIComponent(asset.yahoo)}?range=1d&interval=15m`;
  const json = await fetchJson(url, { retries: 1, timeout: 9000 });
  const r = json?.chart?.result?.[0];
  if (!r) throw new Error('Yahoo: nessun risultato');
  const m = r.meta || {};
  const price = m.regularMarketPrice;
  const prevClose = m.chartPreviousClose ?? m.previousClose;
  if (price == null || prevClose == null) throw new Error('Yahoo: dati incompleti');
  const change = price - prevClose;
  const changePct = (change / prevClose) * 100;
  return { key: asset.key, price, prevClose, change, changePct, ok: true };
}

export async function getQuotes() {
  const settled = await Promise.allSettled(CROSS_ASSETS.map(fetchOne));
  const out = {};
  settled.forEach((res, i) => {
    const asset = CROSS_ASSETS[i];
    if (res.status === 'fulfilled') {
      out[asset.key] = res.value;
    } else {
      out[asset.key] = { key: asset.key, ok: false, error: String(res.reason?.message || res.reason) };
    }
  });
  return out;
}

export const meta = { name: 'yahoo', keyless: true };
