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
