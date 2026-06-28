// Formattazione: prezzi crypto in EUR (locale it-IT), percentuali, classi colore.
const eur = (min, max) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: min, maximumFractionDigits: max });

export function fmtEur(n) {
  if (n == null || !Number.isFinite(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1) return eur(2, 2).format(n);
  return eur(4, 6).format(n); // alt sotto 1€: piu' decimali
}

export function fmtNum(n, frac = 2) {
  if (n == null || !Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('it-IT', { minimumFractionDigits: frac, maximumFractionDigits: frac }).format(n);
}

// Prezzo strumento con decimali/unità per tipo (EUR/USD 4 dec, oro $ 2 dec, indici 2 dec).
export function fmtInstr(value, decimals = 2, unit = '') {
  if (value == null || !Number.isFinite(value)) return '—';
  const n = new Intl.NumberFormat('it-IT', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
  return unit === '$' ? `$${n}` : n;
}

export function fmtPct(n) {
  if (n == null || !Number.isFinite(n)) return '—';
  const s = n >= 0 ? '+' : '';
  return `${s}${n.toFixed(2)}%`;
}

export function changeClass(n) {
  if (n == null || !Number.isFinite(n)) return 'text-term-muted';
  if (n > 0) return 'text-up';
  if (n < 0) return 'text-down';
  return 'text-term-muted';
}

export function cx(...parts) {
  return parts.filter(Boolean).join(' ');
}
