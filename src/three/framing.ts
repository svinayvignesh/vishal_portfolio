import type { AnimationClip } from 'three';
import type { ModelId } from '@/data/models';
import { morphPoseAt, nodeOffset, type ExtremePose } from './normalize';

/**
 * Model-specific facts shared by the runtime animations (StageModel.tsx) and
 * the framing measurement (scripts/measure-models.mjs).
 */

/** Fraction of the folder clip at which the folder is fully open (the clip is trimmed to end there). */
export const FOLDER_OPEN = 1;
/** The page that lifts out of the open folder. */
export const FOLDER_PAGE = 'A4_Page3Shape_2_0';
export const FOLDER_PAGE_LIFT = 0.3;
/** The resin printer's UV lid. */
export const PRINTER_LID = 'capac_Material029_0';
export const PRINTER_LID_LIFT = 0.3;

/** Poses a model passes through while animating, so the framing allows for them. */
export function extremePosesFor(id: ModelId, animations: AnimationClip[]): ExtremePose[] {
  if (id === 'folder' && animations[0]) {
    const clip = animations[0];
    // Cover standing upright part-way through opening, then lying fully open.
    return [
      morphPoseAt(clip, clip.duration * FOLDER_OPEN * 0.55),
      morphPoseAt(clip, clip.duration * FOLDER_OPEN),
      nodeOffset(FOLDER_PAGE, [0, FOLDER_PAGE_LIFT, 0]),
    ];
  }
  if (id === 'printer') return [nodeOffset(PRINTER_LID, [0, PRINTER_LID_LIFT, 0])];
  return [];
}
