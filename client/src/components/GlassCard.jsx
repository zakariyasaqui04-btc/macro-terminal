import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { cx } from '../lib/format.js';

// Superficie liquid-glass.
// - reveal: entra in scena quando scrolli (stile Apple), molla Expo.out
// - tilt: leggera inclinazione 3D verso il cursore (solo carte piccole), molto sobria
// - lift: si solleva all'hover
// Niente più "spotlight" che segue il puntatore. Tutto si spegne con prefers-reduced-motion.
const SPRING = { stiffness: 220, damping: 24, mass: 0.6 };

export default function GlassCard({
  as = 'section',
  children,
  className,
  innerClassName,
  radius = 'glass', // 'glass' | 'tile'
  tilt = false,
  spotlight, // deprecato (ignorato): assorbito qui per non finire sul DOM
  lift = true,
  delay = 0,
  glow = false,
  ...rest
}) {
  void spotlight;
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [3, -3]), SPRING);
  const rotateY = useSpring(useTransform(px, [0, 1], [-3, 3]), SPRING);
  const useTilt = !reduce && tilt;
  const MotionTag = motion[as] || motion.div;
  const radiusClass = radius === 'tile' ? 'rounded-tile' : 'rounded-glass';

  const track = (e) => {
    if (!useTilt) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  // Entrata: anima SOLO il transform (mai l'opacity da 0) così il contenuto è sempre
  // visibile anche se il motore d'animazione non gira. In un browser reale scivola/scala
  // dolcemente; nel peggiore dei casi resta semplicemente fermo e visibile.
  return (
    <MotionTag
      onMouseMove={useTilt ? track : undefined}
      onMouseLeave={useTilt ? reset : undefined}
      initial={reduce ? false : { y: 26, scale: 0.985 }}
      whileInView={{ y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={lift && !reduce ? { y: -4 } : undefined}
      style={useTilt ? { rotateX, rotateY, transformPerspective: 1100 } : undefined}
      className={cx('glass relative', radiusClass, glow && 'shadow-glow', className)}
      {...rest}
    >
      <div className={cx('relative z-[3] flex h-full min-h-0 flex-col', innerClassName)}>{children}</div>
    </MotionTag>
  );
}
