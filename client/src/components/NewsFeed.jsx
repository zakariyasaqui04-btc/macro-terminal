import { useMemo, useState } from 'react';
import Panel from './Panel.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { cx } from '../lib/format.js';

const CAT_LABEL = { market: 'Mercati', centralbank: 'Banche centrali', macro: 'Macro', geopolitics: 'Geopolitica' };
const CAT_COLOR = {
  market: 'bg-white/5 text-term-muted',
  centralbank: 'bg-info/10 text-info',
  macro: 'bg-accent/10 text-accent',
  geopolitics: 'bg-down/10 text-down',
};
const SENT_BORDER = { positive: 'border-l-up', negative: 'border-l-down', neutral: 'border-l-white/10' };
const INSTR = [
  { sym: 'EURUSD', label: 'EUR/USD' },
  { sym: 'XAUUSD', label: 'XAU/USD' },
  { sym: 'US100', label: 'US100' },
  { sym: 'US500', label: 'US500' },
];

function relTime(iso) {
  if (!iso) return '';
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}g`;
}

function Chip({ active, onClick, children, tone }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'chip cursor-pointer transition-colors',
        active ? tone || 'bg-accent/20 text-accent ring-1 ring-accent/40' : 'bg-white/5 text-term-muted hover:bg-white/10'
      )}
    >
      {children}
    </button>
  );
}

export default function NewsFeed({ data, loading, delay = 0, className }) {
  const [cat, setCat] = useState('all');
  const [coin, setCoin] = useState('all');
  const items = data?.items || [];

  const cats = useMemo(() => Object.keys(data?.byCategory || {}), [data]);
  const filtered = items.filter(
    (n) => (cat === 'all' || n.category === cat) && (coin === 'all' || (n.coins || []).includes(coin))
  );

  return (
    <Panel
      title="News"
      className={className}
      delay={delay}
      right={<StatusBadge stale={data?.stale} error={data?.error} live={!loading} />}
      bodyClassName="flex flex-col min-h-0"
    >
      {/* filtri */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] px-3 py-2">
        <Chip active={cat === 'all'} onClick={() => setCat('all')}>tutte</Chip>
        {cats.map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)} tone={`${CAT_COLOR[c]} ring-1 ring-white/10`}>
            {CAT_LABEL[c] || c}
          </Chip>
        ))}
        <span className="mx-1 h-3 w-px bg-white/10" />
        {INSTR.map((it) => (
          <Chip key={it.sym} active={coin === it.sym} onClick={() => setCoin(coin === it.sym ? 'all' : it.sym)}>
            {it.label}
          </Chip>
        ))}
      </div>

      {/* lista */}
      <div className="min-h-0 flex-1 overflow-y-auto scroll-thin">
        {filtered.length === 0 ? (
          <div className="px-3 py-8 text-center text-sm text-term-muted">
            {loading ? 'Carico…' : data?.error ? `Offline: ${data.error}` : 'Nessuna news per questo filtro.'}
          </div>
        ) : (
          filtered.map((n) => (
            <a
              key={n.id}
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cx('block border-b border-l-2 border-white/[0.04] px-3 py-2 transition-colors hover:bg-white/[0.04]', SENT_BORDER[n.sentiment])}
            >
              <div className="mb-0.5 flex items-center gap-2 text-[10px] text-term-muted">
                <span className={cx('chip', CAT_COLOR[n.category])}>{CAT_LABEL[n.category] || n.category}</span>
                <span>{n.source}</span>
                <span>· {relTime(n.publishedAt)} fa</span>
                {(n.coins || []).slice(0, 3).map((c) => (
                  <span key={c} className="rounded bg-white/5 px-1 font-mono text-[9px] text-term-text">{c}</span>
                ))}
              </div>
              <div className="text-sm leading-snug text-term-text">{n.title}</div>
            </a>
          ))
        )}
      </div>
    </Panel>
  );
}
