import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils, type PerspectiveCamera } from 'three';
import { models } from '@/data/models';
import { portfolioData } from '@/data/portfolioData';
import { motion, useStage } from '@/state/stage';
import { measured } from './registry';
import { frameStep, Spring } from './spring';

export interface StageInsets {
  /** Pixels at the top of the stage covered by the caption. */
  top: number;
  /** Pixels at the bottom covered by the role progress bar. */
  bottom: number;
}

/**
 * Frames the active model for whatever shape the stage has: a wide band on
 * phones, a tall page in the two-page layout. Every model is normalised to a
 * footprint radius of 1, so the fit only needs its height and the camera angle.
 */
export function CameraRig({ insets }: { insets: StageInsets }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const springs = useRef<{ distance: Spring; elevation: Spring } | null>(null);
  const target = useRef({ distance: 0, elevation: 0 });

  // Shift the image so the model centres in the band between the overlays.
  useEffect(() => {
    const shift = (insets.bottom - insets.top) / 2;
    camera.setViewOffset(size.width, size.height, 0, shift, size.width, size.height);
    camera.updateProjectionMatrix();
    invalidate();
    return () => {
      camera.clearViewOffset();
    };
  }, [camera, size.width, size.height, insets.top, insets.bottom, invalidate]);

  useFrame((state, frameDelta) => {
    const delta = frameStep(frameDelta);
    const id = portfolioData.roles[useStage.getState().activeIndex].model;
    const view = models[id].view;
    const normalization = measured.get(id);

    // Until the next model has loaded and been measured, hold the current framing.
    if (normalization) {
      const elevation = view.elevation + motion.tiltY * 0.12;
      const halfFov = MathUtils.degToRad(camera.fov) / 2;
      const usableHeight = Math.max(0.35, 1 - (insets.top + insets.bottom) / Math.max(size.height, 1));
      const tanV = Math.tan(halfFov) * usableHeight;
      const tanH = Math.tan(halfFov) * camera.aspect * 0.9;
      // Silhouette of a cylinder (radius 1, height h) seen from `elevation`.
      const halfHeight = (normalization.height / 2) * Math.cos(elevation) + Math.sin(elevation);
      const fit = Math.max(halfHeight / tanV, 1 / tanH);
      target.current = { distance: (1 + fit * 1.04) / view.zoom, elevation };
    } else if (!springs.current) {
      return;
    }
    const { distance, elevation } = target.current;

    if (!springs.current) springs.current = { distance: new Spring(distance), elevation: new Spring(elevation) };
    const s = springs.current;
    s.distance.step(distance, 0.45, delta);
    s.elevation.step(elevation, 0.3, delta);
    camera.position.set(0, Math.sin(s.elevation.value) * s.distance.value, Math.cos(s.elevation.value) * s.distance.value);
    camera.lookAt(0, 0, 0);

    if (!s.distance.settled(distance, 1e-3) || !s.elevation.settled(elevation)) state.invalidate();
  });

  return null;
}
