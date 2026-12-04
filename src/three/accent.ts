import { Color, Vector3 } from 'three';

/**
 * One extra light that is always in the studio, off unless the model on stage
 * asks for it (the CNC's work light, the furnace's heat). Models used to bring
 * their own lights, but adding or removing a light makes three.js recompile
 * every material in the scene, which froze the page on each model change.
 */
export const accent = {
  /** Wanted intensity; the light eases towards it. */
  target: 0,
  color: new Color('#ffffff'),
  /** Where the light shines from (it's a directional light aimed at the model). */
  position: new Vector3(0, 5, 5),
};

/** Called by the model on stage, every frame it wants the light. */
export function setAccent(intensity: number, color: string, position: [number, number, number]) {
  accent.target = intensity;
  accent.color.set(color);
  accent.position.set(...position);
}

/** Fades the light out, keeping its colour and direction while it fades. */
export function accentOff() {
  accent.target = 0;
}
