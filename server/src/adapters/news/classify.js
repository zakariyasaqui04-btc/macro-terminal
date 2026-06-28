// Classificazione news leggera (keyword-based): categoria, sentiment naive, coin citate.
// Per le fonti senza sentiment reale (RSS). CryptoPanic usa i voti reali al posto del naive.
import { NEWS_CATEGORIES, NEWS_SENTIMENT } from '../../config.js';

// Rilevamento strumenti citati (forex / indici / oro).
const COIN_WORDS = [
  { sym: 'EURUSD', words: ['eur/usd', 'eurusd', 'euro', 'ecb', 'eurozone', 'euro zone'] },
  { sym: 'XAUUSD', words: ['gold', 'xau', 'xauusd', 'bullion'] },
  { sym: 'US100', words: ['nasdaq', 'ndx', 'us100'] },
  { sym: 'US500', words: ['s&p', 'sp500', 'spx', 'us500'] },
];

export function categorize(text) {
  const t = (text || '').toLowerCase();
  for (const [cat, kws] of Object.entries(NEWS_CATEGORIES)) {
    if (kws.some((k) => t.includes(k))) return cat;
  }
  return 'market';
}

export function sentiment(text) {
  const t = (text || '').toLowerCase();
  let s = 0;
  for (const w of NEWS_SENTIMENT.positive) if (t.includes(w)) s++;
  for (const w of NEWS_SENTIMENT.negative) if (t.includes(w)) s--;
  return s > 0 ? 'positive' : s < 0 ? 'negative' : 'neutral';
}

export function detectCoins(text) {
  const t = (text || '').toLowerCase();
  const out = [];
  for (const c of COIN_WORDS) {
    if (c.words.some((w) => new RegExp(`\\b${w}\\b`).test(t))) out.push(c.sym);
  }
  return out;
}
