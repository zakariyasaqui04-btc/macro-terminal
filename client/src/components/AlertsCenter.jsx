import Panel from './Panel.jsx';
import { cx } from '../lib/format.js';

const LEADS = [15, 5, 1];
const THRESHOLDS = [1, 2, 3, 5];

function relTime(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s fa`;
  if (s < 3600) return `${Math.floor(s / 60)}m fa`;
  return `${Math.floor(s / 3600)}h fa`;
}

function Toggle({ on, onClick, label }) {
  return (
    <button type="button" onClick={onClick} className="group flex items-center gap-2.5 text-sm text-term-text">
      <span
        className={cx(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300',
          on ? 'bg-up/80' : 'bg-white/12 ring-1 ring-inset ring-white/10'
        )}
      >
        <span
          className={cx(
            'absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all duration-300',
            on ? 'left-6' : 'left-1'
          )}
        />
      </span>
      <span className="select-none">{label}</span>
    </button>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'chip cursor-pointer transition-colors',
        active ? 'bg-accent/20 text-accent ring-1 ring-accent/40' : 'bg-white/5 text-term-muted hover:bg-white/10'
      )}
    >
      {children}
    </button>
  );
}

export default function AlertsCenter({ alerts, delay = 0, className }) {
  const { supported, permission, settings, setSettings, requestPermission, log, testNotify } = alerts;
  const granted = permission === 'granted';

  const toggleLead = (n) => {
    const has = settings.leadTimes.includes(n);
    setSettings({ leadTimes: has ? settings.leadTimes.filter((x) => x !== n) : [...settings.leadTimes, n].sort((a, b) => b - a) });
  };

  return (
    <Panel
      title="Allerte"
      className={className}
      delay={delay}
      right={
        <span className={cx('chip', settings.enabled ? 'bg-up/10 text-up ring-1 ring-up/30' : 'bg-white/5 text-term-muted')}>
          ● {settings.enabled ? 'attive' : 'spente'}
        </span>
      }
      bodyClassName="p-3 flex flex-col gap-3"
    >
      {/* interruttore principale — sempre visibile, sempre funzionante */}
      <Toggle on={settings.enabled} onClick={() => setSettings({ enabled: !settings.enabled })} label={settings.enabled ? 'Allerte attive' : 'Allerte in pausa'} />

      {/* stato notifiche browser (separato dall'interruttore) */}
      {settings.enabled && supported && !granted && (
        <button
          type="button"
          onClick={requestPermission}
          className="rounded-tile bg-accent/15 px-3 py-1.5 text-xs font-semibold text-accent ring-1 ring-accent/40 transition-colors hover:bg-accent/25"
        >
          🔔 Abilita le notifiche del browser
        </button>
      )}
      {settings.enabled && !supported && (
        <p className="text-[11px] text-term-muted">Notifiche browser non supportate · gli alert restano nel log qui sotto.</p>
      )}
      {settings.enabled && supported && permission === 'denied' && (
        <p className="text-[11px] text-down/80">Notifiche bloccate dal browser · gli alert restano nel log qui sotto.</p>
      )}

      {/* lead time eventi */}
      <div className={cx(!settings.enabled && 'pointer-events-none opacity-40')}>
        <div className="mb-1.5 text-[11px] uppercase tracking-wide text-term-muted">Avvisami prima dell'evento</div>
        <div className="flex flex-wrap gap-1.5">
          {LEADS.map((n) => (
            <Chip key={n} active={settings.leadTimes.includes(n)} onClick={() => toggleLead(n)}>
              {n} min
            </Chip>
          ))}
        </div>
      </div>

      {/* alert prezzo */}
      <div className={cx(!settings.enabled && 'pointer-events-none opacity-40')}>
        <Toggle on={settings.priceAlerts} onClick={() => setSettings({ priceAlerts: !settings.priceAlerts })} label="Mosse rapide di prezzo" />
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-term-muted">soglia</span>
          {THRESHOLDS.map((n) => (
            <Chip key={n} active={settings.priceThresholdPct === n} onClick={() => setSettings({ priceThresholdPct: n })}>
              ±{n}%
            </Chip>
          ))}
        </div>
      </div>

      {settings.enabled && granted && (
        <button type="button" onClick={testNotify} className="self-start text-xs text-info underline-offset-2 hover:underline">
          Invia notifica di prova
        </button>
      )}

      {/* log */}
      <div className="mt-auto border-t border-white/[0.06] pt-2">
        <div className="mb-1 text-[11px] uppercase tracking-wide text-term-muted">Ultime allerte</div>
        {log.length === 0 ? (
          <div className="text-xs text-term-muted">Nessuna allerta ancora.</div>
        ) : (
          <div className="max-h-24 space-y-1 overflow-y-auto scroll-thin">
            {log.map((a, i) => (
              <div key={i} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-term-text">{a.title}</span>
                <span className="shrink-0 text-term-muted">{relTime(a.ts)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Panel>
  );
}
