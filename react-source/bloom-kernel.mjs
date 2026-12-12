// At a texel centre, a bilinear lookup positioned between two adjacent
// Gaussian taps reproduces their weighted sum with one texture read.
export function pairGaussian(weights){
  const pairs=[];
  for(let i=1;i<weights.length;i+=2){
    const next=weights[i+1]??0;
    const weight=weights[i]+next;
    pairs.push({weight,offset:weight?i+next/weight:i});
  }
  return pairs;
}
