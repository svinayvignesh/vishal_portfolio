import { useCallback, useEffect, useRef } from 'react';
import { clamp } from '@/lib/layout';
import { motion, useStage } from '@/state/stage';

type PermissionRequester = { requestPermission?: () => Promise<'granted' | 'denied' | 'default'> };

/**
 * Optional "tilt to look around" for phones. Nothing is requested until the
 * visitor taps the tilt button, so there is no permission prompt on page load.
 */
export function useTilt() {
  const tilt = useStage((s) => s.tilt);
  const setTilt = useStage((s) => s.setTilt);
  const baseline = useRef<number | null>(null);

  useEffect(() => {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (touch && typeof window.DeviceOrientationEvent !== 'undefined') setTilt('off');
  }, [setTilt]);

  useEffect(() => {
    if (tilt !== 'on') return;
    baseline.current = null;

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      const angle = screen.orientation?.angle ?? 0;
      const landscape = angle === 90 || angle === -90 || angle === 270;
      const sign = angle === -90 || angle === 270 ? -1 : 1;
      const side = landscape ? e.beta * sign : e.gamma;
      const forward = landscape ? -e.gamma * sign : e.beta;
      if (baseline.current === null) baseline.current = forward;
      motion.tiltX = clamp(side / 25, -1, 1);
      motion.tiltY = clamp((forward - baseline.current) / 25, -1, 1);
      motion.invalidate();
    };

    window.addEventListener('deviceorientation', onOrientation);
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      motion.tiltX = 0;
      motion.tiltY = 0;
      motion.invalidate();
    };
  }, [tilt]);

  const toggle = useCallback(async () => {
    if (tilt === 'on') {
      setTilt('off');
      return;
    }
    const requester = window.DeviceOrientationEvent as unknown as PermissionRequester;
    if (typeof requester.requestPermission === 'function') {
      try {
        const result = await requester.requestPermission();
        setTilt(result === 'granted' ? 'on' : 'denied');
      } catch {
        setTilt('denied');
      }
    } else {
      setTilt('on');
    }
    useStage.getState().markInteracted();
  }, [tilt, setTilt]);

  return { tilt, toggle };
}
