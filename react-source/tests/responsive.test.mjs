import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stageFraming} from '../responsive-stage.mjs';
import {adaptiveRenderScale} from '../render-scale.mjs';

test('portrait camera moves hardware above the editorial copy while desktop stays unchanged',()=>{
  for(const size of [[1920,1080,false],[844,390,true],[390,844,false]]) {
    assert.deepEqual(stageFraming(...size),{distance:1,lift:0,widen:0});
  }
  const home=stageFraming(390,844,true);
  const venue=stageFraming(390,844,true,1);
  assert.ok(venue.distance>home.distance && venue.lift>home.lift);
  assert.ok(home.widen>0 && venue.lift<.25);
});

test('compact adaptive rendering has bounded additional tiers and keeps timing interruptions neutral',()=>{
  const budget=adaptiveRenderScale(true);
  const scales=[];
  for(let i=0;i<350;i++){
    const scale=budget.sample(33.3);
    if(scale!==null)scales.push(scale);
  }
  assert.deepEqual(scales,[.90,.80,.70]);
  assert.equal(budget.sample(180),null);
});
