import { cx } from '../lib/format.js';

// Stato fonte dati: live (verde) / stale (ambra) / offline (rosso).
// Robustezza: un pannello "stale/offline" non rompe il resto della dashboard.
export function StatusBadge({ stale, error, live, label }) {
  let tone = 'live';
  if (error) tone = 'offline';
  else if (stale) tone = 'stale';

  const map = {
    live: { c: 'text-up bg-up/10', dot: 'bg-up', t: label || 'LIVE' },
    stale: { c: 'text-accent bg-accent/10', dot: 'bg-accent', t: label || 'STALE' },
    offline: { c: 'text-down bg-down/10', dot: 'bg-down', t: label || 'OFFLINE' },
  };
  const s = map[live === false && !error && !stale ? 'stale' : tone];

  return (
    <span className={cx('chip', s.c)} title={error || ''}>
      <span className={cx('h-1.5 w-1.5 rounded-full', s.dot, tone === 'live' && 'animate-pulse')} />
      {s.t}
    </span>
  );
}

// Etichetta correlazione cross-asset.
export function CorrBadge({ correlation }) {
  const inverse = correlation === 'inverse';
  return (
    <span
      className={cx('chip', inverse ? 'bg-down/10 text-down' : 'bg-info/10 text-info')}
      title={inverse ? 'Correlazione inversa col rischio (indici/EUR)' : 'Correlazione diretta col rischio (indici/EUR)'}
    >
      {inverse ? '⇅ inversa' : '⇈ diretta'}
    </span>
  );
}
