import fs from 'node:fs';
const image=fs.readFileSync('card-interior-spread.png');
const materialImage=fs.readFileSync('card-interior-metallic-roughness.png');
const width=.678, height=.5, depth=.06;
const positions=[-width,-height,-depth, 0,-height,0, 0,height,0, -width,height,-depth, 0,-height,0, width,-height,-depth, width,height,-depth, 0,height,0];
const normalLength=Math.hypot(depth,width), nx=depth/normalLength, nz=width/normalLength;
const normals=[-nx,0,nz,-nx,0,nz,-nx,0,nz,-nx,0,nz, nx,0,nz,nx,0,nz,nx,0,nz,nx,0,nz];
const uv=[0,1,.5,1,.5,0,0,0,.5,1,1,1,1,0,.5,0];
const indices=[0,1,2,0,2,3,4,5,6,4,6,7];
const parts=[];let byteLength=0;const views=[];
function add(data,target){const pad=(4-byteLength%4)%4;if(pad){parts.push(Buffer.alloc(pad));byteLength+=pad;}const offset=byteLength;parts.push(Buffer.from(data));byteLength+=data.length;const v={buffer:0,byteOffset:offset,byteLength:data.length};if(target)v.target=target;views.push(v);return views.length-1;}
function floats(values){const b=Buffer.alloc(values.length*4);values.forEach((v,i)=>b.writeFloatLE(v,i*4));return b;}
const pView=add(floats(positions),34962), nView=add(floats(normals),34962), uvView=add(floats(uv),34962);
const iBuf=Buffer.alloc(indices.length*2);indices.forEach((v,i)=>iBuf.writeUInt16LE(v,i*2));const iView=add(iBuf,34963),imageView=add(image),materialView=add(materialImage);
if(byteLength%4){const pad=4-byteLength%4;parts.push(Buffer.alloc(pad));byteLength+=pad;}
const bin=Buffer.concat(parts,byteLength);
const gltf={asset:{version:'2.0',generator:'Holiday Card open spread preview'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3,material:0}]}],materials:[{name:'Inside spread',pbrMetallicRoughness:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:1},metallicFactor:1,roughnessFactor:1},doubleSided:true}],textures:[{source:0,sampler:0},{source:1,sampler:0}],samplers:[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}],images:[{bufferView:imageView,mimeType:'image/png'},{bufferView:materialView,mimeType:'image/png'}],buffers:[{byteLength:bin.length}],bufferViews:views,accessors:[{bufferView:pView,componentType:5126,count:8,type:'VEC3',min:[-width,-height,-depth],max:[width,height,0]},{bufferView:nView,componentType:5126,count:8,type:'VEC3'},{bufferView:uvView,componentType:5126,count:8,type:'VEC2'},{bufferView:iView,componentType:5123,count:12,type:'SCALAR'}]};
const json=Buffer.from(JSON.stringify(gltf));const padJson=b=>{const n=(4-b.length%4)%4;return n?Buffer.concat([b,Buffer.alloc(n,0x20)]):b;};const j=padJson(json);const total=12+8+j.length+8+bin.length;const out=Buffer.alloc(total);out.write('glTF',0);out.writeUInt32LE(2,4);out.writeUInt32LE(total,8);out.writeUInt32LE(j.length,12);out.write('JSON',16);j.copy(out,20);const o=20+j.length;out.writeUInt32LE(bin.length,o);out.write('BIN\0',o+4);bin.copy(out,o+8);fs.writeFileSync('card-open.glb',out);console.log(`Created card-open.glb (${out.length} bytes)`);
