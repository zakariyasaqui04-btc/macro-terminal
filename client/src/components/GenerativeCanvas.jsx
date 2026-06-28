import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

// Arte generativa: un campo di particelle che fluisce lungo un campo vettoriale animato
// (somma di seni = "noise" economico) e reagisce al cursore (repulsione). Tracce di luce
// additive su canvas trasparente, così l'aurora dietro resta visibile. GPU-leggero,
// si ferma con prefers-reduced-motion. Isolato e pointer-events-none: non può rompere l'app.
export default function GenerativeCanvas() {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const mouse = { x: -9999, y: -9999, active: false };
    const N = 150;
    const COLORS = ['rgba(255,176,32,', 'rgba(92,200,255,', 'rgba(120,170,255,'];
    const parts = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function init() {
      parts.length = 0;
      for (let i = 0; i < N; i++) {
        parts.push({ x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, c: COLORS[i % COLORS.length] });
      }
    }
    function field(x, y, t) {
      return (Math.sin(x * 0.0016 + t * 0.0003) + Math.cos(y * 0.0016 - t * 0.00025) + Math.sin((x + y) * 0.0011 + t * 0.0002)) * Math.PI;
    }
    function draw(t, animate) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.2;
      for (const p of parts) {
        const ang = field(p.x, p.y, t);
        p.vx += Math.cos(ang) * 0.12;
        p.vy += Math.sin(ang) * 0.12;
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          const r = 150;
          if (d2 < r * r) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / r) * 2.4;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
        }
        p.vx *= 0.94;
        p.vy *= 0.94;
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
        }
        if (p.x < 0) p.x += w;
        if (p.x > w) p.x -= w;
        if (p.y < 0) p.y += h;
        if (p.y > h) p.y -= h;
        const sp = Math.hypot(p.vx, p.vy);
        const alpha = Math.min(0.05 + sp * 0.18, 0.6);
        ctx.strokeStyle = p.c + alpha + ')';
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 3, p.y - p.vy * 3);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }

    let mounted = true;
    function loop(t) {
      if (!mounted) return;
      draw(t, true);
      raf = requestAnimationFrame(loop);
    }

    try {
      resize();
      init();
      if (reduce) {
        draw(0, false); // singolo frame statico
      } else {
        draw(performance.now(), false); // primo frame immediato, poi parte il loop
        raf = requestAnimationFrame(loop);
      }
    } catch {
      /* canvas non disponibile: nessuna arte, nessun crash */
    }

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };
    const onResize = () => {
      try {
        resize();
        init();
      } catch {
        /* noop */
      }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseout', onLeave);
    window.addEventListener('resize', onResize);

    return () => {
      mounted = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseout', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [reduce]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-[5] h-full w-full opacity-70" />;
}
