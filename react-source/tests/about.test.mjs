import test from 'node:test';
import assert from 'node:assert/strict';
import {aboutChapters,aboutPose} from '../about/story.mjs';
test('About preserves public fragments and each exhibit is reached through a reversible path',()=>{
  assert.deepEqual(aboutChapters.map(c=>c.id),['perkenalan','pendidikan','keahlian','kredensial','perjalanan']);
  let prior;
  for(let i=0;i<=400;i++){
    const p=aboutPose(i/100);
    assert.ok(p.eye.every(Number.isFinite));
    assert.ok(p.aim.every(Number.isFinite));
    if(prior)assert.ok(Math.hypot(...p.eye.map((n,j)=>n-prior.eye[j]))<.25);
    prior=p;
  }
  assert.deepEqual(aboutPose(8),aboutPose(4));
});
