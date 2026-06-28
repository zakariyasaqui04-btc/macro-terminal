// Adapter calendario economico — Forex Factory XML (KEYLESS, default).
//
// Fonte:   https://nfs.faireconomy.media/ff_calendar_thisweek.xml
// Rate limit: nessuna API key. Feed pubblico, stabile da anni. Aggiornato di continuo;
//            consigliato NON interrogarlo piu' di ~1 volta/10min (vedi TTL cache calendar).
// Note:    gli orari del feed sono in US Eastern (America/New_York). Convertiamo qui in
//          UTC; il resto dell'app li mostra in ora di Roma. Il feed espone forecast/previous
//          ma NON l'actual (per l'actual serve l'adapter FMP).
//
// Per sostituire la fonte basta cambiare CALENDAR_PROVIDER nel .env: nessun'altra modifica.
import { XMLParser } from 'fast-xml-parser';
import { DateTime } from 'luxon';
import { fetchText } from '../../util/http.js';

const FEED_URL = 'https://nfs.faireconomy.media/ff_calendar_thisweek.xml';
const SOURCE_TZ = 'America/New_York'; // fuso dei tempi nel feed FF

const parser = new XMLParser({ ignoreAttributes: true, parseTagValue: false });

function hashId(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'ff_' + (h >>> 0).toString(36);
}

function parseDateTime(date, time) {
  // date: "MM-dd-yyyy" ; time: "8:30am" | "All Day" | "Tentative" | ""
  const t = (time || '').trim().toLowerCase();
  if (!t || t === 'all day' || t === 'tentative' || t === 'holiday') {
    return { timeUtc: null, allDay: true };
  }
  const dt = DateTime.fromFormat(
    `${date} ${t.toUpperCase()}`,
    'MM-dd-yyyy h:mma',
    { zone: SOURCE_TZ }
  );
  if (!dt.isValid) return { timeUtc: null, allDay: true };
  return { timeUtc: dt.toUTC().toISO(), allDay: false };
}

const clean = (v) => {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
};

export async function getCalendar() {
  const xml = await fetchText(FEED_URL, { retries: 2, timeout: 12000 });
  const obj = parser.parse(xml);
  const raw = obj?.weeklyevents?.event;
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];

  return list.map((e) => {
    const { timeUtc, allDay } = parseDateTime(e.date, e.time);
    return {
      id: hashId(`${e.country}|${e.title}|${e.date}|${e.time}`),
      title: clean(e.title) || 'Evento',
      country: clean(e.country) || '',
      impact: clean(e.impact) || 'Low', // High | Medium | Low | Holiday
      timeUtc,
      allDay,
      forecast: clean(e.forecast),
      previous: clean(e.previous),
      actual: null, // non disponibile nel feed FF
      url: clean(e.url),
      source: 'forexfactory',
    };
  });
}

export const meta = { name: 'forexfactory', keyless: true, hasActual: false };
