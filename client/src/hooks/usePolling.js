import { useEffect, useRef, useState } from 'react';
import { getJSON } from '../lib/api.js';

// Polling intelligente: fetch + ripetizione con setTimeout a catena (niente overlap).
// Intervalli differenziati per tipo di dato (calendario 60s, risk 30s, ecc.).
export function usePolling(path, intervalMs) {
  const [state, setState] = useState({ data: null, error: null, loading: true, lastUpdated: null });
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    let timer;
    const tick = async () => {
      try {
        const json = await getJSON(path);
        if (!aliveRef.current) return;
        setState({
          data: json,
          error: json && json.ok === false ? json.error : null,
          loading: false,
          lastUpdated: Date.now(),
        });
      } catch (e) {
        if (!aliveRef.current) return;
        setState((s) => ({ ...s, error: String(e.message || e), loading: false }));
      } finally {
        if (aliveRef.current) timer = setTimeout(tick, intervalMs);
      }
    };
    tick();
    return () => {
      aliveRef.current = false;
      clearTimeout(timer);
    };
  }, [path, intervalMs]);

  return state;
}
