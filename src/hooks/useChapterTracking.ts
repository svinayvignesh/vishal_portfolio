import { useEffect, type RefObject } from 'react';
import { clamp, SPREAD_QUERY } from '@/lib/layout';
import { motion, useStage } from '@/state/stage';

/** How far (px) the reading line must pass a chapter edge before the stage switches. */
const HYSTERESIS = 28;

/**
 * Works out which role chapter is being read and how far through it the reader
 * is. The active chapter drives the 3D model; the progress drives the model's
 * scroll-linked animation and the progress bar on the stage.
 *
 * Reading line: just below the pinned stage on phones, and a little above the
 * middle of the screen in the two-page layout. A small dead zone around each
 * chapter edge stops the model from flipping back and forth when the reader
 * pauses right on a boundary.
 */
export function useChapterTracking(
  listRef: RefObject<HTMLOListElement | null>,
  stageRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const list = listRef.current;
    const stage = stageRef.current;
    if (!list || !stage) return;

    const chapters = Array.from(list.querySelectorAll<HTMLElement>('[data-chapter]'));
    const spread = window.matchMedia(SPREAD_QUERY);
    let frame = 0;
    let lastProgress = -1;

    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const stageBottom = stage.getBoundingClientRect().bottom;
      const readingLine = spread.matches
        ? viewport * 0.45
        : stageBottom + Math.max(0, viewport - stageBottom) * 0.3;

      const tops = chapters.map((chapter) => chapter.getBoundingClientRect().top);
      let index = 0;
      for (let i = 0; i < tops.length; i++) if (tops[i] <= readingLine) index = i;

      const current = useStage.getState().activeIndex;
      if (index !== current) {
        // Only switch once the reading line is clearly past the shared edge.
        const edge = tops[Math.max(index, current)];
        if (Math.abs(readingLine - edge) < HYSTERESIS && Math.abs(index - current) === 1) index = current;
      }

      const rect = chapters[index].getBoundingClientRect();
      const progress = clamp((readingLine - rect.top) / Math.max(rect.height, 1), 0, 1);
      if (Math.abs(progress - lastProgress) > 1e-4) {
        lastProgress = progress;
        motion.progress = progress;
        const fill = stage.querySelector<HTMLElement>('[data-step-fill]');
        if (fill) fill.style.transform = `scaleX(${progress.toFixed(4)})`;
        motion.invalidate();
      }

      if (index !== current) useStage.getState().setActiveIndex(index);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    spread.addEventListener('change', schedule);
    // Fonts and images change chapter heights after first paint.
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(list);
    // The active segment's fill element is re-created when the role changes.
    const unsubscribe = useStage.subscribe((state, prev) => {
      if (state.activeIndex !== prev.activeIndex) {
        lastProgress = -1;
        schedule();
      }
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      spread.removeEventListener('change', schedule);
      resizeObserver.disconnect();
      unsubscribe();
    };
  }, [listRef, stageRef]);
}
