// Rotte REST. Ogni endpoint e' un proxy verso un service; gli errori non rompono il
// client: rispondiamo con { ok:false, error } cosi' il pannello mostra "offline/stale".
import { Router } from 'express';
import { getCalendarView } from '../services/calendarService.js';
import { getBias } from '../services/biasEngine.js';
import { getRiskGauge } from '../services/riskGauge.js';
import { getSessionClock } from '../services/sessionClock.js';
import { getSnapshot, getInstrumentHistory } from '../services/pricesService.js';
import { getNewsView } from '../services/newsService.js';

const router = Router();

const wrap = (fn) => async (req, res) => {
  try {
    const data = await fn(req);
    res.json({ ok: true, ...data });
  } catch (err) {
    res.status(200).json({ ok: false, error: String(err.message || err) });
  }
};

router.get('/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

router.get('/calendar', wrap(() => getCalendarView()));
router.get('/bias', wrap(() => getBias()));
router.get('/risk', wrap(() => getRiskGauge()));
router.get('/sessions', wrap(async () => getSessionClock()));
router.get('/prices', wrap(async () => getSnapshot()));
router.get('/prices/:symbol/history', wrap(async (req) => ({ points: await getInstrumentHistory(req.params.symbol).then((r) => r.data) })));
router.get('/news', wrap(() => getNewsView()));

export default router;
