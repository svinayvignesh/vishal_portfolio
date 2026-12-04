import { useEffect, useLayoutEffect, useRef } from 'react';
import { formatImpact, type Impact } from '@/data/portfolioData';

const number = ({ sign, value }: Impact, shown = value) => `${sign ?? ''}${shown}`;
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { REDUCED_MOTION_QUERY } from '@/lib/layout';

const DURATION = 900;

/**
 * A result that counts up from zero the first time it comes into view, so the
 * eye goes to it. Screen readers get the final value straight away.
 */
export function CountUp({ impact }: { impact: Impact }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const animate = !reducedMotion && typeof IntersectionObserver !== 'undefined';

  // React renders this span empty; its text is written here so per-frame updates skip React.
  useLayoutEffect(() => {
    if (ref.current) ref.current.textContent = number(impact, animate ? 0 : impact.value);
  }, [impact, animate]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !animate) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          const eased = 1 - (1 - t) ** 3;
          el.textContent = number(impact, Math.round(impact.value * eased));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = number(impact);
    };
  }, [impact, animate]);

  return (
    <>
      <span aria-hidden="true">
        <span ref={ref} />
        <span className="impact-unit" data-word={/[a-z]/i.test(impact.unit) || undefined}>
          {impact.unit.trim()}
        </span>
      </span>
      <span className="sr-only">{formatImpact(impact)}</span>
    </>
  );
}
