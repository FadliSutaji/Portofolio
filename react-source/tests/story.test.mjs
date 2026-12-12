import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters, storyEnd, titleWeight, chapterAt, venueWeight} from '../story.mjs';
import {events, featuredEvent, stepEvent} from '../event-data.mjs';

test('all eleven chapters are reachable in approved order and visible at their anchors',()=>{
  assert.deepEqual(chapters.map(c=>c.id),['atelier','about','education','skills','signal','network','telemetry','credentials','events','projects','contact']);
  for(const [i,c] of chapters.entries()){
    assert.equal(chapterAt(c.target),i);
    assert.equal(titleWeight(c.target,i),1);
    if(i>0) assert.ok(c.target>chapters[i-1].target);
  }
  assert.equal(chapterAt(storyEnd),10);
});
test('venue selection is isolated to its chapter and eases at both ends',()=>{
  assert.equal(venueWeight(chapters[7].target),0);
  assert.equal(venueWeight(chapters[8].target),1);
  assert.equal(venueWeight(chapters[9].target),0);
  assert.ok(venueWeight(chapters[8].target-.3)<1);
});
test('seven chronological configurations and independent featured opening',()=>{
  assert.equal(events.length,7);
  assert.equal(new Set(events.map(e=>e.layout)).size,7);
  assert.ok(events.every((e,i)=>!i || events[i-1].sort < e.sort));
  assert.equal(events[featuredEvent].id,'icd-nov-26');
  assert.equal(stepEvent(0,-1),0);
  assert.equal(stepEvent(6,1),6);
  assert.equal(stepEvent(featuredEvent,1),6);
});
