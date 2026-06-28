import Panel from './Panel.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import PriceCard from './PriceCard.jsx';

// Prezzi live in EUR (BTC/ETH/SOL/UNI) via WebSocket, con mini-grafici e numeri animati.
export default function LivePrices({ coins, connected, feedStatus, delay = 0, className }) {
  return (
    <Panel
      title="Prezzi live"
      className={className}
      delay={delay}
      right={
        <StatusBadge live={connected} stale={!connected} label={connected ? `WS ${feedStatus}` : 'reconnect…'} />
      }
      bodyClassName="p-2.5 grid grid-cols-2 gap-2.5 lg:grid-cols-4"
    >
      {coins.length === 0
        ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-tile h-36 animate-pulse rounded-tile" />
          ))
        : coins.map((c, i) => <PriceCard key={c.symbol} coin={c} delay={delay + 0.06 * i} />)}
    </Panel>
  );
}
