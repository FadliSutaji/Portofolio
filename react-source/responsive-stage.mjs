export const compactLayout = '(max-width: 900px), (pointer: coarse) and (max-width: 1100px)';

export function stageFraming(width, height, compact, venue = 0) {
  if (!compact || width >= height) return { distance: 1, lift: 0, widen: 0 };
  const portrait = Math.max(0, Math.min(1, (1 - width / height) / .55));
  return {
    distance: 1 + portrait * (.30 + .12 * venue),
    lift: portrait * (.19 + .05 * venue),
    widen: portrait * 7,
  };
}

export function applyStageCamera(camera, eye, target, fov, framing) {
  camera.position.copy(eye);
  if (framing.distance !== 1) camera.position.sub(target).multiplyScalar(framing.distance).add(target);
  camera.lookAt(target);
  camera.fov = fov + framing.widen;
  const offset = framing.lift;
  if (camera.view || offset) {
    if (offset) {
      const width = camera.aspect * 1000;
      camera.setViewOffset(width, 1000, 0, offset * 1000, width, 1000);
    } else {
      camera.clearViewOffset();
    }
  } else {
    camera.updateProjectionMatrix();
  }
}

export function revealInRail(link) {
  const rail = link?.parentElement;
  if (!rail || rail.scrollWidth <= rail.clientWidth) return;
  const x = link.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
  rail.scrollTo({left:x - (rail.clientWidth - link.offsetWidth) / 2, behavior:'instant'});
}
export const homePortraitShots = [
  {x:2.35, distance:1.55, lift:.15, widen:11},
  {x:2.05, distance:1.60, lift:.16, widen:10},
  {x:2.00, distance:1.65, lift:.15, widen:12},
  {x:2.30, distance:1.52, lift:.16, widen:10},
  {x:1.05, distance:1.36, lift:.13, widen:9},
  {x:-1.76, distance:1.48, lift:.14, widen:11},
  {x:2.75, distance:1.48, lift:.15, widen:10},
  {x:1.10, distance:1.57, lift:.14, widen:11},
  {x:-.37, distance:1.85, lift:.19, widen:15},
  {x:.1, distance:1.62, lift:.14, widen:12},
  {x:3.15, distance:1.58, lift:.15, widen:11},
];

export function portraitShot(time) {
  const index=Math.max(0,Math.min(homePortraitShots.length-1,Math.floor(time)));
  const next=Math.min(index+1,homePortraitShots.length-1);
  const fraction=Math.max(0,Math.min(1,time-index));
  const smooth=fraction*fraction*(3-2*fraction);
  const a=homePortraitShots[index], b=homePortraitShots[next];
  return {
    x:a.x+(b.x-a.x)*smooth,
    distance:a.distance+(b.distance-a.distance)*smooth,
    lift:a.lift+(b.lift-a.lift)*smooth,
    widen:a.widen+(b.widen-a.widen)*smooth,
  };
}
export const aboutPortraitShots = [
  {x:3.05, distance:1.55, lift:.14, widen:10},
  {x:3.05, distance:1.70, lift:.15, widen:12},
  {x:3.05, distance:1.50, lift:.16, widen:10},
  {x:3.05, distance:1.65, lift:.14, widen:11},
  {x:3.05, distance:1.75, lift:.16, widen:13},
];
export function aboutPortraitShot(time) {
  const index=Math.max(0,Math.min(aboutPortraitShots.length-1,Math.floor(time)));
  const next=Math.min(index+1,aboutPortraitShots.length-1);
  const fraction=Math.max(0,Math.min(1,time-index));
  const smooth=fraction*fraction*(3-2*fraction);
  const a=aboutPortraitShots[index],b=aboutPortraitShots[next];
  return {
    x:a.x+(b.x-a.x)*smooth,
    distance:a.distance+(b.distance-a.distance)*smooth,
    lift:a.lift+(b.lift-a.lift)*smooth,
    widen:a.widen+(b.widen-a.widen)*smooth,
  };
}
