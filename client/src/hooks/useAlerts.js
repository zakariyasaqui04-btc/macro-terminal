import { useCallback, useEffect, useRef, useState } from 'react';

// Sistema di alert: notifiche browser X minuti prima di ogni evento high-impact +
// alert su movimenti di prezzo rapidi. Impostazioni persistite in localStorage.
const KEY = 'cnt_alerts_v1';
const DEFAULTS = { enabled: false, leadTimes: [15, 5, 1], priceAlerts: true, priceThresholdPct: 2 };

function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}

export function useAlerts({ events, coins }) {
  const supported = typeof window !== 'undefined' && 'Notification' in window;
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported');
  const [settings, setSettingsState] = useState(load);
  const [log, setLog] = useState([]);
  const firedRef = useRef(new Set());
  const priceRef = useRef({});

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(settings));
  }, [settings]);

  const setSettings = useCallback((patch) => setSettingsState((s) => ({ ...s, ...patch })), []);

  const notify = useCallback(
    (title, body, tag) => {
      setLog((l) => [{ title, body, ts: Date.now() }, ...l].slice(0, 20));
      if (supported && permission === 'granted') {
        try {
          new Notification(title, { body, tag });
        } catch {
          /* alcuni browser limitano le Notification fuori da user-gesture */
        }
      }
    },
    [supported, permission]
  );

  const requestPermission = useCallback(async () => {
    if (!supported) return 'unsupported';
    const p = await Notification.requestPermission();
    setPermission(p);
    if (p === 'granted') setSettings({ enabled: true });
    return p;
  }, [supported, setSettings]);

  // alert eventi: controlla i lead time ogni secondo
  useEffect(() => {
    if (!settings.enabled) return;
    const id = setInterval(() => {
      const now = Date.now();
      for (const e of events || []) {
        if (!e.timeUtc) continue;
        const mins = (new Date(e.timeUtc).getTime() - now) / 60000;
        for (const lead of settings.leadTimes) {
          // cattura l'attraversamento della soglia (finestra ~12s) → niente alert già passati al load
          if (mins <= lead && mins > lead - 0.2) {
            const key = `${e.id}@${lead}`;
            if (!firedRef.current.has(key)) {
              firedRef.current.add(key);
              notify(`⏰ ${lead} min · ${e.title}`, `${e.country} · ${e.rome?.timeLabel || ''} (Roma)`, key);
            }
          }
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [events, settings, notify]);

  // alert prezzo: movimento rapido oltre soglia in una finestra ~60s
  useEffect(() => {
    if (!settings.enabled || !settings.priceAlerts) return;
    const now = Date.now();
    for (const c of coins || []) {
      if (c.price == null) continue;
      const ref = priceRef.current[c.symbol];
      if (!ref) {
        priceRef.current[c.symbol] = { price: c.price, ts: now };
        continue;
      }
      const movePct = ((c.price - ref.price) / ref.price) * 100;
      if (Math.abs(movePct) >= settings.priceThresholdPct) {
        notify(
          `${movePct >= 0 ? '📈' : '📉'} ${c.symbol} ${movePct >= 0 ? '+' : ''}${movePct.toFixed(2)}%`,
          `${c.symbol} · mossa rapida`,
          `price-${c.symbol}-${Math.round(now / 60000)}`
        );
        priceRef.current[c.symbol] = { price: c.price, ts: now }; // reset + cooldown
      } else if (now - ref.ts > 60000) {
        priceRef.current[c.symbol] = { price: c.price, ts: now }; // scorri la baseline
      }
    }
  }, [coins, settings, notify]);

  const testNotify = useCallback(
    () => notify('🔔 Alert di prova', 'Le notifiche funzionano. Ti avviso prima degli eventi.', 'test'),
    [notify]
  );

  return { supported, permission, settings, setSettings, requestPermission, log, testNotify, setLog };
}
