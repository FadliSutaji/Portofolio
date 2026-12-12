import {InstancedMesh,Matrix4} from 'three';

// Batch equivalent opaque meshes inside each prop. For freestanding meshes,
// keep separate depth cells so a single corridor-wide bounding sphere does
// not keep all instances in the draw when the camera only sees one region.
export function batchRepeated(root,{moving=new Set(),keep=new Set(),min=4,depthSpan=9}={}){
  const batches=new Map();
  root.updateMatrixWorld(true);
  root.traverse(node=>{
    if(!node.isMesh || node.isInstancedMesh || keep.has(node) || node.userData.target ||
       !node.material?.isMeshStandardMaterial || node.material.transparent)return;
    let owner=node.parent;
    while(owner!==root && !moving.has(owner) && owner.parent!==root)owner=owner.parent;
    const cell=owner===root?Math.floor(node.matrixWorld.elements[14]/depthSpan):0;
    const key=[owner.id,cell,node.geometry.id,node.material.id,node.castShadow,node.receiveShadow].join('/');
    if(!batches.has(key))batches.set(key,{owner,nodes:[]});
    batches.get(key).nodes.push(node);
  });
  const instanceMatrix=new Matrix4();
  for(const {owner,nodes} of batches.values()){
    if(nodes.length<min)continue;
    const {geometry,material,castShadow,receiveShadow}=nodes[0];
    const instances=new InstancedMesh(geometry,material,nodes.length);
    const inverse=owner.matrixWorld.clone().invert();
    for(const [i,node] of nodes.entries()){
      instances.setMatrixAt(i,instanceMatrix.multiplyMatrices(inverse,node.matrixWorld));
      node.removeFromParent();
    }
    instances.castShadow=castShadow;
    instances.receiveShadow=receiveShadow;
    instances.computeBoundingSphere();
    owner.add(instances);
  }
}
