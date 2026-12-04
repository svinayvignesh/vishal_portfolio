#!/usr/bin/env node
/**
 * Rebuilds the web-ready 3D models in src/assets/models from the sources in
 * models-src/transformed (the gltfjsx --transform output the old site used).
 *
 * What it does per model: welds and simplifies dense meshes (they are shown a
 * few hundred pixels wide, so millions of triangles are wasted on phones),
 * re-encodes textures as WebP at no more than 1024 px, then compresses the
 * geometry: Draco for static meshes, Meshopt for the folder (Draco cannot
 * compress morph targets, which the folder animation is made of).
 *
 * The tools are not part of the site's dependencies. Install them once:
 *   npm install --no-save @gltf-transform/core@4 @gltf-transform/extensions@4 \
 *     @gltf-transform/functions@4 meshoptimizer@1 draco3dgltf@1 sharp@0.35
 * then run:
 *   npm run models
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inputDir = path.join(root, 'models-src', 'transformed');
const outputDir = path.join(root, 'src', 'assets', 'models');

/** simplify.error is relative to the mesh size: 0.002 = 0.2%. */
const MODELS = {
  // The site plays the first 3.5 s of the folder clip (it opens; the rest closes it again).
  folder: {
    source: 'document_file_folder-transformed.glb',
    simplify: null,
    compress: 'meshopt',
    trimMorphAnimation: { until: 3.5, every: 3 },
  },
  printer: { source: 'resin_3d_printer-transformed.glb', simplify: { ratio: 0.1, error: 0.003 }, compress: 'draco' },
  cnc: { source: 'cnc_machine-transformed.glb', simplify: { ratio: 0.15, error: 0.002 }, compress: 'draco' },
  furnace: {
    source: 'schaefer_gas_aluminum_furnace-transformed.glb',
    simplify: { ratio: 0.15, error: 0.002 },
    compress: 'draco',
  },
  // Not simplified: its fan blades are thin, and simplifying collapsed some of them.
  turbine: { source: 'turbine-transformed.glb', simplify: null, compress: 'draco' },
  truck: {
    source: 'ford_f150_raptor-transformed.glb',
    simplify: { ratio: 0.35, error: 0.001 },
    compress: 'draco',
    // Thirty small textures (badges, lights, tyres); 512 px is plenty at stage size.
    maxTexture: 512,
    oneBlackPaint: /^PaletteMaterial/,
  },
};

async function loadTools() {
  try {
    const [core, extensions, functions, meshopt, draco3d, sharp] = await Promise.all([
      import('@gltf-transform/core'),
      import('@gltf-transform/extensions'),
      import('@gltf-transform/functions'),
      import('meshoptimizer'),
      import('draco3dgltf'),
      import('sharp'),
    ]);
    return { core, extensions, functions, meshopt, draco3d: draco3d.default, sharp: sharp.default };
  } catch {
    console.error(
      'The model tools are not installed. Run:\n  npm install --no-save @gltf-transform/core@4 ' +
        '@gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer@1 draco3dgltf@1 sharp@0.35',
    );
    process.exit(1);
  }
}

const { core, extensions, functions, meshopt, draco3d, sharp } = await loadTools();
const { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = meshopt;
await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready, MeshoptDecoder.ready]);

const io = new core.NodeIO().registerExtensions(extensions.ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
  'meshopt.decoder': MeshoptDecoder,
  'meshopt.encoder': MeshoptEncoder,
});

const triangles = (doc) =>
  doc
    .getRoot()
    .listMeshes()
    .flatMap((mesh) => mesh.listPrimitives())
    .reduce((sum, prim) => sum + (prim.getIndices()?.getCount() ?? prim.getAttribute('POSITION').getCount()) / 3, 0);

/**
 * The folder animation is baked as one morph target per frame (30 fps, one-hot
 * weights). Keep the part the site plays, and every `every`-th frame of it: the
 * animation interpolates between the frames that remain.
 */
function trimMorphAnimation({ until, every }) {
  return (doc) => {
    for (const animation of doc.getRoot().listAnimations()) {
      for (const channel of animation.listChannels()) {
        if (channel.getTargetPath() !== 'weights') continue;
        const sampler = channel.getSampler();
        const mesh = channel.getTargetNode().getMesh();
        const times = sampler.getInput().getArray();
        const weights = sampler.getOutput().getArray();
        const count = weights.length / times.length;

        const keys = [];
        for (let i = 0; i < times.length && times[i] <= until + 1e-4; i += every) keys.push(i);
        const last = times.findIndex((t) => Math.abs(t - until) < 1e-4);
        if (last >= 0 && keys.at(-1) !== last) keys.push(last);

        const used = [];
        for (let j = 0; j < count; j++) {
          if (keys.some((i) => Math.abs(weights[i * count + j]) > 1e-6)) used.push(j);
        }
        const nextWeights = new Float32Array(keys.length * used.length);
        keys.forEach((i, row) => used.forEach((j, k) => (nextWeights[row * used.length + k] = weights[i * count + j])));
        sampler.getInput().setArray(new Float32Array(keys.map((i) => times[i])));
        sampler.getOutput().setArray(nextWeights);

        for (const primitive of mesh.listPrimitives()) {
          primitive.listTargets().forEach((target, j) => {
            if (!used.includes(j)) primitive.removeTarget(target);
          });
        }
        const defaults = mesh.getWeights();
        if (defaults.length) mesh.setWeights(used.map((j) => defaults[j] ?? 0));
      }
    }
  };
}

/**
 * The truck's black paint came in two finishes: some body panels metallic
 * black, others plain black. Under studio light they read as different colours
 * (one door stood out). Give every near-black swatch of its palette textures
 * the same non-metallic finish; the site adds a clear coat on top.
 */
function oneBlackPaint(materialName) {
  return async (doc) => {
    const decode = (texture) =>
      sharp(Buffer.from(texture.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const material of doc.getRoot().listMaterials()) {
      if (!materialName.test(material.getName())) continue;
      const base = material.getBaseColorTexture();
      const mr = material.getMetallicRoughnessTexture();
      if (!base || !mr) continue;
      const [color, finish] = await Promise.all([decode(base), decode(mr)]);
      const pixels = Buffer.from(finish.data);
      const { width, height } = finish.info;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const cx = Math.floor((x * color.info.width) / width);
          const cy = Math.floor((y * color.info.height) / height);
          const c = (cy * color.info.width + cx) * 4;
          // glTF packs metalness in the blue channel.
          if (Math.max(color.data[c], color.data[c + 1], color.data[c + 2]) <= 16) pixels[(y * width + x) * 4 + 2] = 0;
        }
      }
      const png = await sharp(pixels, { raw: { width, height, channels: 4 } }).png().toBuffer();
      material.setMetallicRoughnessTexture(
        doc.createTexture(`${mr.getName()}-paint`).setImage(new Uint8Array(png)).setMimeType('image/png'),
      );
    }
  };
}

/**
 * Meshopt compression, as functions.meshopt({ level: 'medium' }) does it, except
 * that morph-target normals stay full precision. Quantizing them stores each
 * component in [-1, 1], but a part that flips over (the folder cover opening)
 * needs normal deltas down to -2: clamped, the cover's inside rendered black.
 */
async function meshoptKeepingMorphNormals(doc) {
  const { reorder, quantize } = functions;
  await doc.transform(
    reorder({ encoder: MeshoptEncoder, target: 'size' }),
    quantize({ pattern: /.*/, patternTargets: /^(POSITION|TEXCOORD_\d+)$/ }),
  );
  doc
    .createExtension(extensions.EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: extensions.EXTMeshoptCompression.EncoderMethod.QUANTIZE });
}

const only = process.argv[2];
fs.mkdirSync(outputDir, { recursive: true });

for (const [id, config] of Object.entries(MODELS)) {
  if (only && only !== id) continue;
  const input = path.join(inputDir, config.source);
  const doc = await io.read(input);
  const before = triangles(doc);

  const { dedup, weld, simplify, textureCompress, prune, draco } = functions;
  const steps = [dedup()];
  if (config.trimMorphAnimation) steps.push(trimMorphAnimation(config.trimMorphAnimation));
  if (config.oneBlackPaint) steps.push(oneBlackPaint(config.oneBlackPaint));
  if (config.simplify) {
    steps.push(weld(), simplify({ simplifier: MeshoptSimplifier, ...config.simplify }));
  }
  const maxTexture = config.maxTexture ?? 1024;
  steps.push(
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [maxTexture, maxTexture], quality: 88 }),
    prune(),
  );
  steps.push(config.compress === 'meshopt' ? meshoptKeepingMorphNormals : draco({ method: 'edgebreaker' }));
  await doc.transform(...steps);

  const output = path.join(outputDir, `${id}.glb`);
  await io.write(output, doc);
  const kb = (file) => `${Math.round(fs.statSync(file).size / 1024)} KB`;
  console.log(
    `${id.padEnd(8)} ${Math.round(before).toLocaleString()} → ${Math.round(triangles(doc)).toLocaleString()} triangles, ` +
      `${kb(input)} → ${kb(output)}`,
  );
}
