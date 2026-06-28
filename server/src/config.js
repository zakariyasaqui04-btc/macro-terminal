// Configurazione centrale: env, costanti, asset tracciati, finestre sessioni.
// Le API key vengono lette QUI (solo lato server) e non escono mai da Express.
import dotenv from 'dotenv';
// override:true → in locale il server/.env e' la fonte di verita' (porta deterministica
// anche se l'ambiente inietta un PORT diverso). In produzione non c'e' .env, quindi
// vincono le variabili reali dell'host.
dotenv.config({ override: true });

export const TIMEZONE = 'Europe/Rome'; // tutti gli orari mostrati in ora di Roma

export const config = {
  port: Number(process.env.PORT) || 4000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',

  calendar: {
    provider: (process.env.CALENDAR_PROVIDER || 'forexfactory').toLowerCase(),
    fmpKey: process.env.FMP_API_KEY || '',
  },
  crossAsset: {
    provider: (process.env.CROSS_ASSET_PROVIDER || 'yahoo').toLowerCase(),
    twelveDataKey: process.env.TWELVE_DATA_API_KEY || '',
  },
  crypto: {
    coingeckoKey: process.env.COINGECKO_API_KEY || '',
  },
  macro: {
    fredKey: process.env.FRED_API_KEY || '',
  },
};

// Strumenti principali tracciati: forex / indici / oro. yahoo = simbolo Yahoo Finance,
// decimals = cifre decimali da mostrare, unit = prefisso ('$' per l'oro, niente per gli altri).
export const INSTRUMENTS = [
  { symbol: 'EURUSD', name: 'Euro / Dollaro', yahoo: 'EURUSD=X', unit: '', decimals: 4 },
  { symbol: 'XAUUSD', name: 'Oro / Dollaro', yahoo: 'GC=F', unit: '$', decimals: 2 },
  { symbol: 'US100', name: 'Nasdaq 100', yahoo: '^NDX', unit: '', decimals: 2 },
  { symbol: 'US500', name: 'S&P 500', yahoo: '^GSPC', unit: '', decimals: 2 },
];

// Tiles cross-asset con la correlazione annotata rispetto al RISCHIO (indici/EUR) — la "bussola".
// correlation: 'inverse' = quando sale, di solito il rischio soffre; 'direct' = si muove insieme.
export const CROSS_ASSETS = [
  { key: 'dxy', label: 'DXY', name: 'US Dollar Index', correlation: 'inverse', unit: '', yahoo: 'DX-Y.NYB', twelvedata: 'DXY' },
  { key: 'nasdaq', label: 'NASDAQ', name: 'Nasdaq 100', correlation: 'direct', unit: '', yahoo: '^NDX', twelvedata: 'NDX' },
  { key: 'vix', label: 'VIX', name: 'Volatility Index', correlation: 'inverse', unit: '', yahoo: '^VIX', twelvedata: 'VIX' },
  { key: 'us10y', label: 'US 10Y', name: 'US 10Y Yield', correlation: 'inverse', unit: '%', yahoo: '^TNX', twelvedata: 'US10Y' },
  { key: 'gold', label: 'XAU/USD', name: 'Oro', correlation: 'direct', unit: '$', yahoo: 'GC=F', twelvedata: 'XAU/USD' },
  { key: 'oil', label: 'WTI', name: 'Petrolio WTI', correlation: 'direct', unit: '$', yahoo: 'CL=F', twelvedata: 'WTI/USD' },
];

// Finestra operativa evidenziata (ora di Roma).
export const OPERATIONAL_WINDOW = { startHour: 13, endHour: 22 };

// Sessioni FX/mercato definite in UTC; il display viene convertito a Roma con DST.
// Gli orari sono la convenzione "centro finanziario" standard.
export const SESSIONS = [
  { key: 'sydney', label: 'Sydney', startUtc: 22, endUtc: 7 },
  { key: 'tokyo', label: 'Tokyo (Asia)', startUtc: 0, endUtc: 9 },
  { key: 'london', label: 'Londra', startUtc: 7, endUtc: 16 },
  { key: 'newyork', label: 'New York', startUtc: 13, endUtc: 22 },
];

// Parametri del bias engine (euristica direzionale) — resi configurabili.
export const BIAS_RULES = {
  // un evento "conta" come imminente se manca meno di X minuti, o e' uscito da meno di Y minuti
  upcomingWindowMin: 240,
  justReleasedWindowMin: 90,
  // soglia minima sul movimento DXY (% giornaliera) per considerarlo "su"/"giu'"
  dxyThresholdPct: 0.1,
};

// Mappa keyword evento -> se un dato "sopra consensus" e' inflazionistico/hawkish (USD up).
// Usata dal bias engine per capire se l'actual e' "caldo" o "soft".
export const HOT_IF_ABOVE = [
  'cpi', 'core cpi', 'pce', 'core pce', 'ppi', 'inflation',
  'nonfarm', 'non-farm', 'payroll', 'nfp', 'gdp', 'retail sales',
  'pmi', 'ism', 'employment', 'fed funds', 'interest rate', 'rate decision',
];
// Eventi dove un dato ALTO e' invece "soft"/dovish (es. disoccupazione, jobless claims).
export const HOT_IF_BELOW = [
  'unemployment rate', 'jobless claims', 'initial claims', 'continuing claims',
];

// =============================== FASE 2 ===============================

// News: default keyless = RSS (NEWS_PROVIDER=rss). Con CRYPTOPANIC_API_KEY +
// NEWS_PROVIDER=cryptopanic si ottengono sentiment reali e filtro per coin (legacy crypto).
export const NEWS = {
  provider: (process.env.NEWS_PROVIDER || 'rss').toLowerCase(),
  cryptopanicKey: process.env.CRYPTOPANIC_API_KEY || '',
};

// Feed RSS forex / mercati / macro (keyless). Se uno cade, gli altri reggono.
export const NEWS_FEEDS = [
  { source: 'ForexLive', url: 'https://www.forexlive.com/feed/' },
  { source: 'FXStreet', url: 'https://www.fxstreet.com/rss/news' },
  { source: 'DailyFX', url: 'https://www.dailyfx.com/feeds/market-news' },
  { source: 'MarketWatch', url: 'https://feeds.content.dowjones.io/public/rss/mw_topstories' },
];

// Categorie news per keyword (banche centrali / macro / geopolitica / mercati).
export const NEWS_CATEGORIES = {
  centralbank: ['fed', 'fomc', 'powell', 'ecb', 'lagarde', 'boe', 'boj', 'rate cut', 'rate hike', 'hawkish', 'dovish', 'rate decision', 'central bank'],
  macro: ['cpi', 'inflation', 'gdp', 'jobs', 'payroll', 'nfp', 'pmi', 'ism', 'unemployment', 'retail sales', 'recession', 'pce'],
  geopolitics: ['war', 'sanction', 'tariff', 'election', 'opec', 'conflict', 'geopolit', 'trade deal'],
};
export const NEWS_SENTIMENT = {
  positive: ['surge', 'rally', 'soar', 'gain', 'bullish', 'jump', 'rebound', 'record high', 'beat', 'strong', 'optimism', 'risk-on', 'breakout'],
  negative: ['crash', 'plunge', 'drop', 'slump', 'sell-off', 'bearish', 'tumble', 'fear', 'recession', 'weak', 'miss', 'risk-off', 'fall', 'slide'],
};

// Derivati (Binance USDⓈ-M, pubblico, keyless). symbol = nostro, binance = ticker perp.
export const DERIV_SYMBOLS = [
  { symbol: 'BTC', binance: 'BTCUSDT' },
  { symbol: 'ETH', binance: 'ETHUSDT' },
  { symbol: 'SOL', binance: 'SOLUSDT' },
  { symbol: 'UNI', binance: 'UNIUSDT' },
];
