import Panel from './Panel.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { cx } from '../lib/format.js';

const CX = 100;
const CY = 95;
const R = 80;

const polar = (deg) => {
  const a = (deg * Math.PI) / 180;
  return [CX + R * Math.cos(a), CY + R * Math.sin(a)];
};
const theta = (v) => 180 + (Math.max(0, Math.min(100, v)) / 100) * 180;

function zoneColor(v) {
  if (v == null) return '#7f90a8';
  if (v < 25) return '#ff4d61';
  if (v < 45) return '#ff9f43';
  if (v < 55) return '#7f90a8';
  if (v < 75) return '#7bd88f';
  return '#23d39a';
}

function Sparkline({ series }) {
  if (!series || series.length < 2) return null;
  const vals = series.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const W = 200;
  const H = 28;
  const span = max - min || 1;
  const pts = series
    .map((p, i) => `${(i / (series.length - 1)) * W},${H - ((p.value - min) / span) * H}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-7 w-full" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-info/70" />
    </svg>
  );
}

export default function FearGreedGauge({ data, loading, delay = 0, className }) {
  const value = data?.value ?? null;
  const [tx, ty] = value != null ? polar(theta(value)) : [CX, CY - R];
  const [ax1, ay1] = polar(180);
  const [ax2, ay2] = polar(360);
  const color = zoneColor(value);

  return (
    <Panel
      title="Fear & Greed"
      className={className}
      delay={delay}
      right={<StatusBadge stale={data?.stale} error={data?.error} live={!loading} />}
      bodyClassName="p-3 flex flex-col items-center"
    >
      <div className="relative w-full max-w-[260px]">
        <svg viewBox="0 0 200 110" className="w-full">
          <defs>
            <linearGradient id="fng" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ff4d61" />
              <stop offset="0.3" stopColor="#ff9f43" />
              <stop offset="0.5" stopColor="#7f90a8" />
              <stop offset="0.75" stopColor="#7bd88f" />
              <stop offset="1" stopColor="#23d39a" />
            </linearGradient>
          </defs>
          {/* arco gradiente (zone) */}
          <path d={`M ${ax1} ${ay1} A ${R} ${R} 0 0 1 ${ax2} ${ay2}`} fill="none" stroke="url(#fng)" strokeWidth="13" strokeLinecap="round" opacity="0.85" />
          {/* needle + tip */}
          {value != null && (
            <>
              <line x1={CX} y1={CY} x2={tx} y2={ty} stroke={color} strokeWidth="2.5" strokeLinecap="round" />
              <circle cx={tx} cy={ty} r="5" fill={color} />
              <circle cx={CX} cy={CY} r="4" fill="#0a1120" stroke={color} strokeWidth="2" />
            </>
          )}
        </svg>
        <div className="-mt-6 flex flex-col items-center">
          <div className="tnum text-4xl font-bold leading-none" style={{ color }}>
            {value ?? '—'}
          </div>
          <div className="mt-0.5 text-sm font-semibold" style={{ color }}>
            {data?.labelIt || (loading ? 'Carico…' : '—')}
          </div>
          {data?.delta != null && (
            <div className={cx('tnum mt-0.5 text-[11px]', data.delta >= 0 ? 'text-up' : 'text-down')}>
              {data.delta >= 0 ? '▲' : '▼'} {Math.abs(data.delta)} vs ieri
            </div>
          )}
        </div>
      </div>
      <Sparkline series={data?.series} />
      <div className="mt-1 flex w-full justify-between px-1 text-[9px] uppercase tracking-wide text-term-muted">
        <span>paura</span>
        <span>30 giorni</span>
        <span>avidità</span>
      </div>
    </Panel>
  );
}
