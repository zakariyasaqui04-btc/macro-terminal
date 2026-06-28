import { motion, useScroll, useSpring } from 'framer-motion';

// Barra di avanzamento scroll in cima (parte a 0 = vuota, è un indicatore: non è contenuto
// nascosto). Si riempie scrollando.
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-accent via-accent to-info"
    />
  );
}
