import { Mesh, Vector3, type Camera, type Material, type Object3D, type Scene, type Texture, type WebGLRenderer } from 'three';
import { modelFraming } from '@/data/modelFraming';
import { models, type ModelId } from '@/data/models';
import { motion } from '@/state/stage';
import { prepareMaterials } from './materials';
import type { Normalization } from './normalize';

/** Self-hosted Draco decoder (public/draco), so no third-party CDN is needed. */
export const DRACO_PATH = '/draco/';

const framings = new Map<ModelId, Normalization>();

/**
 * Size, centre and footprint of a model, measured ahead of time by
 * scripts/measure-models.mjs (src/data/modelFraming.ts), so nothing has to
 * scan the model's vertices in the browser.
 */
export function getFraming(id: ModelId): Normalization {
  let framing = framings.get(id);
  if (!framing) {
    const data = modelFraming[id];
    framing = { ...data, center: new Vector3(...data.center) };
    framings.set(id, framing);
  }
  return framing;
}

/*
 * Warm-up. The first time three.js draws a material it compiles a shader
 * program for it, and the page freezes until that's done: on a Mac it measured
 * about 160 ms per program, several per model, every time a model came on
 * stage. Instead, each model's programs are compiled in the background
 * (compileAsync) and its textures uploaded while the reader is still on the
 * previous role, and a model only comes on stage once that's finished.
 */

interface Warmup {
  promise: Promise<void>;
  resolve: () => void;
  started: boolean;
}

const warmups = new Map<ModelId, Warmup>();
const warm = new Set<ModelId>();

function warmupFor(id: ModelId) {
  let entry = warmups.get(id);
  if (!entry) {
    let resolve = () => {};
    const promise = new Promise<void>((done) => (resolve = done));
    entry = { promise, resolve, started: false };
    warmups.set(id, entry);
  }
  return entry;
}

export const isWarm = (id: ModelId) => warm.has(id);

/** Resolves once the model can be drawn without compiling anything. */
export const whenWarm = (id: ModelId) => warmupFor(id).promise;

export function warmModel(id: ModelId, model: Object3D, gl: WebGLRenderer, camera: Camera, stage: Scene) {
  const entry = warmupFor(id);
  if (entry.started) return entry.promise;
  entry.started = true;

  // Materials must be in their final form before compiling, or they'd compile again.
  prepareMaterials(model, models[id].view);

  untilEnvironment(stage)
    // Programs depend on the studio's lights and environment, so compile against the stage scene.
    .then(() => gl.compileAsync(model, camera, stage))
    .then(() => uploadTextures(gl, model))
    // If warming up fails, the model still draws; it just compiles on first use.
    .catch(() => {})
    .finally(() => {
      warm.add(id);
      entry.resolve();
      motion.invalidate();
    });
  return entry.promise;
}

function untilEnvironment(stage: Scene) {
  return new Promise<void>((resolve) => {
    const check = () => (stage.environment ? resolve() : setTimeout(check, 30));
    check();
  });
}

/** Uploads a model's textures one at a time, yielding between them so no single task runs long. */
async function uploadTextures(gl: WebGLRenderer, model: Object3D) {
  const textures = new Set<Texture>();
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const list: Material[] = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of list) {
      for (const value of Object.values(material)) {
        if ((value as Texture | null)?.isTexture) textures.add(value as Texture);
      }
    }
  });
  for (const texture of textures) {
    gl.initTexture(texture);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}
