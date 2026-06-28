import GlassCard from './GlassCard.jsx';
import { useNow, splitDelta } from '../hooks/useNow.js';
import { cx } from '../lib/format.js';

const pad = (n) => String(n).padStart(2, '0');
const WINDOW_MS = 6 * 60 * 60 * 1000; // barra di prossimità su finestra 6h

export default function CountdownHero({ next, loading, error, className }) {
  const now = useNow(1000);

  if (!next) {
    return (
      <GlassCard className={cx('items-center justify-center py-9 text-term-muted', className)} spotlight={false} lift={false}>
        <div className="text-center text-sm">
          {loading ? 'Carico il calendario…' : error ? `Calendario offline: ${error}` : 'Nessun evento high-impact in programma questa settimana.'}
        </div>
      </GlassCard>
    );
  }

  const ms = new Date(next.timeUtc).getTime() - now;
  const { d, h, m, s, past } = splitDelta(ms);
  const imminent = !past && ms <= 15 * 60 * 1000;
  const soon = !past && ms <= 60 * 60 * 1000;
  const proximity = Math.max(0, Math.min(1, 1 - ms / WINDOW_MS));

  return (
    <GlassCard
      className={cx('overflow-hidden px-4 py-3 sm:px-5', className)}
      glow={imminent}
      spotlight
      lift={false}
    >
      {imminent && (
        <span aria-hidden className="pointer-events-none absolute inset-0 z-[1] animate-pulseGlow rounded-glass ring-1 ring-accent/60" />
      )}

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="chip bg-accent/15 text-accent ring-1 ring-accent/30">● HIGH-IMPACT</span>
            <span className="text-[11px] uppercase tracking-[0.16em] text-term-muted">Prossimo evento</span>
          </div>
          <h1 className="mt-1.5 truncate text-xl font-semibold text-term-bright sm:text-[26px]">
            <span className="mr-2 rounded-lg bg-white/5 px-2 py-0.5 font-mono text-sm text-accent ring-1 ring-white/10">
              {next.country || '—'}
            </span>
            {next.title}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-term-muted">
            <span className="tnum text-term-text">
              🕐 {next.rome?.timeLabel} <span className="text-term-muted">· {next.rome?.dayLabel} (Roma)</span>
            </span>
            {next.forecast && (
              <span>cons. <span className="tnum text-term-text">{next.forecast}</span></span>
            )}
            {next.previous && (
              <span>prec. <span className="tnum text-term-text">{next.previous}</span></span>
            )}
            {next.inOperationalWindow && <span className="chip bg-info/10 text-info ring-1 ring-info/25">finestra 13–22</span>}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <div className="text-[10px] uppercase tracking-[0.2em] text-term-muted">{past ? 'uscito da' : 'mancano'}</div>
          <div
            className={cx(
              'tnum text-4xl font-bold leading-none sm:text-[44px]',
              past ? 'text-term-muted' : imminent ? 'text-down' : soon ? 'text-accent' : 'text-term-bright'
            )}
          >
            {d > 0 && <span>{d}g </span>}
            {pad(h)}
            <span className="text-term-muted">:</span>
            {pad(m)}
            <span className="text-term-muted">:</span>
            {pad(s)}
          </div>
        </div>
      </div>

      {/* barra di prossimità: si riempie man mano che l'evento si avvicina (finestra 6h) */}
      {!past && (
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className={cx('h-full rounded-full transition-[width] duration-1000 ease-linear', imminent ? 'bg-down' : 'bg-gradient-to-r from-accent/40 to-accent')}
            style={{ width: `${proximity * 100}%` }}
          />
        </div>
      )}
    </GlassCard>
  );
}
