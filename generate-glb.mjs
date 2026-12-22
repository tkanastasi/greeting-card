import fs from 'node:fs';
const image = fs.readFileSync('card-front.png');
const materialImage = fs.readFileSync('card-metallic-roughness.png');
const backImage = fs.readFileSync('card-back.png');
const backMaterialImage = fs.readFileSync('card-back-metallic-roughness.png');
const parts = [];
let byteLength = 0;
const views = [];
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
function floats(values) { const b = Buffer.alloc(values.length * 4); values.forEach((v,i)=>b.writeFloatLE(v,i*4)); return b; }
function indices(values) { const b = Buffer.alloc(values.length * 2); values.forEach((v,i)=>b.writeUInt16LE(v,i*2)); return b; }
function primitive(pos, norm, uv, idx, mat) {
  const p=add(floats(pos),34962), n=add(floats(norm),34962), t=add(floats(uv),34962), ix=add(indices(idx),34963);
  return { attributes: { POSITION: p, NORMAL: n, TEXCOORD_0: t }, indices: ix, material: mat };
}
const w=.346, h=.5, z=.012;
const front=primitive([-w,-h,z,w,-h,z,w,h,z,-w,h,z], [0,0,1,0,0,1,0,0,1,0,0,1], [0,1,1,1,1,0,0,0], [0,1,2,0,2,3], 0);
const back=primitive([-w,-h,-z,-w,h,-z,w,h,-z,w,-h,-z], [0,0,-1,0,0,-1,0,0,-1,0,0,-1], [0,1,0,0,1,0,1,1], [0,1,2,0,2,3], 1);
// Narrow edge strips connect the front and back faces.
const ep=[], en=[], eu=[], ei=[];
const quads=[ [[-w,-h,z],[w,-h,z],[w,-h,-z],[-w,-h,-z],[0,-1,0]], [[w,-h,z],[w,h,z],[w,h,-z],[w,-h,-z],[1,0,0]], [[w,h,z],[-w,h,z],[-w,h,-z],[w,h,-z],[0,1,0]], [[-w,h,z],[-w,-h,z],[-w,-h,-z],[-w,h,-z],[-1,0,0]] ];
for(const q of quads){const base=ep.length/3;for(let i=0;i<4;i++){ep.push(...q[i]);en.push(...q[4]);eu.push(i===1||i===2?1:0,i>=2?1:0);}ei.push(base,base+1,base+2,base,base+2,base+3);}
const edge=primitive(ep,en,eu,ei,2);
const imageView=add(image);
const materialView=add(materialImage);
const backImageView=add(backImage);
const backMaterialView=add(backMaterialImage);
if (byteLength % 4) { const padding=4-byteLength%4; parts.push(Buffer.alloc(padding)); byteLength+=padding; }
const bin=Buffer.concat(parts, byteLength);
const gltf={asset:{version:'2.0',generator:'Holiday Card web viewer'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[front,back,edge]}],materials:[{name:'Painted front',pbrMetallicRoughness:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:1},metallicFactor:1,roughnessFactor:1},doubleSided:true},{name:'Back of card',pbrMetallicRoughness:{baseColorTexture:{index:2},metallicRoughnessTexture:{index:3},metallicFactor:1,roughnessFactor:1},doubleSided:true},{name:'Card paper edge',pbrMetallicRoughness:{baseColorFactor:[.96,.94,.89,1],metallicFactor:0,roughnessFactor:.95},doubleSided:true}],textures:[{source:0,sampler:0},{source:1,sampler:0},{source:2,sampler:0},{source:3,sampler:0}],samplers:[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}],images:[{bufferView:imageView,mimeType:'image/png'},{bufferView:materialView,mimeType:'image/png'},{bufferView:backImageView,mimeType:'image/png'},{bufferView:backMaterialView,mimeType:'image/png'}],buffers:[{byteLength:bin.length}],bufferViews:views,accessors:[]};
// Add accessors for each geometry view, with min/max for positions.
for(const prim of [front,back,edge]) { const vertexCount=prim===edge?16:4; for(const [semantic,componentType,type,count,view] of [['POSITION',5126,'VEC3',vertexCount,prim.attributes.POSITION],['NORMAL',5126,'VEC3',vertexCount,prim.attributes.NORMAL],['TEXCOORD_0',5126,'VEC2',vertexCount,prim.attributes.TEXCOORD_0],['INDICES',5123,'SCALAR',prim===edge?24:6,prim.indices]]) { const i=gltf.accessors.length; const a={bufferView:view,componentType,count,type}; if(semantic==='POSITION') {const arr=[];const b=bin.subarray(views[view].byteOffset,views[view].byteOffset+views[view].byteLength);for(let j=0;j<count;j++)arr.push([b.readFloatLE(j*12),b.readFloatLE(j*12+4),b.readFloatLE(j*12+8)]);a.min=[0,1,2].map(k=>Math.min(...arr.map(v=>v[k])));a.max=[0,1,2].map(k=>Math.max(...arr.map(v=>v[k])));} gltf.accessors.push(a); if(semantic==='INDICES')prim.indices=i;else prim.attributes[semantic]=i; } }
const json=Buffer.from(JSON.stringify(gltf)); const pad=(b)=>{const n=(4-b.length%4)%4;return n?Buffer.concat([b,Buffer.alloc(n,0x20)]):b}; const j=pad(json), d=bin; const total=12+8+j.length+8+d.length; const out=Buffer.alloc(total);out.write('glTF',0);out.writeUInt32LE(2,4);out.writeUInt32LE(total,8);out.writeUInt32LE(j.length,12);out.write('JSON',16);j.copy(out,20);const o=20+j.length;out.writeUInt32LE(d.length,o);out.write('BIN\0',o+4);d.copy(out,o+8);fs.writeFileSync('card.glb',out); console.log(`Created card.glb (${out.length} bytes)`);



