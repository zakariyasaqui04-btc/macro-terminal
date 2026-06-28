import GlassCard from './GlassCard.jsx';
import { cx } from '../lib/format.js';

// Pannello = superficie liquid-glass + header (titolo + slot destro).
export default function Panel({ title, icon, right, className, bodyClassName, glow, delay = 0, children }) {
  return (
    <GlassCard className={cx('overflow-hidden', className)} glow={glow} delay={delay} tilt={false}>
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3.5 py-2.5">
        <h2 className="panel-title flex items-center gap-1.5">
          {icon && <span className="text-term-muted/80">{icon}</span>}
          {title}
        </h2>
        <div className="flex items-center gap-2">{right}</div>
      </div>
      <div className={cx('min-h-0 flex-1', bodyClassName)}>{children}</div>
    </GlassCard>
  );
}
