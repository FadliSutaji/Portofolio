import * as T from 'three';

import {clamp, range, storyEnd as end} from './story.mjs';
export {chapters, clamp, range} from './story.mjs';
export {end};
const smooth=x=>range(x,0,1);

const shots = [
  { t:0, eye:[7.2,4.3,8.9], aim:[.0,.65,.3], fov:40, sky:0x191a2b, fog:.036, key:3.2, exposure:1.22 },
  { t:.22, eye:[6.5,4,8], aim:[.15,.64,.1], fov:39, sky:0x191a2b, fog:.036, key:3.2, exposure:1.22 },
  { t:.73, eye:[7.6,3.62,8.45], aim:[.15,.77,.25], fov:41, sky:0x1c2138, fog:.039, key:3.25, exposure:1.21 },
  { t:1.11, eye:[7.2,3.2,7.4], aim:[.38,.83,.05], fov:40, sky:0x1c2138, fog:.039, key:3.25, exposure:1.21 },
  { t:1.4, eye:[6.76,3.63,7.4], aim:[.45,.80,-.55], fov:41, sky:0x1a223a, fog:.039, key:3.3, exposure:1.2 },
  { t:2.13, eye:[6.1,5.28,7.3], aim:[.35,.72,-.85], fov:42, sky:0x202640, fog:.042, key:3.4, exposure:1.16 },
  { t:2.42, eye:[5.8,5.15,6.8], aim:[.42,.72,-.9], fov:41, sky:0x202640, fog:.044, key:3.42, exposure:1.18 },
  { t:3.13, eye:[4.78,3.88,5.65], aim:[.44,.82,-.55], fov:39, sky:0x25213e, fog:.047, key:3.5, exposure:1.22 },
  { t:3.38, eye:[4.75,3.5,5.35], aim:[.62,.87,-.48], fov:37, sky:0x25213e, fog:.047, key:3.5, exposure:1.22 },
  { t:3.67, eye:[4.4,3,4.9], aim:[1.6,.82,-.25], fov:37, sky:0x222440, fog:.045, key:3.5, exposure:1.24 },
  { t:4.04, eye:[2.1,2.95,2.95], aim:[1.18,.88,-.35], fov:34, sky:0x222440, fog:.045, key:3.5, exposure:1.24 },
  { t:4.25, eye:[1.95,2.85,2.64], aim:[1.05,.88,-.55], fov:34, sky:0x222440, fog:.045, key:3.5, exposure:1.24 },
  { t:4.60, eye:[.72,2.22,-2.6], aim:[.24,1.05,-8.3], fov:43, sky:0x11172c, fog:.053, key:3, exposure:1.1 },
  { t:5.05, eye:[5.9,3.4,-6.4], aim:[.15,1.85,-13.5], fov:40, sky:0x121a30, fog:.047, key:3.4, exposure:1.2 },
  { t:5.26, eye:[6.25,3.65,-6.95], aim:[.2,1.8,-13.7], fov:40, sky:0x121a30, fog:.047, key:3.4, exposure:1.2 },
  { t:5.62, eye:[1.65,4.85,-13.1], aim:[1.3,1.4,-20.2], fov:45, sky:0x151c34, fog:.04, key:3.1, exposure:1.2 },
  { t:6.05, eye:[5.7,4.8,-18.7], aim:[.05,1.55,-26.0], fov:38, sky:0x1e253d, fog:.044, key:3.2, exposure:1.18 },
  { t:6.28, eye:[5.5,4.6,-19.2], aim:[.05,1.65,-26.5], fov:38, sky:0x1e253d, fog:.044, key:3.2, exposure:1.18 },
  { t:6.63, eye:[7,5,-22.95], aim:[.6,1.6,-29.7], fov:40, sky:0x1d263d, fog:.041, key:3.3, exposure:1.18 },
  { t:7.10, eye:[8.48,4.78,-24.10], aim:[-.22,1.30,-32.9], fov:42, sky:0x20273e, fog:.043, key:3.38, exposure:1.20 },
  { t:7.34, eye:[8.06,4.30,-25.42], aim:[-.05,1.47,-34.05], fov:42, sky:0x24263e, fog:.044, key:3.45, exposure:1.19 },
  { t:7.66, eye:[7.8,3.82,-28.7], aim:[-.25,1.49,-37.5], fov:42, sky:0x23233e, fog:.043, key:3.45, exposure:1.21 },
  { t:8.15, eye:[7.5,3.55,-30.25], aim:[-.37,1.65,-38.05], fov:42, sky:0x201e43, fog:.043, key:3.4, exposure:1.2 },
  { t:8.34, eye:[7.55,4.1,-30.8], aim:[-.4,1.55,-39.1], fov:43, sky:0x201e43, fog:.046, key:3.42, exposure:1.19 },
  { t:8.71, eye:[8.25,7.65,-33.70], aim:[-.25,.60,-41.6], fov:44, sky:0x202842, fog:.052, key:3.42, exposure:1.2 },
  { t:9.13, eye:[8.1,9.7,-35.6], aim:[.1,.1,-43.75], fov:45, sky:0x151d32, fog:.051, key:3.3, exposure:1.15 },
  { t:9.36, eye:[7.2,8.1,-36], aim:[.12,.80,-44.8], fov:45, sky:0x151d32, fog:.051, key:3.3, exposure:1.15 },
  { t:9.68, eye:[6.6,6.55,-41.25], aim:[.75,1.65,-46.15], fov:43, sky:0x172342, fog:.052, key:3.6, exposure:1.23 },
  { t:10.14, eye:[5.75,3.20,-42.0], aim:[.68,1.94,-47.35], fov:44, sky:0x161f38, fog:.042, key:3.5, exposure:1.2 },
  { t:end, eye:[5.45,3.03,-42.35], aim:[.55,1.95,-47.42], fov:46, sky:0x11182e, fog:.042, key:3.2, exposure:1.2 },
];

// Time-aware Hermite splines keep both the position and its first derivative
// continuous at every camera cue, including when scroll runs backwards.
function splined(points, i, u, out) {
  const a = points[i], b = points[i+1];
  const prev = points[Math.max(0,i-1)], after = points[Math.min(points.length-1,i+2)];
  const span = b.t-a.t;
  return out.copy(a.value).multiplyScalar(2*u**3-3*u**2+1)
    .addScaledVector(b.value,-2*u**3+3*u**2)
    .addScaledVector(b.value,u*(u-1)**2*span/(b.t-prev.t))
    .addScaledVector(prev.value,-u*(u-1)**2*span/(b.t-prev.t))
    .addScaledVector(after.value,u*u*(u-1)*span/(after.t-a.t))
    .addScaledVector(a.value,-u*u*(u-1)*span/(after.t-a.t));
}
const vectors = key => shots.map(shot => ({t:shot.t, value:new T.Vector3(...shot[key])}));
const eyes = vectors('eye'), aims = vectors('aim');
const colors = shots.map(shot => new T.Color(shot.sky));

export function shotAt(t, state) {
  const i = Math.max(0,Math.min(shots.length-2, shots.findLastIndex(shot => shot.t <= t)));
  const a=shots[i], b=shots[i+1];
  const u=clamp((t-a.t)/(b.t-a.t));
  splined(eyes,i,u,state.eye);
  splined(aims,i,u,state.aim);
  const eased = smooth(u);
  for (const key of ['fov','fog','key','exposure']) state[key] = T.MathUtils.lerp(a[key],b[key],eased);
  state.sky.copy(colors[i]).lerp(colors[i+1],eased);
}

