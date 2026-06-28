import { useEffect, useRef, useState } from 'react';
import { wsUrl, getJSON } from '../lib/api.js';

// Prezzi live via WebSocket (con reconnect a backoff). Calcola la direzione del tick
// (up/down) per il flash verde/rosso. Fallback REST se il WS non e' disponibile.
export function useLivePrices() {
  const [coins, setCoins] = useState([]);
  const [connected, setConnected] = useState(false);
  const [feedStatus, setFeedStatus] = useState('init');
  const prevRef = useRef({}); // symbol -> { price, seq, dir }

  function apply(snapshot) {
    if (!snapshot || !Array.isArray(snapshot.coins)) return;
    setFeedStatus(snapshot.feedStatus || 'init');
    const mapped = snapshot.coins.map((c) => {
      const prev = prevRef.current[c.symbol];
      let dir = prev?.dir || 'flat';
      let seq = prev?.seq || 0;
      if (prev && c.price != null && prev.price != null) {
        if (c.price > prev.price) {
          dir = 'up';
          seq = prev.seq + 1;
        } else if (c.price < prev.price) {
          dir = 'down';
          seq = prev.seq + 1;
        }
      }
      prevRef.current[c.symbol] = { price: c.price, seq, dir };
      return { ...c, dir, seq };
    });
    setCoins(mapped);
  }

  useEffect(() => {
    let ws;
    let closed = false;
    let retry = 1000;
    let pollTimer;

    // fallback: se il WS tarda, intanto mostra lo snapshot REST
    getJSON('/api/prices').then(apply).catch(() => {});

    const startPollFallback = () => {
      clearInterval(pollTimer);
      pollTimer = setInterval(() => getJSON('/api/prices').then(apply).catch(() => {}), 5000);
    };

    const connect = () => {
      try {
        ws = new WebSocket(wsUrl('/ws'));
      } catch {
        startPollFallback();
        return;
      }
      ws.onopen = () => {
        setConnected(true);
        retry = 1000;
        clearInterval(pollTimer);
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'prices') apply(msg.data);
        } catch {
          /* ignora */
        }
      };
      ws.onclose = () => {
        setConnected(false);
        if (closed) return;
        startPollFallback();
        setTimeout(connect, retry);
        retry = Math.min(retry * 2, 15000);
      };
      ws.onerror = () => {
        try {
          ws.close();
        } catch {
          /* noop */
        }
      };
    };
    connect();

    return () => {
      closed = true;
      clearInterval(pollTimer);
      try {
        ws && ws.close();
      } catch {
        /* noop */
      }
    };
  }, []);

  return { coins, connected, feedStatus };
}
