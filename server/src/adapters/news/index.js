// Selettore adapter news. NEWS_PROVIDER nel .env; fallback automatico a RSS (keyless)
// se manca la key CryptoPanic.
import { NEWS } from '../../config.js';
import * as rss from './rss.js';
import * as cryptopanic from './cryptopanic.js';

export function getNewsAdapter() {
  if (NEWS.provider === 'cryptopanic') {
    if (!NEWS.cryptopanicKey) {
      console.warn('[news] NEWS_PROVIDER=cryptopanic ma CRYPTOPANIC_API_KEY mancante → uso rss');
      return rss;
    }
    return cryptopanic;
  }
  return rss;
}

export function getNews() {
  return getNewsAdapter().getNews();
}
export function newsMeta() {
  return getNewsAdapter().meta;
}
