// Adapter news: aggregatore RSS forex/macro (keyless). Interfaccia uniforme così, se
// servisse un'altra fonte, basta aggiungere un adapter e cambiare qui.
import * as rss from './rss.js';

export function getNews() {
  return rss.getNews();
}
export function newsMeta() {
  return rss.meta;
}
