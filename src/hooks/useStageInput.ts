import { useEffect, type RefObject } from 'react';
import { motion, useStage } from '@/state/stage';

const DRAG_THRESHOLD = 6;
const KEY_STEP = 0.35;

/**
 * Horizontal drag (mouse, pen or finger) and arrow keys turn the model. The
 * stage uses `touch-action: pan-y`, so vertical swipes still scroll the page:
 * the browser cancels the pointer as soon as a swipe turns out to be vertical.
 */
export function useStageInput(targetRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;

    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastT = 0;
    let dragging = false;
    let velocity = 0;

    const radiansPerPixel = () => (Math.PI * 1.25) / Math.max(el.clientWidth, 1);

    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button > 0) return;
      pointerId = e.pointerId;
      startX = lastX = e.clientX;
      startY = e.clientY;
      lastT = e.timeStamp;
      dragging = false;
      velocity = 0;
      motion.dragVelocity = 0;
      motion.resetDrag = false;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      if (!dragging) {
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        if (dx < DRAG_THRESHOLD || dx < dy) return;
        dragging = true;
        el.setPointerCapture(e.pointerId);
        useStage.getState().markInteracted();
      }
      const delta = (e.clientX - lastX) * radiansPerPixel();
      const dt = Math.max(e.timeStamp - lastT, 1) / 1000;
      motion.dragYaw += delta;
      velocity = velocity * 0.6 + (delta / dt) * 0.4;
      lastX = e.clientX;
      lastT = e.timeStamp;
      motion.invalidate();
    };

    const onEnd = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      if (dragging) motion.dragVelocity = Math.max(-6, Math.min(6, velocity));
      pointerId = null;
      dragging = false;
      motion.invalidate();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        motion.dragYaw += e.key === 'ArrowLeft' ? -KEY_STEP : KEY_STEP;
        useStage.getState().markInteracted();
        motion.invalidate();
      } else if (e.key === 'Home') {
        e.preventDefault();
        motion.resetDrag = true;
        motion.invalidate();
      }
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onEnd);
    el.addEventListener('pointercancel', onEnd);
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onEnd);
      el.removeEventListener('pointercancel', onEnd);
      el.removeEventListener('keydown', onKey);
    };
  }, [targetRef]);
}
