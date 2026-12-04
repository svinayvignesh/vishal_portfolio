import { create } from 'zustand';

export type ModelStatus = 'idle' | 'loading' | 'ready' | 'error';
export type TiltState = 'unsupported' | 'off' | 'on' | 'denied';

interface StageState {
  /** Index into portfolioData.roles of the chapter currently being read. */
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  modelStatus: ModelStatus;
  setModelStatus: (status: ModelStatus) => void;
  tilt: TiltState;
  setTilt: (tilt: TiltState) => void;
  /** Hides the "drag to rotate" hint after the first interaction. */
  hasInteracted: boolean;
  markInteracted: () => void;
}

export const useStage = create<StageState>((set) => ({
  activeIndex: 0,
  setActiveIndex: (activeIndex) => set({ activeIndex }),
  modelStatus: 'idle',
  setModelStatus: (modelStatus) => set({ modelStatus }),
  tilt: 'unsupported',
  setTilt: (tilt) => set({ tilt }),
  hasInteracted: false,
  markInteracted: () => set({ hasInteracted: true }),
}));

/**
 * Values that change every frame (scroll position, drag, device tilt). They are
 * written by DOM event handlers and read inside the 3D render loop, so they live
 * outside React state and never cause re-renders.
 */
export const motion = {
  /** 0 → 1 progress through the active role chapter. */
  progress: 0,
  /** Turntable rotation added by dragging, in radians. */
  dragYaw: 0,
  /** Radians per second carried after a drag ends (inertia). */
  dragVelocity: 0,
  /** Set when the active model changes so the drag offset eases back home. */
  resetDrag: false,
  /** -1 → 1 device tilt, left/right and forward/back. */
  tiltX: 0,
  tiltY: 0,
  /** Whether the stage is on screen; the render loop pauses when it is not. */
  stageVisible: false,
  /**
   * Asks the 3D view for a new frame. The stage renders only when something
   * moves (scroll, drag, tilt, a model swap), so input handlers call this.
   */
  invalidate: () => {},
};
