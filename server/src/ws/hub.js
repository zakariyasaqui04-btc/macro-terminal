// Hub WebSocket: spinge lo snapshot prezzi live ai client ~1 volta/sec. Il countdown
// e il clock il client li ricalcola localmente (efficiente, niente messaggi al secondo).
import { WebSocketServer } from 'ws';
import { getSnapshot } from '../services/pricesService.js';

export function attachWs(server, path = '/ws') {
  const wss = new WebSocketServer({ server, path });

  wss.on('connection', (ws) => {
    // saluto + snapshot iniziale immediato
    safeSend(ws, { type: 'hello', serverTimeUtc: new Date().toISOString() });
    safeSend(ws, { type: 'prices', data: getSnapshot() });

    ws.on('error', () => {});
  });

  // broadcast periodico dei prezzi
  const timer = setInterval(() => {
    if (wss.clients.size === 0) return;
    const payload = JSON.stringify({ type: 'prices', data: getSnapshot() });
    for (const ws of wss.clients) {
      if (ws.readyState === ws.OPEN) {
        try {
          ws.send(payload);
        } catch {
          /* noop */
        }
      }
    }
  }, 1000);

  wss.on('close', () => clearInterval(timer));
  return wss;
}

function safeSend(ws, obj) {
  try {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(obj));
  } catch {
    /* noop */
  }
}
