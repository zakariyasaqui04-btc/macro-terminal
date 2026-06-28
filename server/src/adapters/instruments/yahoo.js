// Adapter prezzi strumenti (forex / indici / oro) — Yahoo Finance (KEYLESS, default).
//
// Endpoint: https://query1.finance.yahoo.com/v8/finance/chart/{symbol}
// Rate limit: endpoint pubblico non ufficiale. Con la cache + polling 8s è tranquillo.
// Copre EUR/USD, XAU/USD (oro), US100 (Nasdaq 100), US500 (S&P 500).
// Nota: forex/indici sono CHIUSI nel weekend → mostra l'ultima chiusura (nessun errore).
import { fetchJson } from '../../util/http.js';
import { INSTRUMENTS } from '../../config.js';

const HOST = 'https://query1.finance.yahoo.com/v8/finance/chart';

async function fetchOne(inst) {
  const url = `${HOST}/${encodeURIComponent(inst.yahoo)}?range=1d&interval=5m`;
  const json = await fetchJson(url, { retries: 1, timeout: 9000 });
  const r = json?.chart?.result?.[0];
  if (!r) throw new Error('Yahoo: nessun risultato');
  const m = r.meta || {};
  const price = m.regularMarketPrice;
  const prevClose = m.chartPreviousClose ?? m.previousClose;
  if (price == null || prevClose == null) throw new Error('Yahoo: dati incompleti');
  return {
    symbol: inst.symbol,
    name: inst.name,
    unit: inst.unit,
    decimals: inst.decimals,
    price,
    prevClose,
    change: price - prevClose,
    changePct: ((price - prevClose) / prevClose) * 100,
    high24h: m.regularMarketDayHigh ?? null,
    low24h: m.regularMarketDayLow ?? null,
    ok: true,
  };
}

export async function getQuotes() {
  const settled = await Promise.allSettled(INSTRUMENTS.map(fetchOne));
  return settled.map((res, i) =>
    res.status === 'fulfilled'
      ? res.value
      : { symbol: INSTRUMENTS[i].symbol, name: INSTRUMENTS[i].name, unit: INSTRUMENTS[i].unit, decimals: INSTRUMENTS[i].decimals, price: null, changePct: null, ok: false, error: String(res.reason?.message || res.reason) }
  );
}

// Storico intraday per il mini-grafico. range=5d così c'è dato anche nel weekend.
export async function getHistory(symbol) {
  const inst = INSTRUMENTS.find((i) => i.symbol === symbol.toUpperCase());
  if (!inst) throw new Error('strumento sconosciuto');
  const url = `${HOST}/${encodeURIComponent(inst.yahoo)}?range=5d&interval=15m`;
  const json = await fetchJson(url, { retries: 1, timeout: 9000 });
  const r = json?.chart?.result?.[0];
  const ts = r?.timestamp || [];
  const closes = r?.indicators?.quote?.[0]?.close || [];
  const seen = new Set();
  const points = [];
  for (let i = 0; i < ts.length; i++) {
    const value = closes[i];
    if (value == null) continue;
    const time = ts[i];
    if (seen.has(time)) continue;
    seen.add(time);
    points.push({ time, value });
  }
  return points;
}

export const meta = { name: 'yahoo', keyless: true };
