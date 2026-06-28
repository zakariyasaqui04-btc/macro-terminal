// Bootstrap backend: Express (REST proxy) + WebSocket (prezzi live).
// Le API key restano qui (config.js le legge dal .env). Niente segreti verso il client.
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import apiRouter from './routes/api.js';
import { attachWs } from './ws/hub.js';
import { initPrices, stopPrices } from './services/pricesService.js';

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json());

app.use('/api', apiRouter);
app.get('/', (req, res) =>
  res.json({ name: 'crypto-news-terminal', status: 'ok', endpoints: ['/api/health', '/api/calendar', '/api/bias', '/api/risk', '/api/prices', '/api/sessions', 'ws:/ws'] })
);

const server = http.createServer(app);
attachWs(server, '/ws');

server.listen(config.port, () => {
  console.log(`[server] in ascolto su http://localhost:${config.port}`);
  console.log(`[server] calendario=${config.calendar.provider}  cross-asset=${config.crossAsset.provider}`);
  // avvia lo stato prezzi (polling Yahoo per forex/indici/oro)
  initPrices().catch((e) => console.warn('[prices] init parziale:', e.message));
});

function shutdown() {
  console.log('\n[server] arresto…');
  stopPrices();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
