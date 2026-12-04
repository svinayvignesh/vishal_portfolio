import type { ModelId } from '@/data/models';
import { nodeOffset, type ExtremePose } from './normalize';

/**
 * Model-specific facts shared by the runtime animations (StageModel.tsx) and
 * the framing measurement (scripts/measure-models.mjs).
 */

/** The CNC router's moving assemblies (named by scripts/prepare-models.mjs). */
export const ROUTER_GANTRY = 'gantry';
export const ROUTER_CARRIAGE = 'carriage';
/** How far the gantry runs down the table, from where it rests (model units). */
export const ROUTER_GANTRY_TRAVEL: [number, number] = [-0.85, 1.05];
/** The spindle carriage swings across the table around this offset, by this much each way. */
export const ROUTER_CARRIAGE_CENTRE = 0.11;
export const ROUTER_CARRIAGE_SWING = 0.55;

/** The hydraulic press ram, and its stroke down to the sheet on the anvil (model units). */
export const PRESS_RAM = 'ram';
export const PRESS_STROKE = 0.43;

/** The resin printer's UV lid. */
export const PRINTER_LID = 'capac_Material029_0';
export const PRINTER_LID_LIFT = 0.3;

/** Several node offsets applied together. */
function together(...poses: ExtremePose[]): ExtremePose {
  return (scene) => {
    const restores = poses.map((pose) => pose(scene));
    return () => restores.reverse().forEach((restore) => restore());
  };
}

/** Poses a model passes through while animating, so the framing allows for them. */
export function extremePosesFor(id: ModelId): ExtremePose[] {
  if (id === 'router') {
    return ROUTER_GANTRY_TRAVEL.flatMap((along) =>
      [-1, 1].map((side) =>
        together(
          nodeOffset(ROUTER_GANTRY, [along, 0, 0]),
          nodeOffset(ROUTER_CARRIAGE, [along, 0, ROUTER_CARRIAGE_CENTRE + side * ROUTER_CARRIAGE_SWING]),
        ),
      ),
    );
  }
  if (id === 'press') return [nodeOffset(PRESS_RAM, [0, -PRESS_STROKE, 0])];
  if (id === 'printer') return [nodeOffset(PRINTER_LID, [0, PRINTER_LID_LIFT, 0])];
  return [];
}
