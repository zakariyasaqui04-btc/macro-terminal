import Panel from './Panel.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { fmtPct, cx } from '../lib/format.js';

// dot = classe bg LETTERALE (Tailwind non rileva classi costruite a runtime).
const BIAS = {
  long: { label: 'LONG', sub: 'risk-on', cls: 'text-up', bg: 'bg-up/10 ring-up/30', dot: 'bg-up', arrow: '▲' },
  short: { label: 'SHORT', sub: 'risk-off', cls: 'text-down', bg: 'bg-down/10 ring-down/30', dot: 'bg-down', arrow: '▼' },
  neutral: { label: 'NEUTRO', sub: 'attendere', cls: 'text-term-muted', bg: 'bg-white/5 ring-white/10', dot: 'bg-term-muted', arrow: '▪' },
  mixed: { label: 'MISTO', sub: 'segnali contrastanti', cls: 'text-accent', bg: 'bg-accent/10 ring-accent/30', dot: 'bg-accent', arrow: '◆' },
};
const STRENGTH = { debole: 1, moderato: 2, forte: 3 };

export default function BiasEngine({ data, loading, delay = 0, className }) {
  const b = BIAS[data?.bias] || BIAS.neutral;
  const strength = STRENGTH[data?.strength] || 0;
  const tilt = data?.dxy?.tilt;

  return (
    <Panel
      title="Bias Engine"
      className={className}
      delay={delay}
      right={<StatusBadge stale={data?.stale} error={data?.error} live={!loading} label={data?.mode?.toUpperCase()} />}
      bodyClassName="p-3 flex flex-col gap-3"
    >
      <div className={cx('flex items-center gap-3 rounded-tile p-3 ring-1', b.bg)}>
        <div className={cx('text-3xl leading-none', b.cls)}>{b.arrow}</div>
        <div className="min-w-0">
          <div className={cx('text-lg font-bold leading-tight', b.cls)}>
            {b.label} <span className="text-xs font-normal text-term-muted">rischio · {b.sub}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wide text-term-muted">forza</span>
            {[1, 2, 3].map((i) => (
              <span key={i} className={cx('h-1.5 w-4 rounded-sm', i <= strength ? b.dot : 'bg-white/10')} />
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="text-sm font-semibold text-term-bright">{data?.headline || '—'}</div>
        <p className="mt-1 text-xs leading-relaxed text-term-muted">{data?.rationale}</p>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="glass-tile rounded-tile px-2 py-1.5">
          <div className="text-[10px] uppercase tracking-wide text-term-muted">DXY</div>
          <div className="tnum">
            <span className={cx(tilt === 'up' ? 'text-down' : tilt === 'down' ? 'text-up' : 'text-term-muted')}>
              {data?.dxy?.changePct != null ? fmtPct(data.dxy.changePct) : '—'}
            </span>
            <span className="ml-1 text-term-muted">({tilt || 'n/d'})</span>
          </div>
        </div>
        <div className="glass-tile rounded-tile px-2 py-1.5">
          <div className="text-[10px] uppercase tracking-wide text-term-muted">surprise</div>
          <div className="tnum text-term-text">{data?.levels?.surprisePct != null ? fmtPct(data.levels.surprisePct) : '—'}</div>
        </div>
      </div>

      {data?.levels && (
        <div className="tnum flex gap-4 text-xs text-term-muted">
          <span>A: <b className="text-term-text">{data.levels.actual ?? '—'}</b></span>
          <span>C: <b className="text-term-text">{data.levels.forecast ?? '—'}</b></span>
          <span>P: <b className="text-term-text">{data.levels.previous ?? '—'}</b></span>
        </div>
      )}

      <p className="mt-auto border-t border-white/[0.06] pt-2 text-[10px] italic text-term-muted">
        ⚠ {data?.disclaimer || 'Euristica di contesto, non un segnale operativo.'}
      </p>
    </Panel>
  );
}
