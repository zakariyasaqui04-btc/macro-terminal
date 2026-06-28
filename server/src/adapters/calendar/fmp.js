// Adapter calendario economico — Financial Modeling Prep (richiede FMP_API_KEY).
//
// Endpoint: https://financialmodelingprep.com/api/v3/economic_calendar?from=&to=&apikey=
// Rate limit free tier: ~250 richieste/giorno. Con la cache calendar (10 min) si resta
//            ampiamente nei limiti.
// Vantaggio rispetto a Forex Factory: include l'ACTUAL (oltre a estimate/previous),
//            quindi abilita il bias engine post-rilascio.
// Le date FMP sono in UTC.
import { DateTime } from 'luxon';
import { fetchJson } from '../../util/http.js';
import { config } from '../../config.js';

const BASE = 'https://financialmodelingprep.com/api/v3/economic_calendar';

// FMP usa codici paese ISO; mappiamo ai codici valuta per coerenza con l'altra fonte.
const COUNTRY_TO_CCY = {
  US: 'USD', EU: 'EUR', GB: 'GBP', JP: 'JPY', CH: 'CHF',
  CA: 'CAD', AU: 'AUD', NZ: 'NZD', CN: 'CNY', DE: 'EUR',
};

function hashId(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'fmp_' + (h >>> 0).toString(36);
}

const clean = (v) => {
  if (v === undefined || v === null || v === '') return null;
  return String(v).trim();
};

export async function getCalendar() {
  const now = DateTime.utc();
  const from = now.startOf('week').toFormat('yyyy-MM-dd'); // lunedi'
  const to = now.endOf('week').toFormat('yyyy-MM-dd'); // domenica
  const url = `${BASE}?from=${from}&to=${to}&apikey=${encodeURIComponent(config.calendar.fmpKey)}`;

  const list = await fetchJson(url, { retries: 2, timeout: 12000 });
  if (!Array.isArray(list)) throw new Error('FMP: risposta inattesa');

  return list.map((e) => {
    const dt = DateTime.fromFormat(e.date, 'yyyy-MM-dd HH:mm:ss', { zone: 'utc' });
    const ccy = COUNTRY_TO_CCY[e.country] || e.country || '';
    return {
      id: hashId(`${e.country}|${e.event}|${e.date}`),
      title: clean(e.event) || 'Evento',
      country: ccy,
      impact: clean(e.impact) || 'Low',
      timeUtc: dt.isValid ? dt.toISO() : null,
      allDay: !dt.isValid,
      forecast: clean(e.estimate),
      previous: clean(e.previous),
      actual: clean(e.actual),
      url: null,
      source: 'fmp',
    };
  });
}

export const meta = { name: 'fmp', keyless: false, hasActual: true };
