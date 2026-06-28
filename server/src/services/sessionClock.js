// Session clock: stato delle sessioni FX/mercato (Sydney/Tokyo/Londra/New York) con
// quella attiva evidenziata, l'overlap Londra–NY e la finestra operativa 13:00–22:00,
// tutto in ora di Roma (DST-safe). Calcolo puramente server-side, nessuna fonte esterna.
import { DateTime } from 'luxon';
import { SESSIONS, OPERATIONAL_WINDOW, TIMEZONE } from '../config.js';

function isActiveUtc(hourNow, startUtc, endUtc) {
  if (startUtc <= endUtc) return hourNow >= startUtc && hourNow < endUtc;
  // sessione che scavalca la mezzanotte (es. Sydney 22→07)
  return hourNow >= startUtc || hourNow < endUtc;
}

// Etichetta in ora di Roma equivalente a una certa ora UTC di oggi (DST-aware).
function utcHourToRome(nowUtc, hourUtc) {
  return nowUtc.set({ hour: hourUtc, minute: 0, second: 0 }).setZone(TIMEZONE).toFormat('HH:mm');
}

export function getSessionClock() {
  const nowUtc = DateTime.utc();
  const hourNow = nowUtc.hour + nowUtc.minute / 60;

  const sessions = SESSIONS.map((s) => ({
    key: s.key,
    label: s.label,
    active: isActiveUtc(hourNow, s.startUtc, s.endUtc),
    openRome: utcHourToRome(nowUtc, s.startUtc),
    closeRome: utcHourToRome(nowUtc, s.endUtc),
  }));

  const london = sessions.find((s) => s.key === 'london');
  const newyork = sessions.find((s) => s.key === 'newyork');
  const overlapActive = !!(london?.active && newyork?.active); // l'overlap ad alto volume

  const nowRome = nowUtc.setZone(TIMEZONE);
  const opActive =
    nowRome.hour >= OPERATIONAL_WINDOW.startHour && nowRome.hour < OPERATIONAL_WINDOW.endHour;

  return {
    serverTimeUtc: nowUtc.toISO(),
    romeTime: nowRome.toFormat('HH:mm:ss'),
    romeDate: nowRome.toFormat('cccc dd LLLL yyyy'),
    sessions,
    overlapActive,
    operationalWindow: {
      startHour: OPERATIONAL_WINDOW.startHour,
      endHour: OPERATIONAL_WINDOW.endHour,
      label: `${String(OPERATIONAL_WINDOW.startHour).padStart(2, '0')}:00–${String(
        OPERATIONAL_WINDOW.endHour
      ).padStart(2, '0')}:00`,
      active: opActive,
    },
  };
}
