// Adapter derivati — Binance USDⓈ-M Futures (PUBBLICO, keyless).
//
// REST:  funding rate + mark price  -> /fapi/v1/premiumIndex
//        open interest (per symbol)  -> /fapi/v1/openInterest
// WS:    liquidazioni di tutto il mercato -> wss://fstream.binance.com/ws/!forceOrder@arr
// Rate limit: REST pubblico generoso (peso basso), cache 30s. WS: nessuna key.
// Nota: l'endpoint fapi puo' essere geo-bloccato (HTTP 451) in alcune regioni: in quel
//       caso il pannello mostra "offline" senza rompere il resto.
import WebSocket from 'ws';
import { fetchJson } from '../../util/http.js';
import { DERIV_SYMBOLS } from '../../config.js';

const FAPI = 'https://fapi.binance.com';
const WS_URL = 'wss://fstream.binance.com/ws/!forceOrder@arr';

export async function getFundingAndOI() {
  // 1 chiamata per tutti i premiumIndex + 1 chiamata OI per simbolo
  const premium = await fetchJson(`${FAPI}/fapi/v1/premiumIndex`, { retries: 1, timeout: 9000 });
  const bySym = new Map((Array.isArray(premium) ? premium : []).map((p) => [p.symbol, p]));

  const rows = await Promise.all(
    DERIV_SYMBOLS.map(async (d) => {
      const p = bySym.get(d.binance);
      const markPrice = p ? Number(p.markPrice) : null;
      const fundingRate = p ? Number(p.lastFundingRate) : null;
      let oiBase = null;
      try {
        const oi = await fetchJson(`${FAPI}/fapi/v1/openInterest?symbol=${d.binance}`, { timeout: 8000 });
        oiBase = Number(oi.openInterest);
      } catch {
        /* OI mancante per questo simbolo */
      }
      return {
        symbol: d.symbol,
        markPrice,
        fundingRate, // decimale (es. 0.0001 = 0.01%)
        fundingRatePct: fundingRate != null ? fundingRate * 100 : null,
        nextFundingTime: p ? Number(p.nextFundingTime) : null,
        oiBase,
        oiUsd: oiBase != null && markPrice != null ? oiBase * markPrice : null,
      };
    })
  );
  return rows;
}

// Feed liquidazioni di tutto il mercato. onLiq riceve { symbol, side, qty, price, usd, ts }.
// side: 'long' = posizione long liquidata (ordine forzato SELL); 'short' = short liquidata (BUY).
export function createLiquidationFeed({ onLiq, onStatus = () => {} }) {
  let ws = null;
  let closed = false;
  let delay = 1000;

  function connect() {
    ws = new WebSocket(WS_URL);
    ws.on('open', () => {
      onStatus('connected');
      delay = 1000;
    });
    ws.on('message', (buf) => {
      let msg;
      try {
        msg = JSON.parse(buf.toString());
      } catch {
        return;
      }
      const o = msg?.o;
      if (!o) return;
      const qty = Number(o.q);
      const price = Number(o.ap || o.p);
      if (!Number.isFinite(qty) || !Number.isFinite(price)) return;
      onLiq({
        symbol: String(o.s || '').replace(/USDT$/, ''),
        rawSymbol: o.s,
        side: o.S === 'SELL' ? 'long' : 'short', // SELL forzato = long liquidata
        qty,
        price,
        usd: qty * price,
        ts: Number(o.T || msg.E) || Date.now(),
      });
    });
    ws.on('close', () => {
      onStatus('disconnected');
      if (closed) return;
      setTimeout(connect, delay);
      delay = Math.min(delay * 2, 30000);
    });
    ws.on('error', () => {
      try {
        ws.close();
      } catch {
        /* noop */
      }
    });
  }
  connect();
  return {
    stop() {
      closed = true;
      try {
        ws?.close();
      } catch {
        /* noop */
      }
    },
  };
}

export const meta = { name: 'binance-futures', keyless: true };
