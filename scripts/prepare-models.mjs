#!/usr/bin/env node
/**
 * Prepares the two models that came from Objaverse (Creative Commons models from
 * Sketchfab, mirrored on Hugging Face) as sources for optimize-models.mjs, in
 * models-src/transformed. Run once after downloading; `npm run models` does the rest.
 *
 * - cnc_router: "CRP4896 Pro CNC Router" by MichaelDot, CC BY 4.0. A CAD export:
 *   1,590 parts, 3.3 million triangles, standing at 38° to the axes. Regroups it
 *   into the three assemblies the site moves (base, gantry, carriage), drops the
 *   cable-chain links that loop under the gantry (they can't follow it), squares
 *   it to the axes, joins parts that share a material and pre-simplifies. The
 *   original is 124 MB, over GitHub's file limit, so it is downloaded here and
 *   not kept in the repo (models-src/downloads is gitignored).
 * - hydraulic_press: "Hydraulic Press" by Scarecrow_original, CC BY 4.0. Flattens
 *   the node tree so the ram is a top-level node that moves straight down, and
 *   lays a thin aluminium sheet on the anvil for it to press.
 *
 * Needs the same tools as optimize-models.mjs (see there).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const downloads = path.join(root, 'models-src', 'downloads');
const outputDir = path.join(root, 'models-src', 'transformed');
const MIRROR = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs';

const SOURCES = {
  cnc_router: `${MIRROR}/000-024/4fa009e6fade40ceb6b056105f1188ec.glb`,
  hydraulic_press: `${MIRROR}/000-080/0998c9054c3b4c7b9b1f6cf2f2b40d45.glb`,
};

const [core, extensions, functions, meshopt, draco3d] = await Promise.all([
  import('@gltf-transform/core'),
  import('@gltf-transform/extensions'),
  import('@gltf-transform/functions'),
  import('meshoptimizer'),
  import('draco3dgltf').then((m) => m.default),
]).catch(() => {
  console.error('The model tools are not installed: see the note at the top of scripts/optimize-models.mjs.');
  process.exit(1);
});

// Column-major 4×4 matrices, as glTF stores them.
const mat4 = {
  create: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  multiply(out, a, b) {
    const r = new Array(16).fill(0);
    for (let col = 0; col < 4; col++)
      for (let row = 0; row < 4; row++)
        for (let k = 0; k < 4; k++) r[col * 4 + row] += a[k * 4 + row] * b[col * 4 + k];
    for (let i = 0; i < 16; i++) out[i] = r[i];
    return out;
  },
  fromYRotation(out, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    out.splice(0, 16, c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1);
    return out;
  },
  fromTranslation(out, [x, y, z]) {
    out.splice(0, 16, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1);
    return out;
  },
};
const vec3 = {
  transformMat4: (out, [x, y, z], m) => {
    out[0] = m[0] * x + m[4] * y + m[8] * z + m[12];
    out[1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    out[2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    return out;
  },
};
const { MeshoptSimplifier, MeshoptDecoder } = meshopt;
await Promise.all([MeshoptSimplifier.ready, MeshoptDecoder.ready]);
const io = new core.NodeIO().registerExtensions(extensions.ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});

async function download(id) {
  fs.mkdirSync(downloads, { recursive: true });
  const file = path.join(downloads, `${id}.glb`);
  if (!fs.existsSync(file)) {
    console.log(`Downloading ${id}…`);
    const response = await fetch(SOURCES[id]);
    if (!response.ok) throw new Error(`${id}: HTTP ${response.status}`);
    fs.writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  }
  return file;
}

/** World-space positions of a node's mesh, as [x, y, z] triples. */
function worldPositions(node) {
  const matrix = node.getWorldMatrix();
  const out = [];
  for (const prim of node.getMesh()?.listPrimitives() ?? []) {
    const position = prim.getAttribute('POSITION');
    const v = [0, 0, 0];
    for (let i = 0; i < position.getCount(); i++) {
      position.getElement(i, v);
      out.push(vec3.transformMat4([0, 0, 0], v, matrix));
    }
  }
  return out;
}

function bounds(points) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of points) for (let k = 0; k < 3; k++) (min[k] = Math.min(min[k], p[k])), (max[k] = Math.max(max[k], p[k]));
  return { min, max };
}

const meshNodes = (node) => {
  const list = [];
  node.traverse((n) => n.getMesh() && list.push(n));
  return list;
};

const triangles = (doc) =>
  doc
    .getRoot()
    .listMeshes()
    .flatMap((m) => m.listPrimitives())
    .reduce((s, p) => s + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0);

/** Applies `matrix` (in world space) to every top-level node of the scene. */
function transformScene(scene, matrix) {
  for (const node of scene.listChildren()) node.setMatrix(mat4.multiply(mat4.create(), matrix, node.getMatrix()));
}

async function prepareRouter() {
  const doc = await io.read(await download('cnc_router'));
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  const assembly = doc.getRoot().listNodes().find((n) => n.getName() === 'CRP800-4896 N23 8-8 v1');
  // The spoilboard (the table top); its mesh nodes survive flattening, the empty parents may not.
  const spoilboard = meshNodes(doc.getRoot().listNodes().find((n) => n.getName() === 'SpoilBoard:1'));
  const tablePoints = () => spoilboard.flatMap(worldPositions);

  // Which assembly each part belongs to, by the CAD component names.
  const group = new Map();
  for (const component of assembly.listChildren()) {
    const name = component.getName();
    const kind = /^TEZ25 \(7\)/.test(name)
      ? 'drop' // Y-axis cable chain: it loops under the gantry and would be left behind.
      : /^(CRP832|CRP841|CRP842|Motor380)/.test(name)
        ? 'carriage' // spindle carriage, runs along the gantry beam
        : /^(CRP830|CRP820|CRP150|TEZ25 \(6\))/.test(name)
          ? 'gantry' // beam, side legs, drive and the X-axis cable chain
          : 'base';
    for (const node of meshNodes(component)) group.set(node, kind);
  }
  for (const node of meshNodes(scene)) if (!group.has(node)) group.set(node, 'base');

  // The table stands at an angle: find its long axis from the spoilboard and square it to +x.
  const points = tablePoints();
  const mean = points.reduce((m, p) => [m[0] + p[0] / points.length, 0, m[2] + p[2] / points.length], [0, 0, 0]);
  let sxx = 0, sxz = 0, szz = 0;
  for (const p of points) {
    const dx = p[0] - mean[0], dz = p[2] - mean[2];
    sxx += dx * dx; sxz += dx * dz; szz += dz * dz;
  }
  const theta = 0.5 * Math.atan2(2 * sxz, sxx - szz);

  await doc.transform(functions.flatten());
  transformScene(scene, mat4.fromYRotation(mat4.create(), theta));

  // Centre the table on the origin, standing on y = 0.
  const all = bounds(meshNodes(scene).flatMap(worldPositions));
  const table = bounds(tablePoints());
  transformScene(
    scene,
    mat4.fromTranslation(mat4.create(), [-(table.min[0] + table.max[0]) / 2, -all.min[1], -(table.min[2] + table.max[2]) / 2]),
  );

  const groups = Object.fromEntries(['base', 'gantry', 'carriage'].map((kind) => [kind, doc.createNode(kind)]));
  for (const node of Object.values(groups)) scene.addChild(node);
  for (const [node, kind] of group) {
    if (kind === 'drop') node.dispose();
    else groups[kind].addChild(node);
  }

  // The spoilboard is a 20 mm slab with thousands of insert holes: simplifying it at
  // this model's size folds its faces into each other, and its material exports black.
  // A plain MDF-coloured slab of the same size reads better on stage.
  // The frame runs on past the end of the board (where the gantry parks): carry the
  // slab to the end bar so the table doesn't show a gap.
  const board = bounds(tablePoints());
  const frame = bounds(meshNodes(groups.base).flatMap(worldPositions));
  board.max[0] = Math.max(board.max[0], frame.max[0] - 0.06);
  for (const node of spoilboard) node.dispose();
  const mdf = doc.createMaterial('spoilboard_mdf').setBaseColorFactor([0.62, 0.5, 0.36, 1]).setRoughnessFactor(0.85).setMetallicFactor(0);
  const size = { x: board.max[0] - board.min[0], y: board.max[1] - board.min[1], z: board.max[2] - board.min[2] };
  groups.base.addChild(
    doc
      .createNode('spoilboard')
      .setMesh(boxMesh(doc, size, mdf))
      .setTranslation([(board.min[0] + board.max[0]) / 2, (board.min[1] + board.max[1]) / 2, (board.min[2] + board.max[2]) / 2]),
  );

  await doc.transform(
    functions.dedup(),
    functions.join({ keepNamed: false }),
    functions.weld(),
    functions.simplify({ simplifier: MeshoptSimplifier, ratio: 0.2, error: 0.0004 }),
    functions.prune(),
  );

  // Where the parts sit, for the travel limits in src/three/framing.ts (model units).
  const span = (node) => bounds(meshNodes(node).flatMap(worldPositions));
  const base = span(groups.base);
  const gantry = span(groups.gantry);
  const carriage = span(groups.carriage);
  console.log('router table x', base.min[0].toFixed(3), base.max[0].toFixed(3), 'z', base.min[2].toFixed(3), base.max[2].toFixed(3));
  console.log('router gantry x', gantry.min[0].toFixed(3), gantry.max[0].toFixed(3), 'z', gantry.min[2].toFixed(3), gantry.max[2].toFixed(3));
  console.log('router carriage x', carriage.min[0].toFixed(3), carriage.max[0].toFixed(3), 'z', carriage.min[2].toFixed(3), carriage.max[2].toFixed(3));

  await write(doc, 'cnc_router');
}

async function preparePress() {
  const doc = await io.read(await download('hydraulic_press'));
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  await doc.transform(functions.flatten(), functions.prune());

  // Find parts by their mesh names (the nodes holding them are unnamed after flattening).
  const byMesh = (prefix) => doc.getRoot().listNodes().find((n) => n.getMesh()?.getName().startsWith(prefix));
  const ram = byMesh('rod').setName('ram');
  const frame = byMesh('black');

  // Work on the ram in model space, then lengthen its shaft upward (hidden inside the
  // cylinder at rest) so it stays engaged at full stroke. The tip is left as it is.
  functions.clearNodeTransform(ram);
  const RAM_EXTRA = 0.12;
  const tip = bounds(worldPositions(ram)).min[1];
  for (const prim of ram.getMesh().listPrimitives()) {
    const position = prim.getAttribute('POSITION');
    const v = [0, 0, 0];
    for (let i = 0; i < position.getCount(); i++) {
      position.getElement(i, v);
      if (v[1] > tip + 0.06) position.setElement(i, [v[0], v[1] + RAM_EXTRA, v[2]]);
    }
  }
  const ramBox = bounds(worldPositions(ram));
  const axis = [(ramBox.min[0] + ramBox.max[0]) / 2, (ramBox.min[2] + ramBox.max[2]) / 2];
  // Along the ram's axis: the cylinder it slides out of (above its tip) and the anvil (below).
  const near = worldPositions(frame).filter((p) => Math.hypot(p[0] - axis[0], p[2] - axis[1]) < 0.06);
  const cylinderBottom = Math.min(...near.filter((p) => p[1] > ramBox.min[1] + 0.02).map((p) => p[1]));
  const others = doc.getRoot().listNodes().filter((n) => n.getMesh() && n !== ram);
  const anvilTop = Math.max(...others.flatMap((n) => hitsBelow(n, axis, ramBox.min[1] - 0.02)));

  // A sheet of aluminium on the anvil.
  const SHEET = { x: 0.56, y: 0.012, z: 0.3 };
  const sheetMaterial = doc
    .createMaterial('sheet_aluminium')
    .setBaseColorFactor([0.8, 0.82, 0.85, 1])
    .setMetallicFactor(0.9)
    .setRoughnessFactor(0.32);
  const sheet = doc.createNode('sheet').setMesh(boxMesh(doc, SHEET, sheetMaterial));
  sheet.setTranslation([axis[0], anvilTop + SHEET.y / 2, axis[1]]);
  scene.addChild(sheet);

  const sheetTop = anvilTop + SHEET.y;
  const stroke = ramBox.min[1] - sheetTop;
  const engaged = ramBox.max[1] - stroke - cylinderBottom;
  console.log(
    `press ram tip ${ramBox.min[1].toFixed(3)}, ram top ${ramBox.max[1].toFixed(3)}, cylinder bottom ${cylinderBottom.toFixed(3)}, ` +
      `anvil top ${anvilTop.toFixed(3)} → stroke to the sheet ${stroke.toFixed(3)} (ram stays ${engaged.toFixed(3)} inside the cylinder)`,
  );
  await write(doc, 'hydraulic_press');
}

/** Heights where a vertical line through (x, z) = axis crosses the node's triangles, below `below`. */
function hitsBelow(node, [x, z], below) {
  const matrix = node.getWorldMatrix();
  const hits = [];
  for (const prim of node.getMesh().listPrimitives()) {
    const position = prim.getAttribute('POSITION');
    const indices = prim.getIndices();
    const count = indices ? indices.getCount() : position.getCount();
    const corner = (i) => vec3.transformMat4([0, 0, 0], position.getElement(indices ? indices.getScalar(i) : i, [0, 0, 0]), matrix);
    for (let i = 0; i + 2 < count; i += 3) {
      const [a, b, c] = [corner(i), corner(i + 1), corner(i + 2)];
      const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
      if (Math.abs(d) < 1e-12) continue;
      const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d;
      const v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const y = u * a[1] + v * b[1] + (1 - u - v) * c[1];
      if (y < below) hits.push(y);
    }
  }
  return hits;
}

function boxMesh(doc, size, material) {
  const [hx, hy, hz] = [size.x / 2, size.y / 2, size.z / 2];
  const faces = [
    [[1, 0, 0], [[hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], [hx, -hy, hz]]],
    [[-1, 0, 0], [[-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], [-hx, -hy, -hz]]],
    [[0, 1, 0], [[-hx, hy, -hz], [-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz]]],
    [[0, -1, 0], [[-hx, -hy, hz], [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz]]],
    [[0, 0, 1], [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]]],
    [[0, 0, -1], [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]]],
  ];
  const positions = [];
  const normals = [];
  const indices = [];
  faces.forEach(([normal, corners], f) => {
    for (const c of corners) positions.push(...c), normals.push(...normal);
    indices.push(f * 4, f * 4 + 1, f * 4 + 2, f * 4, f * 4 + 2, f * 4 + 3);
  });
  const buffer = doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
  const prim = doc
    .createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(positions)).setBuffer(buffer))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(normals)).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(indices)).setBuffer(buffer))
    .setMaterial(material);
  return doc.createMesh('sheet').addPrimitive(prim);
}

async function write(doc, id) {
  // Draco keeps the sources small in git (the router would otherwise be tens of megabytes).
  await doc.transform(functions.draco({ method: 'edgebreaker' }));
  const file = path.join(outputDir, `${id}-transformed.glb`);
  await io.write(file, doc);
  console.log(`${id}: ${Math.round(triangles(doc)).toLocaleString()} triangles, ${(fs.statSync(file).size / 1e6).toFixed(1)} MB → ${path.relative(root, file)}`);
}

const only = process.argv[2];
if (!only || only === 'cnc_router') await prepareRouter();
if (!only || only === 'hydraulic_press') await preparePress();
