// Servizio calendario: prende gli eventi grezzi dall'adapter (via cache), filtra gli
// HIGH-IMPACT, li converte in ora di Roma, evidenzia la finestra 13:00–22:00 e calcola
// il prossimo evento high-impact per il countdown. Il filtro/processing e' fresco a ogni
// richiesta (cheap), mentre il fetch grezzo e' cachato 10 min.
import { getCalendar, calendarMeta } from '../adapters/calendar/index.js';
import { getOrFetch, TTL } from '../cache.js';
import { toRome, isInOperationalWindow } from '../util/time.js';
import { DateTime } from 'luxon';

const CACHE_KEY = 'calendar:raw';

async function getRaw() {
  return getOrFetch(CACHE_KEY, TTL.calendar, getCalendar);
}

function decorate(ev) {
  const rome = ev.timeUtc ? toRome(ev.timeUtc) : null;
  return {
    ...ev,
    rome,
    inOperationalWindow: ev.timeUtc ? isInOperationalWindow(ev.timeUtc) : false,
    isUSD: ev.country === 'USD',
    released: ev.actual != null,
  };
}

export async function getCalendarView() {
  const { data, stale, updatedAt, error } = await getRaw();
  const meta = calendarMeta();
  const all = Array.isArray(data) ? data : [];

  // Solo high-impact (il cuore della dashboard).
  const high = all.filter((e) => (e.impact || '').toLowerCase() === 'high').map(decorate);

  // Ordina: prima gli "all day" (rari tra gli high), poi per orario crescente.
  high.sort((a, b) => {
    if (!a.timeUtc && !b.timeUtc) return 0;
    if (!a.timeUtc) return -1;
    if (!b.timeUtc) return 1;
    return new Date(a.timeUtc) - new Date(b.timeUtc);
  });

  // Prossimo high-impact nel futuro (per il countdown prominente).
  const nowMs = Date.now();
  const future = high.filter((e) => e.timeUtc && new Date(e.timeUtc).getTime() > nowMs);
  const next = future[0] || null;
  const nextHighImpact = next
    ? {
        id: next.id,
        title: next.title,
        country: next.country,
        timeUtc: next.timeUtc,
        rome: next.rome,
        forecast: next.forecast,
        previous: next.previous,
        inOperationalWindow: next.inOperationalWindow,
        msUntil: new Date(next.timeUtc).getTime() - nowMs,
      }
    : null;

  return {
    events: high,
    nextHighImpact,
    counts: {
      high: high.length,
      total: all.length,
      releasedToday: high.filter((e) => e.released).length,
    },
    provider: meta.name,
    hasActual: meta.hasActual,
    weekLabel: DateTime.now().setZone('Europe/Rome').toFormat("'Settimana del' dd LLL yyyy"),
    updatedAt,
    stale,
    error: error || null,
  };
}
