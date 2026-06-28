import { useEffect, useRef } from 'react';
import { useSpring, useReducedMotion } from 'framer-motion';

// Numero che "rotola" verso il nuovo valore (stile Apple). Scrive direttamente nel nodo
// DOM tramite una molla: nessun re-render React anche a 60fps. `format` dev'essere stabile
// (definito a livello di modulo o useCallback).
export default function AnimatedNumber({ value, format = (v) => String(v), className }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const spring = useSpring(typeof value === 'number' ? value : 0, { stiffness: 90, damping: 20, mass: 0.7 });

  useEffect(() => {
    if (reduce) return;
    return spring.on('change', (v) => {
      if (ref.current) ref.current.textContent = format(v);
    });
  }, [spring, format, reduce]);

  useEffect(() => {
    if (typeof value !== 'number' || Number.isNaN(value)) return;
    if (reduce) {
      if (ref.current) ref.current.textContent = format(value);
      return;
    }
    spring.set(value);
  }, [value, reduce, spring, format]);

  return (
    <span ref={ref} className={className}>
      {typeof value === 'number' ? format(value) : '—'}
    </span>
  );
}
