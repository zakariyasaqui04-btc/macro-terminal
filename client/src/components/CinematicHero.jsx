import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { useNow, splitDelta } from '../hooks/useNow.js';
import PriceTicker from './PriceTicker.jsx';
import { fmtInstr, fmtPct, changeClass, cx } from '../lib/format.js';

const pad = (n) => String(n).padStart(2, '0');
const EASE = [0.16, 1, 0.3, 1];
const LABELS = { EURUSD: 'EUR/USD', XAUUSD: 'XAU/USD', US100: 'US100', US500: 'US500' };

export default function CinematicHero({ next, coins, sessions, loading, error }) {
  const reduce = useReducedMotion();
  const now = useNow(1000);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, -130]);
  const fade = useTransform(scrollY, [0, 460], [1, 0]);

  const hasNext = !!next;
  const ms = hasNext ? new Date(next.timeUtc).getTime() - now : 0;
  const { d, h, m, s, past } = splitDelta(ms);
  const imminent = hasNext && !past && ms <= 15 * 60 * 1000;
  const soon = hasNext && !past && ms <= 60 * 60 * 1000;
  const primary = (coins || []).find((c) => c.symbol === 'EURUSD');

  return (
    <section className="relative flex min-h-[82vh] flex-col items-center justify-center overflow-hidden px-4 pt-8 text-center">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[38%] h-[68vh] w-[68vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-[130px]" />

      <motion.div style={reduce ? undefined : { y, opacity: fade }} className="relative z-10 flex w-full flex-col items-center">
        <motion.div initial={reduce ? false : { y: 18 }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mb-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-term-muted">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-accent/60" />
          Macro Terminal
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-accent/60" />
        </motion.div>

        {hasNext ? (
          // ====== Modalità EVENTO: countdown gigante ======
          <>
            <motion.div initial={reduce ? false : { y: 18 }} animate={{ y: 0 }} transition={{ duration: 0.6, delay: 0.05, ease: EASE }} className="mb-3 text-xs uppercase tracking-[0.22em] text-accent/90">
              ● Prossimo evento high-impact
            </motion.div>
            <motion.h1 initial={reduce ? false : { y: 22 }} animate={{ y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }} className="max-w-4xl text-2xl font-semibold leading-tight text-term-bright sm:text-4xl md:text-5xl">
              <span className="mr-3 inline-block rounded-xl bg-white/5 px-3 py-1 align-middle font-mono text-lg text-accent ring-1 ring-white/10 sm:text-2xl">{next.country || '—'}</span>
              {next.title}
            </motion.h1>
            <motion.div
              initial={reduce ? false : { scale: 0.965 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
              className={cx('tnum mt-7 w-full max-w-full overflow-hidden font-bold leading-none tracking-tight', past ? 'text-term-muted' : imminent ? 'text-down' : soon ? 'text-accent' : 'text-term-bright', imminent && 'animate-pulse')}
              style={{ fontSize: 'clamp(3rem, 13vw, 10.5rem)' }}
            >
              {past ? (
                'IN USCITA'
              ) : (
                <>
                  {d > 0 && <span>{d}g </span>}
                  {pad(h)}
                  <span className="text-term-muted/40">:</span>
                  {pad(m)}
                  <span className="text-term-muted/40">:</span>
                  {pad(s)}
                </>
              )}
            </motion.div>
            <motion.div initial={reduce ? false : { y: 16 }} animate={{ y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease: EASE }} className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-term-muted">
              <span className="tnum text-term-text">🕐 {next.rome?.timeLabel} · {next.rome?.dayLabel} (Roma)</span>
              {next.forecast && <span>cons. <b className="tnum text-term-text">{next.forecast}</b></span>}
              {next.previous && <span>prec. <b className="tnum text-term-text">{next.previous}</b></span>}
              {next.inOperationalWindow && <span className="chip bg-info/10 text-info ring-1 ring-info/25">finestra 13–22</span>}
            </motion.div>
          </>
        ) : (
          // ====== Modalità MERCATO: EUR/USD live gigante ======
          <>
            <motion.div initial={reduce ? false : { y: 18 }} animate={{ y: 0 }} transition={{ duration: 0.6, delay: 0.05, ease: EASE }} className="mb-3 text-xs uppercase tracking-[0.22em] text-term-muted">
              {loading ? 'Carico…' : error ? 'Calendario offline' : 'Nessun evento high-impact imminente'}
            </motion.div>
            <motion.h1 initial={reduce ? false : { y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: EASE }} className="text-lg font-medium text-term-muted sm:text-xl">
              EUR <span className="text-term-text">/ USD</span> · live
            </motion.h1>
            <motion.div initial={reduce ? false : { scale: 0.965 }} animate={{ scale: 1 }} transition={{ duration: 0.7, delay: 0.14, ease: EASE }} className="tnum mt-4 w-full max-w-full overflow-hidden font-bold leading-none tracking-tight text-term-bright" style={{ fontSize: 'clamp(3rem, 12vw, 9.5rem)' }}>
              {primary?.price != null ? fmtInstr(primary.price, primary.decimals, primary.unit) : '—'}
            </motion.div>
            {primary?.changePct != null && (
              <div className={cx('tnum mt-3 text-base sm:text-lg', changeClass(primary.changePct))}>
                {primary.changePct >= 0 ? '▲' : '▼'} {fmtPct(primary.changePct)} <span className="text-term-muted">oggi</span>
              </div>
            )}
            <div className="mt-6 flex items-start justify-center gap-7 sm:gap-10">
              {['XAUUSD', 'US100', 'US500'].map((sym) => {
                const c = (coins || []).find((x) => x.symbol === sym);
                return (
                  <div key={sym} className="text-center">
                    <div className="text-[11px] uppercase tracking-wide text-term-muted">{LABELS[sym]}</div>
                    <div className="tnum text-base font-semibold text-term-bright sm:text-lg">{c?.price != null ? fmtInstr(c.price, c.decimals, c.unit) : '—'}</div>
                    {c?.changePct != null && <div className={cx('tnum text-xs', changeClass(c.changePct))}>{fmtPct(c.changePct)}</div>}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </motion.div>

      <div className="absolute inset-x-0 bottom-7 z-10 px-4">
        <PriceTicker coins={coins} sessions={sessions} />
      </div>

      <motion.div aria-hidden className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-lg text-term-muted/50" animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
        ⌄
      </motion.div>
    </section>
  );
}
