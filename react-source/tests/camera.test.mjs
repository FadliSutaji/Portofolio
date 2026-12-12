import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Color} from 'three';
import {shotAt} from '../film-timeline.js';
import {chapters,storyEnd} from '../story.mjs';

test('camera covers eleven distinct beats across the expanded film',()=>{
  const shot={eye:new Vector3(),aim:new Vector3(),sky:new Color()};
  const positions=new Set();
  for(const {target} of chapters){
    shotAt(target,shot);
    assert.ok(shot.eye.distanceTo(shot.aim)>1);
    assert.ok(shot.fov>=28 && shot.fov<=55);
    positions.add(shot.eye.toArray().map(n=>n.toFixed(2)).join('/'));
  }
  assert.equal(positions.size,11);
  let previous;
  for(let i=0;i<=1040;i++){
    shotAt(i*storyEnd/1040,shot);
    if(previous) assert.ok(shot.eye.distanceTo(previous)<.5,'camera step must remain continuous');
    previous=shot.eye.clone();
  }
});
