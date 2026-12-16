import { useEffect, useState } from 'react';

/**
 * Smoothly animates a numeric KPI counter, respecting prefers-reduced-motion.
 */
export default function AnimatedCounter({ value = 0, duration = 650, prefix = '', suffix = '' }) {
  const numericTarget = Number(value) || 0;
  const [display, setDisplay] = useState(numericTarget);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || numericTarget === 0) {
      setDisplay(numericTarget);
      return;
    }

    let frameId;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(numericTarget * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numericTarget, duration]);

  return (
    <span>
      {prefix}
      {display.toLocaleString('en-EG')}
      {suffix}
    </span>
  );
}
