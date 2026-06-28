// Helper fuso orario: tutto viene normalizzato e mostrato in ora di Roma (DST-safe).
import { DateTime } from 'luxon';
import { TIMEZONE, OPERATIONAL_WINDOW } from '../config.js';

// ISO UTC -> oggetto con rappresentazioni utili in ora di Roma.
export function toRome(iso) {
  const dt = DateTime.fromISO(iso, { zone: 'utc' }).setZone(TIMEZONE);
  return {
    iso: dt.toISO(),
    timeLabel: dt.toFormat('HH:mm'),
    dayLabel: dt.toFormat('ccc dd LLL'),
    weekday: dt.weekday,
    hour: dt.hour,
    epochMs: dt.toMillis(),
  };
}

// L'orario (ora di Roma) cade nella finestra operativa 13:00–22:00?
export function isInOperationalWindow(iso) {
  const dt = DateTime.fromISO(iso, { zone: 'utc' }).setZone(TIMEZONE);
  return dt.hour >= OPERATIONAL_WINDOW.startHour && dt.hour < OPERATIONAL_WINDOW.endHour;
}

export function nowUtcIso() {
  return DateTime.utc().toISO();
}

// "tra 2h 14m" / "appena uscito" — etichetta countdown lato server (il client ricalcola live).
export function humanizeDelta(targetIso, fromIso = null) {
  const target = DateTime.fromISO(targetIso, { zone: 'utc' });
  const from = fromIso ? DateTime.fromISO(fromIso, { zone: 'utc' }) : DateTime.utc();
  const diff = target.diff(from, ['hours', 'minutes']).toObject();
  const totalMin = (target.toMillis() - from.toMillis()) / 60000;
  const sign = totalMin >= 0 ? '' : '-';
  const h = Math.abs(Math.trunc(diff.hours || 0));
  const m = Math.abs(Math.round(diff.minutes || 0));
  return { totalMin, label: `${sign}${h}h ${m}m` };
}
