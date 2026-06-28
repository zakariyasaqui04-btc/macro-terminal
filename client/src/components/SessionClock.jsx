import { DateTime } from 'luxon';
import Panel from './Panel.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { useNow } from '../hooks/useNow.js';
import { cx } from '../lib/format.js';

export default function SessionClock({ data, loading, delay = 0, className }) {
  const now = useNow(1000);
  const rome = DateTime.fromMillis(now).setZone('Europe/Rome');
  const hourFrac = rome.hour + rome.minute / 60 + rome.second / 3600;
  const nowLeft = (hourFrac / 24) * 100;

  const sessions = data?.sessions || [];
  const ow = data?.operationalWindow || { startHour: 13, endHour: 22, label: '13:00–22:00', active: false };
  const opLeft = (ow.startHour / 24) * 100;
  const opWidth = ((ow.endHour - ow.startHour) / 24) * 100;

  return (
    <Panel
      title="Sessioni"
      className={className}
      delay={delay}
      right={
        <>
          {data?.overlapActive && <span className="chip bg-up/15 text-up ring-1 ring-up/30">overlap LDN·NY</span>}
          <StatusBadge live={!loading} stale={loading} label={ow.active ? 'OPERATIVA' : 'fuori finestra'} />
        </>
      }
      bodyClassName="p-3 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="tnum text-3xl font-bold leading-none text-term-bright">{rome.toFormat('HH:mm:ss')}</div>
          <div className="mt-0.5 text-xs capitalize text-term-muted">{rome.toFormat('cccc dd LLLL yyyy')}</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {sessions.map((s) => (
            <div
              key={s.key}
              className={cx(
                'rounded-tile border px-2.5 py-1 text-center transition-transform hover:-translate-y-0.5',
                s.active ? 'border-up/40 bg-up/10 text-up shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]' : 'glass-tile text-term-muted'
              )}
            >
              <div className="flex items-center gap-1 text-xs font-semibold">
                {s.active && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-up shadow-[0_0_8px_rgba(35,211,154,0.8)]" />}
                {s.label}
              </div>
              <div className="tnum text-[10px] opacity-80">
                {s.openRome}–{s.closeRome}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* timeline 24h con finestra operativa + marker "adesso" */}
      <div>
        <div className="relative h-7 w-full overflow-hidden rounded-tile bg-white/5 ring-1 ring-inset ring-white/5">
          <div
            className="absolute top-0 h-full bg-info/15 ring-1 ring-inset ring-info/30"
            style={{ left: `${opLeft}%`, width: `${opWidth}%` }}
            title={`Finestra operativa ${ow.label} (Roma)`}
          />
          {[6, 12, 18].map((hh) => (
            <div key={hh} className="absolute top-0 h-full w-px bg-white/10" style={{ left: `${(hh / 24) * 100}%` }} />
          ))}
          <div
            className="absolute top-0 z-10 h-full w-0.5 bg-accent shadow-[0_0_10px_rgba(255,176,32,0.95)]"
            style={{ left: `${nowLeft}%` }}
          />
        </div>
        <div className="tnum mt-1 flex justify-between text-[10px] text-term-muted">
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span className="text-info">{ow.label} (Roma)</span>
          <span>18</span>
          <span>24</span>
        </div>
      </div>
    </Panel>
  );
}
