import fs from 'node:fs';

const files = [
  'card-interior-spread.png',
  'card-interior-metallic-roughness.png',
  'card-front.png',
  'card-metallic-roughness.png',
  'card-back.png',
  'card-back-metallic-roughness.png'
];
const images = files.map((file) => fs.readFileSync(file));
const parts = [];
let byteLength = 0;
const views = [];
const accessors = [];
const primitives = [];

function add(data, target) {
  const pad = (4 - byteLength % 4) % 4;
  if (pad) { parts.push(Buffer.alloc(pad)); byteLength += pad; }
  const offset = byteLength;
  parts.push(Buffer.from(data));
  byteLength += data.length;
  const view = { buffer: 0, byteOffset: offset, byteLength: data.length };
  if (target) view.target = target;
  views.push(view);
  return views.length - 1;
}
function floats(values) {
  const data = Buffer.alloc(values.length * 4);
  values.forEach((value, i) => data.writeFloatLE(value, i * 4));
  return data;
}
function ushorts(values) {
  const data = Buffer.alloc(values.length * 2);
  values.forEach((value, i) => data.writeUInt16LE(value, i * 2));
  return data;
}
function addAccessor(view, componentType, count, type, extra = {}) {
  const index = accessors.length;
  accessors.push({ bufferView: view, componentType, count, type, ...extra });
  return index;
}

const halfWidth = 0.692;
const halfHeight = 0.5;
const foldDepth = 0.06;
const lift = 0.0015;
const leftNormal = [-foldDepth / Math.hypot(halfWidth, foldDepth), 0, halfWidth / Math.hypot(halfWidth, foldDepth)];
const rightNormal = [foldDepth / Math.hypot(halfWidth, foldDepth), 0, halfWidth / Math.hypot(halfWidth, foldDepth)];
function panel(side, direction) {
  const normal = side === 'left' ? leftNormal : rightNormal;
  const sign = direction === 'inside' ? 1 : -1;
  const points = side === 'left'
    ? [[-halfWidth, -halfHeight, -foldDepth], [0, -halfHeight, 0], [0, halfHeight, 0], [-halfWidth, halfHeight, -foldDepth]]
    : [[0, -halfHeight, 0], [halfWidth, -halfHeight, -foldDepth], [halfWidth, halfHeight, -foldDepth], [0, halfHeight, 0]];
  const positions = points.flatMap(([x, y, z]) => [x + normal[0] * lift * sign, y, z + normal[2] * lift * sign]);
  const normals = Array.from({ length: 4 }, () => normal.map((n) => n * sign)).flat();
  return { positions, normals };
}
function quad({ positions, normals, uv, material }) {
  const count = positions.length / 3;
  const min = [0, 1, 2].map((axis) => Math.min(...Array.from({ length: count }, (_, i) => positions[i * 3 + axis])));
  const max = [0, 1, 2].map((axis) => Math.max(...Array.from({ length: count }, (_, i) => positions[i * 3 + axis])));
  const positionAccessor = addAccessor(add(floats(positions), 34962), 5126, count, 'VEC3', { min, max });
  const normalAccessor = addAccessor(add(floats(normals), 34962), 5126, count, 'VEC3');
  const uvAccessor = addAccessor(add(floats(uv), 34962), 5126, count, 'VEC2');
  const indexAccessor = addAccessor(add(ushorts([0, 1, 2, 0, 2, 3]), 34963), 5123, 6, 'SCALAR');
  primitives.push({ attributes: { POSITION: positionAccessor, NORMAL: normalAccessor, TEXCOORD_0: uvAccessor }, indices: indexAccessor, material });
}

// Inside artwork is rotated within each half so the handwritten greeting and trees read upright.
quad({ ...panel('left', 'inside'), uv: [0.5, 0, 0, 0, 0, 1, 0.5, 1], material: 0 });
quad({ ...panel('right', 'inside'), uv: [1, 0, 0.5, 0, 0.5, 1, 1, 1], material: 0 });
// The reverse side carries the cat and tree artwork on the two separate outer panels.
quad({ ...panel('left', 'outside'), uv: [0, 1, 1, 1, 1, 0, 0, 0], material: 1 });
quad({ ...panel('right', 'outside'), uv: [0, 1, 1, 1, 1, 0, 0, 0], material: 2 });

for (const image of images) add(image);
if (byteLength % 4) { const pad = 4 - byteLength % 4; parts.push(Buffer.alloc(pad)); byteLength += pad; }
const bin = Buffer.concat(parts, byteLength);
const textures = images.map((_, source) => ({ source, sampler: 0 }));
const texture = (index) => ({ index });
const gltf = {
  asset: { version: '2.0', generator: 'Holiday Card open spread preview' },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ mesh: 0 }],
  meshes: [{ primitives }],
  materials: [
    { name: 'Inside spread with metallic details', pbrMetallicRoughness: { baseColorTexture: texture(0), metallicRoughnessTexture: texture(1), metallicFactor: 1, roughnessFactor: 1 }, doubleSided: true },
    { name: 'Cat cover', pbrMetallicRoughness: { baseColorTexture: texture(2), metallicRoughnessTexture: texture(3), metallicFactor: 1, roughnessFactor: 1 }, doubleSided: true },
    { name: 'Metallic tree-pattern cover', pbrMetallicRoughness: { baseColorTexture: texture(4), metallicRoughnessTexture: texture(5), metallicFactor: 1, roughnessFactor: 1 }, doubleSided: true }
  ],
  textures,
  samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }],
  images: images.map((_, index) => ({ bufferView: views[views.length - images.length + index] ?? 0, mimeType: 'image/png' })),
  buffers: [{ byteLength: bin.length }],
  bufferViews: views,
  accessors
};
// Image buffer views are the final six views in the packed buffer.
gltf.images = images.map((_, index) => ({ bufferView: views.length - images.length + index, mimeType: 'image/png' }));

const json = Buffer.from(JSON.stringify(gltf));
const paddedJson = (data) => {
  const pad = (4 - data.length % 4) % 4;
  return pad ? Buffer.concat([data, Buffer.alloc(pad, 0x20)]) : data;
};
const jsonChunk = paddedJson(json);
const totalLength = 12 + 8 + jsonChunk.length + 8 + bin.length;
const output = Buffer.alloc(totalLength);
output.write('glTF', 0);
output.writeUInt32LE(2, 4);
output.writeUInt32LE(totalLength, 8);
output.writeUInt32LE(jsonChunk.length, 12);
output.write('JSON', 16);
jsonChunk.copy(output, 20);
const binaryOffset = 20 + jsonChunk.length;
output.writeUInt32LE(bin.length, binaryOffset);
output.write('BIN\0', binaryOffset + 4);
bin.copy(output, binaryOffset + 8);
fs.writeFileSync('card-open.glb', output);
console.log(`Created card-open.glb (${output.length} bytes)`);
