// Bias engine: motore EURISTICO di lettura direzionale sul rischio crypto.
// Combina (a) l'evento high-impact USD di riferimento e (b) la direzione del DXY.
//
// Regole base (configurabili in config.BIAS_RULES / HOT_IF_*):
//   DXY su  + dato "caldo" (sopra consensus)  -> bias SHORT crypto
//   DXY giu + dato "soft"  (sotto consensus)  -> bias LONG  crypto
// Se il dato non e' ancora uscito (nessun actual), entra in modalita' "pre-release":
// spiega l'asimmetria condizionale e mostra solo il tilt corrente del DXY.
//
// NB: e' contesto/euristica, NON un segnale operativo. Lo dichiariamo esplicitamente.
import { DateTime } from 'luxon';
import { getCalendarView } from './calendarService.js';
import { getDxyState } from './riskGauge.js';
import { BIAS_RULES, HOT_IF_ABOVE, HOT_IF_BELOW } from '../config.js';

function parseNum(s) {
  if (s == null) return null;
  const str = String(s).trim().replace(/,/g, '').replace(/%/g, '');
  const m = str.match(/^(-?\d*\.?\d+)\s*([kmbt])?$/i);
  if (!m) {
    const f = parseFloat(str);
    return Number.isFinite(f) ? f : null;
  }
  const num = parseFloat(m[1]);
  const suf = (m[2] || '').toLowerCase();
  const mult = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[suf] || 1;
  return Number.isFinite(num) ? num * mult : null;
}

// Per questo evento, un actual ALTO e' "caldo" (USD-positivo) o "soft"?
function higherIsHot(title) {
  const t = (title || '').toLowerCase();
  if (HOT_IF_BELOW.some((k) => t.includes(k))) return false; // es. disoccupazione/claims
  if (HOT_IF_ABOVE.some((k) => t.includes(k))) return true;
  return true; // default: sopra consensus = caldo
}

function pickReferenceEvent(view) {
  const usdHigh = view.events.filter((e) => e.isUSD && e.timeUtc);
  const now = Date.now();

  // 1) evento appena uscito (con actual) nella finestra "just released"
  const released = usdHigh
    .filter((e) => e.actual != null)
    .filter((e) => {
      const ageMin = (now - new Date(e.timeUtc).getTime()) / 60000;
      return ageMin >= 0 && ageMin <= BIAS_RULES.justReleasedWindowMin;
    })
    .sort((a, b) => new Date(b.timeUtc) - new Date(a.timeUtc));
  if (released[0]) return { event: released[0], phase: 'post' };

  // 2) prossimo evento USD high-impact entro la finestra "upcoming"
  const upcoming = usdHigh
    .filter((e) => new Date(e.timeUtc).getTime() > now)
    .sort((a, b) => new Date(a.timeUtc) - new Date(b.timeUtc));
  if (upcoming[0]) {
    const minsTo = (new Date(upcoming[0].timeUtc).getTime() - now) / 60000;
    return { event: upcoming[0], phase: minsTo <= BIAS_RULES.upcomingWindowMin ? 'pre' : 'far' };
  }
  return { event: null, phase: 'none' };
}

function dxyTilt(dxy) {
  if (!dxy) return 'unknown';
  if (dxy.changePct > BIAS_RULES.dxyThresholdPct) return 'up';
  if (dxy.changePct < -BIAS_RULES.dxyThresholdPct) return 'down';
  return 'flat';
}

export async function getBias() {
  const [view, dxy] = await Promise.all([getCalendarView(), getDxyState()]);
  const { event, phase } = pickReferenceEvent(view);
  const tilt = dxyTilt(dxy);

  const base = {
    referenceEvent: event
      ? {
          title: event.title,
          country: event.country,
          timeUtc: event.timeUtc,
          rome: event.rome,
          forecast: event.forecast,
          previous: event.previous,
          actual: event.actual,
        }
      : null,
    dxy: dxy ? { changePct: dxy.changePct, tilt } : { changePct: null, tilt: 'unknown' },
    phase,
    updatedAt: DateTime.utc().toISO(),
    disclaimer: 'Euristica di contesto, non un segnale operativo. Verifica sempre il prezzo.',
  };

  // Nessun evento di riferimento → solo tilt macro dal DXY.
  if (!event) {
    const map = { up: 'short', down: 'long', flat: 'neutral', unknown: 'neutral' };
    return {
      ...base,
      mode: 'macro',
      bias: map[tilt],
      strength: 'debole',
      headline: 'Nessun high-impact USD imminente',
      rationale:
        tilt === 'unknown'
          ? 'Dati DXY non disponibili: nessun bias.'
          : `Nessun market-mover USA a breve. Tilt macro dal DXY (${tilt}).`,
      levels: null,
    };
  }

  // POST-release: confronto actual vs consensus.
  if (phase === 'post' && event.actual != null && event.forecast != null) {
    const actual = parseNum(event.actual);
    const forecast = parseNum(event.forecast);
    const hotHigh = higherIsHot(event.title);
    let dataHot = null; // true=caldo (USD+), false=soft (USD-)
    let surprisePct = null;
    if (actual != null && forecast != null && forecast !== 0) {
      surprisePct = ((actual - forecast) / Math.abs(forecast)) * 100;
      const above = actual > forecast;
      dataHot = hotHigh ? above : !above;
      if (actual === forecast) dataHot = null; // in linea
    }

    let bias = 'neutral';
    let strength = 'moderato';
    let rationale;
    if (dataHot === true) {
      bias = 'short';
      rationale = `${event.title}: dato CALDO (actual ${event.actual} vs cons. ${event.forecast}) → USD bid, pressione sul rischio.`;
      if (tilt === 'up') {
        strength = 'forte';
        rationale += ' DXY in rialzo conferma.';
      } else if (tilt === 'down') {
        bias = 'mixed';
        rationale += ' Ma il DXY scende: segnale contrastante.';
      }
    } else if (dataHot === false) {
      bias = 'long';
      rationale = `${event.title}: dato SOFT (actual ${event.actual} vs cons. ${event.forecast}) → USD offerto, sollievo per il rischio.`;
      if (tilt === 'down') {
        strength = 'forte';
        rationale += ' DXY in calo conferma.';
      } else if (tilt === 'up') {
        bias = 'mixed';
        rationale += ' Ma il DXY sale: segnale contrastante.';
      }
    } else {
      bias = 'neutral';
      strength = 'debole';
      rationale = `${event.title}: dato in linea col consensus (${event.actual}). Impatto direzionale limitato.`;
    }

    return {
      ...base,
      mode: 'post',
      bias,
      strength,
      headline: `${event.title} — appena uscito`,
      rationale,
      levels: { actual: event.actual, forecast: event.forecast, previous: event.previous, surprisePct },
    };
  }

  // PRE-release: spiega l'asimmetria condizionale + tilt DXY corrente.
  const tiltMap = { up: 'short', down: 'long', flat: 'neutral', unknown: 'neutral' };
  return {
    ...base,
    mode: 'pre',
    bias: tiltMap[tilt], // tilt debole in attesa del dato
    strength: 'debole',
    headline: `In attesa: ${event.title}`,
    rationale:
      `Se esce CALDO (sopra ${event.forecast ?? 'consensus'}) → bias SHORT rischio (indici/EUR); ` +
      `se esce SOFT (sotto consensus) → bias LONG. ` +
      (tilt === 'unknown' ? 'DXY n/d.' : `Intanto il DXY e' ${tilt}.`),
    levels: { actual: null, forecast: event.forecast, previous: event.previous, surprisePct: null },
  };
}
