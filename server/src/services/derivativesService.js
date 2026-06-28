// Servizio derivati: funding + open interest (cache 30s) e liquidazioni live (buffer in
// memoria, finestra 5 min) dal feed WebSocket Binance. L'OI delta è calcolato solo tra
// fetch distinti (non a ogni hit di cache) così è coerente.
import { getFundingAndOI, createLiquidationFeed, meta } from '../adapters/derivatives/binance.js';
import { getOrFetch, TTL } from '../cache.js';

const LIQ_WINDOW_MS = 5 * 60 * 1000;
const liqBuffer = []; // { symbol, side, qty, price, usd, ts }
const oiHist = new Map(); // symbol -> { lastUpdatedAt, prevOi, lastOi }
let liqFeed = null;
let feedStatus = 'init';

export function initDerivatives() {
  liqFeed = createLiquidationFeed({
    onLiq: (l) => {
      liqBuffer.push(l);
      const cut = Date.now() - LIQ_WINDOW_MS;
      while (liqBuffer.length && liqBuffer[0].ts < cut) liqBuffer.shift();
      if (liqBuffer.length > 500) liqBuffer.splice(0, liqBuffer.length - 500);
    },
    onStatus: (s) => {
      feedStatus = s;
    },
  });
}

export function stopDerivatives() {
  liqFeed?.stop();
}

function withOiDelta(rows, updatedAt) {
  return rows.map((r) => {
    const h = oiHist.get(r.symbol) || { lastUpdatedAt: null, prevOi: null, lastOi: null };
    if (updatedAt && updatedAt !== h.lastUpdatedAt && r.oiUsd != null) {
      h.prevOi = h.lastOi;
      h.lastOi = r.oiUsd;
      h.lastUpdatedAt = updatedAt;
      oiHist.set(r.symbol, h);
    }
    const oiDeltaPct =
      h.prevOi != null && r.oiUsd != null && h.prevOi > 0 ? ((r.oiUsd - h.prevOi) / h.prevOi) * 100 : null;
    return { ...r, oiDeltaPct };
  });
}

export async function getDerivativesView() {
  const { data, stale, updatedAt, error } = await getOrFetch('deriv:funding', TTL.derivatives, getFundingAndOI);
  const funding = withOiDelta(data || [], updatedAt);

  const cut = Date.now() - LIQ_WINDOW_MS;
  const recent = liqBuffer.filter((l) => l.ts >= cut);
  let longUsd = 0;
  let shortUsd = 0;
  for (const l of recent) {
    if (l.side === 'long') longUsd += l.usd;
    else shortUsd += l.usd;
  }
  const largest = [...recent].sort((a, b) => b.usd - a.usd).slice(0, 8);

  return {
    funding,
    liquidations: {
      windowMin: 5,
      longUsd,
      shortUsd,
      total: longUsd + shortUsd,
      count: recent.length,
      recent: largest.map((l) => ({ symbol: l.symbol, side: l.side, usd: l.usd, price: l.price, ts: l.ts })),
      feedStatus,
    },
    provider: meta.name,
    updatedAt,
    stale,
    error: error || null,
  };
}
