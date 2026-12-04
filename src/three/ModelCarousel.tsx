import { useFrame, useThree } from '@react-three/fiber';
import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { MathUtils, type Group, type PerspectiveCamera } from 'three';
import { models, type ModelId } from '@/data/models';
import { portfolioData } from '@/data/portfolioData';
import { motion, useStage } from '@/state/stage';
import type { Normalization } from './normalize';
import { measured, preloadModel } from './registry';
import { frameStep, Spring } from './spring';
import { StageModel } from './StageModel';

const roles = portfolioData.roles;
const modelAt = (index: number) => roles[index].model;

const rememberSize = (id: ModelId, normalization: Normalization) => {
  measured.set(id, normalization);
};

/** Half the width the camera sees at the model's centre, in normalised units. */
function visibleHalfWidth(camera: PerspectiveCamera) {
  const distance = camera.position.length();
  return Math.tan(MathUtils.degToRad(camera.fov) / 2) * camera.aspect * distance;
}

/**
 * Shows the model for the active role. When the role changes, the current
 * model rides off one side like parts on a conveyor and the next one rides in
 * from the other side (in the direction the reader is moving).
 */
export function ModelCarousel({ reducedMotion }: { reducedMotion: boolean }) {
  const activeIndex = useStage((s) => s.activeIndex);
  const activeId = modelAt(activeIndex);
  const [slots, setSlots] = useState<ModelId[]>(() => [modelAt(useStage.getState().activeIndex)]);
  /** +1: moving to a later role (enter from the right), -1: earlier role. */
  const directions = useRef(new Map<ModelId, number>());

  useEffect(
    () =>
      useStage.subscribe((state, prev) => {
        if (state.activeIndex === prev.activeIndex) return;
        const id = modelAt(state.activeIndex);
        const direction = state.activeIndex > prev.activeIndex ? 1 : -1;
        directions.current.set(id, direction);
        directions.current.set(modelAt(prev.activeIndex), direction);
        motion.resetDrag = true;
        setSlots((list) => (list.includes(id) ? list : [...list, id]));
        motion.invalidate();
      }),
    [],
  );

  const removeSlot = useCallback((id: ModelId) => {
    setSlots((list) => list.filter((slot) => slot !== id || slot === modelAt(useStage.getState().activeIndex)));
  }, []);

  const failSlot = useCallback((id: ModelId) => {
    if (modelAt(useStage.getState().activeIndex) === id) useStage.getState().setModelStatus('error');
    setSlots((list) => list.filter((slot) => slot !== id));
  }, []);

  useEffect(() => {
    for (const offset of [1, -1, 2]) {
      const role = roles[activeIndex + offset];
      if (role) preloadModel(role.model);
    }
  }, [activeIndex]);

  return (
    <>
      <DragDynamics />
      {slots.map((id) => (
        <SlotErrorBoundary key={id} id={id} onFailed={failSlot}>
          <Suspense fallback={id === activeId ? <LoadingReporter /> : null}>
            <ModelSlot
              id={id}
              active={id === activeId}
              directions={directions}
              reducedMotion={reducedMotion}
              onExited={removeSlot}
            />
          </Suspense>
        </SlotErrorBoundary>
      ))}
    </>
  );
}

interface ModelSlotProps {
  id: ModelId;
  active: boolean;
  directions: RefObject<Map<ModelId, number>>;
  reducedMotion: boolean;
  onExited: (id: ModelId) => void;
}

function ModelSlot({ id, active, directions, reducedMotion, onExited }: ModelSlotProps) {
  const conveyor = useRef<Group>(null);
  const turntable = useRef<Group>(null);
  /** Smoothed chapter progress handed to the model's animation. */
  const progress = useRef(motion.progress);
  const springs = useRef<{ x: Spring | null; yaw: Spring; progress: Spring }>({
    x: null,
    yaw: new Spring(models[id].view.yaw + (motion.progress - 0.5) * models[id].view.sweep),
    progress: new Spring(motion.progress),
  });
  const exited = useRef(false);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const setModelStatus = useStage((s) => s.setModelStatus);

  useEffect(() => {
    if (active) setModelStatus('ready');
  }, [active, setModelStatus]);

  useFrame((state, frameDelta) => {
    if (!conveyor.current || !turntable.current) return;
    const delta = frameStep(frameDelta);
    const view = models[id].view;
    const s = springs.current;
    const direction = directions.current.get(id);
    const offscreen = visibleHalfWidth(camera) + 1.3;

    // Conveyor: ease in from one side, out the other.
    if (!s.x) s.x = new Spring(direction === undefined || reducedMotion ? 0 : direction * offscreen);
    const targetX = active ? 0 : -(direction ?? 1) * offscreen;
    if (reducedMotion) s.x.snap(targetX);
    else s.x.step(targetX, 0.32, delta);
    conveyor.current.position.x = s.x.value;
    let moving = !s.x.settled(targetX, 1e-3);

    if (!active && !exited.current && Math.abs(s.x.value - targetX) < 0.02) {
      exited.current = true;
      onExited(id);
      return;
    }
    if (active) exited.current = false;

    // Scroll-linked progress, smoothed so wheel steps become one continuous move.
    if (active) {
      s.progress.step(motion.progress, 0.22, delta);
      progress.current = s.progress.value;
      moving ||= !s.progress.settled(motion.progress);
    }

    // Turntable: resting angle + scroll sweep + the reader's drag and tilt.
    const input = active ? motion.dragYaw + motion.tiltX * 0.45 : 0;
    const yawTarget = view.yaw + (progress.current - 0.5) * view.sweep + input;
    s.yaw.step(yawTarget, 0.16, delta);
    turntable.current.rotation.y = s.yaw.value;
    moving ||= !s.yaw.settled(yawTarget);

    if (moving) state.invalidate();
  });

  return (
    <group ref={conveyor}>
      <group ref={turntable}>
        <StageModel
          id={id}
          active={active}
          progressRef={progress}
          reducedMotion={reducedMotion}
          onMeasured={rememberSize}
        />
      </group>
    </group>
  );
}

/** Inertia after a drag, and easing the drag back to rest when the model changes. */
function DragDynamics() {
  useFrame((state, frameDelta) => {
    const delta = frameStep(frameDelta);
    if (motion.resetDrag) {
      motion.dragVelocity = 0;
      motion.dragYaw = MathUtils.damp(motion.dragYaw, 0, 5, delta);
      if (Math.abs(motion.dragYaw) < 0.002) {
        motion.dragYaw = 0;
        motion.resetDrag = false;
      }
      state.invalidate();
      return;
    }
    if (motion.dragVelocity !== 0) {
      motion.dragYaw += motion.dragVelocity * delta;
      motion.dragVelocity *= Math.exp(-3.5 * delta);
      if (Math.abs(motion.dragVelocity) < 0.01) motion.dragVelocity = 0;
      state.invalidate();
    }
  });
  return null;
}

function LoadingReporter() {
  const setModelStatus = useStage((s) => s.setModelStatus);
  useEffect(() => {
    setModelStatus('loading');
  }, [setModelStatus]);
  return null;
}

class SlotErrorBoundary extends Component<
  { id: ModelId; onFailed: (id: ModelId) => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailed(this.props.id);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
