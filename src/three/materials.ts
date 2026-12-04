import { Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Material, type Object3D } from 'three';

export interface MaterialOptions {
  /** Strength of studio reflections. */
  reflections?: number;
  /** Materials (matched by name) that get a glossy clear coat, like car paint. */
  clearcoat?: RegExp;
}

const coated = new Map<Material, MeshPhysicalMaterial>();

/** A clear-coated copy of a material: a thin glossy layer over the original finish. */
function withClearcoat(material: MeshStandardMaterial) {
  let result = coated.get(material);
  if (!result) {
    result = new MeshPhysicalMaterial();
    MeshStandardMaterial.prototype.copy.call(result, material);
    result.clearcoat = 1;
    result.clearcoatRoughness = 0.14;
    coated.set(material, result);
  }
  return result;
}

const prepared = new WeakSet<Object3D>();

/**
 * One-time material clean-up for a loaded model:
 * - Glass that uses transmission is swapped for plain transparency. Real
 *   transmission renders the scene a second time every frame, which phones pay
 *   for in battery and heat.
 * - Environment reflections are evened out so every model sits in the same
 *   studio light (or set per model, see ModelView.reflections).
 * - Optionally, paint-like materials get a clear coat (see ModelView.clearcoat).
 */
export function prepareMaterials(scene: Object3D, { reflections = 1, clearcoat }: MaterialOptions = {}) {
  if (prepared.has(scene)) return;
  prepared.add(scene);

  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    if (clearcoat && object.material instanceof MeshStandardMaterial && clearcoat.test(object.material.name)) {
      object.material = withClearcoat(object.material);
    }
    const list: Material[] = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of list) {
      if (material instanceof MeshPhysicalMaterial && material.transmission > 0) {
        material.transmission = 0;
        material.transparent = true;
        material.opacity = 0.3;
        material.roughness = Math.min(material.roughness, 0.12);
        material.depthWrite = false;
      }
      if (material instanceof MeshStandardMaterial) {
        material.envMapIntensity = reflections;
      }
    }
  });
}
