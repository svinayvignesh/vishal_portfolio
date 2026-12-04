import { Box3, Euler, Group, Mesh, Vector3, type AnimationClip, type Object3D } from 'three';

const vertex = new Vector3();

/**
 * Exact bounding box of everything under `root`, measured vertex by vertex.
 * Two shortcuts give wrong answers here: a mesh's own box transformed into the
 * scene grows whenever the mesh is rotated (the truck measured almost a metre
 * too deep below its wheels, so it floated above its shadow), and three.js's
 * box for morph targets assumes every target is applied at once (for a clip
 * baked into one target per frame that is many times too big).
 */
function boundsOf(root: Object3D, target = new Box3()) {
  root.updateWorldMatrix(true, true);
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const position = object.geometry.attributes.position;
    if (!position) return;
    const morphed = Boolean(object.morphTargetInfluences && object.geometry.morphAttributes.position);
    const e = object.matrixWorld.elements;
    for (let i = 0; i < position.count; i++) {
      let x: number;
      let y: number;
      let z: number;
      if (morphed) {
        object.getVertexPosition(i, vertex);
        ({ x, y, z } = vertex);
      } else {
        x = position.getX(i);
        y = position.getY(i);
        z = position.getZ(i);
      }
      const wx = e[0] * x + e[4] * y + e[8] * z + e[12];
      const wy = e[1] * x + e[5] * y + e[9] * z + e[13];
      const wz = e[2] * x + e[6] * y + e[10] * z + e[14];
      if (wx < minX) minX = wx;
      if (wx > maxX) maxX = wx;
      if (wy < minY) minY = wy;
      if (wy > maxY) maxY = wy;
      if (wz < minZ) minZ = wz;
      if (wz > maxZ) maxZ = wz;
    }
  });
  if (minX <= maxX) {
    target.expandByPoint(vertex.set(minX, minY, minZ));
    target.expandByPoint(vertex.set(maxX, maxY, maxZ));
  }
  return target;
}

export interface Normalization {
  /** Uniform scale that makes the model's footprint radius 1. */
  scale: number;
  /** Centre of the posed model, in posed (unscaled) space. */
  center: Vector3;
  /** Height after normalisation. */
  height: number;
  /** Footprint width (x) and depth (z) after normalisation. */
  width: number;
  depth: number;
  /**
   * Where the model stands at rest, relative to the normalised centre. The
   * contact shadow uses it: a part that moves out later shouldn't cast a shadow
   * where its cover will be.
   */
  footprint: { x: number; z: number; width: number; depth: number };
}

/** Puts a model into its most extended pose and returns a function that undoes it. */
export type ExtremePose = (scene: Object3D) => () => void;

/**
 * Measures a model in the given pose so every model can be shown at the same
 * size: footprint radius 1, centred on the origin. `extremes` lets animated
 * models also be measured in their most extended poses, so they stay in frame.
 */
export function measureModel(
  scene: Object3D,
  pose: [number, number, number],
  extremes: ExtremePose[] = [],
): Normalization {
  const pivot = new Group();
  pivot.rotation.copy(new Euler(...pose));
  const parent = scene.parent;
  pivot.add(scene);
  pivot.updateMatrixWorld(true);

  const box = boundsOf(pivot);
  const rest = box.clone();

  for (const pose of extremes) {
    const restore = pose(scene);
    boundsOf(pivot, box);
    restore();
  }
  pivot.updateMatrixWorld(true);

  pivot.remove(scene);
  if (parent) parent.add(scene);

  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  const radius = Math.max(Math.hypot(size.x, size.z) / 2, 1e-6);
  const scale = 1 / radius;
  const restSize = rest.getSize(new Vector3());
  const restCenter = rest.getCenter(new Vector3());
  return {
    scale,
    center,
    height: size.y * scale,
    width: size.x * scale,
    depth: size.z * scale,
    footprint: {
      x: (restCenter.x - center.x) * scale,
      z: (restCenter.z - center.z) * scale,
      width: restSize.x * scale,
      depth: restSize.z * scale,
    },
  };
}

/** Extreme pose helper: applies the morph weights a clip has at `time`. */
export function morphPoseAt(clip: AnimationClip, time: number): ExtremePose {
  return (scene) => {
    const restores: (() => void)[] = [];
    for (const track of clip.tracks) {
      if (!track.name.endsWith('.morphTargetInfluences')) continue;
      const mesh = scene.getObjectByName(track.name.split('.')[0]);
      if (!(mesh instanceof Mesh) || !mesh.morphTargetInfluences) continue;
      const influences = mesh.morphTargetInfluences;
      const count = influences.length;
      let frame = 0;
      while (frame < track.times.length - 1 && track.times[frame + 1] <= time) frame++;
      const saved = influences.slice();
      for (let i = 0; i < count; i++) influences[i] = track.values[frame * count + i];
      restores.push(() => saved.forEach((value, i) => (influences[i] = value)));
    }
    return () => restores.forEach((restore) => restore());
  };
}

/** Extreme pose helper: moves a named node by an offset. */
export function nodeOffset(name: string, offset: [number, number, number]): ExtremePose {
  return (scene) => {
    const node = scene.getObjectByName(name);
    if (!node) return () => {};
    const saved = node.position.clone();
    node.position.add(new Vector3(...offset));
    return () => node.position.copy(saved);
  };
}
