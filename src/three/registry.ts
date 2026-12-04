import { useGLTF } from '@react-three/drei';
import { models, type ModelId } from '@/data/models';
import type { Normalization } from './normalize';

/** Self-hosted Draco decoder (public/draco), so no third-party CDN is needed. */
export const DRACO_PATH = '/draco/';

/** Measured size of each loaded model; the camera frames the active one. */
export const measured = new Map<ModelId, Normalization>();

/** Starts downloading a model before it is needed. */
export function preloadModel(id: ModelId) {
  useGLTF.preload(models[id].url, DRACO_PATH);
}
