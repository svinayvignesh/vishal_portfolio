import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import {
  BackSide,
  BoxGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type DirectionalLight,
  type Vector3Tuple,
} from 'three';
import { accent } from './accent';
import { frameStep, Spring } from './spring';

/**
 * A dark photo studio, built on the GPU at start-up (no HDR download): a dim
 * room with a large overhead softbox, cool and warm strip lights at the sides,
 * and a rim strip behind. Metal parts pick these up as long, soft highlights,
 * the way machinery is lit for product photography.
 */
function buildStudio() {
  const scene = new Scene();
  const room = new Mesh(new BoxGeometry(24, 14, 24), new MeshBasicMaterial({ color: '#0b1018', side: BackSide }));
  scene.add(room);

  const panel = (size: [number, number], color: string, strength: number, position: Vector3Tuple) => {
    const mesh = new Mesh(
      new PlaneGeometry(...size),
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(strength), side: DoubleSide }),
    );
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };

  panel([9, 5], '#ffffff', 2.6, [0, 6.5, 1.5]); // overhead softbox
  panel([2.2, 8], '#dce7ff', 1.8, [-8, 1.5, 3]); // cool strip, left
  panel([2.2, 8], '#fff0dc', 1.5, [8, 1.5, 2]); // warm strip, right
  panel([12, 1.6], '#ffffff', 1.2, [0, 2.5, -9]); // rim strip, behind
  panel([8, 1.2], '#9fb3cc', 0.5, [0, -3, 7]); // faint floor bounce, front

  return scene;
}

export function StudioLights() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const studio = buildStudio();
    const environment = pmrem.fromScene(studio, 0.035).texture;
    scene.environment = environment;
    scene.environmentIntensity = 1;
    studio.traverse((object) => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        (object.material as MeshBasicMaterial).dispose();
      }
    });
    pmrem.dispose();
    invalidate();
    return () => {
      scene.environment = null;
      environment.dispose();
    };
  }, [gl, scene, invalidate]);

  return (
    <>
      {/* Key: warm, high and to the right, like a softbox. */}
      <directionalLight position={[5, 7, 6]} intensity={1.6} color="#fff4e6" />
      {/* Rim: cool, from behind, separates dark parts from the dark backdrop. */}
      <directionalLight position={[-6, 5, -7]} intensity={2.2} color="#bcd3ff" />
      <directionalLight position={[7, 3, -5]} intensity={0.9} color="#e6eeff" />
      <hemisphereLight args={['#c9d6e8', '#0d1219', 0.35]} />
      <AccentLight />
    </>
  );
}

/** The always-present accent light (see accent.ts), eased so it fades in and out. */
function AccentLight() {
  const light = useRef<DirectionalLight>(null);
  const intensity = useRef(new Spring(0));

  useFrame((state, frameDelta) => {
    const current = light.current;
    if (!current) return;
    const delta = frameStep(frameDelta);
    const spring = intensity.current;
    spring.step(accent.target, 0.3, delta);
    current.intensity = Math.max(0, spring.value);
    current.color.lerp(accent.color, 1 - Math.exp(-10 * delta));
    current.position.copy(accent.position);
    if (!spring.settled(accent.target, 1e-3)) state.invalidate();
  });

  return <directionalLight ref={light} intensity={0} />;
}
