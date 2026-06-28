// Adapter live prezzi crypto — WebSocket pubblico Crypto.com (KEYLESS).
//
// URL: wss://stream.crypto.com/exchange/v1/market
// Canale: ticker.{INSTRUMENT}  (es. ticker.BTC_EUR) — instrument in EUR.
// Rate limit: WS pubblico; nessuna key. Best practice: attendere ~1s dopo l'open prima
//            di sottoscrivere, e rispondere agli heartbeat (qui sotto).
// Strategia robusta: usiamo SOLO il last price `a` del ticker; la variazione % la
//            ricalcola il service rispetto all'open 24h preso da CoinGecko, cosi' non
//            dipendiamo dalla semantica (ambigua) del campo change del ticker.
import WebSocket from 'ws';

const WS_URL = 'wss://stream.crypto.com/exchange/v1/market';

export function createCryptoComFeed({ instruments, onTick, onStatus = () => {} }) {
  let ws = null;
  let closed = false;
  let reconnectDelay = 1000;
  let subTimer = null;

  function connect() {
    ws = new WebSocket(WS_URL);

    ws.on('open', () => {
      onStatus('connected');
      reconnectDelay = 1000;
      subTimer = setTimeout(subscribe, 1200); // attesa consigliata pre-subscribe
    });

    ws.on('message', (buf) => {
      let msg;
      try {
        msg = JSON.parse(buf.toString());
      } catch {
        return;
      }
      // Heartbeat: va rimbalzato o il server chiude la connessione.
      if (msg.method === 'public/heartbeat') {
        safeSend({ id: msg.id, method: 'public/respond-heartbeat' });
        return;
      }
      const result = msg.result;
      if (result && result.channel === 'ticker' && Array.isArray(result.data)) {
        const inst = result.instrument_name || result.subscription?.split('.')[1];
        for (const d of result.data) {
          const price = Number(d.a); // last trade price
          if (inst && Number.isFinite(price)) {
            onTick({ cdc: inst, price, tsMs: Number(d.t) || Date.now() });
          }
        }
      }
    });

    ws.on('close', () => {
      onStatus('disconnected');
      scheduleReconnect();
    });
    ws.on('error', () => {
      onStatus('error'); // 'close' seguira' e farà partire il reconnect
    });
  }

  function subscribe() {
    const channels = instruments.map((i) => `ticker.${i}`);
    safeSend({ id: Date.now(), method: 'subscribe', params: { channels }, nonce: Date.now() });
  }

  function safeSend(obj) {
    try {
      if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
    } catch {
      /* ignora: il reconnect gestira' */
    }
  }

  function scheduleReconnect() {
    if (closed) return;
    clearTimeout(subTimer);
    setTimeout(connect, reconnectDelay);
    reconnectDelay = Math.min(reconnectDelay * 2, 30000); // backoff esponenziale
  }

  connect();

  return {
    stop() {
      closed = true;
      clearTimeout(subTimer);
      try {
        ws?.close();
      } catch {
        /* noop */
      }
    },
  };
}

export const meta = { name: 'cryptocom-ws', keyless: true };
