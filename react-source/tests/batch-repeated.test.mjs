import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {Group,BoxGeometry,Mesh,MeshStandardMaterial,Matrix4} from 'three';
import {batchRepeated} from '../batch-repeated.js';

test('depth batches preserve transforms, independent movement and pick targets',()=>{
  const root=new Group();
  const shape=new BoxGeometry(), material=new MeshStandardMaterial();
  const add=(parent,z)=>{
    const mesh=new Mesh(shape,material);mesh.position.z=z;mesh.position.x=.4;
    mesh.receiveShadow=true;parent.add(mesh);return mesh;
  };
  for(const z of [-2,-3,-4,-12,-13,-14])add(root,z);
  const picked=add(root,-3);picked.userData.target='preset';
  const parent=new Group();root.add(parent);
  const moving=new Group();moving.rotation.y=.4;moving.position.z=-7;parent.add(moving);
  const parts=[add(moving,0),add(moving,1),add(moving,2)];
  root.updateMatrixWorld(true);
  const expected=parts.map(n=>n.matrixWorld.clone());
  batchRepeated(root,{moving:new Set([moving]),min:3,depthSpan:7});
  assert.equal(picked.parent,root);
  const cells=root.children.filter(n=>n.isInstancedMesh);
  assert.equal(cells.length,2);
  assert.ok(cells.every(cell=>cell.count===3&&cell.receiveShadow));
  const instance=moving.children.find(n=>n.isInstancedMesh);
  const m=new Matrix4();
  for(const [i,original] of expected.entries()){
    instance.getMatrixAt(i,m);
    m.premultiply(moving.matrixWorld);
    assert.ok(original.elements.every((value,j)=>Math.abs(value-m.elements[j])<1e-6));
  }
  shape.dispose();material.dispose();cells.forEach(node=>node.dispose());instance.dispose();
});
