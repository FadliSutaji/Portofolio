import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {pairGaussian} from '../bloom-kernel.mjs';

test('paired taps preserve weighted samples, including the unpaired last tap',()=>{
  for(const size of [6,10,14,18,22]){
    const weights=Array.from({length:size},(_,i)=>Math.exp(-i*i/(size*.9)));
    const source=Array.from({length:size},(_,i)=>Math.sin(i*53.12)*.6+.45);
    const original=weights.reduce((acc,w,i)=>acc+w*source[i],0);
    const sampled=pairGaussian(weights).reduce((acc,{weight,offset})=>{
      const index=Math.floor(offset), portion=offset-index;
      return acc+weight*(source[index]*(1-portion)+(source[index+1]??source[index])*portion);
    },weights[0]*source[0]);
    assert.ok(Math.abs(original-sampled)<1e-12);
  }
});
