// Decrease monotonically within each layout session. Keep CSS pixels,
// interaction coordinates and WebGL features intact. Long pauses and warmup are not performance votes.
export function adaptiveRenderScale(compact=false){
  const levels=compact?[1,.90,.80,.70]:[1,.90,.85];
  let level=0, warmup=20, windowSize=0, missed=0, slowWindows=0;
  return {
    sample(interval){
      if(level===levels.length-1)return null;
      if(interval<8||interval>85){
        windowSize=0;missed=0;slowWindows=0;
        return null;
      }
      if(warmup>0){warmup--;return null;}
      windowSize++;
      if(interval>22)missed++;
      if(windowSize<24)return null;
      const threshold=level===0?6:3;
      slowWindows=missed>=threshold?slowWindows+1:0;
      missed=0;windowSize=0;
      if(slowWindows<2)return null;
      slowWindows=0;warmup=20;
      return levels[++level];
    }
  };
}
