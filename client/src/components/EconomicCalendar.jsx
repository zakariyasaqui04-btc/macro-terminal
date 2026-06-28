import { useMemo } from 'react';
import Panel from './Panel.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { useNow } from '../hooks/useNow.js';
import { cx } from '../lib/format.js';

const parseNum = (s) => {
  if (s == null) return null;
  const m = String(s).replace(/,/g, '').replace(/%/g, '').match(/^(-?\d*\.?\d+)\s*([kmbt])?$/i);
  if (!m) return null;
  const mult = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[(m[2] || '').toLowerCase()] || 1;
  return parseFloat(m[1]) * mult;
};

function ActualVal({ actual, forecast }) {
  const a = parseNum(actual);
  const f = parseNum(forecast);
  let cls = 'text-term-bright';
  if (a != null && f != null) cls = a > f ? 'text-up' : a < f ? 'text-down' : 'text-term-bright';
  return <span className={cx('tnum font-semibold', cls)}>{actual}</span>;
}

export default function EconomicCalendar({ data, loading, delay = 0, className }) {
  const now = useNow(30000);
  const events = data?.events || [];
  const nextId = data?.nextHighImpact?.id;

  // raggruppa per giorno (ora di Roma)
  const groups = useMemo(() => {
    const g = new Map();
    for (const e of events) {
      const key = e.rome?.dayLabel || 'Senza orario';
      if (!g.has(key)) g.set(key, []);
      g.get(key).push(e);
    }
    return Array.from(g.entries());
  }, [events]);

  return (
    <Panel
      title="Calendario"
      className={className}
      delay={delay}
      right={<StatusBadge stale={data?.stale} error={data?.error} live={!loading} />}
      bodyClassName="overflow-y-auto scroll-thin max-h-[560px]"
    >
      {events.length === 0 ? (
        <div className="px-3 py-8 text-center text-sm text-term-muted">
          {loading ? 'Carico…' : data?.error ? `Offline: ${data.error}` : 'Nessun evento high-impact.'}
        </div>
      ) : (
        <ul>
          {groups.map(([day, list]) => (
            <li key={day}>
              <div className="sticky top-0 z-10 border-b border-white/[0.06] bg-term-panel/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-term-muted backdrop-blur-md">
                {day}
              </div>
              {list.map((e) => {
                const past = e.timeUtc && new Date(e.timeUtc).getTime() < now;
                const isNext = e.id === nextId;
                return (
                  <div
                    key={e.id}
                    className={cx(
                      'flex items-center gap-2 border-b border-white/[0.04] px-3 py-1.5 text-sm transition-colors hover:bg-white/[0.03]',
                      e.inOperationalWindow && 'border-l-2 border-l-info',
                      isNext && 'border-l-2 border-l-accent bg-accent/10',
                      past && 'opacity-45'
                    )}
                  >
                    <span className="tnum w-12 shrink-0 text-term-text">
                      {e.allDay ? '—' : e.rome?.timeLabel}
                    </span>
                    <span
                      className={cx(
                        'chip w-12 shrink-0 justify-center',
                        e.isUSD ? 'bg-accent/15 text-accent' : 'bg-term-panel-2 text-term-muted'
                      )}
                    >
                      {e.country || '—'}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-term-text" title={e.title}>
                      {isNext && <span className="mr-1 text-accent">▸</span>}
                      {e.title}
                    </span>
                    <span className="tnum hidden shrink-0 gap-3 text-xs text-term-muted sm:flex">
                      {e.actual != null ? (
                        <span title="actual">
                          A: <ActualVal actual={e.actual} forecast={e.forecast} />
                        </span>
                      ) : (
                        <span className="text-term-border-hi">A: —</span>
                      )}
                      <span title="consensus">C: <span className="text-term-text">{e.forecast ?? '—'}</span></span>
                      <span title="previous">P: <span className="text-term-text">{e.previous ?? '—'}</span></span>
                    </span>
                  </div>
                );
              })}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
