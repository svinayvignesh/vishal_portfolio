import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { REDUCED_MOTION_QUERY } from '@/lib/layout';
import { motion } from '@/state/stage';
import { CameraRig, type StageInsets } from './CameraRig';
import { ModelCarousel } from './ModelCarousel';
import { StudioLights } from './StudioLights';

interface StageCanvasProps {
  /** Rendering stops completely while the stage is off screen. */
  active: boolean;
  insets: StageInsets;
}

/**
 * Fixed resolution: sharp on Retina screens, capped on phones (whose 3x
 * screens would otherwise render 9x the pixels). It never changes at run time,
 * because switching resolution mid-scroll is itself a visible jump.
 */
const DPR = Math.min(window.devicePixelRatio || 1, window.matchMedia('(pointer: coarse)').matches ? 1.75 : 2);

/** The WebGL part of the experience stage. Loaded lazily, after the page text. */
export default function StageCanvas({ active, insets }: StageCanvasProps) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);

  return (
    <Canvas
      aria-hidden="true"
      dpr={DPR}
      // Render on demand: only while something moves (scroll, drag, a model
      // swap, the turbine spinning). A still model costs nothing and can't jitter.
      frameloop={active ? 'demand' : 'never'}
      camera={{ fov: 28, near: 0.1, far: 100, position: [0, 2, 8] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = SRGBColorSpace;
      }}
    >
      <FrameRequests active={active} />
      <StudioLights />
      <CameraRig insets={insets} />
      <ModelCarousel reducedMotion={reducedMotion} />
    </Canvas>
  );
}

/** Lets DOM event handlers (scroll, drag, tilt) ask for a frame. */
function FrameRequests({ active }: { active: boolean }) {
  const get = useThree((s) => s.get);
  const lastFrame = useRef(0);

  useFrame(() => {
    lastFrame.current = performance.now();
  });

  useEffect(() => {
    motion.invalidate = () => {
      const { clock, invalidate } = get();
      // Coming out of a pause: restart the clock so the first frame's step is
      // the time since this event, not the whole pause.
      if (performance.now() - lastFrame.current > 100) clock.getDelta();
      invalidate();
    };
    return () => {
      motion.invalidate = () => {};
    };
  }, [get]);

  useEffect(() => {
    if (active) get().invalidate();
  }, [active, get]);

  return null;
}
