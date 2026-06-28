// Adapter macro storico — FRED (richiede FRED_API_KEY). Usato in Fase 2 per i grafici
// storici di CPI / Core PCE ecc. Implementato e pronto, non ancora cablato in dashboard.
//
// Endpoint: https://api.stlouisfed.org/fred/series/observations
// Rate limit free: molto generoso (gratis, ufficiale Fed). Cache macro: 1h.
// Series id utili: CPIAUCSL (CPI), PCEPILFE (Core PCE), UNRATE (disoccupazione),
//                  PAYEMS (NFP livello), DFF (Fed Funds).
import { fetchJson } from '../../util/http.js';
import { config } from '../../config.js';

const BASE = 'https://api.stlouisfed.org/fred/series/observations';

export async function getSeries(seriesId, { limit = 36 } = {}) {
  if (!config.macro.fredKey) throw new Error('FRED_API_KEY mancante');
  const url =
    `${BASE}?series_id=${encodeURIComponent(seriesId)}` +
    `&api_key=${encodeURIComponent(config.macro.fredKey)}` +
    `&file_type=json&sort_order=desc&limit=${limit}`;
  const json = await fetchJson(url, { retries: 1, timeout: 9000 });
  const obs = Array.isArray(json?.observations) ? json.observations : [];
  return obs
    .filter((o) => o.value !== '.')
    .map((o) => ({ date: o.date, value: Number(o.value) }))
    .reverse();
}

export const meta = { name: 'fred', keyless: false };
