import { useEffect, type RefObject } from 'react';

/**
 * Marks elements matching `selector` inside `root` with data-seen the first
 * time they scroll into the lower part of the screen, so CSS can draw
 * attention to them once (styles.css: .lead).
 */
export function useSeen(root: RefObject<HTMLElement | null>, selector: string) {
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const targets = container.querySelectorAll<HTMLElement>(selector);
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => (el.dataset.seen = ''));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.seen = '';
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -18% 0px' },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [root, selector]);
}
