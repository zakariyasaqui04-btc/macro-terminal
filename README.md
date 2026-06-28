# Macro Terminal — FX · indici · oro

Dashboard **stile terminale di trading** che aggrega in tempo reale prezzi, calendario
macro ad alto impatto, sentiment direzionale e news per un trader retail attivo su
**forex e indici**.

**Strumenti tracciati:** **EUR/USD · XAU/USD (oro) · US100 (Nasdaq 100) · US500 (S&P 500)**.
Tutti gli orari in **ora di Roma** (DST automatico).

> ⚙️ **Gira subito, senza nessuna API key.** Tutte le fonti di default sono pubbliche/keyless
> (Yahoo Finance, Forex Factory, feed RSS). Le key elencate più sotto sono solo opzionali.

![status](https://img.shields.io/badge/data-keyless-22c55e) ![stack](https://img.shields.io/badge/stack-Node%20%2B%20React-3aa0ff)

---

## Avvio rapido (comando unico)

```bash
npm run install:all   # installa root + server + client (solo la prima volta)
npm run dev           # avvia backend (porta 4000) + frontend (porta 5173) insieme
```

Apri **http://localhost:5173**. Su Windows puoi anche fare **doppio click su `AVVIA.bat`**
(installa da solo se serve e avvia tutto).

Requisiti: **Node.js ≥ 18** (testato su Node 24).

---

## Moduli

| Modulo | Cosa fa | Fonte (keyless) |
|--------|---------|------------------|
| **Calendario** ⭐ | Solo eventi macro **high-impact** in ora di Roma, raggruppati per giorno, con consensus/previous/actual, finestra operativa 13:00–22:00 e USD evidenziati. **Countdown live** al prossimo evento. | Forex Factory |
| **Prezzi live** | EUR/USD · XAU/USD · US100 · US500: prezzo, variazione %, mini-grafico, flash sul tick. | Yahoo Finance |
| **Risk Gauge** (la bussola) | Tiles DXY / Nasdaq / VIX / US10Y / Oro / WTI con valore, % e **correlazione** (inversa/diretta) col rischio. | Yahoo Finance |
| **Bias Engine** | Lettura direzionale euristica: evento di riferimento + direzione DXY → bias long/short/neutro/misto sul rischio (indici/EUR). | calendario + DXY |
| **Sessioni** | Sydney / Tokyo / Londra / New York in ora di Roma, sessione attiva + overlap, timeline 24h con banda 13–22. | calcolo locale |
| **News** | Aggregatore RSS forex/macro, filtrabile per **categoria** (banche centrali / macro / geopolitica) e per **strumento**, con sentiment. | ForexLive · FXStreet · DailyFX · MarketWatch |
| **Allerte** | Notifiche browser X min prima di ogni evento high-impact (15/5/1) + alert su mosse rapide di prezzo. | locale (Notification API) |

---

## Estetica

Linguaggio **liquid glass** (approssimazione web del materiale Apple): pannelli frosted con
`backdrop-filter`, sfondo aurora, hero cinematografica con countdown gigante, ticker
scorrevole e un **layer di arte generativa** (campo di particelle che reagisce al cursore).
Tutto rispetta `prefers-reduced-motion` e `prefers-reduced-transparency`.

---

## Architettura

```
crypto-news-terminal/            (cartella del progetto, nome storico)
├─ package.json                  # script unico: npm run dev (concurrently)
├─ AVVIA.bat                     # avvio doppio-click (Windows)
├─ .env.example                  # template chiavi OPZIONALI (copia in server/.env)
├─ server/                       # backend — qui vivrebbero le API key (mai nel client)
│  └─ src/
│     ├─ index.js                # Express + WebSocket
│     ├─ config.js               # env, strumenti, sessioni, regole bias
│     ├─ cache.js                # node-cache + fallback "stale"
│     ├─ adapters/               # pattern adapter: una fonte = un file
│     │  ├─ instruments/yahoo.js #   prezzi EUR/USD, XAU/USD, US100, US500
│     │  ├─ calendar/            #   forexFactory (default) | fmp
│     │  ├─ crossAsset/          #   yahoo (default) | twelveData
│     │  ├─ news/                #   rss (forex/macro)
│     │  └─ macro/fred.js        #   FRED (storico CPI/PCE, opzionale)
│     ├─ services/               # calendario, bias, risk, prezzi, sessioni, news
│     ├─ routes/api.js           # endpoint REST
│     └─ ws/hub.js               # broadcast prezzi
└─ client/                       # frontend React/Vite/Tailwind
   └─ src/components/             # un componente per pannello
```

### Regole di progetto
1. **API key solo lato server** (lette in `config.js`, mai nel client). `.env` è gitignorato.
2. **Pattern adapter** — cambi fonte cambiando un valore nel `.env`; fallback automatico al provider keyless.
3. **Cache** con TTL per tipo di dato + fallback "stale" (un pannello offline non rompe il resto).
4. **WebSocket** per i prezzi, **polling differenziato** per il resto.

---

## Configurazione opzionale (per usare provider con key)

L'app funziona al 100% senza. Per *potenziare* alcune fonti, copia `.env.example` in
`server/.env` e compila solo ciò che ti serve.

| Variabile | A cosa serve | Free tier | Dove |
|-----------|--------------|-----------|------|
| `FMP_API_KEY` (+ `CALENDAR_PROVIDER=fmp`) | Calendario con **actual** (abilita il bias post-rilascio) | ~250 req/giorno | financialmodelingprep.com |
| `TWELVE_DATA_API_KEY` (+ `CROSS_ASSET_PROVIDER=twelvedata`) | Cross-asset da fonte "ufficiale" | ~800 req/giorno | twelvedata.com |
| `FRED_API_KEY` | Grafici storici CPI/PCE (adapter pronto) | gratis | fred.stlouisfed.org |

---

## Endpoint REST (debug)

`GET /api/health` · `/api/calendar` · `/api/bias` · `/api/risk` · `/api/prices` ·
`/api/prices/:symbol/history` · `/api/sessions` · `/api/news` — WebSocket prezzi su `ws://localhost:4000/ws`.

---

## Note

- ⚠️ I dati sono a scopo informativo, **non sono consigli finanziari**. Il bias engine è
  un'euristica di contesto, non un segnale operativo.
- Forex e indici sono **chiusi nel weekend**: la dashboard mostra l'ultima chiusura.
- Il calendario keyless (Forex Factory) **non fornisce l'actual**; per averlo usa il provider FMP.

---

Costruito con [Claude Code](https://claude.com/claude-code).
