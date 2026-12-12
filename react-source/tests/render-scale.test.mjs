import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {adaptiveRenderScale} from '../render-scale.mjs';

test('healthy and interrupted frames keep native resolution',()=>{
  const budget=adaptiveRenderScale();
  for(let i=0;i<500;i++)assert.equal(budget.sample(i%24===0?120:i%5===0?30:16.7),null);
});
test('sustained missed refreshes change scale in two bounded steps',()=>{
  const budget=adaptiveRenderScale(), changes=[];
  for(let i=0;i<600;i++){
    const scale=budget.sample(33.3);
    if(scale!==null)changes.push(scale);
    if(i<67)assert.equal(changes.length,0);
  }
  assert.deepEqual(changes,[.9,.85]);
});
