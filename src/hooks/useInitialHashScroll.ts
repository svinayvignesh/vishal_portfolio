import { useEffect } from 'react';

/**
 * The page is rendered in the browser, so a link like /#experience arrives
 * before its target exists. Once the content is on the page, jump to it.
 */
export function useInitialHashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, []);
}
