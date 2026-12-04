/** Two-page layout. Keep in sync with the `spread` variant in styles.css. */
export const SPREAD_QUERY = '(orientation: landscape) and (min-width: 560px)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Scrolls a role chapter (or any section) into view, honouring reduced motion. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}
