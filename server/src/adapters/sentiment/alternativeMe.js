// Adapter Fear & Greed — alternative.me (KEYLESS, nessuna key).
//
// Endpoint: https://api.alternative.me/fng/?limit=30
// Rate limit: nessuna key, generoso. Il valore cambia ~1 volta/giorno → cache 30 min.
// Ritorna l'indice 0-100 + classificazione + storico per lo sparkline.
import { fetchJson } from '../../util/http.js';

const URL = 'https://api.alternative.me/fng/?limit=30&format=json';

const LABEL_IT = {
  'Extreme Fear': 'Paura estrema',
  Fear: 'Paura',
  Neutral: 'Neutrale',
  Greed: 'Avidità',
  'Extreme Greed': 'Avidità estrema',
};

export async function getFearGreed() {
  const json = await fetchJson(URL, { retries: 2, timeout: 9000 });
  const data = Array.isArray(json?.data) ? json.data : [];
  if (!data.length) throw new Error('alternative.me: risposta vuota');

  const series = data
    .map((d) => ({ value: Number(d.value), ts: Number(d.timestamp) * 1000 }))
    .filter((d) => Number.isFinite(d.value))
    .sort((a, b) => a.ts - b.ts);

  const latest = data[0];
  const value = Number(latest.value);
  const prev = data[1] ? Number(data[1].value) : null;

  return {
    value,
    label: latest.value_classification,
    labelIt: LABEL_IT[latest.value_classification] || latest.value_classification,
    delta: prev != null ? value - prev : null,
    updatedAt: new Date(Number(latest.timestamp) * 1000).toISOString(),
    series, // per lo sparkline (30 giorni)
  };
}

export const meta = { name: 'alternative.me', keyless: true };
