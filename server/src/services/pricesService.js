// Servizio prezzi strumenti (forex / indici / oro). Niente più crypto/WebSocket:
// polling Yahoo ogni 8s (questi mercati si muovono più lenti della crypto e sono chiusi
// nel weekend). Lo stato in memoria viene trasmesso ai client via il WS hub esistente.
import { INSTRUMENTS } from '../config.js';
import { getQuotes, getHistory } from '../adapters/instruments/yahoo.js';
import { getOrFetch } from '../cache.js';

const state = new Map();
let timer = null;
let feedStatus = 'init';

for (const i of INSTRUMENTS) {
  state.set(i.symbol, {
    symbol: i.symbol,
    name: i.name,
    unit: i.unit,
    decimals: i.decimals,
    price: null,
    changePct: null,
    high24h: null,
    low24h: null,
    source: 'init',
    lastTickMs: null,
  });
}

async function refresh() {
  try {
    const quotes = await getQuotes();
    for (const q of quotes) {
      const s = state.get(q.symbol);
      if (!s) continue;
      if (q.ok) {
        s.price = q.price;
        s.changePct = q.changePct;
        s.high24h = q.high24h;
        s.low24h = q.low24h;
        s.source = 'yahoo';
        s.lastTickMs = Date.now();
      }
    }
    feedStatus = 'live';
  } catch (err) {
    feedStatus = 'error';
    console.warn('[prices] refresh Yahoo fallito:', err.message);
  }
}

export async function initPrices() {
  await refresh();
  timer = setInterval(refresh, 8000);
}

export function stopPrices() {
  clearInterval(timer);
}

export function getSnapshot() {
  return {
    coins: Array.from(state.values()).map((s) => ({
      symbol: s.symbol,
      name: s.name,
      price: s.price,
      changePct: s.changePct,
      high24h: s.high24h,
      low24h: s.low24h,
      unit: s.unit,
      decimals: s.decimals,
      source: s.source,
      lastTickMs: s.lastTickMs,
    })),
    feedStatus,
    updatedAt: new Date().toISOString(),
  };
}

export async function getInstrumentHistory(symbol) {
  return getOrFetch(`history:${symbol.toUpperCase()}`, 120, () => getHistory(symbol));
}
