import Header from './components/Header.jsx';
import AmbientBackground from './components/AmbientBackground.jsx';
import GenerativeCanvas from './components/GenerativeCanvas.jsx';
import ScrollProgress from './components/ScrollProgress.jsx';
import CinematicHero from './components/CinematicHero.jsx';
import EconomicCalendar from './components/EconomicCalendar.jsx';
import LivePrices from './components/LivePrices.jsx';
import RiskGauge from './components/RiskGauge.jsx';
import BiasEngine from './components/BiasEngine.jsx';
import SessionClock from './components/SessionClock.jsx';
import NewsFeed from './components/NewsFeed.jsx';
import AlertsCenter from './components/AlertsCenter.jsx';
import { usePolling } from './hooks/usePolling.js';
import { useLivePrices } from './hooks/useLivePrices.js';
import { useAlerts } from './hooks/useAlerts.js';

export default function App() {
  const calendar = usePolling('/api/calendar', 60_000);
  const risk = usePolling('/api/risk', 30_000);
  const bias = usePolling('/api/bias', 60_000);
  const sessions = usePolling('/api/sessions', 30_000);
  const news = usePolling('/api/news', 120_000);
  const { coins, connected, feedStatus } = useLivePrices();

  const alerts = useAlerts({ events: calendar.data?.events, coins });
  const opActive = sessions.data?.operationalWindow?.active;
  const nextEvent = calendar.data?.nextHighImpact;

  return (
    <div className="min-h-[100dvh] pb-10">
      <ScrollProgress />
      <AmbientBackground />
      <GenerativeCanvas />
      <Header connected={connected} opActive={opActive} next={nextEvent} />

      <CinematicHero next={nextEvent} coins={coins} sessions={sessions.data} loading={calendar.loading} error={calendar.data?.error} />

      <main className="mx-auto max-w-[1600px] px-3 pb-3 sm:px-4">
        {/* ---- Il terminale ---- */}
        <div className="grid grid-cols-1 gap-3.5 [grid-auto-flow:dense] xl:grid-cols-12">
          <EconomicCalendar data={calendar.data} loading={calendar.loading} delay={0.04} className="xl:col-span-5 xl:row-span-2" />
          <LivePrices coins={coins} connected={connected} feedStatus={feedStatus} delay={0.08} className="xl:col-span-7" />
          <RiskGauge data={risk.data} loading={risk.loading} delay={0.12} className="xl:col-span-4" />
          <BiasEngine data={bias.data} loading={bias.loading} delay={0.16} className="xl:col-span-3" />
          <SessionClock data={sessions.data} loading={sessions.loading} delay={0.2} className="xl:col-span-12" />
        </div>

        {/* ---- News · Macro · Allerte ---- */}
        <div className="mb-3 mt-6 flex items-center gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-term-muted">News · Macro · Allerte</span>
          <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
        </div>
        <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-12">
          <NewsFeed data={news.data} loading={news.loading} delay={0.04} className="xl:col-span-8" />
          <AlertsCenter alerts={alerts} delay={0.08} className="xl:col-span-4" />
        </div>

        <footer className="mt-5 text-center text-[10px] text-term-muted">
          Dati a scopo informativo · non sono consigli finanziari · fonti: {calendar.data?.provider || 'forexfactory'} · Yahoo Finance · {news.data?.provider || 'rss'} (ForexLive · FXStreet · DailyFX · MarketWatch)
        </footer>
      </main>
    </div>
  );
}
