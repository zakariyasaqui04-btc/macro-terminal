# Crypto News Terminal — dashboard high-impact per trading crypto

Dashboard **stile terminale di trading** che aggrega in tempo reale news/dati ad alto
impatto sulle crypto, per un trader retail attivo (crypto in **EUR** + **XAU/USD**).
In un colpo d'occhio: *cosa sta per uscire, quanto manca, e che bias direzionale implica
sul rischio.*

**Personalizzazione fissa:**
- Tutti gli orari in **ora di Roma** (Europe/Rome, DST automatico).
- Prezzi crypto in **EUR**; USD solo per oro (XAU/USD) e DXY.
- Asset tracciati: **BTC, ETH, SOL, UNI**.
- Finestra operativa evidenziata: **13:00–22:00 Roma**.

> ⚙️ **Gira subito senza nessuna API key.** Le fonti di default sono tutte keyless
> (Forex Factory, Yahoo Finance, CoinGecko, Crypto.com). Le key servono solo per
> attivare gli adapter alternativi (vedi sotto).

---

## Avvio rapido (comando unico)

```bash
# dalla cartella del progetto
npm run install:all     # installa root + server + client
npm run dev             # avvia backend (4000) + frontend (5173) insieme
```

Apri **http://localhost:5173**. Il backend è su `http://localhost:4000` (il frontend lo
raggiunge via proxy Vite, niente CORS da gestire in dev).

Requisiti: **Node.js ≥ 18** (testato su Node 24).

---

## I 5 moduli MVP

| # | Modulo | Cosa fa | Fonte default (keyless) |
|---|--------|---------|--------------------------|
| 1 | **Calendario economico high-impact** ⭐ | Solo eventi high-impact in ora di Roma, raggruppati per giorno, con consensus/previous/actual, finestra 13–22 e USD evidenziati. **Countdown live** prominente al prossimo evento. | Forex Factory XML |
| 2 | **Bias engine** | Lettura direzionale euristica: evento di riferimento + direzione DXY → bias long/short/neutro/misto. Modalità *pre-release* (asimmetria condizionale) e *post-release* (actual vs consensus). | — (combina calendario + DXY) |
| 3 | **Risk gauge cross-asset** | Tiles DXY / Nasdaq / VIX / US10Y / Oro / WTI con valore, variazione % e **correlazione annotata** (inversa/diretta) rispetto alla crypto. | Yahoo Finance |
| 4 | **Prezzi live EUR** | BTC/ETH/SOL/UNI in EUR: prezzo, var % giornaliera, mini-grafico, flash verde/rosso sul tick. Live via **WebSocket**. | CoinGecko + Crypto.com WS |
| 5 | **Session clock** | Sessioni Sydney/Tokyo/Londra/NY in ora di Roma, sessione attiva evidenziata, overlap Londra–NY, timeline 24h con banda finestra operativa 13–22. | — (calcolo locale, luxon) |

---

## Stack

- **Backend:** Node.js + Express (aggregatore/proxy). API key **solo lato server**.
- **Realtime:** WebSocket (`ws`) per i prezzi live.
- **Frontend:** React + Vite + Tailwind CSS.
- **Grafici:** `lightweight-charts` (TradingView).
- **Animazioni:** Framer Motion.
- **Cache:** `node-cache` (obbligatoria, TTL differenziati).
- **Fuso orario:** `luxon` (conversione a Europe/Rome).

---

## Architettura

```
crypto-news-terminal/
├─ package.json            # script unico: npm run dev (concurrently)
├─ .env.example            # template chiavi (copia in server/.env)
├─ server/                 # backend — qui vivono le API key
│  └─ src/
│     ├─ index.js          # Express + WebSocket
│     ├─ config.js         # env, asset, sessioni, regole bias
│     ├─ cache.js          # node-cache + fallback "stale" (circuit breaker leggero)
│     ├─ adapters/         # ⬅ pattern adapter: una fonte = un file
│     │  ├─ calendar/      #    forexFactory.js (default) | fmp.js
│     │  ├─ crossAsset/    #    yahoo.js (default) | twelveData.js
│     │  ├─ crypto/        #    coingecko.js + cryptocomWs.js
│     │  └─ macro/         #    fred.js (Fase 2)
│     ├─ services/         # logica: calendario, bias, risk, prezzi, sessioni
│     ├─ routes/api.js     # endpoint REST
│     └─ ws/hub.js         # broadcast prezzi ~1s
└─ client/                 # frontend React/Vite/Tailwind
   └─ src/components/       # un componente per pannello
```

### Regole rispettate
1. **API key solo lato server** — lette in `server/src/config.js`, mai esposte al client. `.env` è gitignorato.
2. **Pattern adapter** — ogni fonte dietro un'interfaccia uniforme; cambi fonte cambiando **un solo valore** nel `.env` (es. `CALENDAR_PROVIDER`). Fallback automatico a keyless se manca la key.
3. **Cache aggressiva** — TTL: prezzi 15s, cross-asset 45s, calendario 10min, macro 1h. Se una fonte cade, si serve l'ultimo valore buono marcato **stale**.
4. **Polling intelligente** — WebSocket per i prezzi; polling differenziato (calendario 60s, risk 30s, bias 60s, sessioni 30s).
5. **Errori robusti** — ogni pannello mostra badge **LIVE / STALE / OFFLINE** senza rompere il resto.

---

## Configurazione fonti (opzionale — per usare le key)

Copia `.env.example` in `server/.env` e compila solo ciò che vuoi attivare. Poi cambia il
`*_PROVIDER` corrispondente.

| Variabile | Fonte | Free tier / rate limit | Dove ottenerla |
|-----------|-------|------------------------|----------------|
| `CALENDAR_PROVIDER=forexfactory` | Forex Factory XML | keyless, feed pubblico | — (default) |
| `CALENDAR_PROVIDER=fmp` + `FMP_API_KEY` | Financial Modeling Prep | ~250 req/giorno · **include l'actual** → bias post-release completo | financialmodelingprep.com |
| `CROSS_ASSET_PROVIDER=yahoo` | Yahoo Finance | keyless, non ufficiale | — (default) |
| `CROSS_ASSET_PROVIDER=twelvedata` + `TWELVE_DATA_API_KEY` | Twelve Data | ~800 req/giorno, 8/min | twelvedata.com |
| `COINGECKO_API_KEY` (opzionale) | CoinGecko | keyless ~5-15/min · Demo key ~30/min | coingecko.com/api |
| `FRED_API_KEY` (Fase 2) | FRED (Fed) | gratis, generoso | fred.stlouisfed.org |

> **Nota sulla porta:** in locale `server/.env` è la fonte di verità (`override:true`), così
> la porta del backend è deterministica anche se l'ambiente inietta un `PORT` diverso. In
> produzione (nessun `.env`) vincono le variabili reali dell'host.

---

## Moduli Fase 2 (tutti keyless di default)

| Modulo | Cosa fa | Fonte default |
|--------|---------|---------------|
| **Fear & Greed** | Gauge sentiment 0-100 + delta + sparkline 30 giorni | alternative.me (keyless) |
| **Derivati** | Funding rate 8h + open interest (ΔOI) + **liquidazioni live** (long/short, finestra 5 min) | Binance Futures pubblico (keyless) |
| **News feed** | Aggregatore multi-fonte, filtrabile per **categoria** (macro/regolam./hack/flussi) e per **coin**, con sentiment | RSS (keyless) · CryptoPanic con key |
| **Alert** | Notifiche browser X min prima di ogni evento high-impact (15/5/1) + alert su mosse rapide di prezzo | locale (Notification API) |

> Funding/OI/liquidazioni usano l'endpoint pubblico Binance `fapi`, che **può essere geo-bloccato**
> (HTTP 451) in alcune regioni: in quel caso il pannello mostra "offline" senza rompere il resto.

## Endpoint REST (debug)

`GET /api/health` · `/api/calendar` · `/api/bias` · `/api/risk` · `/api/prices` ·
`/api/prices/:symbol/history` · `/api/sessions` · `/api/fear-greed` · `/api/derivatives` ·
`/api/news` — WebSocket prezzi su `ws://localhost:4000/ws`.

---

## Note

- ⚠️ I dati sono a scopo informativo, **non sono consigli finanziari**. Il bias engine è
  un'euristica di contesto, non un segnale operativo.
- Il calendario keyless (Forex Factory) **non fornisce l'actual**: il bias gira in modalità
  pre-release. Per l'actual usa il provider FMP.
- UNI/EUR potrebbe non avere un canale ticker su Crypto.com: in quel caso la card resta
  aggiornata via CoinGecko (fallback automatico, visibile dal pallino ambra invece che verde).

---

## Fase 2 — stato

**Fatti** ✅: feed news + sentiment · Fear & Greed · funding/OI/liquidazioni · alert browser pre-evento.

**Rimasti** (fonti fragili / senza API keyless, da concordare):
- **ETF flows** BTC/ETH — Farside Investors non ha API (solo HTML da scrapare, fragile).
- **Token unlock** (SOL/UNI) — nessuna API gratuita affidabile; serve scegliere fonte o dataset curato.

Adapter FRED già pronto per i grafici storici CPI/PCE.
