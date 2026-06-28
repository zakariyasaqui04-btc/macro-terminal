import Panel from './Panel.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { cx } from '../lib/format.js';

const compactUsd = (n) => {
  if (n == null || !Number.isFinite(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `$${(n / 1e3).toFixed(1)}k`;
  return `$${n.toFixed(0)}`;
};
const ago = (ts) => {
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m`;
};

export default function DerivativesPanel({ data, loading, delay = 0, className }) {
  const funding = data?.funding || [];
  const liq = data?.liquidations || { longUsd: 0, shortUsd: 0, total: 0, recent: [], count: 0, windowMin: 5 };
  const total = liq.total || 0;
  const longPct = total > 0 ? (liq.longUsd / total) * 100 : 50;

  return (
    <Panel
      title="Derivati"
      className={className}
      delay={delay}
      right={<StatusBadge stale={data?.stale} error={data?.error} live={!loading} />}
      bodyClassName="p-3 flex flex-col gap-3"
    >
      {/* funding + OI */}
      <div>
        <div className="mb-1 grid grid-cols-[2.5rem_1fr_1fr_2.6rem] gap-2 text-[10px] uppercase tracking-wide text-term-muted">
          <span>coin</span>
          <span className="text-right">funding 8h</span>
          <span className="text-right">open interest</span>
          <span className="text-right">ΔOI</span>
        </div>
        {funding.map((f) => (
          <div key={f.symbol} className="grid grid-cols-[2.5rem_1fr_1fr_2.6rem] items-center gap-2 border-b border-white/[0.04] py-1 text-sm last:border-0">
            <span className="font-semibold text-term-text">{f.symbol}</span>
            <span className={cx('tnum text-right', f.fundingRatePct == null ? 'text-term-muted' : f.fundingRatePct >= 0 ? 'text-up' : 'text-down')}>
              {f.fundingRatePct == null ? '—' : `${f.fundingRatePct >= 0 ? '+' : ''}${f.fundingRatePct.toFixed(4)}%`}
            </span>
            <span className="tnum text-right text-term-text">{compactUsd(f.oiUsd)}</span>
            <span className={cx('tnum text-right text-[11px]', f.oiDeltaPct == null ? 'text-term-muted' : f.oiDeltaPct >= 0 ? 'text-up' : 'text-down')}>
              {f.oiDeltaPct == null ? '·' : `${f.oiDeltaPct >= 0 ? '▲' : '▼'}${Math.abs(f.oiDeltaPct).toFixed(1)}%`}
            </span>
          </div>
        ))}
      </div>

      {/* liquidazioni 5 min */}
      <div className="glass-tile rounded-tile p-2.5">
        <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-wide text-term-muted">
          <span>liquidazioni · {liq.windowMin}min</span>
          <span className={cx('chip', liq.feedStatus === 'connected' ? 'bg-up/10 text-up' : 'bg-down/10 text-down')}>
            {liq.feedStatus === 'connected' ? 'live' : 'off'}
          </span>
        </div>
        {total > 0 ? (
          <>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/5">
              <div className="h-full bg-down" style={{ width: `${longPct}%` }} title="long liquidati" />
              <div className="h-full bg-up" style={{ width: `${100 - longPct}%` }} title="short liquidati" />
            </div>
            <div className="tnum mt-1 flex justify-between text-[11px]">
              <span className="text-down">long {compactUsd(liq.longUsd)}</span>
              <span className="text-term-muted">{compactUsd(total)} tot</span>
              <span className="text-up">short {compactUsd(liq.shortUsd)}</span>
            </div>
            <div className="mt-2 space-y-0.5">
              {liq.recent.slice(0, 5).map((l, i) => (
                <div key={i} className="tnum flex items-center justify-between text-[11px]">
                  <span className={cx('font-semibold', l.side === 'long' ? 'text-down' : 'text-up')}>
                    {l.symbol} {l.side === 'long' ? 'LONG' : 'SHORT'}
                  </span>
                  <span className="text-term-text">{compactUsd(l.usd)}</span>
                  <span className="text-term-muted">{ago(l.ts)} fa</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="py-2 text-center text-xs text-term-muted">
            Nessuna liquidazione negli ultimi {liq.windowMin} min · mercato tranquillo
          </div>
        )}
      </div>
      <p className="text-[10px] text-term-muted">funding + = i long pagano (mercato sbilanciato long)</p>
    </Panel>
  );
}
