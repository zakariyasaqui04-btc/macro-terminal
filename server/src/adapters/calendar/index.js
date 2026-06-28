// Selettore adapter calendario (pattern adapter): cambi fonte cambiando UN solo valore
// (CALENDAR_PROVIDER) nel .env. Se l'adapter scelto richiede una key mancante, fa
// fallback automatico su Forex Factory (keyless) cosi' l'MVP gira sempre.
import { config } from '../../config.js';
import * as forexFactory from './forexFactory.js';
import * as fmp from './fmp.js';

export function getCalendarAdapter() {
  const provider = config.calendar.provider;
  if (provider === 'fmp') {
    if (!config.calendar.fmpKey) {
      console.warn('[calendar] CALENDAR_PROVIDER=fmp ma FMP_API_KEY mancante → uso forexfactory');
      return forexFactory;
    }
    return fmp;
  }
  return forexFactory;
}

export function getCalendar() {
  return getCalendarAdapter().getCalendar();
}

export function calendarMeta() {
  return getCalendarAdapter().meta;
}
