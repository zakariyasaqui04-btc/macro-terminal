import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

// Sfondo "aurora": blob luminosi che (a) derivano lentamente da soli e (b) fanno
// parallasse opposta mentre scrolli → senso di profondità in stile Apple. Solo transform
// (GPU). Fisso, sotto tutto, non interattivo. Colori on-brand: ambra + ciano + blu.
export default function AmbientBackground() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const yUp = useTransform(scrollY, [0, 1800], [0, -140]);
  const yDown = useTransform(scrollY, [0, 1800], [0, 110]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-term-bg" />

      <motion.div style={reduce ? undefined : { y: yUp }} className="absolute inset-0">
        <div className="absolute left-[-10%] top-[-15%] h-[55vh] w-[55vh] animate-drift1 rounded-full bg-accent/20 blur-[90px]" />
        <div className="absolute bottom-[-20%] left-[25%] h-[55vh] w-[55vh] animate-drift3 rounded-full bg-[#2563eb]/15 blur-[110px]" />
      </motion.div>

      <motion.div style={reduce ? undefined : { y: yDown }} className="absolute inset-0">
        <div className="absolute right-[-12%] top-[10%] h-[60vh] w-[60vh] animate-drift2 rounded-full bg-info/20 blur-[100px]" />
        <div className="absolute bottom-[5%] right-[15%] h-[40vh] w-[40vh] animate-drift1 rounded-full bg-up/10 blur-[100px]" />
      </motion.div>

      {/* vignettatura per tenere alto il contrasto del testo sul vetro */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent,rgba(5,8,15,0.55)_70%,rgba(5,8,15,0.85))]" />

      {/* grana sottile (layer fisso, pointer-events-none) */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-soft-light"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
