import Panel from './Panel.jsx';
import GlassCard from './GlassCard.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';
import { StatusBadge, CorrBadge } from './StatusBadge.jsx';
import { fmtNum, fmtPct, changeClass, cx } from '../lib/format.js';

// formatter stabile per unità (evita resubscribe di AnimatedNumber a ogni render)
const FMT = {};
function fmtFor(unit) {
  if (!FMT[unit]) FMT[unit] = (v) => `${unit === '$' ? '$' : ''}${fmtNum(v, 2)}${unit === '%' ? '%' : ''}`;
  return FMT[unit];
}

function Tile({ t, delay }) {
  const up = t.changePct >= 0;
  const fmt = fmtFor(t.unit);
  return (
    <GlassCard as="div" radius="tile" tilt spotlight delay={delay} className="p-2.5" innerClassName="gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-term-text">{t.label}</span>
        <CorrBadge correlation={t.correlation} />
      </div>
      {t.ok ? (
        <>
          <AnimatedNumber value={t.price} format={fmt} className="tnum text-lg font-semibold text-term-bright" />
          <div className={cx('tnum flex items-center gap-1 text-xs', changeClass(t.changePct))}>
            <span>{up ? '▲' : '▼'}</span>
            <span>{fmtPct(t.changePct)}</span>
          </div>
        </>
      ) : (
        <div className="py-2 text-xs text-term-muted">n/d {t.error ? `· ${t.error}` : ''}</div>
      )}
      <div className="truncate text-[10px] text-term-muted" title={t.name}>
        {t.name}
      </div>
    </GlassCard>
  );
}

export default function RiskGauge({ data, loading, delay = 0, className }) {
  const tiles = data?.tiles || [];
  return (
    <Panel
      title="Risk Gauge"
      className={className}
      delay={delay}
      right={<StatusBadge stale={data?.stale} error={data?.error} live={!loading} />}
      bodyClassName="p-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
    >
      {tiles.length === 0
        ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="glass-tile h-24 animate-pulse rounded-tile" />)
        : tiles.map((t, i) => <Tile key={t.key} t={t} delay={delay + 0.04 * i} />)}
    </Panel>
  );
}
