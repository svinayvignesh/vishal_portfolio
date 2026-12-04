import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  Color,
  LoopRepeat,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  type AnimationClip,
  type DirectionalLight,
  type Group,
  type Object3D,
  type PointLight,
} from 'three';
import { models, type ModelId } from '@/data/models';
import { prepareMaterials } from './materials';
import { measureModel, morphPoseAt, nodeOffset, type ExtremePose, type Normalization } from './normalize';
import { DRACO_PATH } from './registry';

/** Fraction of the folder clip at which the folder is fully open (the clip is trimmed to end there). */
const FOLDER_OPEN = 1;
const PRINTER_LID = 'capac_Material029_0';
const PRINTER_LID_LIFT = 0.3;
const FOLDER_PAGE = 'A4_Page3Shape_2_0';

const smooth = (edge0: number, edge1: number, x: number) => MathUtils.smoothstep(x, edge0, edge1);

/** Poses a model passes through while animating, so the framing allows for them. */
function extremePosesFor(id: ModelId, animations: AnimationClip[]): ExtremePose[] {
  if (id === 'folder' && animations[0]) {
    const clip = animations[0];
    // Cover standing upright part-way through opening, then lying fully open.
    return [
      morphPoseAt(clip, clip.duration * FOLDER_OPEN * 0.55),
      morphPoseAt(clip, clip.duration * FOLDER_OPEN),
      nodeOffset(FOLDER_PAGE, [0, 0.3, 0]),
    ];
  }
  if (id === 'printer') return [nodeOffset(PRINTER_LID, [0, PRINTER_LID_LIFT, 0])];
  return [];
}

interface StageModelProps {
  id: ModelId;
  /** The model belongs to the role on screen (not one sliding away). */
  active: boolean;
  /** Smoothed 0 → 1 progress through the role chapter. */
  progressRef: { current: number };
  reducedMotion: boolean;
  onMeasured: (id: ModelId, normalization: Normalization) => void;
}

/** Loads one model, normalises its size and runs its scroll-linked animation. */
export function StageModel({ id, active, progressRef, reducedMotion, onMeasured }: StageModelProps) {
  const model = models[id];
  const gltf = useGLTF(model.url, DRACO_PATH);
  const root = useRef<Group>(null);
  /** Moves the model (and its floor) on the stage; see FolderBehavior. */
  const shift = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);

  const normalization = useMemo(() => {
    prepareMaterials(gltf.scene, model.view);
    return measureModel(gltf.scene, model.view.pose, extremePosesFor(id, gltf.animations));
  }, [gltf, id, model.view]);

  useEffect(() => {
    onMeasured(id, normalization);
    invalidate();
  }, [id, normalization, onMeasured, invalidate]);

  const { center, scale, height, footprint } = normalization;

  return (
    <group ref={shift}>
      <group scale={scale}>
        <group position={[-center.x, -center.y, -center.z]}>
          <group ref={root} rotation={model.view.pose}>
            <primitive object={gltf.scene} />
            <Behavior
              id={id}
              active={active}
              scene={gltf.scene}
              animations={gltf.animations}
              root={root}
              shift={shift}
              footprint={footprint}
              progressRef={progressRef}
              reducedMotion={reducedMotion}
            />
          </group>
        </group>
      </group>
      <Floor y={-height / 2} footprint={footprint} />
    </group>
  );
}

/**
 * The model's spot on the studio floor: a soft pool of light around it and a
 * contact shadow the shape of its footprint. Two textured quads, no shadow
 * maps. They sit a hair below the model's base so they never fight it for depth.
 */
function Floor({ y, footprint }: { y: number; footprint: Normalization['footprint'] }) {
  const { x, z, width, depth } = footprint;
  const shadow = useMemo(() => shadowTexture(width, depth), [width, depth]);
  return (
    <group position={[0, y - 0.006, 0]} rotation-x={-Math.PI / 2}>
      <mesh scale={[4.6, 4.6, 1]} renderOrder={-2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={poolTexture()} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh
        position={[x, -z, 0.001]}
        scale={[width + SHADOW_MARGIN * 2, depth + SHADOW_MARGIN * 2, 1]}
        renderOrder={-1}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** How far the contact shadow's soft edge reaches past the footprint (the footprint radius is 1). */
const SHADOW_MARGIN = 0.14;
let pool: CanvasTexture | undefined;
const shadows = new Map<string, CanvasTexture>();

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function poolTexture() {
  pool ??= canvasTexture(256, 256, (ctx) => {
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(112, 140, 178, 0.30)');
    gradient.addColorStop(0.45, 'rgba(84, 108, 142, 0.14)');
    gradient.addColorStop(1, 'rgba(60, 78, 104, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  });
  return pool;
}

/** A blurred rounded rectangle the size of the footprint (drawn off-canvas so only its blur lands inside). */
function shadowTexture(width: number, depth: number) {
  const key = `${width.toFixed(2)}x${depth.toFixed(2)}`;
  let texture = shadows.get(key);
  if (texture) return texture;
  const fullWidth = width + SHADOW_MARGIN * 2;
  const fullDepth = depth + SHADOW_MARGIN * 2;
  const scale = 256 / Math.max(fullWidth, fullDepth);
  const w = Math.max(16, Math.round(fullWidth * scale));
  const h = Math.max(16, Math.round(fullDepth * scale));
  const margin = SHADOW_MARGIN * scale;
  texture = canvasTexture(w, h, (ctx) => {
    ctx.shadowColor = 'rgba(2, 4, 8, 0.78)';
    ctx.shadowBlur = margin * 0.9;
    ctx.shadowOffsetX = w * 2;
    ctx.beginPath();
    ctx.roundRect(margin * 1.15 - w * 2, margin * 1.15, w - margin * 2.3, h - margin * 2.3, margin);
    ctx.fill();
  });
  shadows.set(key, texture);
  return texture;
}

interface BehaviorProps {
  id: ModelId;
  active: boolean;
  scene: Object3D;
  animations: AnimationClip[];
  root: React.RefObject<Group | null>;
  shift: React.RefObject<Group | null>;
  footprint: Normalization['footprint'];
  progressRef: { current: number };
  reducedMotion: boolean;
}

function Behavior(props: BehaviorProps) {
  switch (props.id) {
    case 'folder':
      return <FolderBehavior {...props} />;
    case 'printer':
      return <PrinterBehavior {...props} />;
    case 'cnc':
      return <CncBehavior {...props} />;
    case 'furnace':
      return <FurnaceBehavior {...props} />;
    case 'turbine':
      return <TurbineBehavior {...props} />;
    case 'truck':
      return <TruckBehavior {...props} />;
  }
}

/**
 * The folder opens and a page lifts out as the role is read. The stage is
 * framed for the open folder, so while it's closed it is slid over to the
 * centre, and eases across as the cover swings open.
 */
function FolderBehavior({ scene, animations, root, shift, footprint, progressRef }: BehaviorProps) {
  const { actions, names } = useAnimations(animations, root);
  const page = useMemo(() => scene.getObjectByName(FOLDER_PAGE), [scene]);
  const pageBaseY = useMemo(() => page?.position.y ?? 0, [page]);

  useEffect(() => {
    const action = actions[names[0]];
    if (!action) return;
    action.reset().play();
    action.paused = true;
    return () => {
      action.stop();
    };
  }, [actions, names]);

  useFrame(() => {
    const action = actions[names[0]];
    const p = progressRef.current;
    const open = smooth(0.02, 0.55, p);
    if (action) action.time = action.getClip().duration * FOLDER_OPEN * open;
    if (page) page.position.y = pageBaseY + 0.3 * smooth(0.3, 0.75, p);
    shift.current?.position.set(-footprint.x * (1 - open), 0, -footprint.z * (1 - open));
  });

  useEffect(() => {
    const group = shift.current;
    return () => {
      if (page) page.position.y = pageBaseY;
      group?.position.set(0, 0, 0);
    };
  }, [page, pageBaseY, shift]);

  return null;
}

/** The resin printer's UV lid lifts to show the build area. */
function PrinterBehavior({ scene, progressRef }: BehaviorProps) {
  const lid = useMemo(() => scene.getObjectByName(PRINTER_LID), [scene]);
  const baseY = useMemo(() => lid?.position.y ?? 0, [lid]);

  useFrame(() => {
    if (lid) lid.position.y = baseY + PRINTER_LID_LIFT * smooth(0.1, 0.6, progressRef.current);
  });

  useEffect(
    () => () => {
      if (lid) lid.position.y = baseY;
    },
    [lid, baseY],
  );

  return null;
}

/** A work light inside the enclosure comes on while the role is read. */
function CncBehavior({ progressRef }: BehaviorProps) {
  const light = useRef<PointLight>(null);
  useFrame(() => {
    if (light.current) light.current.intensity = 5 * smooth(0.05, 0.35, progressRef.current);
  });
  return <pointLight ref={light} position={[0.1, 1.25, 0.2]} color="#d6e8ff" distance={4} decay={2} intensity={0} />;
}

/** A warm rim light builds behind the furnace as the role is read, like heat. */
function FurnaceBehavior({ progressRef }: BehaviorProps) {
  const light = useRef<DirectionalLight>(null);
  useFrame(() => {
    if (light.current) light.current.intensity = 2.2 * smooth(0.05, 0.7, progressRef.current);
  });
  return <directionalLight ref={light} position={[-6, 4, -9]} color="#ff8a3d" intensity={0} />;
}

/** The turbine spools up as the role is read. */
function TurbineBehavior({ animations, root, progressRef, reducedMotion, active }: BehaviorProps) {
  const { actions, names } = useAnimations(animations, root);

  useEffect(() => {
    const action = actions[names[0]];
    if (!action) return;
    action.reset().setLoop(LoopRepeat, Infinity).play();
    return () => {
      action.stop();
    };
  }, [actions, names]);

  useFrame((state) => {
    const action = actions[names[0]];
    if (!action) return;
    const p = progressRef.current;
    if (reducedMotion) {
      action.paused = true;
      action.time = action.getClip().duration * p;
    } else {
      action.paused = false;
      action.timeScale = 0.12 + 0.9 * smooth(0, 0.8, p);
      // A spinning turbine needs every frame while it's the model on stage.
      if (active) state.invalidate();
    }
  });

  return null;
}

/** Headlights come on as the role is read. */
function TruckBehavior({ scene, progressRef }: BehaviorProps) {
  const lights = useMemo(() => {
    const found: MeshStandardMaterial[] = [];
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const material = object.material;
      if (material instanceof MeshStandardMaterial && /lights|luces/i.test(material.name)) {
        material.emissive = new Color('#fff4dc');
        material.emissiveMap = material.map;
        material.needsUpdate = true;
        found.push(material);
      }
    });
    return found;
  }, [scene]);

  useFrame(() => {
    const on = smooth(0.15, 0.45, progressRef.current);
    for (const material of lights) material.emissiveIntensity = 1.6 * on;
  });

  return null;
}
