import { useEffect, useState } from 'react';

/** Animates 0 → target once on mount (ease-out). Skips when reduced motion is preferred. */
export function useCountUp(target: number, duration = 800) {
  const reduce =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState(reduce ? target : 0);

  useEffect(() => {
    if (reduce) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // rAF is paused in background tabs — make sure the final value always lands
    const done = window.setTimeout(() => {
      cancelAnimationFrame(raf);
      setValue(target);
    }, duration + 150);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(done);
    };
  }, [target, duration, reduce]);

  return value;
}
