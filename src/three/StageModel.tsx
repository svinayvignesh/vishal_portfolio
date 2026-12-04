import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  LoopRepeat,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  type AnimationClip,
  type Group,
  type Object3D,
} from 'three';
import { models, type ModelId } from '@/data/models';
import { accentOff, setAccent } from './accent';
import {
  PRESS_RAM,
  PRESS_STROKE,
  PRINTER_LID,
  PRINTER_LID_LIFT,
  ROUTER_CARRIAGE,
  ROUTER_CARRIAGE_CENTRE,
  ROUTER_CARRIAGE_SWING,
  ROUTER_GANTRY,
  ROUTER_GANTRY_TRAVEL,
} from './framing';
import type { Normalization } from './normalize';
import { DRACO_PATH, getFraming } from './registry';

const smooth = (edge0: number, edge1: number, x: number) => MathUtils.smoothstep(x, edge0, edge1);

interface StageModelProps {
  id: ModelId;
  /** The model belongs to the role on screen (not one sliding away). */
  active: boolean;
  /** Smoothed 0 → 1 progress through the role chapter. */
  progressRef: { current: number };
  reducedMotion: boolean;
}

/** One model, scaled and centred from its measured framing, running its scroll-linked animation. */
export function StageModel({ id, active, progressRef, reducedMotion }: StageModelProps) {
  const model = models[id];
  const gltf = useGLTF(model.url, DRACO_PATH);
  const root = useRef<Group>(null);

  // Its materials were prepared and compiled while warming up (registry.ts), before it came on stage.
  const { center, scale, height, footprint } = getFraming(id);

  return (
    <group>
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
  progressRef: { current: number };
  reducedMotion: boolean;
}

function Behavior(props: BehaviorProps) {
  switch (props.id) {
    case 'router':
      return <RouterBehavior {...props} />;
    case 'printer':
      return <PrinterBehavior {...props} />;
    case 'cnc':
      return <CncBehavior {...props} />;
    case 'press':
      return <PressBehavior {...props} />;
    case 'turbine':
      return <TurbineBehavior {...props} />;
    case 'truck':
      return <TruckBehavior {...props} />;
  }
}

/**
 * The router at work: the gantry runs down the table while the spindle carriage
 * swings across it, like a toolpath, as the role is read.
 */
function RouterBehavior({ scene, progressRef }: BehaviorProps) {
  const parts = useMemo(() => {
    const gantry = scene.getObjectByName(ROUTER_GANTRY);
    const carriage = scene.getObjectByName(ROUTER_CARRIAGE);
    return {
      gantry,
      carriage,
      gantryRest: gantry?.position.clone(),
      carriageRest: carriage?.position.clone(),
    };
  }, [scene]);

  useFrame(() => {
    const { gantry, carriage, gantryRest, carriageRest } = parts;
    const p = progressRef.current;
    const [from, to] = ROUTER_GANTRY_TRAVEL;
    const along = from + (to - from) * smooth(0, 1, p);
    const across = ROUTER_CARRIAGE_CENTRE + ROUTER_CARRIAGE_SWING * Math.sin(p * Math.PI * 3);
    if (gantry && gantryRest) gantry.position.set(gantryRest.x + along, gantryRest.y, gantryRest.z);
    if (carriage && carriageRest) carriage.position.set(carriageRest.x + along, carriageRest.y, carriageRest.z + across);
  });

  useEffect(
    () => () => {
      if (parts.gantry && parts.gantryRest) parts.gantry.position.copy(parts.gantryRest);
      if (parts.carriage && parts.carriageRest) parts.carriage.position.copy(parts.carriageRest);
    },
    [parts],
  );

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

/** The shop's work light comes on over the machine as the role is read. */
function CncBehavior({ active, progressRef }: BehaviorProps) {
  useFrame(() => {
    if (active) setAccent(1.6 * smooth(0.05, 0.35, progressRef.current), '#d6e8ff', [2, 6, 5]);
  });
  useAccentOffWhenLeaving(active);
  return null;
}

/** The ram comes down onto the aluminium sheet on the anvil as the role is read. */
function PressBehavior({ scene, progressRef }: BehaviorProps) {
  const ram = useMemo(() => scene.getObjectByName(PRESS_RAM), [scene]);
  const restY = useMemo(() => ram?.position.y ?? 0, [ram]);

  useFrame(() => {
    if (ram) ram.position.y = restY - PRESS_STROKE * smooth(0.15, 0.75, progressRef.current);
  });

  useEffect(
    () => () => {
      if (ram) ram.position.y = restY;
    },
    [ram, restY],
  );

  return null;
}

/** Fades the accent light out when this model stops being the one on stage. */
function useAccentOffWhenLeaving(active: boolean) {
  useEffect(() => {
    if (!active) return;
    return accentOff;
  }, [active]);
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

/** Headlights come on as the role is read (their materials are set up to glow by prepareMaterials). */
function TruckBehavior({ id, scene, progressRef }: BehaviorProps) {
  const lights = useMemo(() => {
    const glow = models[id].view.glow;
    const found = new Set<MeshStandardMaterial>();
    scene.traverse((object) => {
      if (object instanceof Mesh && object.material instanceof MeshStandardMaterial && glow?.test(object.material.name)) {
        found.add(object.material);
      }
    });
    return [...found];
  }, [id, scene]);

  useFrame(() => {
    const on = smooth(0.15, 0.45, progressRef.current);
    for (const material of lights) material.emissiveIntensity = 1.6 * on;
  });

  return null;
}
