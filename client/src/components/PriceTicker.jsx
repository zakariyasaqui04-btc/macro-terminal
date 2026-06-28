import { fmtInstr, fmtPct, cx } from '../lib/format.js';

const LABELS = { EURUSD: 'EUR/USD', XAUUSD: 'XAU/USD', US100: 'US100', US500: 'US500' };

// Ticker stile terminale: scorre gli strumenti + sessione attiva. Il contenuto è visibile
// anche se l'animazione CSS non gira (degrada a strip statica).
export default function PriceTicker({ coins, sessions }) {
  const items = [];
  for (const c of coins || []) {
    if (c.price == null) continue;
    items.push({ k: c.symbol, label: LABELS[c.symbol] || c.symbol, value: fmtInstr(c.price, c.decimals, c.unit), pct: c.changePct });
  }
  const active = (sessions?.sessions || []).filter((s) => s.active).map((s) => s.label).join(' · ');
  if (active) items.push({ k: 'sess', label: 'Sessione', value: active });

  if (!items.length) return null;

  const Row = ({ p }) =>
    items.map((it) => (
      <span key={p + it.k} className="mx-5 inline-flex items-center gap-2 text-sm">
        <span className="text-term-muted">{it.label}</span>
        <span className="tnum font-semibold text-term-bright">{it.value}</span>
        {it.pct != null && (
          <span className={cx('tnum', it.pct >= 0 ? 'text-up' : 'text-down')}>
            {it.pct >= 0 ? '▲' : '▼'} {fmtPct(it.pct)}
          </span>
        )}
        <span className="ml-3 text-white/15">•</span>
      </span>
    ));

  return (
    <div className="relative mx-auto max-w-[1080px] overflow-hidden rounded-full border border-white/10 bg-white/[0.03] py-2 backdrop-blur">
      <div className="flex w-max animate-marquee whitespace-nowrap will-change-transform">
        <Row p="a" />
        <Row p="b" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-term-bg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-term-bg to-transparent" />
    </div>
  );
}
