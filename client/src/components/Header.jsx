import { DateTime } from 'luxon';
import { motion } from 'framer-motion';
import { useNow, splitDelta } from '../hooks/useNow.js';
import { cx } from '../lib/format.js';

const pad = (n) => String(n).padStart(2, '0');

export default function Header({ connected, opActive, next }) {
  const now = useNow(1000);
  const rome = DateTime.fromMillis(now).setZone('Europe/Rome');

  let countdown = null;
  if (next) {
    const ms = new Date(next.timeUtc).getTime() - now;
    const { d, h, m, s, past } = splitDelta(ms);
    const imm = !past && ms <= 15 * 60 * 1000;
    countdown = (
      <div className={cx('hidden items-center gap-2 rounded-full px-3 py-1 text-xs ring-1 md:flex', imm ? 'animate-pulse bg-down/10 text-down ring-down/30' : 'bg-white/5 text-term-text ring-white/10')}>
        <span className="text-accent">⏱</span>
        <span className="hidden max-w-[150px] truncate text-term-muted lg:inline">{next.title}</span>
        <span className="tnum font-semibold">{past ? 'LIVE' : `${d > 0 ? d + 'g ' : ''}${pad(h)}:${pad(m)}:${pad(s)}`}</span>
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <motion.div
        initial={{ y: -12 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="glass mx-auto flex max-w-[1600px] items-center justify-between gap-3 rounded-glass px-3.5 py-2.5"
      >
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-tile bg-accent/15 text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-accent/40">
            <span className="text-base font-bold">◈</span>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-term-bright sm:text-base">
              MACRO <span className="text-accent">TERMINAL</span>
            </h1>
            <p className="-mt-0.5 text-[10px] uppercase tracking-[0.16em] text-term-muted">FX · indici · oro · ora di Roma</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {countdown}
          <span className={cx('chip hidden sm:inline-flex', opActive ? 'bg-info/15 text-info ring-1 ring-info/30' : 'bg-white/5 text-term-muted')}>
            ● {opActive ? 'finestra 13–22' : 'fuori finestra'}
          </span>
          <span className={cx('chip ring-1', connected ? 'bg-up/10 text-up ring-up/30' : 'bg-down/10 text-down ring-down/30')}>
            <span className={cx('h-1.5 w-1.5 rounded-full', connected ? 'animate-pulse bg-up' : 'bg-down')} />
            {connected ? 'LIVE' : 'OFF'}
          </span>
          <div className="text-right">
            <div className="tnum text-base font-bold leading-none text-term-bright">{rome.toFormat('HH:mm:ss')}</div>
            <div className="text-[10px] text-term-muted">Roma · {rome.toFormat('dd LLL')}</div>
          </div>
        </div>
      </motion.div>
    </header>
  );
}
