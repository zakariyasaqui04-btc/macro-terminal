/** @type {import('tailwindcss').Config} */
// Linguaggio "liquid glass" (approssimazione web del materiale Apple, NON un pacchetto
// ufficiale): superfici translucide su sfondo aurora, bordi specchiati, profondità.
// Accento unico = ambra (semantica high-impact) + verde/rosso + ciano. Niente viola/rosa AI.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        term: {
          bg: '#05080f', // sfondo profondo (mai #000 puro)
          panel: '#0a1120', // fallback solido (prefers-reduced-transparency)
          'panel-2': '#0f1a2c',
          border: '#1d2b40',
          'border-hi': '#33486650', // bordo "specchiato" semitrasparente
          muted: '#7f90a8',
          text: '#c6d3e6',
          bright: '#eaf2fb',
        },
        up: '#23d39a', // verde rialzo (mint)
        down: '#ff4d61', // rosso ribasso
        accent: '#ffb020', // accento high-impact (ambra) — UNICO accento brand
        info: '#5cc8ff', // ciano (correlazione diretta / info)
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        glass: '22px',
        tile: '16px',
      },
      backdropBlur: {
        glass: '20px',
      },
      boxShadow: {
        // bordo rifratto liquid-glass: highlight interno alto + ombra profonda
        glass:
          'inset 0 1px 0 0 rgba(255,255,255,0.10), inset 0 -1px 0 0 rgba(255,255,255,0.03), 0 24px 60px -28px rgba(0,0,0,0.85)',
        'glass-hi':
          'inset 0 1px 0 0 rgba(255,255,255,0.16), 0 1px 0 0 rgba(255,255,255,0.04), 0 30px 70px -24px rgba(0,0,0,0.9)',
        glow: '0 0 0 1px rgba(255,176,32,0.30), 0 0 40px -6px rgba(255,176,32,0.45)',
      },
      keyframes: {
        // blob aurora che derivano lentamente (solo transform → GPU-friendly)
        drift1: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(6vw,4vh,0) scale(1.15)' },
        },
        drift2: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1.1)' },
          '50%': { transform: 'translate3d(-7vw,-3vh,0) scale(0.92)' },
        },
        drift3: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(4vw,-6vh,0) scale(1.2)' },
        },
        sheen: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(220%)' },
        },
        pulseGlow: {
          '0%,100%': { boxShadow: '0 0 0 1px rgba(255,176,32,0.45), 0 0 26px -8px rgba(255,176,32,0.6)' },
          '50%': { boxShadow: '0 0 0 1px rgba(255,176,32,0.85), 0 0 46px -2px rgba(255,176,32,0.95)' },
        },
        flashUp: { '0%': { backgroundColor: 'rgba(35,211,154,0.30)' }, '100%': { backgroundColor: 'transparent' } },
        flashDown: { '0%': { backgroundColor: 'rgba(255,77,97,0.30)' }, '100%': { backgroundColor: 'transparent' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-3px)' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      animation: {
        drift1: 'drift1 26s ease-in-out infinite',
        drift2: 'drift2 32s ease-in-out infinite',
        drift3: 'drift3 22s ease-in-out infinite',
        sheen: 'sheen 2.2s ease-in-out infinite',
        pulseGlow: 'pulseGlow 1.5s ease-in-out infinite',
        flashUp: 'flashUp 0.7s ease-out',
        flashDown: 'flashDown 0.7s ease-out',
        floaty: 'floaty 6s ease-in-out infinite',
        marquee: 'marquee 34s linear infinite',
      },
    },
  },
  plugins: [],
};
