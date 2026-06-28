import { useEffect, useMemo, useRef, useState } from 'react';
import { createChart } from 'lightweight-charts';
import GlassCard from './GlassCard.jsx';
import AnimatedNumber from './AnimatedNumber.jsx';
import { getJSON } from '../lib/api.js';
import { fmtInstr, fmtPct, changeClass, cx } from '../lib/format.js';

const GREEN = '#23d39a';
const RED = '#ff4d61';
const LABELS = { EURUSD: 'EUR/USD', XAUUSD: 'XAU/USD', US100: 'US100', US500: 'US500' };

export default function PriceCard({ coin, delay = 0 }) {
  const elRef = useRef(null);
  const seriesRef = useRef(null);
  const lastTimeRef = useRef(null);
  const signRef = useRef(null);
  const [flash, setFlash] = useState('');

  const fmt = useMemo(() => (v) => fmtInstr(v, coin.decimals, coin.unit), [coin.decimals, coin.unit]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const chart = createChart(el, {
      width: el.clientWidth,
      height: 56,
      layout: { background: { type: 'solid', color: 'transparent' }, textColor: 'transparent', fontFamily: 'monospace' },
      rightPriceScale: { visible: false },
      leftPriceScale: { visible: false },
      timeScale: { visible: false, borderVisible: false },
      grid: { vertLines: { visible: false }, horzLines: { visible: false } },
      crosshair: { horzLine: { visible: false }, vertLine: { visible: false } },
      handleScroll: false,
      handleScale: false,
    });
    const series = chart.addAreaSeries({
      lineColor: GREEN,
      topColor: 'rgba(35,211,154,0.28)',
      bottomColor: 'rgba(0,0,0,0)',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    seriesRef.current = series;

    getJSON(`/api/prices/${coin.symbol}/history`)
      .then((r) => {
        const pts = r.points || [];
        if (pts.length) {
          series.setData(pts);
          lastTimeRef.current = pts[pts.length - 1].time;
          chart.timeScale().fitContent();
        }
      })
      .catch(() => {});

    const ro = new ResizeObserver(() => chart.applyOptions({ width: el.clientWidth }));
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.remove();
    };
  }, [coin.symbol]);

  useEffect(() => {
    const s = seriesRef.current;
    if (s && coin.price != null && lastTimeRef.current != null) {
      s.update({ time: lastTimeRef.current, value: coin.price });
    }
  }, [coin.price]);

  useEffect(() => {
    const s = seriesRef.current;
    if (!s) return;
    const up = (coin.changePct ?? 0) >= 0;
    if (signRef.current === up) return;
    signRef.current = up;
    s.applyOptions({ lineColor: up ? GREEN : RED, topColor: up ? 'rgba(35,211,154,0.28)' : 'rgba(255,77,97,0.28)' });
  }, [coin.changePct]);

  useEffect(() => {
    if (!coin.seq) return;
    setFlash(coin.dir === 'up' ? 'animate-flashUp' : coin.dir === 'down' ? 'animate-flashDown' : '');
    const t = setTimeout(() => setFlash(''), 700);
    return () => clearTimeout(t);
  }, [coin.seq]);

  const up = (coin.changePct ?? 0) >= 0;

  return (
    <GlassCard as="div" radius="tile" tilt spotlight delay={delay} className="p-2.5" innerClassName="gap-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-bold text-term-bright">{LABELS[coin.symbol] || coin.symbol}</span>
        <span
          className={cx('h-1.5 w-1.5 rounded-full', coin.source === 'yahoo' ? 'bg-up shadow-[0_0_8px_rgba(35,211,154,0.8)]' : 'bg-term-muted')}
          title={coin.source === 'yahoo' ? 'live (Yahoo)' : 'in attesa'}
        />
      </div>

      <AnimatedNumber value={coin.price} format={fmt} className={cx('tnum rounded-md px-1 text-lg font-semibold text-term-bright', flash)} />

      <div className={cx('tnum text-xs', changeClass(coin.changePct))}>
        {up ? '▲' : '▼'} {fmtPct(coin.changePct)}
      </div>

      <div ref={elRef} className="h-14 w-full" />

      <div className="tnum flex justify-between text-[10px] text-term-muted">
        <span>H {fmtInstr(coin.high24h, coin.decimals, coin.unit)}</span>
        <span>L {fmtInstr(coin.low24h, coin.decimals, coin.unit)}</span>
      </div>
    </GlassCard>
  );
}
